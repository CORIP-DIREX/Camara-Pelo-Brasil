"""Importa XLSX sem modificar o original. Falhas não substituem o JSON anterior."""
from pathlib import Path
from datetime import datetime, date, timezone
from collections import Counter
from urllib.parse import urlparse
import argparse
from io import BytesIO
import hashlib
import json
import math
import re
import statistics
import unicodedata
import openpyxl
from geography import classify_geography
from audit_geography import write_geography_audit

ROOT = Path(__file__).resolve().parents[1]
HEADERS = ['Data', 'Rede', 'Rede Local Post', 'Post - Descrição', 'Post - Link', 'Proposta', 'Visualização', 'Curtida', 'Comentário', 'Compartilhamento']
METRICS = dict(zip(HEADERS[6:], ['views', 'likes', 'comments', 'shares']))

def source_sheets(workbook):
    if len(workbook.worksheets) < 2:
        raise ValueError('A planilha deve conter pelo menos duas abas: primeira para Do Programa e segunda para Sobre o Programa.')
    return workbook.worksheets[0].title, workbook.worksheets[1].title

def resolve_source(config, override=None, root=ROOT):
    chosen = override
    if chosen is None:
        local_file = root/'data/config/source.local.json'
        if local_file.exists():
            local = json.loads(local_file.read_text(encoding='utf-8'))
            chosen = local.get('workbook')
            if not isinstance(chosen, str) or not chosen.strip():
                raise ValueError('source.local.json: informe o caminho do arquivo em workbook.')
    chosen = config['workbook'] if chosen is None else chosen
    source = Path(chosen).expanduser()
    return (source if source.is_absolute() else root/source).resolve()

def fold(value):
    return ''.join(c for c in unicodedata.normalize('NFD', value.casefold()) if unicodedata.category(c) != 'Mn')

def missing(value):
    return value is None or (isinstance(value, str) and value.strip() in ('', '-'))

def metric(value, where):
    if missing(value):
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value < 0 or value != int(value):
        raise ValueError(f'{where}: esperado inteiro não negativo ou ausência (-/vazio); recebido {value!r}.')
    return int(value)

def iso_date(value, where):
    if isinstance(value, (datetime, date)):
        return value.date().isoformat() if isinstance(value, datetime) else value.isoformat()
    if isinstance(value, str):
        for pattern in ('%Y-%m-%d', '%d/%m/%Y'):
            try:
                return datetime.strptime(value.strip(), pattern).date().isoformat()
            except ValueError:
                pass
    raise ValueError(f'{where}: data inválida; use data Excel, AAAA-MM-DD ou DD/MM/AAAA.')

def safe_url(value):
    if not isinstance(value, str):
        return None
    value = value.strip()
    try:
        parsed = urlparse(value)
        return value if parsed.scheme in ('http', 'https') and parsed.hostname and not re.search(r'\s', value) and not parsed.username else None
    except ValueError:
        return None

def places_in(text, dictionary):
    return classify_geography(text, dictionary)[0]

def text_excerpt(text, limit):
    text = ' '.join(text.split())
    return text if len(text) <= limit else text[:limit].rsplit(' ', 1)[0] + '…'

def read_sheet(workbook, name, dictionary):
    if name not in workbook.sheetnames:
        raise ValueError(f'Aba obrigatória ausente: {name}')
    sheet = workbook[name]
    headers = [c.value for c in sheet[1]]
    if any(headers.count(h) != 1 for h in HEADERS):
        raise ValueError(f'{name}: cabeçalhos obrigatórios ausentes ou repetidos. Esperados: {HEADERS}')
    records, seen, blank_rows = [], set(), []
    for cells in sheet.iter_rows(min_row=2):
        if all(c.value is None for c in cells):
            blank_rows.append(cells[0].row)
            continue
        row = cells[0].row
        values = {h:cells[headers.index(h)].value for h in HEADERS}
        for h in HEADERS:
            cell = cells[headers.index(h)]
            if cell.data_type in ('f', 'e'):
                raise ValueError(f'{name}!{cell.coordinate}: fórmula/erro não aceito. Exporte valores calculados para evitar caches desatualizados.')
        for h in ['Rede', 'Rede Local Post', 'Post - Descrição']:
            if not isinstance(values[h], str) or missing(values[h]):
                raise ValueError(f'{name}, linha {row}: {h} deve ser texto preenchido.')
        # Não corrigir nem unir códigos de propostas: a coluna é a autoridade para filtros.
        proposal = None if missing(values['Proposta']) else str(values['Proposta']).strip()
        raw_link = values['Post - Link']
        if raw_link is not None and not isinstance(raw_link, str):
            raw_link = str(raw_link)
        post_date = iso_date(values['Data'], f'{name}, linha {row}')
        identity = json.dumps([post_date, values['Rede'], raw_link, values['Post - Descrição']], ensure_ascii=False)
        record_id = hashlib.sha256(identity.encode()).hexdigest()[:16]
        if record_id in seen:
            raise ValueError(f'{name}, linha {row}: identidade de publicação repetida; revisar sem remover automaticamente.')
        seen.add(record_id)
        places, geography = classify_geography(values['Post - Descrição'], dictionary)
        records.append({
            'id': record_id, 'sourceSheet': name, 'sourceRow': row, 'date': post_date,
            'network': {'Youtube':'YouTube', 'Rede X':'X'}.get(values['Rede'].strip(), values['Rede'].strip()),
            'originalNetwork': values['Rede'], 'format': values['Rede Local Post'].strip(),
            'description': values['Post - Descrição'], 'url': safe_url(values['Post - Link']),
            'rawLink': raw_link, 'proposal': proposal,
            'places': places, 'geography': geography,
            **{key:metric(values[h], f'{name}, linha {row}, {h}') for h,key in METRICS.items()}
        })
    return records, blank_rows

def quality(records):
    metrics = {}
    for key in METRICS.values():
        numbers = [r[key] for r in records if r[key] is not None]
        threshold, outliers = None, []
        if len(numbers) >= 4:
            q1, _, q3 = statistics.quantiles(numbers, method='inclusive')
            threshold = q3 + 1.5 * (q3-q1)
            outliers = [r['sourceRow'] for r in records if r[key] is not None and r[key] > threshold]
        metrics[key] = {'total':sum(numbers) if numbers else None,'known':len(numbers),'missing':len(records)-len(numbers),'outlierThreshold':threshold,'outlierRows':outliers}
    return {
        'records': len(records), 'metrics': metrics,
        'missingProposal':sum(r['proposal'] is None for r in records),
        'invalidLinks':sum(r['url'] is None for r in records),
        'withoutPlace':sum(not r['places'] for r in records),
        'withoutState':sum(not r['geography']['uf'] for r in records),
        'states':dict(sorted(Counter(r['geography']['uf'] for r in records if r['geography']['uf']).items())),
        'geographyStatuses':dict(Counter(r['geography']['status'] for r in records)),
        'multipleStatesMentioned':sum(len({m['uf'] for m in r['geography']['mentions']}) > 1 for r in records),
        'networks':dict(Counter(r['network'] for r in records)),
        'completeInteractions':sum(all(r[k] is not None for k in ['likes','comments','shares']) for r in records),
        'proposalTextMismatches': [{'row':r['sourceRow'],'column':r['proposal'],'text':sorted(set(re.findall(r'\b(?:PLP|PEC|PL)\s+\d+/\d{3,4}\b',r['description'])))} for r in records if r['proposal'] and re.search(r'\b(?:PLP|PEC|PL)\s+\d+/\d{3,4}\b', r['description']) and r['proposal'] not in re.findall(r'\b(?:PLP|PEC|PL)\s+\d+/\d{3,4}\b',r['description'])]
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', help='Caminho alternativo do XLSX')
    args = parser.parse_args()
    config = json.loads((ROOT/'data/config/source.json').read_text(encoding='utf-8'))
    source = resolve_source(config, args.source, ROOT)
    dictionary = json.loads((ROOT/config['places']).read_text(encoding='utf-8'))
    source_bytes = source.read_bytes()
    workbook = openpyxl.load_workbook(BytesIO(source_bytes), data_only=False)
    analytics_sheet, news_sheet = source_sheets(workbook)
    records, blanks = read_sheet(workbook, analytics_sheet, dictionary)
    news_records, news_blanks = read_sheet(workbook, news_sheet, dictionary)
    if not records:
        raise ValueError('A primeira aba não contém publicações. O JSON anterior foi preservado.')
    news = []
    for record in news_records:
        flat = ' '.join(record['description'].split())
        first_sentence = re.split(r'(?<=[.!?])\s+', flat, maxsplit=1)[0]
        title = text_excerpt(first_sentence, 145)
        summary_text = flat[len(first_sentence):].strip() if len(first_sentence)<len(flat) else ''
        news.append({**record, 'title':title, 'summary':text_excerpt(summary_text, 300), 'category':record['proposal'], 'image':None, 'imageAlt':'', 'featured':False, 'origin':'Planilha · '+news_sheet})
    report = quality(records)
    report['newsInBase'] = sum(n['id'] in {r['id'] for r in records} for n in news)
    report['ignoredBlankRows'] = {analytics_sheet:blanks, news_sheet:news_blanks}
    report['newsQuality'] = quality(news_records)
    dates = sorted(r['date'] for r in records)
    data = {'schemaVersion':1, 'meta':{'sourceFile':source.name,'sourceSha256':hashlib.sha256(source_bytes).hexdigest(),'importedAt':datetime.now(timezone.utc).isoformat(),'dateStart':dates[0],'dateEnd':dates[-1],'metricCollectionDate':None,
            'sourceSheets':{'records':{'position':1,'name':analytics_sheet},'news':{'position':2,'name':news_sheet}}}, 'quality':report, 'records':records, 'news':news}
    # Preserva os mesmos bytes usados na importação, sem escrever na fonte externa.
    snapshot = (ROOT/config['workbook']).resolve()
    if source != snapshot and snapshot.is_relative_to(ROOT):
        snapshot.parent.mkdir(parents=True, exist_ok=True)
        snapshot_temp = snapshot.with_suffix(snapshot.suffix+'.tmp')
        snapshot_temp.write_bytes(source_bytes)
        snapshot_temp.replace(snapshot)
    output = ROOT/config['output']
    output.parent.mkdir(parents=True,exist_ok=True)
    temporary = output.with_suffix('.tmp')
    temporary.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')
    temporary.replace(output)
    (ROOT/'data/quality-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    write_geography_audit(ROOT/'data/geography-audit.csv', records+news_records)
    print(f'Importação concluída: {len(records)} publicações, {len(news)} notícias. Visualizações informadas: {report["metrics"]["views"]["total"]}.')

if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError) as error:
        raise SystemExit(f'Importação interrompida: {error}')
