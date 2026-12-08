"""Auditoria linha a linha, regenerada a cada importação da planilha."""
import csv


def write_geography_audit(path, records):
    headers = ['Aba','Linha','ID','Data','Rede','UF atribuída','Estado','Situação',
               'Primeira referência','Tipo de referência','Posição no texto (base 1)',
               'Demais UFs citadas','Referências políticas ignoradas','Descrição integral','Link']
    statuses = {'classified':'Classificada','no_location':'Sem referência geográfica',
                'political_only':'Somente partido/UF de parlamentar; UF em branco'}
    kinds = {'city':'Cidade','state':'Estado','uf':'Sigla da UF',
             'state_alias':'Nome abreviado do estado','demonym':'Gentílico'}

    def safe(value):
        text = '' if value is None else str(value)
        return "'"+text if text.startswith(('=', '+', '-', '@', '\t', '\r')) else text

    temporary=path.with_suffix('.tmp')
    with temporary.open('w',encoding='utf-8-sig',newline='') as output:
        writer=csv.writer(output,delimiter=';',quoting=csv.QUOTE_ALL)
        writer.writerow(headers)
        for record in records:
            geo=record['geography']
            evidence=geo['evidence'] or {}
            others=list(dict.fromkeys(m['uf'] for m in geo['mentions'] if m['uf']!=geo['uf']))
            writer.writerow(map(safe,[record['sourceSheet'],record['sourceRow'],record['id'],
                record['date'],record['network'],geo['uf'],geo['state'],statuses[geo['status']],
                evidence.get('text'),kinds.get(evidence.get('kind')),
                evidence['start']+1 if evidence else None, ' | '.join(others),
                ' | '.join(m['text'] for m in geo['ignoredPoliticalMentions']),
                record['description'],record['rawLink']]))
    temporary.replace(path)
