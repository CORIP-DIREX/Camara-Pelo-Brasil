import {overview,byNetwork,monthSeries,filterRecords,sortRecords} from '../data/metrics.js';
import {escape as e,number as n} from '../utils/format.js';
import {filterBar} from '../components/filters.js';
import {statCards} from '../components/stat-cards.js';
import {analyticsGrid} from '../charts/analytics-grid.js';
import {mapParts} from '../charts/brazil-map.js';
import {stateChart} from '../charts/states.js';
import {engagementRanking} from '../components/engagement-ranking.js';
import {postList} from '../components/post-list.js';
import {icon} from '../components/icons.js';
import {selectField} from '../components/select.js';

export function renderDashboard(data,state,{includeFilters=true}={}) {
  const rows=filterRecords(data.records,state.filters);
  const stats=overview(rows);
  const map=rows.length?mapParts(rows,{selectedUf:state.mapUf||''}):null;
  const periodComparison=filterRecords(data.records,{...state.filters,period:''});
  const formatComparison=filterRecords(data.records,{...state.filters,format:''});
  const series=monthSeries(periodComparison,data.meta.dateStart,data.meta.dateEnd);
  const networkComparison=byNetwork(filterRecords(data.records,{...state.filters,network:''}));
  const body = !rows.length ? `<div class="empty-state">${icon('search')}<h2>Nenhuma publicação nesta seleção</h2><p>Experimente outro período ou remova um dos filtros.</p><button class="button primary-button" id="empty-reset">Limpar filtros</button></div>` : `
    <section class="overview-intro"><div><span class="eyebrow">Do Programa · Publicações diretas</span><h2>A comunicação do Programa em números</h2><p class="view-explanation">Explore a comunicação do Câmara pelo Brasil: das redes sociais aos lugares onde a conversa acontece.</p><p class="view-scope-note">Aqui estão as postagens produzidas pelo Programa. Para acompanhar quem cita ou comenta, acesse Sobre o Programa.</p></div><nav class="explore-links" aria-label="Explore esta visão"><button data-scroll-to="direct-charts">${icon('chart')}Evolução e redes <span aria-hidden="true">↗</span></button><button data-scroll-to="direct-geography">${icon('pin')}Pelo Brasil <span aria-hidden="true">↗</span></button><button data-scroll-to="direct-publications">${icon('news')}Publicações <span aria-hidden="true">↗</span></button></nav></section>
    ${statCards(stats)}
    <p class="metric-note">${icon('info')} Visualizações e interações podem incluir a mesma pessoa mais de uma vez. Dados ausentes não são tratados como zero.</p>
    ${analyticsGrid({rows,series,comparison:networkComparison,periodComparison,formatComparison,filters:state.filters})}
    <section class="panel geography-panel engagement-map" id="direct-geography" tabindex="-1" aria-labelledby="geography-title" data-pinned="${e(state.mapUf||'')}">
      <div class="territory-grid">
        <div class="territory-panel">
          <div class="territory-heading"><div class="section-heading"><span class="eyebrow">Os lugares da conversa</span><h3 id="geography-title">Engajamento das publicações pelo Brasil</h3><p>${n(stats.located)} de ${n(stats.count)} postagens da seleção têm UF identificada no texto.</p><span class="chart-hint">${icon('pin')}Explore uma UF. Clique ou toque para filtrar o ranking.</span></div><section class="map-guide-panel map-top-legend" aria-labelledby="map-legend-title"><h4 id="map-legend-title">Legenda do mapa</h4>${map.legend}<p class="map-explanation">Tons mais escuros indicam mais interações informadas.</p></section></div>
          <div class="map-workspace"><section class="states-panel" aria-labelledby="states-chart-title">${stateChart(rows,{selectedUf:state.mapUf||''})}${map.readout}</section>${map.canvas}</div>
          <details class="map-methodology"><summary>Sobre a localização das publicações</summary><p class="map-explanation"><strong>${n(stats.count-stats.located)} postagens sem UF identificada ficam fora do mapa.</strong> Cada postagem conta em uma única UF: a primeira referência geográfica do texto. Cidades são convertidas em estados; partidos e UFs de deputados são ignorados. Todos os filtros são aplicados.</p><a class="map-source" href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=3" target="_blank" rel="noopener noreferrer">Malha geográfica: IBGE</a></details>
        </div>
        <aside class="territory-sidebar" aria-label="Ranking de postagens por engajamento" aria-live="polite" aria-atomic="false">${engagementRanking(rows,{embedded:true,uf:state.mapUf||''})}</aside>
      </div>
      ${map.templates}
    </section>
    <section class="panel publications-panel" id="direct-publications" tabindex="-1"><div class="list-heading"><div><span class="eyebrow">Por trás dos números</span><h3>Explore as publicações</h3><p>Abra um registro para consultar o texto, as métricas e a fonte.</p></div><div class="list-actions">${selectField({id:'post-order',label:'Ordenar por',options:[['date','Mais recentes'],['views','Mais visualizações']],value:state.order,cls:'sort-label'})}<button class="button subtle" id="download-csv">${icon('download')}Baixar seleção</button></div></div>${postList(sortRecords(rows,state.order),state.page)}</section>
    <div class="data-transparency">${icon('info')}<div><strong>Uma leitura transparente da comunicação direta</strong><p>${n(stats.views.missing)} publicações sem visualizações informadas nesta seleção. Os indicadores desta aba usam somente as postagens diretas do Programa.</p></div><button class="text-button" data-methodology>Entenda os dados</button></div>`;
  return `${includeFilters?filterBar(data.records,state.filters):''}<div id="analytics-results" aria-live="polite" aria-atomic="false">${body}</div>`;
}
