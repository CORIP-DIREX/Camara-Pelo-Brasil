import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderDashboard} from '../src/pages/dashboard.js';
import {EMPTY_FILTERS} from '../src/data/metrics.js';
const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));
const render=filters=>renderDashboard(data,{filters:{...EMPTY_FILTERS,...filters},page:1,order:'date'});

test('filtrar uma rede atualiza os totais e mantém as outras redes disponíveis no gráfico',()=>{
  const selected='Instagram',html=render({network:selected});
  const expected=data.records.filter(row=>row.network===selected);
  assert.ok(html.includes(`data-testid="publications">${expected.length}</strong>`));
  assert.equal((html.match(/data-chart-filter="network"/g)||[]).length,new Set(data.records.map(row=>row.network)).size);
  assert.match(html,/id="chart-network-Instagram" aria-pressed="true"/);
  assert.ok(html.includes('data-clear-filter="network"'));
});
test('mês e rede combinados preservam a comparação mensal e os indicadores da seleção',()=>{
  const sample=data.records.find(row=>row.network==='Instagram'),period=sample.date.slice(0,7);
  const html=render({network:sample.network,period});
  const expected=data.records.filter(row=>row.network===sample.network&&row.date.startsWith(period));
  assert.ok(html.includes(`data-testid="publications">${expected.length}</strong>`));
  const first=new Date(data.meta.dateStart),last=new Date(data.meta.dateEnd);
  const months=(last.getUTCFullYear()-first.getUTCFullYear())*12+last.getUTCMonth()-first.getUTCMonth()+1;
  assert.equal((html.match(/class="month-column chart-choice" data-chart-filter="period"/g)||[]).length,months);
  assert.ok((html.match(/class="trend-point" role="button"/g)||[]).length>0);
  assert.ok(html.includes(`id="chart-month-${period}" aria-pressed="true"`));
  assert.ok(html.includes('data-clear-filter="period"'));
});
test('uma seleção vazia permite remover os filtros e não exibe números anteriores',()=>{
  const html=render({network:'Rede inexistente'});
  assert.ok(html.includes('Nenhuma publicação nesta seleção'));
  assert.ok(html.includes('data-clear-filter="network"'));
  assert.ok(!html.includes('data-testid="publications"'));
});
