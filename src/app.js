import {loadData} from './services/data.js';
import {EMPTY_FILTERS,filterRecords,filterValues,toggleFilterValue} from './data/metrics.js';
import {selectNews} from './data/news.js';
import {renderDashboard} from './pages/dashboard.js';
import {newsControls,newsFilterBar,renderNews} from './pages/news.js';
import {filterBar,filterChips} from './components/filters.js';
import {engagementRanking} from './components/engagement-ranking.js';
import {showPost,showMethodology,showSummary} from './components/modal.js';
import {initSelects,closeSelects} from './components/select.js';
import {initMaps} from './charts/brazil-map.js';
import {dateRange,escape as e,csvValue,number as n} from './utils/format.js';
const state={filters:{...EMPTY_FILTERS},page:1,order:'date',mapUf:''};
const newsState={search:'',network:[],order:'newest'};
let filtersExpanded=!window.matchMedia('(max-width:53.625em)').matches;
let data;
let feedbackTimer;
initSelects();
initMaps();
const analytics=document.querySelector('#analytics-panel'),news=document.querySelector('#news-panel');
const dock=document.querySelector('#dashboard-dock');
function updateDock() {
  const isNews=analytics.hidden;
  const count=isNews?filterValues(newsState.network).length+Number(Boolean(newsState.search)):Object.values(state.filters).reduce((sum,value)=>sum+filterValues(value).length,0);
  const badge=document.querySelector('#dock-filter-count');
  badge.textContent=count;badge.hidden=!count;
  document.querySelector('#toggle-filters').setAttribute('aria-expanded',String(filtersExpanded));
  document.querySelector('#dock-filters').hidden=!filtersExpanded;
  document.querySelector('#analytics-filters').hidden=isNews;
  document.querySelector('#news-filters').hidden=!isNews;
}
new ResizeObserver(()=>document.documentElement.style.setProperty('--dock-height',dock.getBoundingClientRect().height+'px')).observe(dock);
function renderAnalytics(restoreId,refreshControls=true) {
  // Preserva a caixa aberta e o foco enquanto o usuário marca várias opções.
  if(refreshControls)document.querySelector('#analytics-filters').innerHTML=filterBar(data.records,state.filters,{inDock:true});
  else {
    const chips=document.querySelector('#analytics-filters .active-filters');
    chips.innerHTML=filterChips(data.records,state.filters);chips.hidden=!chips.innerHTML;
  }
  analytics.innerHTML=renderDashboard(data,state,{includeFilters:false});
  updateDock();
  if(restoreId) document.getElementById(restoreId)?.focus({preventScroll:true});
}
function refreshNews() {document.querySelector('#news-results').innerHTML=renderNews(data.news,newsState);updateDock();}
function renderNewsControls() {document.querySelector('#news-filters').innerHTML=newsFilterBar(data.news,newsState);}
function announceSelection() {
  const status=document.querySelector('#interaction-status');
  const networks=filterValues(state.filters.network);
  status.textContent=`${n(filterRecords(data.records,state.filters).length)} publicações na seleção${networks.length?' · '+networks.join(', '):''}`;
  status.hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>status.hidden=true,4000);
}
function applyFilter(key,value,restoreId,refreshControls=true) {
  if(!Object.hasOwn(state.filters,key))return;
  state.filters[key]=filterValues(value);state.page=1;
  renderAnalytics(refreshControls?(restoreId||'filter-'+key+'-trigger'):null,refreshControls);announceSelection();
}
function explorePublications(order) {
  document.querySelector('#detail-dialog').close();
  state.order=order;state.page=1;renderAnalytics();
  document.querySelector('.publications-panel').scrollIntoView({block:'start'});
  document.querySelector('#post-order-trigger').focus({preventScroll:true});
}
function switchTab(tab) {
  closeSelects();
  const isNews=tab==='news';
  analytics.hidden=isNews;news.hidden=!isNews;
  updateDock();
  for(const button of document.querySelectorAll('[role="tab"]')) {
    const active=button.dataset.tab===tab;
    button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
  }
  history.replaceState(null,'',isNews?'#noticias':'#visao-geral');
}
function downloadSelection() {
  const rows=filterRecords(data.records,state.filters);
  const lines=[['Data','Rede','Formato','Descrição','Link','Proposta','Visualizações','Curtidas','Comentários','Compartilhamentos','Cidades citadas','Linha de origem'],...rows.map(r=>[r.date,r.network,r.format,r.description,r.url,r.proposal,r.views,r.likes,r.comments,r.shares,r.places.map(p=>p.city+'/'+p.uf).join(' | '),r.sourceRow])];
  const blob=new Blob(['\ufeff'+lines.map(row=>row.map(csvValue).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='camara-pelo-brasil-selecao.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

document.addEventListener('map-selection-change',event=>{
  const root=event.target.closest('.geography-panel');
  if(!data||!root||!analytics.contains(root))return;
  state.mapUf=event.detail.uf;
  root.querySelector('.territory-sidebar').innerHTML=engagementRanking(filterRecords(data.records,state.filters),{embedded:true,uf:state.mapUf});
});
document.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if(!target||!data)return;
  if(target.id==='toggle-filters'){closeSelects();filtersExpanded=!filtersExpanded;updateDock();}
  if(target.dataset.tab) switchTab(target.dataset.tab);
  if(target.hasAttribute('data-methodology')) showMethodology(data);
  if(target.dataset.summary)showSummary(filterRecords(data.records,state.filters),target.dataset.summary);
  if(target.hasAttribute('data-explore-order'))explorePublications(target.dataset.exploreOrder);
  if(target.dataset.summaryNetwork) {
    document.querySelector('#detail-dialog').close();applyFilter('network',target.dataset.summaryNetwork);
    filtersExpanded=true;updateDock();dock.scrollIntoView({block:'start'});
  }
  if(target.dataset.chartFilter)applyFilter(target.dataset.chartFilter,toggleFilterValue(state.filters[target.dataset.chartFilter],target.dataset.chartValue),target.id);
  if(target.dataset.clearFilter)applyFilter(target.dataset.clearFilter,filterValues(state.filters[target.dataset.clearFilter]).filter(value=>value!==target.dataset.clearValue));
  if(target.dataset.quickFilter) {
    applyFilter(target.dataset.quickFilter,target.dataset.quickValue);
    filtersExpanded=true;updateDock();dock.scrollIntoView({block:'start'});
  }
  if(target.dataset.newsNetwork) {
    newsState.network=[target.dataset.newsNetwork];renderNewsControls();refreshNews();
    filtersExpanded=true;updateDock();
    document.querySelector('#news-network-trigger').focus({preventScroll:true});
    news.scrollIntoView({block:'start'});
  }
  if(target.dataset.post) {const record=data.records.find(r=>r.id===target.dataset.post);if(record)showPost(record);}
  if(target.dataset.news) {const record=selectNews(data.news,newsState).groups.find(r=>r.id===target.dataset.news);if(record)showPost(record,true);}
  if(['reset-filters','empty-reset'].includes(target.id)) {state.filters={...EMPTY_FILTERS};state.mapUf='';state.page=1;renderAnalytics('filter-period-trigger');announceSelection();}
  if(target.id==='next-page'||target.id==='previous-page') {state.page+=target.id==='next-page'?1:-1;renderAnalytics();document.querySelector('.publications-panel').scrollIntoView({block:'start'});}
  if(target.id==='download-csv') downloadSelection();
  if(target.id==='reset-news') {Object.assign(newsState,{search:'',network:[],order:'newest'});renderNewsControls();refreshNews();filtersExpanded=true;updateDock();document.querySelector('#news-search').focus();}
});
document.addEventListener('change',event=>{
  if(!data)return;
  const target=event.target;
  if(target.dataset.filter)applyFilter(target.dataset.filter,[...target.selectedOptions].map(option=>option.value),null,false);
  if(target.id==='post-order') {state.order=target.value;state.page=1;renderAnalytics(target.id+'-trigger');}
  if(target.id==='news-network') {newsState.network=[...target.selectedOptions].map(option=>option.value);refreshNews();}
  if(target.id==='news-order') {newsState.order=target.value;refreshNews();}
});
document.addEventListener('input',event=>{if(event.target.id==='news-search'){newsState.search=event.target.value;refreshNews();}});
document.querySelector('[role="tablist"]').addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();const tab=event.key==='Home'?'analytics':event.key==='End'?'news':event.target.dataset.tab==='analytics'?'news':'analytics';switchTab(tab);document.querySelector(`[data-tab="${tab}"]`).focus();
});
window.addEventListener('hashchange',()=>{if(data)switchTab(location.hash==='#noticias'?'news':'analytics');});
async function boot() {
  try {
    data=await loadData();
    document.querySelector('#source-period').textContent=dateRange(data.meta.dateStart,data.meta.dateEnd);
    renderAnalytics();news.innerHTML=newsControls(data.news,newsState);renderNewsControls();refreshNews();
    const status=document.createElement('div');status.id='interaction-status';status.className='interaction-status';status.setAttribute('role','status');status.hidden=true;document.body.append(status);
    document.querySelector('#loading').remove();document.querySelector('#app-content').hidden=false;
    switchTab(location.hash==='#noticias'?'news':'analytics');
    document.querySelectorAll('[data-methodology]').forEach(b=>b.disabled=false);
  } catch(error) {
    const loading=document.querySelector('#loading');
    loading.innerHTML=`<h2>Não foi possível carregar os dados</h2><p>${e(error.message)}</p><p>Confira os arquivos de dados e as instruções do README.</p><button class="button primary-button" id="retry">Tentar novamente</button>`;
    document.querySelector('#retry').onclick=()=>location.reload();
  }
}
boot();
