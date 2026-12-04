import {number as n,escape as e} from '../utils/format.js';
export function networkChart(items) {
  const max=Math.max(1,...items.map(s=>s.value??0));
  return `<ol class="network-chart" aria-label="Visualizações informadas por rede">${items.map((item,i)=>`<li><div class="rank-heading"><span class="network-name"><span class="network-monogram" aria-hidden="true">${e(item.name==='YouTube'?'▶':item.name.slice(0,1))}</span>${e(item.name)}</span><strong>${n(item.value)}</strong></div><div class="rank-track ${item.value===null?'unavailable':''}" aria-hidden="true"><div class="rank-fill ${i===0?'lead':''}" style="width:${(item.value??0)/max*100}%"></div></div><span class="rank-caption">${item.known} de ${item.count} publicações com visualizações informadas</span></li>`).join('')}</ol>`;
}
export function cityChart(items) {
  const max=Math.max(1,...items.map(s=>s.count));
  return `<ol class="city-chart" aria-label="Publicações que citam cada cidade">${items.map(item=>`<li><span class="city-name">${e(item.city)} <small>${e(item.uf)}</small></span><div class="city-track" aria-hidden="true"><div style="width:${item.count/max*100}%"></div></div><strong>${n(item.count)}</strong></li>`).join('')}</ol>`;
}
