import {overview,byFormat,monthlyViews,filterValues} from '../data/metrics.js';
import {number as n,percent,escape as e,month,fullMonth} from '../utils/format.js';

const colors=['#147763','#529ac2','#d5a047'];
export function interactionPanel(records,{scope='direct'}={}) {
  const stats=overview(records);
  const items=['likes','comments','shares'].map((key,index)=>({label:['Curtidas','Comentários','Compartilhamentos'][index],color:colors[index],...stats[key]}));
  const leader=[...items].sort((a,b)=>(b.value??-1)-(a.value??-1))[0];
  let offset=0;
  const stops=items.map(item=>{const start=offset;offset+=stats.interactions>0?(item.value??0)/stats.interactions*100:0;return `${item.color} ${start}% ${offset}%`;});
  const center=stats.interactions>0?`<strong>${percent(leader.value,stats.interactions)}</strong><span>${leader.label.toLowerCase()}</span>`:`<strong>${stats.interactions===null?'Sem dados':'0'}</strong><span>interações informadas</span>`;
  return `<section class="panel composition-panel"><div class="section-heading"><span class="eyebrow">Participação</span><h3>Como as pessoas interagem?</h3></div>
    <div class="interaction-donut" aria-hidden="true" style="--donut-fill:${stats.interactions>0?`conic-gradient(${stops.join(',')})`:'#e6eeeb'}"><div data-donut-center>${center}</div></div>
    <div class="composition-legend" role="group" aria-label="Explore cada tipo de interação">${items.map(item=>`<button type="button" class="composition-choice" data-composition-metric data-composition-label="${e(item.label)}" data-composition-percent="${stats.interactions>0&&item.value!==null?percent(item.value,stats.interactions):'—'}" aria-pressed="${stats.interactions>0&&item===leader}"><span><i style="background:${item.color}" aria-hidden="true"></i>${item.label}</span><strong>${n(item.value)}<small>${stats.interactions>0&&item.value!==null?percent(item.value,stats.interactions):'—'}</small></strong></button>`).join('')}</div>
    <div class="insight-foot"><p>${stats.completeInteractions<stats.count?'Soma parcial: há campos não informados.':'Soma das interações informadas.'}</p><button class="text-button" data-summary="interactions" data-scope="${scope}">Ver detalhes →</button></div></section>`;
}

export function formatPanel(records,{comparisonRows=records,selectedFormat=[],scope='direct'}={}) {
  const formats=byFormat(comparisonRows),max=Math.max(1,...formats.map(item=>item.count)),selected=filterValues(selectedFormat);
  const names={'Stories - Instagram':'Stories','Shorts - YouTube':'Shorts'};
  return `<section class="panel formats-panel"><div class="section-heading"><span class="eyebrow">Conteúdo</span><h3>Formatos das publicações</h3><p>O que aparece nas redes desta seleção.</p></div>
    <ol class="format-chart" aria-label="Quantidade de publicações por formato; selecione para filtrar">${formats.map((item,index)=>`<li><button type="button" class="format-choice chart-choice" data-chart-filter="format" data-chart-scope="${scope}" data-chart-value="${e(item.name)}" id="${scope==='indirect'?'news-':''}chart-format-${index}" aria-pressed="${selected.includes(item.name)}" aria-label="${e(item.name)}: ${n(item.count)} publicações. ${selected.includes(item.name)?'Remover filtro':'Filtrar por este formato'}"><span class="format-heading"><span>${e(names[item.name]||item.name)}</span><strong>${n(item.count)} <small>· ${percent(item.count,comparisonRows.length)}</small></strong></span><span class="format-track" aria-hidden="true"><i style="width:${item.count/max*100}%;background:${colors[index%colors.length]}"></i></span></button></li>`).join('')}</ol>
    <p class="insight-caption">Selecione um formato para filtrar as publicações.</p></section>`;
}

const compact=value=>new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(value);
export function viewsPanel(records,{comparisonRows=records,selectedPeriod=[],scope='direct'}={}) {
  const series=monthlyViews(comparisonRows),known=series.filter(item=>item.value!==null),max=Math.max(1,...known.map(item=>item.value)),selected=filterValues(selectedPeriod);
  const left=50,right=610,top=18,bottom=168;
  const point=(item,index)=>({x:series.length===1?(left+right)/2:left+index/(series.length-1)*(right-left),y:bottom-(item.value??0)/max*(bottom-top)});
  const segments=[];
  series.forEach((item,index)=>{if(item.value===null)return;const p=point(item,index);if(!index||series[index-1].value===null)segments.push([]);segments.at(-1).push(p);});
  const axes=[0,.5,1].map(f=>{const y=bottom-f*(bottom-top);return `<line class="trend-gridline" x1="${left}" y1="${y}" x2="${right}" y2="${y}"/><text class="trend-axis" x="40" y="${y+4}" text-anchor="end">${compact(max*f)}</text>`;}).join('');
  const paths=segments.map(points=>`<path class="trend-area" d="M${points[0].x},${bottom} ${points.map(p=>`L${p.x},${p.y}`).join(' ')} L${points.at(-1).x},${bottom} Z"/><path class="trend-line" d="${points.map((p,index)=>`${index?'L':'M'}${p.x},${p.y}`).join(' ')}"/>`).join('');
  const dots=series.map((item,index)=>{if(item.value===null)return '';const p=point(item,index);return `<g class="trend-point" role="button" tabindex="0" data-chart-filter="period" data-chart-scope="${scope}" data-chart-value="${item.key}" id="${scope==='indirect'?'news-':''}views-month-${item.key}" aria-pressed="${selected.includes(item.key)}" aria-label="${e(fullMonth(item.key))}: ${n(item.value)} visualizações. ${selected.includes(item.key)?'Remover filtro':'Filtrar por este mês'}"><title>${e(fullMonth(item.key))}: ${n(item.value)} visualizações (${n(item.known)} de ${n(item.count)} postagens com informação)</title><circle class="trend-hit" cx="${p.x}" cy="${p.y}" r="13"/><circle class="trend-dot" cx="${p.x}" cy="${p.y}" r="4"/></g>`;}).join('');
  const labelStep=Math.max(1,Math.ceil(series.length/6));
  const labels=series.map((item,index)=>index%labelStep===0||index===series.length-1?`<text class="trend-axis" x="${point(item,index).x}" y="193" text-anchor="middle">${e(month(item.key).replace(' de ','/'))}</text>`:'').join('');
  return `<section class="panel views-trend-panel"><div class="section-heading"><span class="eyebrow">Visibilidade</span><h3>Visualizações por mês</h3><p>Das postagens publicadas em cada mês.</p></div>
    ${known.length?`<svg class="views-trend" viewBox="0 0 640 210" role="group" aria-label="Visualizações por mês de publicação; selecione um ponto para filtrar">${axes}${paths}${dots}${labels}</svg>`:'<p class="insight-empty">Sem visualizações informadas nesta seleção.</p>'}
    ${known.length?'<p class="insight-chart-hint">Clique em um ponto para filtrar pelo mês.</p>':''}
    <details class="chart-data"><summary>Consultar valores por mês</summary><div class="chart-table-scroll"><table><caption>Visualizações das postagens de cada mês</caption><thead><tr><th scope="col">Mês</th><th scope="col">Visualizações</th><th scope="col">Postagens com informação</th></tr></thead><tbody>${series.map(item=>`<tr><th scope="row">${e(fullMonth(item.key))}</th><td>${item.count?n(item.value):'Sem publicações'}</td><td>${n(item.known)} de ${n(item.count)}</td></tr>`).join('')}</tbody></table></div><p>As visualizações são agrupadas pela data da postagem, não pela data em que ocorreram. Lacunas indicam meses sem dados; valores ausentes não viram zero.</p></details></section>`;
}
