"""Classificação auditável pela primeira referência geográfica da descrição.

Não infere o local de um evento. Referências posteriores ficam disponíveis para
conferência, mas cada publicação é atribuída a no máximo uma UF.
"""
from pathlib import Path
import json
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
STATES = json.loads((ROOT/'data/geography/states.json').read_text(encoding='utf-8'))
STATE_NAMES = {s['uf']: s['name'] for s in STATES}
PARTIES = r'republicanos|avante|solidariedade|cidadania|podemos|uniao(?: brasil)?|progressistas|democratas|pt|pl|pp|psb|psd|psol|pdt|psdb|mdb|pmdb|pv|ptb|psc|ptc|pmb|pstu|pcb|pco|novo|rede|mobiliza|agir|prtb|pcdob'
PARTY_UF = re.compile(r'(?<!\w)(?:'+PARTIES+r')\s*[-–—/]\s*([a-z]{2})(?!\w)', re.I)
DEPUTY_UF = re.compile(r'\b(?:deputad[oa]|dep\.)[^\n.!?;:]{0,90}?\(\s*([a-z]{2})\s*\)', re.I)
DEMONYMS = {'capixaba':'ES', 'capixabas':'ES'}


def normalize(text):
    """Normalização com mapa para posições exatas no texto original (inclusive emoji)."""
    chars, offsets = [], []
    for index, char in enumerate(text):
        for folded in unicodedata.normalize('NFD', char.casefold()):
            if unicodedata.category(folded) != 'Mn':
                chars.append(folded)
                offsets.append(index)
    return ''.join(chars), offsets


def classify_geography(text, dictionary):
    normalized, offsets = normalize(text)
    excluded, ignored = [], []

    def original_span(start, end):
        return offsets[start], offsets[end-1]+1

    # Nomes de perfis e URLs não são menções geográficas do conteúdo.
    for match in re.finditer(r'(?<!\w)@[\w.]+|(?:https?://|www\.)\S+|\b[\w.-]+\.(?:com|br|be)/\S*', normalized):
        excluded.append(match.span())
    for pattern in (PARTY_UF, DEPUTY_UF):
        for match in pattern.finditer(normalized):
            if pattern is DEPUTY_UF and re.search(r'\b(?:em|no|na|para|pelo|pela)\b', match.group()):
                continue
            uf = match.group(1).upper()
            if uf not in STATE_NAMES:
                continue
            excluded.append(match.span())
            start, end = original_span(*match.span())
            ignored.append({'uf':uf, 'text':text[start:end], 'start':start, 'end':end,
                            'reason':'Identificação partidária ou UF de parlamentar'})
    # Da Vitoria é sobrenome de deputado, não a cidade de Vitória.
    for match in re.finditer(r'\bda vitoria\b', normalized):
        excluded.append(match.span())

    candidates = []

    def add(match, uf, kind, city=None, region=None):
        if any(match.start() < end and match.end() > start for start, end in excluded):
            return
        start, end = original_span(*match.span())
        candidates.append({'uf':uf, 'state':STATE_NAMES[uf], 'kind':kind,
                           'city':city, 'region':region, 'text':text[start:end],
                           'start':start, 'end':end})

    for place in dictionary:
        for alias in place['aliases']:
            folded = normalize(alias)[0]
            for match in re.finditer(r'(?<!\w)'+re.escape(folded)+r'(?!\w)', normalized):
                # "estado de São Paulo" não comprova menção à capital.
                if place['city'] in ('São Paulo', 'Rio de Janeiro') and re.search(r'estado (?:de|do)\s*$', normalized[:match.start()]):
                    continue
                # Vitória também é palavra comum; exigir uso como localidade.
                if place['city'] == 'Vitória' and not (
                    re.search(r'(?:\bem|\ba|\ba cidade de|\bpara|\bà|\bde)\s*$', normalized[:match.start()])
                    or re.match(r'\s*[/(-]?\s*es\b', normalized[match.end():])
                ):
                    continue
                add(match, place['uf'], 'city', place['city'], place['region'])
    for state in STATES:
        name = normalize(state['name'])[0]
        for match in re.finditer(r'(?<!\w)'+re.escape(name)+r'(?!\w)', normalized):
            start, end = original_span(*match.span())
            if state['uf'] == 'PA' and 'á' not in text[start:end].lower() and not re.search(r'\b(?:estado do|no|do)\s*$', normalized[:match.start()]):
                continue
            # Impede reconhecer Mato Grosso dentro de Mato Grosso do Sul.
            if state['uf'] == 'MT' and re.match(r'\s+do sul\b', normalized[match.end():]):
                continue
            add(match, state['uf'], 'state')
        for match in re.finditer(r'(?<!\w)'+state['uf'].lower()+r'(?!\w)', normalized):
            start, end = original_span(*match.span())
            # SE, TO, PA etc. só valem como siglas, nunca como palavras minúsculas.
            if text[start:end] != state['uf']:
                continue
            if state['uf'] in ('SE', 'TO', 'PA', 'AM', 'AC') and not (
                re.search(r'(?:\b(?:em|no|na|do|da|de|a|ao|estado)\s+|[/(-]\s*)$', normalized[:match.start()])
                or re.match(r'\s*[)/]', normalized[match.end():])
            ):
                continue
            add(match, state['uf'], 'uf')
    # Alias regional presente na base; não confundir "Minas" em "Minas Gerais".
    for match in re.finditer(r'\bminas\b(?!\s+gerais)', normalized):
        if re.match(r'\s+recebe\b', normalized[match.end():]) or re.search(r'\b(?:em|de)\s*$', normalized[:match.start()]):
            add(match, 'MG', 'state_alias')
    for alias, uf in DEMONYMS.items():
        for match in re.finditer(r'\b'+alias+r'\b', normalized):
            add(match, uf, 'demonym')

    # Ordem do texto, nunca ordem do dicionário. Em empate, nome mais longo.
    candidates.sort(key=lambda item:(item['start'], -(item['end']-item['start']), item['kind'] != 'city'))
    mentions = []
    for candidate in candidates:
        if any(candidate['start'] < item['end'] and candidate['end'] > item['start'] for item in mentions):
            continue
        mentions.append(candidate)
    places, seen = [], set()
    for item in mentions:
        key = (item['city'], item['uf'])
        if item['city'] and key not in seen:
            seen.add(key)
            places.append({k:item[k] for k in ('city','uf','region')})
    first = mentions[0] if mentions else None
    return places, {
        'rule':'first-geographic-mention-v1',
        'uf':first['uf'] if first else None,
        'state':first['state'] if first else None,
        'status':'classified' if first else ('political_only' if ignored else 'no_location'),
        'evidence':first,
        'mentions':mentions,
        'ignoredPoliticalMentions':ignored,
    }
