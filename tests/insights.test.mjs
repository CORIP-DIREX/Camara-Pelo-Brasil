import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {byFormat,monthlyViews,overview,filterRecords,EMPTY_FILTERS} from '../src/data/metrics.js';
import {interactionPanel,formatPanel,viewsPanel} from '../src/charts/insights.js';
import {renderDashboard} from '../src/pages/dashboard.js';
import {renderNews} from '../src/pages/news.js';

const row=(date,values={})=>({date,format:'Feed',network:'Instagram',places:[],views:null,likes:null,comments:null,shares:null,...values});
test('visualizações mensais preservam zero, ausência e meses sem publicações',()=>{
  const series=monthlyViews([row('2026-01-02',{views:0}),row('2026-01-03'),row('2026-03-01'),row('2026-04-01',{views:10}),row('2026-04-02',{views:7})]);
  assert.deepEqual(series.map(({key,count,value,known,missing})=>({key,count,value,known,missing})),[
    {key:'2026-01',count:2,value:0,known:1,missing:1},
    {key:'2026-02',count:0,value:null,known:0,missing:0},
    {key:'2026-03',count:1,value:null,known:0,missing:1},
    {key:'2026-04',count:2,value:17,known:2,missing:0}
  ]);
  assert.deepEqual(monthlyViews([]),[]);
});
test('cada publicação entra em um formato, incluindo formato ausente',()=>{
  const rows=[row('2026-01-01'),row('2026-01-02',{format:' Stories - Instagram '}),row('2026-01-03',{format:null}),row('2026-01-04',{format:''})];
  assert.deepEqual(byFormat(rows),[{name:'Não informado',count:2},{name:'Feed',count:1},{name:'Stories - Instagram',count:1}]);
  assert.equal(byFormat(rows).reduce((sum,item)=>sum+item.count,0),rows.length);
  assert.ok(!formatPanel([row('2026-01-01',{format:'<img onerror=alert(1)>'})]).includes('<img'));
});
test('rosca distingue soma parcial, zero e ausência, sem inventar percentuais',()=>{
  const partial=interactionPanel([row('2026-01-01',{likes:30,comments:10})]);
  assert.match(partial,/>75%<\/strong>/);assert.match(partial,/Soma parcial/);
  const empty=interactionPanel([row('2026-01-01')]),zero=interactionPanel([row('2026-01-01',{likes:0,comments:0,shares:0})]);
  assert.ok(empty.includes('Sem dados'));assert.ok(!empty.includes('conic-gradient'));
  assert.ok(zero.includes('<strong>0</strong>'));assert.ok(!zero.includes('Soma parcial'));
  for(const html of [partial,empty,zero])assert.doesNotMatch(html,/NaN|Infinity/);
});
test('linha não conecta lacunas e mantém tabela acessível para um único mês ou nenhuma métrica',()=>{
  const html=viewsPanel([row('2026-01-01',{views:5}),row('2026-03-01',{views:7})]);
  assert.equal((html.match(/class="trend-line"/g)||[]).length,2);
  assert.ok(html.includes('Sem publicações'));assert.ok(html.includes('<caption>'));
  assert.equal((viewsPanel([row('2026-01-01',{views:0})]).match(/class="trend-dot"/g)||[]).length,1);
  assert.ok(viewsPanel([row('2026-01-01')]).includes('Sem visualizações informadas'));
});
test('os novos gráficos das duas abas refletem apenas a seleção, conciliando com as métricas',async()=>{
  const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));
  for(const scope of ['direct','indirect']){
    const records=scope==='direct'?data.records:data.news;
    const sample=records[0],filters={...EMPTY_FILTERS,network:[sample.network],period:[sample.date.slice(0,7)]};
    const rows=filterRecords(records,filters),stats=overview(rows),state={filters,page:1,order:'date',search:''};
    const html=scope==='direct'?renderDashboard(data,state):renderNews(data.news,state);
    assert.ok(html.includes(interactionPanel(rows,{scope})));
    assert.ok(html.includes(formatPanel(rows,{comparisonRows:rows,selectedFormat:filters.format,scope})));
    assert.ok(html.includes(viewsPanel(rows,{comparisonRows:filterRecords(records,{...filters,period:[]}),selectedPeriod:filters.period,scope})));
    assert.equal(monthlyViews(rows).reduce((sum,item)=>sum+(item.value??0),0),stats.views.value??0);
    assert.equal(byFormat(rows).reduce((sum,item)=>sum+item.count,0),stats.count);
  }
});
test('formatos e pontos de visualização permitem filtrar sem perder as outras opções',()=>{
  const records=[row('2026-01-01',{format:'Feed',views:12}),row('2026-02-01',{format:'Stories - Instagram',views:8})];
  const selected=filterRecords(records,{...EMPTY_FILTERS,format:['Feed'],period:['2026-01']});
  const formats=formatPanel(selected,{comparisonRows:filterRecords(records,{...EMPTY_FILTERS,period:['2026-01']}),selectedFormat:['Feed']});
  assert.match(formats,/data-chart-filter="format"[^>]*data-chart-value="Feed"[^>]*aria-pressed="true"/);
  const trend=viewsPanel(selected,{comparisonRows:records,selectedPeriod:['2026-01']});
  assert.match(trend,/id="views-month-2026-01" aria-pressed="true"/);
  assert.match(trend,/id="views-month-2026-02" aria-pressed="false"/);
  assert.equal((trend.match(/class="trend-point"/g)||[]).length,2);
});
