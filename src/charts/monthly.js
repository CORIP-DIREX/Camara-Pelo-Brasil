import {number as n,month,fullMonth,escape as e} from '../utils/format.js';
export function monthlyChart(series) {
  const max=Math.max(1,...series.map(s=>s.count));
  return `<div class="monthly-scroll" tabindex="0" aria-label="Gráfico mensal; use as setas para rolar quando necessário"><div class="monthly-chart" style="--columns:${series.length};min-width:${Math.max(300,series.length*46)}px" role="img" aria-label="Publicações por mês. ${e(series.map(s=>`${fullMonth(s.key)}: ${s.count}`).join('; '))}">${series.map(s=>`<div class="month-column"><span class="month-value">${n(s.count)}</span><div class="month-track"><div class="month-bar ${s.count===max?'peak':''}" style="height:${s.count/max*100}%" title="${e(fullMonth(s.key))}: ${n(s.count)} publicações"></div></div><span class="month-label">${e(month(s.key).split(' ')[0])}<span>${s.key.slice(0,4)}</span></span></div>`).join('')}</div></div>`;
}
