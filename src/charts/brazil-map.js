import {brazilStates,mapViewBox} from '../data/brazil-states.js';
import {byState} from '../data/metrics.js';
import {escape as e,number as n} from '../utils/format.js';
import {scaledPixels} from '../utils/layout.js';

export const engagementColors=['var(--map-1)','var(--map-2)','var(--map-3)','var(--map-4)','var(--map-5)'];
export function stateFill(item,max) {
  if(!item?.count)return 'var(--map-empty)';
  if(item.engagement===null)return 'url(#map-missing-metrics)';
  return engagementColors[max>0?Math.min(4,Math.floor(item.engagement/max*5)):0];
}
const offsets={DF:[35,-13],ES:[30,-1],RJ:[23,18],SE:[38,13],AL:[45,1],PB:[40,0],RN:[30,-12],PE:[20,13]};
function details(state,item,compact=false) {
  const engagement=item.count ? n(item.engagement) : '—';
  return `<div class="map-detail-heading"><span class="map-uf">${state.uf}</span><strong>${e(state.name)}</strong></div><dl class="map-detail-values"><div><dt>Postagens</dt><dd>${n(item.count)}</dd></div><div><dt>Engajamento</dt><dd ${item.count&&item.engagement===null?'class="map-unavailable"':''}>${engagement}</dd></div></dl>${compact?'':`<p class="map-detail-caption">Curtidas + comentários + compartilhamentos informados.${item.count?` ${n(item.complete)} de ${n(item.count)} postagens com as três métricas completas.`:''}</p>`}`;
}
export function mapParts(records,{selectedUf=''}={}) {
  const items=byState(records),lookup=new Map(items.map(item=>[item.uf,item]));
  const max=Math.max(0,...items.map(item=>item.engagement??0));
  const [,,width,height]=mapViewBox.split(' ').map(Number);
  const shapes=brazilStates.map((state,index)=>{
    const selected=state.uf===selectedUf;
    const item=lookup.get(state.uf)||{count:0,engagement:null,complete:0};
    const fill=stateFill(item,max),offset=offsets[state.uf];
    const [x,y]=offset?[state.x+offset[0],state.y+offset[1]]:[state.x,state.y];
    const labelColor=!offset&&engagementColors.indexOf(fill)>=3?'var(--map-label-strong)':'var(--map-label)';
    const label=`${state.name} (${state.uf}): ${n(item.count)} postagens; ${item.count?n(item.engagement)+' interações informadas':'sem postagens identificadas'}.`;
    return `<g class="map-state${selected?' is-selected':''}" data-map-uf="${state.uf}" tabindex="${selectedUf?selected?'0':'-1':index===0?'0':'-1'}" role="button" aria-pressed="${selected}" aria-label="${e(label)}"><path class="map-state-shape" d="${state.d}" fill="${fill}" fill-rule="evenodd"/>${state.uf==='DF'?`<circle class="map-df-marker" cx="${state.x}" cy="${state.y}" r="5.5" fill="${fill}"/>`:''}${offset?`<path class="map-label-line" d="M${state.x},${state.y}L${x-9},${y}"/>`:''}<text class="map-state-label" x="${x}" y="${y}" fill="${labelColor}" text-anchor="middle" dominant-baseline="central">${state.uf}</text></g>`;
  }).join('');
  const templates=brazilStates.map(state=>{
    const item=lookup.get(state.uf)||{count:0,engagement:null,complete:0};
    return `<template data-map-detail="${state.uf}">${details(state,item)}</template><template data-map-tooltip="${state.uf}">${details(state,item,true)}</template>`;
  }).join('');
  const canvas=`<div class="map-canvas"><svg class="brazil-map" viewBox="0 0 ${width+50} ${height}" role="group" aria-labelledby="brazil-map-title brazil-map-description"><title id="brazil-map-title">Mapa do engajamento por unidade da federação</title><desc id="brazil-map-description">Tons mais escuros indicam um total maior de curtidas, comentários e compartilhamentos informados. Passe o mouse ou use as setas do teclado para consultar postagens e engajamento. Toque para fixar um estado.</desc><defs><pattern id="map-missing-metrics" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="var(--map-pattern-bg)"/><path d="M-1 1L1-1M0 7L7 0M6 8L8 6" stroke="var(--map-pattern-line)" stroke-width="1.5"/></pattern></defs>${shapes}</svg><div class="map-tooltip" role="tooltip" hidden></div></div>`;
  const legend=`<div class="map-legend"><div class="map-scale"><span>Engajamento informado</span>${max>0?`<div class="map-scale-bar" aria-label="Escala de zero a ${n(max)} interações">${engagementColors.map(color=>`<i style="background:${color}"></i>`).join('')}</div><div class="map-scale-values"><span>0</span><span>${n(max)} interações</span></div>`:`<p>${items.some(item=>item.engagement===0)?'Engajamento informado: 0.':'Sem valores de engajamento informados nesta seleção.'}</p>`}</div><div class="map-legend-missing"><span><i class="no-state-posts"></i>Sem postagens identificadas</span>${items.some(item=>item.engagement===null)?'<span><i class="no-state-metrics"></i>Engajamento não informado</span>':''}</div></div>`;
  const selected=brazilStates.find(state=>state.uf===selectedUf);
  const readout=`<div class="map-readout" aria-live="polite" aria-atomic="true">${selected?details(selected,lookup.get(selectedUf)||{count:0,engagement:null,complete:0}):'<p class="map-idle"><strong>Explore os estados</strong>Passe o mouse ou use as setas para consultar. Clique, toque ou pressione Enter para filtrar o ranking.</p>'}</div>`;
  const detailTemplates=`<template data-map-idle><p class="map-idle"><strong>Explore os estados</strong>Passe o mouse, use as setas do teclado ou toque no mapa para consultar os números.</p></template>${templates}`;
  return {canvas,legend,readout,templates:detailTemplates};
}

export function brazilMap(records) {
  const map=mapParts(records);
  return `<div class="engagement-map">${map.canvas}${map.legend}${map.readout}${map.templates}</div>`;
}

function show(root,state,event,tooltip=true) {
  root.querySelectorAll('.map-state').forEach(item=>item.classList.toggle('is-hovered',item===state));
  root.querySelectorAll('[data-state-uf]').forEach(item=>item.classList.toggle('is-hovered',item.dataset.stateUf===state.dataset.mapUf));
  root.querySelector('.map-readout').replaceChildren(root.querySelector(`[data-map-detail="${state.dataset.mapUf}"]`).content.cloneNode(true));
  const popup=root.querySelector('.map-tooltip');
  popup.replaceChildren(root.querySelector(`[data-map-tooltip="${state.dataset.mapUf}"]`).content.cloneNode(true));
  popup.hidden=!tooltip;
  if(tooltip)position(root,state,event);
}
function position(root,state,event) {
  const frame=root.querySelector('.map-canvas').getBoundingClientRect(),popup=root.querySelector('.map-tooltip'),rect=state.getBoundingClientRect();
  const x=event?.clientX||rect.left+rect.width/2,y=event?.clientY||rect.top+rect.height/2;
  const gap=scaledPixels(16),edge=scaledPixels(8);
  let left=x-frame.left+gap,top=y-frame.top+gap;
  if(left+popup.offsetWidth>frame.width-edge)left=x-frame.left-popup.offsetWidth-gap;
  if(top+popup.offsetHeight>frame.height-edge)top=y-frame.top-popup.offsetHeight-gap;
  popup.style.left=Math.max(edge,Math.min(frame.width-popup.offsetWidth-edge,left))+'px';
  popup.style.top=Math.max(edge,Math.min(frame.height-popup.offsetHeight-edge,top))+'px';
}
function restore(root) {
  const focused=root.contains(document.activeElement)?mapControl(document.activeElement)?.state:null;
  const state=root.querySelector(`[data-map-uf="${root.dataset.pinned||''}"]`)||focused;
  if(state){show(root,state,null,false);return;}
  root.querySelector('.map-tooltip').hidden=true;
  root.querySelectorAll('.map-state').forEach(item=>item.classList.remove('is-hovered'));
  root.querySelectorAll('[data-state-uf]').forEach(item=>item.classList.remove('is-hovered'));
  root.querySelector('.map-readout').replaceChildren(root.querySelector('[data-map-idle]').content.cloneNode(true));
}
function syncStateChart(root) {
  root.querySelectorAll('[data-state-uf]').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.stateUf===root.dataset.pinned)));
  root.querySelectorAll('[data-state-clear]').forEach(item=>item.hidden=!root.dataset.pinned);
}
function pin(root,state,event,tooltip=true) {
  const already=root.dataset.pinned===state.dataset.mapUf;
  if(already){clearSelection(root);return;}
  root.dataset.pinned=state.dataset.mapUf;
  root.querySelectorAll('.map-state').forEach(item=>{const selected=item.dataset.mapUf===root.dataset.pinned;item.classList.toggle('is-selected',selected);item.setAttribute('aria-pressed',String(selected));});
  syncStateChart(root);
  show(root,state,event,tooltip);
  root.dispatchEvent(new CustomEvent('map-selection-change',{bubbles:true,detail:{uf:root.dataset.pinned}}));
}
function clearSelection(root) {
  root.dataset.pinned='';
  root.querySelectorAll('.map-state').forEach(item=>{item.classList.remove('is-selected','is-hovered');item.setAttribute('aria-pressed','false');});
  root.querySelectorAll('[data-state-uf]').forEach(item=>item.classList.remove('is-hovered'));
  syncStateChart(root);
  root.querySelector('.map-tooltip').hidden=true;
  root.querySelector('.map-readout').replaceChildren(root.querySelector('[data-map-idle]').content.cloneNode(true));
  root.dispatchEvent(new CustomEvent('map-selection-change',{bubbles:true,detail:{uf:''}}));
}
function mapControl(target) {
  const control=target?.closest?.('.map-state,[data-state-uf]');
  if(!control)return null;
  const root=control.closest('.engagement-map'),isMap=control.matches('.map-state');
  const state=isMap?control:root.querySelector(`[data-map-uf="${control.dataset.stateUf}"]`);
  return {control,root,state,isMap};
}
export function initMaps() {
  document.addEventListener('pointerover',event=>{const item=mapControl(event.target);if(item&&!item.control.contains(event.relatedTarget))show(item.root,item.state,event,item.isMap);});
  document.addEventListener('pointermove',event=>{const state=event.target.closest('.map-state');if(state)position(state.closest('.engagement-map'),state,event);});
  document.addEventListener('pointerout',event=>{const item=mapControl(event.target);if(item&&!item.control.contains(event.relatedTarget))restore(item.root);});
  document.addEventListener('focusin',event=>{const item=mapControl(event.target);if(!item)return;const {root,state,isMap}=item;root.querySelectorAll('.map-state').forEach(node=>node.setAttribute('tabindex',node===state?'0':'-1'));show(root,state,null,isMap);});
  document.addEventListener('focusout',event=>{const root=event.target.closest('.engagement-map');if(root&&!mapControl(event.relatedTarget))restore(root);});
  document.addEventListener('click',event=>{
    const clear=event.target.closest('[data-map-clear]');
    if(clear){const root=clear.closest('.engagement-map');clearSelection(root);root.querySelector('.map-state[tabindex="0"]').focus({preventScroll:true});return;}
    const item=mapControl(event.target);if(item)pin(item.root,item.state,event,item.isMap);
  });
  document.addEventListener('keydown',event=>{
    const bar=event.target.closest('[data-state-uf]');
    if(bar&&event.key==='Escape'){event.preventDefault();clearSelection(bar.closest('.engagement-map'));return;}
    const state=event.target.closest('.map-state');if(!state)return;
    const root=state.closest('.engagement-map');
    if(event.key==='Enter'||event.key===' '){event.preventDefault();pin(root,state);}
    if(event.key==='Escape'){event.preventDefault();clearSelection(root);}
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();const states=[...root.querySelectorAll('.map-state')],index=states.indexOf(state);
      const next=event.key==='Home'?0:event.key==='End'?states.length-1:(index+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1)+states.length)%states.length;
      states[next].focus({preventScroll:true});
    }
  });
}
