import {escape as e} from '../utils/format.js';
import {selectNews} from '../data/news.js';
import {overview,byNetwork,monthSeries,dateExtent} from '../data/metrics.js';
import {icon} from '../components/icons.js';
import {selectField} from '../components/select.js';
import {filterBar} from '../components/filters.js';
import {statCards} from '../components/stat-cards.js';
import {postList} from '../components/post-list.js';
import {analyticsGrid} from '../charts/analytics-grid.js';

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
  const periodComparison=selectNews(news,{...state,filters:{...filters,period:[]}}).records;
  const formatComparison=selectNews(news,{...state,filters:{...filters,format:[]}}).records;
  const series=monthSeries(periodComparison,range.start,range.end);
  const comparison=byNetwork(selectNews(news,{...state,filters:{...filters,network:[]}}).records,'interactions');
  return `${statCards(stats,{scope:'indirect'})}
    <p class="metric-note">${icon('info')} Interações = curtidas + comentários + compartilhamentos. Dados ausentes não viram zero.</p>
    ${analyticsGrid({rows,series,comparison,periodComparison,formatComparison,filters,scope:'indirect'})}
    <section class="panel publications-panel mentions-publications"><div class="list-heading"><div><span class="eyebrow">Por trás da repercussão</span><h3>Quais postagens geraram mais engajamento?</h3><p>Abra uma publicação para consultar o texto, as métricas e a fonte original.</p></div><div class="list-actions">${selectField({id:'news-order',label:'Ordenar por',options:[['engagement','Mais engajamento'],['date','Mais recentes'],['views','Mais visualizações']],value:state.order||'engagement',cls:'sort-label'})}<button class="button subtle" id="news-download-csv">${icon('download')}Baixar seleção</button></div></div>${postList(rows,state.page||1,5,{scope:'indirect',metric:'interactions'})}</section>
    <div class="data-transparency">${icon('info')}<div><strong>Uma leitura própria da repercussão</strong><p>Os indicadores desta aba usam somente as publicações sobre o Programa. As postagens diretas têm seus indicadores na aba Do Programa.</p></div><button class="text-button" data-methodology>Entenda os dados</button></div>`;
}
