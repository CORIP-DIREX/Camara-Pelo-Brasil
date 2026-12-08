import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {byState,filterRecords,EMPTY_FILTERS} from '../src/data/metrics.js';
import {stateChart} from '../src/charts/states.js';
import {renderDashboard} from '../src/pages/dashboard.js';

const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));

test('o gráfico mostra as 27 UFs, sem duplicar publicações e com destaque para a seleção',()=>{
  const rows=filterRecords(data.records,{...EMPTY_FILTERS,network:'Instagram'});
  const chart=stateChart(rows,{selectedUf:'AM'});
  assert.equal((chart.match(/class="state-bar"/g)||[]).length,27);
  assert.match(chart,/data-state-uf="AM" aria-pressed="true"/);
  assert.match(chart,/data-state-uf="AC" aria-pressed="false"/);
  assert.equal(byState(rows).reduce((sum,item)=>sum+item.count,0),rows.filter(row=>row.geography.uf).length);
  assert.ok(chart.includes('data-map-clear'));
});

test('legenda antecede o mapa; barras, mapa e ranking usam a mesma UF',()=>{
  const html=renderDashboard(data,{filters:{...EMPTY_FILTERS},page:1,order:'date',mapUf:'AM'});
  const legend=html.indexOf('class="map-guide-panel map-top-legend"');
  const canvas=html.indexOf('class="map-canvas"');
  const chart=html.indexOf('class="states-chart"');
  const ranking=html.indexOf('<aside class="territory-sidebar"');
  assert.ok(legend>0&&legend<canvas&&canvas<chart&&chart<ranking);
  assert.match(html,/data-state-uf="AM" aria-pressed="true"/);
  assert.match(html,/data-map-uf="AM" tabindex="0" role="button" aria-pressed="true"/);
  assert.ok(html.slice(ranking).includes('Amazonas (AM)'));
});
