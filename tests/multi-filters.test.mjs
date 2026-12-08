import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {filterRecords,EMPTY_FILTERS,UNKNOWN,toggleFilterValue,overview,mostEngagedPosts} from '../src/data/metrics.js';
import {filterBar,filterChips} from '../src/components/filters.js';
import {renderDashboard} from '../src/pages/dashboard.js';
import {selectNews} from '../src/data/news.js';
const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));

test('várias opções usam união dentro de cada filtro e interseção entre filtros, sem duplicar registros',()=>{
  const a={id:'a',date:'2026-01-10',network:'Instagram',places:[{city:'A'},{city:'B'}],proposal:'P1'};
  const b={id:'b',date:'2026-02-10',network:'Facebook',places:[{city:'B'}],proposal:'P2'};
  const rows=[a,b,{...a,id:'c',date:'2026-03-10'},{...a,id:'d',network:'YouTube'},{...a,id:'e',places:[{city:'C'}]},{...a,id:'f',proposal:'P3'}];
  const filters={period:['2026-01','2026-02'],network:['Instagram','Facebook'],city:['A','B'],proposal:['P1','P2']};
  assert.deepEqual(filterRecords(rows,filters),[a,b]);
  assert.deepEqual(filterRecords(rows,EMPTY_FILTERS),rows);
});
test('cidades e propostas identificadas podem ser combinadas com os registros não informados',()=>{
  const rows=[{id:'known',date:'2026-01-01',network:'X',places:[{city:'A'}],proposal:'P'}, {id:'unknown',date:'2026-01-01',network:'X',places:[],proposal:''}, {id:'other',date:'2026-01-01',network:'X',places:[{city:'B'}],proposal:'Q'}];
  assert.deepEqual(filterRecords(rows,{...EMPTY_FILTERS,city:['A',UNKNOWN],proposal:['P',UNKNOWN]}).map(row=>row.id),['known','unknown']);
});
test('alternar uma escolha preserva as demais e não modifica o estado anterior',()=>{
  const values=['Instagram','Facebook'];
  assert.deepEqual(toggleFilterValue(values,'Instagram'),['Facebook']);
  assert.deepEqual(toggleFilterValue(values,'YouTube'),['Instagram','Facebook','YouTube']);
  assert.deepEqual(values,['Instagram','Facebook']);
  assert.deepEqual(toggleFilterValue('Instagram','Instagram'),[]);
});
test('caixas mantêm as opções marcadas e cada seleção pode ser removida separadamente',()=>{
  const filters={...EMPTY_FILTERS,network:['Instagram','Facebook']};
  const html=filterBar(data.records,filters),chips=filterChips(data.records,filters);
  assert.equal((html.match(/ multiple hidden/g)||[]).length,5);
  assert.match(html,/type="checkbox" data-select-choice value="Instagram" data-label="Instagram" checked/);
  assert.match(html,/type="checkbox" data-select-choice value="Facebook" data-label="Facebook" checked/);
  assert.equal((chips.match(/data-clear-filter="network"/g)||[]).length,2);
  assert.ok(chips.includes('data-clear-value="Instagram"'));assert.ok(chips.includes('data-clear-value="Facebook"'));
  const dockHtml=filterBar(data.records,filters,{inDock:true});
  assert.ok(dockHtml.includes('class="dock-filter-content"'));
  assert.ok(!dockHtml.includes('class="filter-panel"'));
});
test('indicadores, gráficos, mapa e ranking recebem a mesma seleção de várias redes',()=>{
  const filters={...EMPTY_FILTERS,network:['Instagram','Facebook']},rows=filterRecords(data.records,filters);
  const html=renderDashboard(data,{filters,page:1,order:'date'},{includeFilters:false});
  assert.ok(!html.includes('id="filter-network"'));
  assert.match(html,/id="chart-network-Instagram" aria-pressed="true"/);
  assert.match(html,/id="chart-network-Facebook" aria-pressed="true"/);
  assert.ok(html.includes(`data-testid="publications">${overview(rows).count}</strong>`));
  for(const post of mostEngagedPosts(rows))assert.ok(html.includes(`aria-label="${new Intl.NumberFormat('pt-BR').format(post.engagement)} interações informadas"`));
  assert.equal((html.match(/class="map-state"/g)||[]).length,27);
});
test('notícias aceitam várias redes e continuam combinando a busca',()=>{
  const rows=[{id:'a',network:'Instagram',date:'2026-01-01',title:'Saúde'}, {id:'b',network:'Facebook',date:'2026-01-02',title:'Saúde'}, {id:'c',network:'YouTube',date:'2026-01-03',title:'Saúde'}, {id:'d',network:'Facebook',date:'2026-01-04',title:'Educação'}];
  const result=selectNews(rows,{network:['Instagram','Facebook'],search:'saude',order:'newest'});
  assert.equal(result.publications,2);assert.deepEqual(result.groups.map(row=>row.id),['b','a']);
});
