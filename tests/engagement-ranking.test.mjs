import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {postEngagement,mostEngagedPosts,filterRecords,EMPTY_FILTERS} from '../src/data/metrics.js';
import {engagementRanking} from '../src/components/engagement-ranking.js';
import {renderDashboard} from '../src/pages/dashboard.js';
const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));
const row=(id,metrics={})=>({id,date:'2026-06-01',network:'Instagram',description:'Texto da publicação',places:[],likes:null,comments:null,shares:null,views:0,...metrics});

test('o ranking usa curtidas, comentários e compartilhamentos, independentemente das visualizações',()=>{
  const rows=[row('views',{views:10000,likes:1}),row('engagement',{views:2,likes:3,comments:4,shares:5})];
  const ranked=mostEngagedPosts(rows);
  assert.equal(ranked[0].id,'engagement');assert.equal(ranked[0].engagement,12);
  assert.equal(ranked[1].engagement,1);assert.equal(rows[1].engagement,undefined);
});
test('métricas ausentes não são convertidas em zero e os empates têm ordem estável',()=>{
  const rows=[row('missing'),row('zero',{likes:0}),row('older',{likes:5,date:'2026-05-01'}),row('b',{likes:5}),row('a',{likes:5})];
  assert.equal(postEngagement(rows[0]),null);assert.equal(postEngagement(rows[1]),0);
  assert.deepEqual(mostEngagedPosts(rows).map(post=>post.id),['a','b','older','zero']);
  assert.equal(mostEngagedPosts(rows,2).length,2);
});
test('os cards mostram somente valor, rede e acesso à publicação, com links seguros',()=>{
  const html=engagementRanking([row('valid',{likes:12,url:'https://example.com/post/1'}),row('no-link',{likes:3,url:'javascript:alert(1)'})]);
  assert.equal((html.match(/class="engagement-card"/g)||[]).length,2);
  assert.ok(html.includes('>12</strong>'));assert.ok(html.includes('Instagram'));
  assert.ok(html.includes('href="https://example.com/post/1" target="_blank" rel="noopener noreferrer"'));
  assert.ok(html.includes('data-post="no-link"'));assert.ok(!html.includes('javascript:'));
  assert.ok(!html.includes('Texto da publicação'));
  for(const card of html.matchAll(/<article class="engagement-card">([\s\S]*?)<\/article>/g)) {
    assert.ok(card[1].includes('ranking-value'));assert.ok(card[1].includes('ranking-network'));assert.ok(card[1].includes('Abrir publicação'));
    assert.ok(!card[1].includes('<p'));assert.ok(!card[1].includes('<time'));
  }
});
test('mapa e ranking compartilham um único quadro, com legenda abaixo de ambos e os mesmos filtros',()=>{
  const filters={...EMPTY_FILTERS,network:'Facebook'},rows=filterRecords(data.records,filters);
  const html=renderDashboard(data,{filters,page:1,order:'date'});
  const sidebar=html.indexOf('<aside class="territory-sidebar"');
  const start=html.indexOf('<section class="panel geography-panel engagement-map"');
  const geography=html.slice(start,html.indexOf('<section class="panel publications-panel"'));
  assert.ok(start>=0);
  assert.equal((geography.match(/class="panel(?: [^"]+)?"/g)||[]).length,1);
  assert.ok(sidebar>html.indexOf('class="map-canvas"'));
  assert.ok(html.indexOf('class="map-legend"')>html.indexOf('class="map-canvas"'));
  assert.ok(html.indexOf('class="map-legend"')>html.indexOf('</aside>',sidebar));
  assert.ok(html.indexOf('class="map-readout"')>sidebar);
  assert.equal((html.match(/class="map-legend"/g)||[]).length,1);
  assert.equal((html.match(/class="map-readout"/g)||[]).length,1);
  assert.equal((html.match(/class="engagement-card"/g)||[]).length,5);
  assert.ok(!html.includes('class="highlight-panel"'));
  assert.ok(!html.includes('A publicação com mais visualizações informadas'));
  for(const card of html.matchAll(/<article class="engagement-card">([\s\S]*?)<\/article>/g))assert.ok(card[1].includes('Facebook'));
  for(const post of mostEngagedPosts(rows))assert.ok(html.includes(`aria-label="${new Intl.NumberFormat('pt-BR').format(post.engagement)} interações informadas"`));
});
