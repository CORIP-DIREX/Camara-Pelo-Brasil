import {overview,byNetwork,monthSeries,filterRecords,sortRecords,filterValues} from '../data/metrics.js';
import {escape as e,number as n,date,fullMonth,percent} from '../utils/format.js';
import {filterBar} from '../components/filters.js';
import {statCards} from '../components/stat-cards.js';
import {monthlyChart} from '../charts/monthly.js';
import {networkChart} from '../charts/ranking.js';
import {mapParts} from '../charts/brazil-map.js';
import {engagementRanking} from '../components/engagement-ranking.js';
import {postList} from '../components/post-list.js';
import {icon} from '../components/icons.js';
import {selectField} from '../components/select.js';

export function renderDashboard(data,state,{includeFilters=true}={}) {
  const rows=filterRecords(data.records,state.filters);
  const stats=overview(rows),networks=byNetwork(rows);
  const map=rows.length?mapParts(rows,{selectedUf:state.mapUf||''}):null;
  const series=monthSeries(filterRecords(data.records,{...state.filters,period:''}),data.meta.dateStart,data.meta.dateEnd);
  const networkComparison=byNetwork(filterRecords(data.records,{...state.filters,network:''}));
  const peak=[...series].sort((a,b)=>b.count-a.count)[0];
  const leader=networks.find(r=>r.value!==null);
  const active=Object.values(state.filters).reduce((total,value)=>total+filterValues(value).length,0);
  const narrative=leader && stats.views.value>0 ? `<strong>${e(leader.name)}</strong> reúne <strong>${percent(leader.value,stats.views.value)}</strong> das visualizações informadas nesta seleção.` : 'Explore as publicações e veja quais métricas estão disponíveis nesta seleção.';
  const body = !rows.length ? `<div class="empty-state">${icon('search')}<h2>Nenhuma publicação nesta seleção</h2><p>Experimente outro período ou remova um dos filtros.</p><button class="button primary-button" id="empty-reset">Limpar filtros</button></div>` : `
    <section class="overview-intro"><div><span class="eyebrow">Do Programa · Publicações diretas</span><h2>A comunicação do Programa em números</h2><p class="view-explanation">Postagens produzidas diretamente pelo Programa Câmara pelo Brasil. Esta visão mostra sua comunicação, distribuição nas redes e engajamento.</p><p>${narrative}</p><p class="view-scope-note">Publicações que citam ou comentam o Programa têm uma visão própria na aba Sobre o Programa.</p></div><span class="selection-badge">${active?'Seleção filtrada':'Todo o período'} · ${n(rows.length)} publicações</span></section>
    ${statCards(stats)}
    <p class="metric-note">${icon('info')} Visualizações e interações podem incluir a mesma pessoa mais de uma vez. Dados ausentes não são tratados como zero.</p>
    <div class="chart-grid">
      <section class="panel timeline-panel"><div class="section-heading"><span class="eyebrow">Ao longo do tempo</span><h3>Quando as publicações se concentram?</h3><p>${e(fullMonth(peak.key).replace(/^./,c=>c.toUpperCase()))} ${series.filter(s=>s.count===peak.count).length>1?'está entre os meses com mais registros, com':'reúne'} <strong>${n(peak.count)} publicações</strong> na comparação mensal.</p><span class="chart-hint">${icon('filter')}Selecione um mês para filtrar</span></div>${monthlyChart(series,state.filters.period)}<div class="chart-footnote">A comparação entre meses mantém os filtros de rede, cidade e proposta. A base começa em ${date(data.meta.dateStart)} e termina em ${date(data.meta.dateEnd)}. Meses vazios não comprovam ausência de atividades.</div></section>
      <section class="panel"><div class="section-heading"><span class="eyebrow">Entre as redes</span><h3>Onde estão as visualizações?</h3><p>Volume informado em cada plataforma.</p><span class="chart-hint">${icon('filter')}Selecione uma rede para filtrar</span></div>${networkChart(networkComparison,state.filters.network)}<p class="chart-footnote">A comparação entre redes mantém os filtros de período, cidade e proposta. As plataformas medem visualizações de maneiras diferentes; os valores não representam pessoas únicas.</p></section>
    </div>
    <section class="panel geography-panel engagement-map" aria-labelledby="geography-title" data-pinned="${e(state.mapUf||'')}">
      <div class="territory-grid">
        <div class="territory-panel"><div class="section-heading"><span class="eyebrow">Os lugares da conversa</span><h3 id="geography-title">Engajamento das publicações pelo Brasil</h3><p>${n(stats.located)} de ${n(stats.count)} postagens da seleção têm UF identificada no texto.</p><span class="chart-hint">${icon('pin')}Passe sobre uma UF para consultar. Clique ou toque para filtrar o ranking.</span></div>${map.canvas}</div>
        <aside class="territory-sidebar" aria-label="Ranking de postagens por engajamento" aria-live="polite" aria-atomic="false">${engagementRanking(rows,{embedded:true,uf:state.mapUf||''})}</aside>
      </div>
      <section class="map-guide-panel" aria-labelledby="map-legend-title"><div class="section-heading"><span class="eyebrow">Como ler o mapa</span><h3 id="map-legend-title">Legenda do mapa</h3></div>${map.legend}${map.readout}<p class="map-explanation">Tons mais escuros indicam um total maior de interações informadas.</p><p class="map-explanation"><strong>${n(stats.count-stats.located)} postagens sem UF identificada ficam fora do mapa.</strong> Cada postagem conta em uma única UF: a primeira referência geográfica do texto. Cidades são convertidas em estados; partidos e UFs de deputados são ignorados. Todos os filtros são aplicados.</p><a class="map-source" href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=3" target="_blank" rel="noopener noreferrer">Malha geográfica: IBGE</a></section>${map.templates}
    </section>
    <section class="panel publications-panel"><div class="list-heading"><div><span class="eyebrow">Por trás dos números</span><h3>Explore as publicações</h3><p>Abra um registro para consultar o texto, as métricas e a fonte.</p></div><div class="list-actions">${selectField({id:'post-order',label:'Ordenar por',options:[['date','Mais recentes'],['views','Mais visualizações']],value:state.order,cls:'sort-label'})}<button class="button subtle" id="download-csv">${icon('download')}Baixar seleção</button></div></div>${postList(sortRecords(rows,state.order),state.page)}</section>
    <div class="data-transparency">${icon('info')}<div><strong>Uma leitura transparente da comunicação direta</strong><p>${n(stats.views.missing)} publicações sem visualizações informadas nesta seleção. Os indicadores desta aba usam somente as postagens diretas do Programa.</p></div><button class="text-button" data-methodology>Entenda os dados</button></div>`;
  return `${includeFilters?filterBar(data.records,state.filters):''}<div id="analytics-results" aria-live="polite" aria-atomic="false">${body}</div>`;
}
