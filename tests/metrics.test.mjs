import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {overview,filterRecords,byNetwork,byCity,monthSeries,EMPTY_FILTERS,UNKNOWN,topPost} from '../src/data/metrics.js';
const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));

test('registros únicos; notícias nunca entram implicitamente nos totais',()=>{
  assert.equal(new Set(data.records.map(r=>r.id)).size,data.records.length);
  assert.equal(overview(data.records).count,data.quality.records);
  assert.equal(overview(data.records).views.value,data.quality.metrics.views.total);
});
test('partições por rede e mês reconciliam com o total',()=>{
  const summary=overview(data.records),networks=byNetwork(data.records);
  assert.equal(networks.reduce((n,r)=>n+r.count,0),summary.count);
  assert.equal(networks.reduce((n,r)=>n+(r.value??0),0),summary.views.value);
  assert.equal(monthSeries(data.records,data.meta.dateStart,data.meta.dateEnd).reduce((n,m)=>n+m.count,0),summary.count);
  for (const name of new Set(data.records.map(r=>r.network))) assert.deepEqual(filterRecords(data.records,{...EMPTY_FILTERS,network:name}),data.records.filter(r=>r.network===name));
});
test('ausência de visualização não se transforma em zero',()=>{
  const rows=[{network:'Rede de teste',views:null,likes:null,comments:null,shares:null,places:[]}];
  assert.equal(overview(rows).views.value,null);
  assert.equal(overview(rows).interactions,null);
  assert.equal(byNetwork(rows)[0].value,null);
  assert.equal(topPost(rows),null);
  rows[0].views=0;rows[0].shares=0;
  assert.equal(overview(rows).views.value,0);assert.equal(overview(rows).interactions,0);
});
test('filtros combinados e seleções vazias mantêm contagem correta',()=>{
  for(const row of data.records) {
    const filter={period:row.date.slice(0,7),network:row.network,city:row.places[0]?.city||UNKNOWN,proposal:row.proposal||UNKNOWN};
    const result=filterRecords(data.records,filter);
    assert.ok(result.some(r=>r.id===row.id));
    assert.ok(result.every(r=>r.network===row.network && r.date.startsWith(filter.period) && r.proposal===row.proposal));
  }
  assert.equal(filterRecords(data.records,{...EMPTY_FILTERS,network:'Rede inexistente apenas para teste'}).length,0);
  assert.equal(overview([]).count,0);
});
test('uma publicação pode contar em duas cidades, mas apenas uma vez no indicador',()=>{
  const row={views:10,likes:0,comments:0,shares:0,network:'Teste',places:[{city:'A',uf:'AA',region:'Teste'},{city:'B',uf:'BB',region:'Teste'}]};
  assert.equal(overview([row]).count,1);assert.equal(overview([row]).located,1);
  assert.equal(byCity([row]).reduce((n,c)=>n+c.count,0),2);
});
test('meses sem registros são preservados na série',()=>{
  assert.deepEqual(monthSeries([{date:'2026-01-02'},{date:'2026-03-01'}],'2026-01','2026-03').map(r=>r.count),[1,0,1]);
});
test('totais da entrega inicial conferem com controles independentes',t=>{
  if(data.meta.sourceSha256!== 'f0529426f4caf3fab93029a47a280420acdda29cdfec0180af2ca60234772c75')return t.skip('Fonte atualizada: os controles históricos pertencem à planilha inicial.');
  const summary=overview(data.records);
  assert.equal(summary.count,127);assert.equal(summary.views.value,145320);assert.equal(summary.interactions,1970);
  assert.equal(summary.likes.value,1069);assert.equal(summary.comments.value,634);assert.equal(summary.shares.value,267);
  assert.equal(summary.completeInteractions,87);assert.equal(summary.located,100);
  assert.equal(byCity(data.records)[0].city,'Porto Alegre');assert.equal(byCity(data.records)[0].count,27);
  assert.equal(filterRecords(data.records,{...EMPTY_FILTERS,proposal:'PLP 10/2021'}).length,1);
  assert.equal(data.news.length,6);assert.equal(data.quality.newsInBase,6);
});
