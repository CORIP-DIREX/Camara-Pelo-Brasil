import {filterValues} from '../data/metrics.js';
import {number as n,escape as e} from '../utils/format.js';
import {networkLabel} from '../components/social.js';
export function networkChart(items,selected='',{scope='direct',metric='views'}={}) {
  selected=filterValues(selected);
  const prefix=scope==='indirect'?'news-':'',unit=metric==='interactions'?'interações':'visualizações';
  const max=Math.max(1,...items.map(s=>s.value??0));
  return `<ol class="network-chart" aria-label="${unit==='interações'?'Interações':'Visualizações'} informadas por rede; selecione para filtrar">${items.map((item,i)=>`<li><button type="button" class="network-row chart-choice" data-chart-filter="network" data-chart-scope="${scope}" data-chart-value="${e(item.name)}" id="${prefix}chart-network-${e(item.name)}" aria-pressed="${selected.includes(item.name)}" aria-label="${e(item.name)}: ${n(item.value)} ${unit}. ${selected.includes(item.name)?'Remover filtro':'Filtrar por esta rede'}"><span class="rank-heading"><span class="network-name">${networkLabel(item.name)}</span><strong>${n(item.value)}</strong></span><span class="rank-track ${item.value===null?'unavailable':''}" aria-hidden="true"><span class="rank-fill ${i===0?'lead':''}" style="width:${(item.value??0)/max*100}%"></span></span><span class="rank-caption">${item.known} de ${item.count} publicações com ${unit} informadas</span></button></li>`).join('')}</ol>`;
}
export function cityChart(items,selected='') {
  selected=filterValues(selected);
  const max=Math.max(1,...items.map(s=>s.count));
  return `<ol class="city-chart" aria-label="Publicações que citam cada cidade; selecione para filtrar">${items.map((item,i)=>`<li><button type="button" class="city-row chart-choice" data-chart-filter="city" data-chart-value="${e(item.city)}" id="chart-city-${i}" aria-pressed="${selected.includes(item.city)}" aria-label="${e(item.city)}: ${n(item.count)} publicações. ${selected.includes(item.city)?'Remover filtro':'Filtrar por esta cidade'}"><span class="city-name">${e(item.city)} <small>${e(item.uf)}</small></span><span class="city-track" aria-hidden="true"><span style="width:${item.count/max*100}%"></span></span><strong>${n(item.count)}</strong></button></li>`).join('')}</ol>`;
}
