import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {overview,byNetwork,EMPTY_FILTERS,sortRecords} from '../src/data/metrics.js';
import {selectNews} from '../src/data/news.js';
import {renderNews,newsFilterBar} from '../src/pages/news.js';
import {renderDashboard} from '../src/pages/dashboard.js';
import {loadData,validateData} from '../src/services/data.js';
const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));
const state=filters=>({filters:{...EMPTY_FILTERS,...filters},search:'',order:'engagement',page:1});
const format=value=>new Intl.NumberFormat('pt-BR').format(value);
const row=(id,values={})=>({id,date:'2026-01-01',network:'Instagram',format:'Feed',description:'Menção ao Câmara pelo Brasil',title:'Menção ao Programa',places:[],proposal:null,views:0,likes:0,comments:0,shares:0,...values});

test('cada visão usa exclusivamente suas publicações e as mesmas fórmulas de contagem e soma',()=>{
  const direct=overview(data.records),indirect=overview(data.news);
  assert.equal(direct.count,data.quality.records);
  assert.equal(indirect.count,data.quality.newsQuality.records);
  assert.equal(indirect.views.value,data.quality.newsQuality.metrics.views.total);
  assert.equal(indirect.interactions,['likes','comments','shares'].reduce((total,key)=>total+(data.quality.newsQuality.metrics[key].total??0),0));
  const directHtml=renderDashboard(data,{filters:{...EMPTY_FILTERS},page:1,order:'date'});
  const indirectHtml=renderNews(data.news,state());
  for(const [key,value] of [['publications',indirect.count],['views',indirect.views.value],['interactions',indirect.interactions]])assert.ok(indirectHtml.includes(`data-testid="indirect-${key}">${format(value)}</strong>`));
  assert.ok(directHtml.includes(`data-testid="publications">${format(direct.count)}</strong>`));
  assert.ok(directHtml.includes('Do Programa · Publicações diretas'));
  assert.ok(!indirectHtml.includes('data-testid="publications"'));
});

test('textos iguais são duas publicações e têm suas próprias interações no panorama indireto',()=>{
  const rows=[row('a',{likes:10,comments:2,shares:1}),row('b',{network:'Facebook',likes:3,comments:1,shares:0})];
  const selection=selectNews(rows,state());
  assert.equal(selection.records.length,2);
  assert.equal(overview(selection.records).interactions,17);
  const html=renderNews(rows,state());
  assert.ok(html.includes('data-testid="indirect-publications">2</strong>'));
  assert.ok(html.includes('data-testid="indirect-interactions">17</strong>'));
  assert.equal((html.match(/class="post-row"/g)||[]).length,2);
});

test('filtros e busca da repercussão atualizam indicadores, rede e lista sem alterar a fonte direta',()=>{
  const sample=data.news.find(record=>record.network==='Instagram');
  const filters={network:[sample.network],period:[sample.date.slice(0,7)]};
  const current=state(filters),expected=data.news.filter(record=>record.network===sample.network&&record.date.startsWith(filters.period[0]));
  const before=JSON.stringify(data.records);
  const html=renderNews(data.news,current),summary=overview(expected);
  assert.ok(html.includes(`data-testid="indirect-publications">${format(expected.length)}</strong>`));
  assert.ok(html.includes(`data-testid="indirect-interactions">${format(summary.interactions)}</strong>`));
  assert.match(html,/id="news-chart-network-Instagram" aria-pressed="true"/);
  assert.ok(html.includes(`id="news-chart-month-${filters.period[0]}" aria-pressed="true"`));
  assert.ok(html.includes('data-chart-scope="indirect"'));
  assert.ok(!html.includes('id="chart-network-Instagram"'));
  assert.equal(JSON.stringify(data.records),before);
  const search=selectNews([row('a',{description:'Saúde na cidade'}),row('b',{description:'Educação'})],{...state(),search:'saude'});
  assert.deepEqual(search.records.map(record=>record.id),['a']);
});

test('a distribuição de interações por rede reconcilia com o total e preserva ausências e zero',()=>{
  assert.equal(byNetwork(data.news,'interactions').reduce((total,network)=>total+(network.value??0),0),overview(data.news).interactions);
  const rows=[row('missing',{network:'Ausente',likes:null,comments:null,shares:null}),row('zero',{network:'Zero'}),row('partial',{network:'Parcial',likes:4,comments:null,shares:2})];
  const groups=byNetwork(rows,'interactions');
  assert.equal(groups.find(group=>group.name==='Ausente').value,null);
  assert.equal(groups.find(group=>group.name==='Zero').value,0);
  assert.equal(groups.find(group=>group.name==='Parcial').value,6);
  assert.equal(overview(rows).completeInteractions,1);
  const html=renderNews(rows,state());
  assert.ok(html.includes('data-testid="indirect-interactions">6</strong>'));
});

test('lista indireta inicia pelas maiores interações e campos de filtro têm identificadores próprios',()=>{
  const rows=[row('views',{views:10000,likes:1}),row('engagement',{views:1,likes:10})];
  assert.deepEqual(selectNews(rows,state()).records.map(record=>record.id),['engagement','views']);
  assert.deepEqual(sortRecords(rows,'views').map(record=>record.id),['views','engagement']);
  const html=renderNews(rows,state());
  assert.ok(html.indexOf('data-post="engagement"')<html.indexOf('data-post="views"'));
  assert.ok(html.includes('id="news-next-page"'));
  const filters=newsFilterBar(rows,state());
  assert.ok(filters.includes('id="news-filter-network"'));
  assert.equal((filters.match(/ multiple hidden/g)||[]).length,4);
  const empty=renderNews(rows,state({network:['Rede ausente']}));
  assert.ok(empty.includes('Nenhuma publicação indireta nesta seleção'));
  assert.ok(!empty.includes('data-testid="indirect-interactions"'));
});

test('cada visão aceita uma mesma identidade em abas distintas e rejeita repetição dentro da aba',()=>{
  const record=row('same');
  const fixture={schemaVersion:1,meta:{dateStart:'2026-01-01',dateEnd:'2026-01-01'},records:[record],news:[record]};
  assert.equal(validateData(fixture),fixture);
  assert.throws(()=>validateData({...fixture,news:[record,record]}),/mesma visão/);
});

test('carregamento preserva as duas abas da planilha como autoridade dos indicadores',async t=>{
  const originalFetch=globalThis.fetch,requests=[];
  t.after(()=>{globalThis.fetch=originalFetch;});
  globalThis.fetch=async url=>{requests.push(url);return {ok:true,json:async()=>url==='./config.json'?{dataUrl:'./source.json',newsUrl:'./legacy-editorial.json'}:data};};
  const loaded=await loadData();
  assert.equal(loaded.news,data.news);
  assert.deepEqual(requests,['./config.json','./source.json']);
});
