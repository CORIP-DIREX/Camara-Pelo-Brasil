import test from 'node:test';
import assert from 'node:assert/strict';
import {initScrollFilters} from '../src/components/scroll-filters.js';

function fixture() {
  const listeners=new Map();
  let frame,expanded=true,editing=false,top=200,collapses=0;
  const view={scrollY:0,addEventListener:(type,callback)=>listeners.set(type,callback),requestAnimationFrame:callback=>frame=callback,getComputedStyle:()=>({top:'14px'})};
  const dock={ownerDocument:{activeElement:null},querySelector:selector=>selector==='.select-control.is-open'?editing:null,getBoundingClientRect:()=>({top})};
  const reset=initScrollFilters({dock,view,isExpanded:()=>expanded,collapse:()=>{expanded=false;collapses++;}});
  return {
    scroll(y){view.scrollY=y;listeners.get('scroll')();frame();},
    arm(){listeners.get('wheel')();},
    stick(){top=14;},
    edit(value){editing=value;},
    open(){expanded=true;reset();},
    get expanded(){return expanded;},get collapses(){return collapses;}
  };
}
test('recolhe ao avançar com a barra fixa e não repete a ação enquanto fechada',()=>{
  const ui=fixture();ui.scroll(100);assert.equal(ui.expanded,true);
  ui.stick();ui.scroll(240);assert.equal(ui.expanded,false);
  ui.scroll(500);assert.equal(ui.collapses,1);
});
test('reabrir permite editar na posição atual; só outra rolagem para baixo recolhe',()=>{
  const ui=fixture();ui.stick();ui.scroll(250);ui.open();
  ui.scroll(340);assert.equal(ui.expanded,true);
  ui.scroll(200);assert.equal(ui.expanded,true);
  ui.arm();
  ui.scroll(250);assert.equal(ui.expanded,true);
  ui.scroll(280);assert.equal(ui.expanded,false);
});
test('mantém filtros abertos durante edição e reinicia a distância de rolagem',()=>{
  const ui=fixture();ui.stick();ui.edit(true);ui.scroll(500);
  assert.equal(ui.expanded,true);ui.edit(false);ui.scroll(520);
  assert.equal(ui.expanded,true);ui.scroll(600);assert.equal(ui.expanded,false);
});
