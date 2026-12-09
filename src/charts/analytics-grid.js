import {monthlyChart} from './monthly.js';
import {networkChart} from './ranking.js';
import {interactionPanel,formatPanel,viewsPanel} from './insights.js';
import {number as n,fullMonth,escape as e} from '../utils/format.js';
import {icon} from '../components/icons.js';

export function analyticsGrid({rows,series,comparison,periodComparison=rows,formatComparison=rows,filters,scope='direct'}) {
  const indirect=scope==='indirect',peak=[...series].sort((a,b)=>b.count-a.count)[0];
  const monthRange=series.length?{start:series[0].key,end:series.at(-1).key}:null;
  return `<div class="analytics-grid" ${indirect?'':'id="direct-charts" tabindex="-1"'}>
    <section class="panel timeline-panel"><div class="section-heading"><span class="eyebrow">Frequência</span><h3>Publicações por mês</h3><p>${e(fullMonth(peak.key))}: <strong>${n(peak.count)} publicações</strong>${series.filter(item=>item.count===peak.count).length>1?' · um dos maiores volumes':' · maior volume'}.</p></div>${monthlyChart(series,filters.period,{scope})}<div class="insight-foot"><span class="chart-hint">${icon('filter')}Clique em um mês para filtrar</span><details class="chart-context"><summary>Sobre a comparação</summary><p>Mostra todos os meses, mantendo os demais filtros${indirect?' e a busca':''}. Meses sem registros descrevem apenas a planilha.</p></details></div></section>
    ${interactionPanel(rows,{scope})}
    <section class="panel networks-panel"><div class="section-heading"><span class="eyebrow">Redes sociais</span><h3>${indirect?'Interações por rede':'Visualizações por rede'}</h3><p>${indirect?'Onde a conversa acontece.':'Onde as postagens são vistas.'}</p></div>${networkChart(comparison,filters.network,{scope,metric:indirect?'interactions':'views'})}<div class="insight-foot"><span class="chart-hint">${icon('filter')}Clique em uma rede para filtrar</span><details class="chart-context"><summary>Sobre a comparação</summary><p>Mostra todas as redes, mantendo os demais filtros${indirect?' e a busca':''}. Os números não representam pessoas únicas.</p></details></div></section>
    ${viewsPanel(rows,{comparisonRows:periodComparison,selectedPeriod:filters.period,scope,range:monthRange})}
    ${formatPanel(rows,{comparisonRows:formatComparison,selectedFormat:filters.format,scope})}
  </div>`;
}
