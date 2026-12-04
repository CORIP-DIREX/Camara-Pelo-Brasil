"""Conferência independente dos indicadores e de cada linha XLSX → JSON."""
from pathlib import Path
import json
import hashlib
import openpyxl

root=Path(__file__).resolve().parents[1]
config=json.loads((root/'data/config/source.json').read_text(encoding='utf-8'))
source=root/config['workbook']
data=json.loads((root/config['output']).read_text(encoding='utf-8'))
assert data['meta']['sourceSha256']==hashlib.sha256(source.read_bytes()).hexdigest(),'A fonte foi trocada sem atualizar o JSON.'
workbook=openpyxl.load_workbook(source,data_only=False)
for name,target in [(config['analyticsSheet'],'records'),(config['newsSheet'],'news')]:
    sheet=workbook[name];headers=[c.value for c in sheet[1]]
    original=[(i,dict(zip(headers,row))) for i,row in enumerate(sheet.iter_rows(min_row=2,values_only=True),2) if any(v is not None for v in row)]
    assert len(original)==len(data[target])
    for (i,row),record in zip(original,data[target]):
        assert record['sourceRow']==i
        assert record['description']==row['Post - Descrição']
        assert record['originalNetwork']==row['Rede']
        for column,key in [('Visualização','views'),('Curtida','likes'),('Comentário','comments'),('Compartilhamento','shares')]:
            raw=row[column]
            expected=None if raw is None or (isinstance(raw,str) and raw.strip() in ('','-')) else raw
            assert record[key]==expected,(name,i,column,record[key],expected)
        raw_proposal=row['Proposta']
        assert record['proposal']==(None if raw_proposal in (None,'','-') else raw_proposal.strip())
    for column,key in [('Visualização','views'),('Curtida','likes'),('Comentário','comments'),('Compartilhamento','shares')]:
        expected=sum(row[column] for _,row in original if isinstance(row[column],(int,float)))
        actual=sum(r[key] for r in data[target] if r[key] is not None)
        assert actual==expected,(name,column,expected,actual)
    print(f'{name}: {len(original)} linhas reconciliadas, textos e quatro métricas preservados.')
print('SHA-256 da planilha original conferido. Nenhuma alteração da fonte.')
