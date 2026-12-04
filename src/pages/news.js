import {escape as e,number as n,fullMonth,percent} from '../utils/format.js';
import {selectNews} from '../data/news.js';
import {overview,byNetwork,monthSeries,dateExtent} from '../data/metrics.js';
import {icon} from '../components/icons.js';
import {selectField} from '../components/select.js';
import {filterBar} from '../components/filters.js';
import {statCards} from '../components/stat-cards.js';
import {postList} from '../components/post-list.js';
import {monthlyChart} from '../charts/monthly.js';
import {networkChart} from '../charts/ranking.js';

export function newsControls(news,state={search:''}) {
  return `<div class="mentions-intro-layout"><section class="news-intro"><span class="eyebrow">Sobre o Programa · Publicações indiretas</span><h2>O Programa na conversa pública</h2><p>Postagens que citam, comentam ou repercutem o Câmara pelo Brasil, sem serem publicações diretas do Programa. Acompanhe quando aparecem, em quais redes circulam e as interações que geram.</p><p class="view-scope-note">Esta visão tem seus próprios filtros e totais, calculados com as mesmas regras da aba Do Programa.</p></section>
    <div class="mentions-search"><label class="search-field" for="news-search">Buscar nas publicações indiretas<span>${icon('search')}<input type="search" id="news-search" placeholder="Busque um assunto, cidade ou palavra" autocomplete="off" value="${e(state.search)}"></span></label><p>A busca também atualiza os indicadores e gráficos desta visão.</p></div></div>
    <div id="news-results" aria-live="polite" aria-atomic="false"></div>`;
}

export function newsFilterBar(news,state) {
  return filterBar(news,state.filters,{inDock:true,scope:'indirect'});
}

export function renderNews(news,state) {
  const rows=selectNews(news,state).records;
  if(!rows.length)return `<div class="empty-state">${icon('search')}<h3>Nenhuma publicação indireta nesta seleção</h3><p>Experimente outra busca ou remova um dos filtros.</p><button class="button primary-button" id="reset-news">Limpar busca e filtros</button></div>`;
  const stats=overview(rows),range=dateExtent(news),filters=state.filters||{};
  const series=monthSeries(selectNews(news,{...state,filters:{...filters,period:[]}}).records,range.start,range.end);
  const comparison=byNetwork(selectNews(news,{...state,filters:{...filters,network:[]}}).records,'interactions');
  const selectedNetworks=byNetwork(rows,'interactions'),leader=selectedNetworks[0];
  const peak=[...series].sort((a,b)=>b.count-a.count)[0];
  const narrative=leader&&stats.interactions>0?`<strong>${e(leader.name)}</strong> reúne <strong>${percent(leader.value,stats.interactions)}</strong> das interações informadas nesta seleção.`:'Consulte as publicações para ver as métricas disponíveis nesta seleção.';
  return `<div class="mentions-selection"><p>${narrative}</p><span class="selection-badge">${n(rows.length)} publicações indiretas</span></div>
    ${statCards(stats,{scope:'indirect'})}
    <p class="metric-note">${icon('info')} Cada publicação conta uma vez, inclusive quando há textos iguais em redes diferentes. Interações são curtidas + comentários + compartilhamentos informados; valores ausentes permanecem ausentes.</p>
    <div class="chart-grid mentions-charts">
      <section class="panel timeline-panel"><div class="section-heading"><span class="eyebrow">Ao longo do tempo</span><h3>Quando o Programa é mencionado?</h3><p>${e(fullMonth(peak.key).replace(/^./,letter=>letter.toUpperCase()))} ${series.filter(month=>month.count===peak.count).length>1?'está entre os meses com mais postagens indiretas, com':'reúne'} <strong>${n(peak.count)} publicações</strong> na comparação mensal.</p><span class="chart-hint">${icon('filter')}Selecione um mês para filtrar esta visão</span></div>${monthlyChart(series,filters.period,{scope:'indirect'})}<p class="chart-footnote">A comparação mensal mantém a busca e os filtros de rede, cidade e proposta. Meses sem registros permanecem visíveis.</p></section>
      <section class="panel"><div class="section-heading"><span class="eyebrow">Entre as redes</span><h3>Onde a repercussão gera mais interações?</h3><p>Soma das curtidas, comentários e compartilhamentos informados por plataforma.</p><span class="chart-hint">${icon('filter')}Selecione uma rede para filtrar esta visão</span></div>${networkChart(comparison,filters.network,{scope:'indirect',metric:'interactions'})}<p class="chart-footnote">A comparação entre redes mantém a busca e os filtros de período, cidade e proposta. As plataformas têm formas diferentes de medir interações.</p></section>
    </div>
    <section class="panel publications-panel mentions-publications"><div class="list-heading"><div><span class="eyebrow">Por trás da repercussão</span><h3>Quais postagens geraram mais engajamento?</h3><p>Abra uma publicação para consultar o texto, as métricas e a fonte original.</p></div><div class="list-actions">${selectField({id:'news-order',label:'Ordenar por',options:[['engagement','Mais engajamento'],['date','Mais recentes'],['views','Mais visualizações']],value:state.order||'engagement',cls:'sort-label'})}<button class="button subtle" id="news-download-csv">${icon('download')}Baixar seleção</button></div></div>${postList(rows,state.page||1,5,{scope:'indirect',metric:'interactions'})}</section>
    <div class="data-transparency">${icon('info')}<div><strong>Uma leitura própria da repercussão</strong><p>Os indicadores desta aba usam somente as publicações sobre o Programa. As postagens diretas têm seus indicadores na aba Do Programa.</p></div><button class="text-button" data-methodology>Entenda os dados</button></div>`;
}
