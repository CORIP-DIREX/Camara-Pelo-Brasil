import {filterValues} from '../data/metrics.js';
import {number as n,month,fullMonth,escape as e} from '../utils/format.js';
export function monthlyChart(series,selected='',{scope='direct'}={}) {
  selected=filterValues(selected);
  const prefix=scope==='indirect'?'news-':'';
  const max=Math.max(1,...series.map(s=>s.count));
  return `<div class="monthly-scroll" tabindex="0" aria-label="Gráfico mensal; role para ver todos os meses"><div class="monthly-chart" style="--columns:${series.length};min-width:${Math.max(300,series.length*46)/16}rem" role="group" aria-label="Selecione um mês para filtrar o relatório">${series.map(s=>`<button type="button" class="month-column chart-choice" data-chart-filter="period" data-chart-scope="${scope}" data-chart-value="${s.key}" id="${prefix}chart-month-${s.key}" aria-pressed="${selected.includes(s.key)}" ${!s.count?'disabled':''} aria-label="${e(fullMonth(s.key))}: ${n(s.count)} publicações${selected.includes(s.key)?'. Remover filtro':'. Filtrar por este mês'}"><span class="month-value">${n(s.count)}</span><span class="month-track"><span class="month-bar ${s.count===max?'peak':''}" style="height:${s.count/max*100}%"></span></span><span class="month-label">${e(month(s.key).split(' ')[0])}<span>${s.key.slice(0,4)}</span></span><span class="chart-tooltip" aria-hidden="true">${e(fullMonth(s.key))}<strong>${n(s.count)} publicações</strong></span></button>`).join('')}</div></div>`;
}
