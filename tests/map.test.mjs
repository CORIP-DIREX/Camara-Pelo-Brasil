import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {byState,filterRecords,EMPTY_FILTERS} from '../src/data/metrics.js';
import {brazilStates} from '../src/data/brazil-states.js';
import {brazilMap,stateFill,engagementColors} from '../src/charts/brazil-map.js';
const data=JSON.parse(await readFile(new URL('../public/data/dashboard.json',import.meta.url),'utf8'));
const row=(places,metrics={likes:2,comments:3,shares:5})=>({network:'Teste',places,...metrics});

test('uma postagem com duas cidades da mesma UF conta apenas uma vez no mapa',()=>{
  const grouped=byState([row([{city:'A',uf:'SP'},{city:'B',uf:'SP'}])]);
  assert.equal(grouped.length,1);assert.equal(grouped[0].count,1);assert.equal(grouped[0].engagement,10);
});
test('postagens com duas UFs são associadas a ambas e sem cidade não recebem UF',()=>{
  const grouped=byState([row([{uf:'SP'},{uf:'RJ'}]),row([])]);
  assert.equal(grouped.length,2);
  for(const item of grouped){assert.equal(item.count,1);assert.equal(item.engagement,10);}
});
test('engajamento ausente, parcial e zero permanecem diferentes',()=>{
  const grouped=byState([
    row([{uf:'SP'}],{likes:null,comments:null,shares:null}),
    row([{uf:'RJ'}],{likes:0,comments:0,shares:0}),
    row([{uf:'RS'}],{likes:4,comments:null,shares:2})
  ]);
  const sp=grouped.find(item=>item.uf==='SP'),rj=grouped.find(item=>item.uf==='RJ'),rs=grouped.find(item=>item.uf==='RS');
  assert.equal(sp.engagement,null);assert.equal(sp.known,0);
  assert.equal(rj.engagement,0);assert.equal(rj.complete,1);
  assert.equal(rs.engagement,6);assert.equal(rs.known,1);assert.equal(rs.complete,0);
  assert.notEqual(stateFill(sp,10),stateFill(rj,10));
  assert.notEqual(stateFill(undefined,10),stateFill(rj,10));
});
test('os valores de cada UF reconciliam com as postagens filtradas',()=>{
  const records=filterRecords(data.records,{...EMPTY_FILTERS,network:'Instagram'});
  for(const item of byState(records)) {
    const selected=records.filter(record=>record.places.some(place=>place.uf===item.uf));
    const values=selected.flatMap(record=>[record.likes,record.comments,record.shares]).filter(value=>value!==null);
    assert.equal(item.count,selected.length);
    assert.equal(item.engagement,values.length?values.reduce((sum,value)=>sum+value,0):null);
  }
});
test('o mapa contém 27 UFs válidas e uma escala crescente de engajamento',()=>{
  assert.equal(brazilStates.length,27);assert.equal(new Set(brazilStates.map(state=>state.uf)).size,27);
  for(const state of brazilStates){assert.ok(Number.isFinite(state.x)&&Number.isFinite(state.y));assert.ok(!state.d.includes('NaN'));}
  assert.equal(stateFill({count:1,engagement:0},100),engagementColors[0]);
  assert.equal(stateFill({count:1,engagement:100},100),engagementColors.at(-1));
  const html=brazilMap(data.records);
  assert.equal((html.match(/class="map-state"/g)||[]).length,27);
  assert.ok(html.includes('data-map-detail="RS"'));
  assert.ok(html.includes('Postagens'));assert.ok(html.includes('Engajamento'));
});
