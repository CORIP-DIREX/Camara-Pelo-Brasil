import {loadData} from './services/data.js';
import {EMPTY_FILTERS,UNKNOWN,filterRecords,filterValues,toggleFilterValue,dateExtent,postEngagement} from './data/metrics.js';
import {selectNews} from './data/news.js';
import {renderDashboard} from './pages/dashboard.js';
import {newsControls,newsFilterBar,renderNews} from './pages/news.js';
import {filterBar,filterChips} from './components/filters.js';
import {initScrollFilters} from './components/scroll-filters.js';
import {engagementRanking} from './components/engagement-ranking.js';
import {showPost,showMethodology,showSummary} from './components/modal.js';
import {initSelects,closeSelects} from './components/select.js';
import {initMaps} from './charts/brazil-map.js';
import {setTheme,syncThemeButtons} from './components/theme.js';
import {dateRange,escape as e,csvValue,number as n} from './utils/format.js';
const state={filters:{...EMPTY_FILTERS},page:1,order:'date',mapUf:''};
const newsState={filters:{...EMPTY_FILTERS},search:'',page:1,order:'engagement'};
let filtersExpanded=!window.matchMedia('(max-width:53.625em)').matches;
let data;
let feedbackTimer;
initSelects();
initMaps();
const analytics=document.querySelector('#analytics-panel'),news=document.querySelector('#news-panel');
const dock=document.querySelector('#dashboard-dock');
const resetFilterScroll=initScrollFilters({dock,isExpanded:()=>filtersExpanded,collapse:()=>{closeSelects();filtersExpanded=false;updateDock();},expand:()=>{filtersExpanded=true;updateDock();}});
function updateDock() {
  const isNews=analytics.hidden;
  const count=Object.values((isNews?newsState:state).filters).reduce((sum,value)=>sum+filterValues(value).length,0)+(isNews?Number(Boolean(newsState.search)):0);
  const badge=document.querySelector('#dock-filter-count');
  badge.textContent=count;badge.hidden=!count;
  document.querySelector('#toggle-filters').setAttribute('aria-expanded',String(filtersExpanded));
  document.querySelector('#toggle-filters').title=filtersExpanded?'Recolher filtros':'Expandir filtros';
  document.querySelector('#dock-filters').hidden=!filtersExpanded;
  document.querySelector('#analytics-filters').hidden=isNews;
  document.querySelector('#news-filters').hidden=!isNews;
  syncThemeButtons();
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
function refreshNews(restoreId) {
  newsState.page=Math.min(newsState.page,Math.max(1,Math.ceil(selectNews(data.news,newsState).records.length/5)));
  document.querySelector('#news-results').innerHTML=renderNews(data.news,newsState);updateDock();
  if(restoreId)document.getElementById(restoreId)?.focus({preventScroll:true});
}
function renderNewsControls(refreshControls=true) {
  if(refreshControls)document.querySelector('#news-filters').innerHTML=newsFilterBar(data.news,newsState);
  else {const chips=document.querySelector('#news-filters .active-filters');chips.innerHTML=filterChips(data.news,newsState.filters);chips.hidden=!chips.innerHTML;}
}
function selectedRecords(scope='direct') {return scope==='indirect'?selectNews(data.news,newsState).records:filterRecords(data.records,state.filters);}
function scopeFor(target) {return target.dataset.scope||target.dataset.chartScope||(target.closest('#news-panel,#news-filters')?'indirect':'direct');}
function announceSelection(scope='direct') {
  const status=document.querySelector('#interaction-status');
  status.textContent=`${scope==='indirect'?'Sobre o Programa':'Do Programa'} · ${n(selectedRecords(scope).length)} publicações na seleção`;
  status.hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>status.hidden=true,4000);
}
function applyFilter(key,value,restoreId,refreshControls=true,scope='direct') {
  const current=scope==='indirect'?newsState:state;
  if(!Object.hasOwn(current.filters,key))return;
  const selected=filterValues(value);
  if(key==='onlyProposals'&&selected.length)current.filters.proposal=filterValues(current.filters.proposal).filter(item=>item!==UNKNOWN);
  if(key==='proposal'&&selected.includes(UNKNOWN)){current.filters.onlyProposals=[];refreshControls=true;}
  current.filters[key]=selected;current.page=1;
  if(scope==='indirect'){renderNewsControls(refreshControls);refreshNews(refreshControls?(restoreId||'news-filter-'+key+'-trigger'):null);}
  else renderAnalytics(refreshControls?(restoreId||'filter-'+key+'-trigger'):null,refreshControls);
  announceSelection(scope);
}
function explorePublications(order,scope='direct') {
  document.querySelector('#detail-dialog').close();
  const current=scope==='indirect'?newsState:state;
  current.order=order;current.page=1;
  if(scope==='indirect')refreshNews();else renderAnalytics();
  (scope==='indirect'?news:analytics).querySelector('.publications-panel').scrollIntoView({block:'start'});
  document.querySelector(scope==='indirect'?'#news-order-trigger':'#post-order-trigger').focus({preventScroll:true});
}
function switchTab(tab) {
  closeSelects();
  const isNews=tab==='news';
  analytics.hidden=isNews;news.hidden=!isNews;
  const range=dateExtent(isNews?data.news:data.records);
  document.querySelector('#source-period').textContent=range?dateRange(range.start,range.end):'Sem publicações nesta visão';
  updateDock();
  for(const button of document.querySelectorAll('[role="tab"]')) {
    const active=button.dataset.tab===tab;
    button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
  }
  history.replaceState(null,'',isNews?'#sobre-o-programa':'#do-programa');
}
function downloadSelection(scope='direct') {
  const rows=selectedRecords(scope);
  const lines=[['Visão','Data','Rede','Formato','Descrição','Link','Proposta','Visualizações','Curtidas','Comentários','Compartilhamentos','Interações informadas','Cidades citadas','UF atribuída','Primeira referência geográfica','Aba de origem','Linha de origem'],...rows.map(r=>[scope==='indirect'?'Sobre o Programa':'Do Programa',r.date,r.network,r.format,r.description,r.url,r.proposal,r.views,r.likes,r.comments,r.shares,postEngagement(r),r.places.map(p=>p.city+'/'+p.uf).join(' | '),r.geography?.uf,r.geography?.evidence?.text,r.sourceSheet,r.sourceRow])];
  const blob=new Blob(['\ufeff'+lines.map(row=>row.map(csvValue).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=`camara-pelo-brasil-${scope==='indirect'?'sobre-o-programa':'do-programa'}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

document.addEventListener('map-selection-change',event=>{
  const root=event.target.closest('.geography-panel');
  if(!data||!root||!analytics.contains(root))return;
  state.mapUf=event.detail.uf;
  root.querySelector('.territory-sidebar').innerHTML=engagementRanking(filterRecords(data.records,state.filters),{embedded:true,uf:state.mapUf});
});
document.addEventListener('click',event=>{
  const target=event.target.closest('button,[role="button"][data-chart-filter],[role="button"][data-composition-metric]');
  if(!target||!data)return;
  const scope=scopeFor(target),current=scope==='indirect'?newsState:state;
  if(target.hasAttribute('data-composition-metric')) {
    const panel=target.closest('.composition-panel');
    for(const choice of panel.querySelectorAll('[data-composition-metric]'))choice.setAttribute('aria-pressed',String(choice.dataset.compositionLabel===target.dataset.compositionLabel));
    const center=panel.querySelector('[data-donut-center]');
    center.querySelector('strong').textContent=target.dataset.compositionPercent;
    center.querySelector('span').textContent=target.dataset.compositionLabel.toLowerCase();
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)center.animate?.([{opacity:.65,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  if(target.id==='toggle-filters'){closeSelects();filtersExpanded=!filtersExpanded;updateDock();resetFilterScroll();}
  if(target.hasAttribute('data-theme-toggle'))setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  if(target.hasAttribute('data-proposals-only'))applyFilter('onlyProposals',target.getAttribute('aria-pressed')==='true'?[]:['yes'],target.id,true,scope);
  if(target.dataset.scrollTo){
    const section=document.getElementById(target.dataset.scrollTo);
    closeSelects();filtersExpanded=false;updateDock();
    requestAnimationFrame(()=>{document.documentElement.style.setProperty('--dock-height',dock.getBoundingClientRect().height+'px');section?.scrollIntoView({block:'start'});section?.focus({preventScroll:true});});
  }
  if(target.dataset.tab) switchTab(target.dataset.tab);
  if(target.hasAttribute('data-methodology')) showMethodology(data,{scope});
  if(target.dataset.summary)showSummary(selectedRecords(scope),target.dataset.summary,{scope});
  if(target.hasAttribute('data-explore-order'))explorePublications(target.dataset.exploreOrder,scope);
  if(target.dataset.summaryNetwork) {
    document.querySelector('#detail-dialog').close();applyFilter('network',target.dataset.summaryNetwork,null,true,scope);
    filtersExpanded=true;updateDock();dock.scrollIntoView({block:'start'});resetFilterScroll();
  }
  if(target.dataset.chartFilter)applyFilter(target.dataset.chartFilter,toggleFilterValue(current.filters[target.dataset.chartFilter],target.dataset.chartValue),target.id,true,scope);
  if(target.dataset.clearFilter)applyFilter(target.dataset.clearFilter,filterValues(current.filters[target.dataset.clearFilter]).filter(value=>value!==target.dataset.clearValue),null,true,scope);
  if(target.dataset.quickFilter) {
    applyFilter(target.dataset.quickFilter,target.dataset.quickValue,null,true,scope);
    filtersExpanded=true;updateDock();dock.scrollIntoView({block:'start'});resetFilterScroll();
  }
  if(target.dataset.post) {const record=(scope==='indirect'?data.news:data.records).find(r=>r.id===target.dataset.post);if(record)showPost(record,scope==='indirect');}
  if(['reset-filters','empty-reset'].includes(target.id)) {state.filters={...EMPTY_FILTERS};state.mapUf='';state.page=1;renderAnalytics('filter-period-trigger');announceSelection();}
  if(target.id==='next-page'||target.id==='previous-page') {state.page+=target.id==='next-page'?1:-1;renderAnalytics();document.querySelector('.publications-panel').scrollIntoView({block:'start'});}
  if(target.id==='download-csv'||target.id==='news-download-csv') downloadSelection(scope);
  if(target.id==='news-next-page'||target.id==='news-previous-page') {newsState.page+=target.id==='news-next-page'?1:-1;refreshNews();news.querySelector('.publications-panel').scrollIntoView({block:'start'});}
  if(target.id==='reset-news'||target.id==='news-reset-filters') {Object.assign(newsState,{search:'',filters:{...EMPTY_FILTERS},page:1});document.querySelector('#news-search').value='';renderNewsControls();refreshNews();document.querySelector(target.id==='reset-news'?'#news-search':'#news-filter-period-trigger').focus({preventScroll:true});announceSelection('indirect');}
});
document.addEventListener('keydown',event=>{
  const point=event.target.closest('[role="button"][data-chart-filter],[role="button"][data-composition-metric]');
  if(point&&['Enter',' '].includes(event.key)){event.preventDefault();point.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
});
document.addEventListener('change',event=>{
  if(!data)return;
  const target=event.target;
  if(target.dataset.filter)applyFilter(target.dataset.filter,[...target.selectedOptions].map(option=>option.value),null,false,scopeFor(target));
  if(target.id==='post-order') {state.order=target.value;state.page=1;renderAnalytics(target.id+'-trigger');}
  if(target.id==='news-order') {newsState.order=target.value;newsState.page=1;refreshNews('news-order-trigger');}
});
document.addEventListener('input',event=>{if(data&&event.target.id==='news-search'){newsState.search=event.target.value;newsState.page=1;refreshNews();}});
document.querySelector('[role="tablist"]').addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();const tab=event.key==='Home'?'analytics':event.key==='End'?'news':event.target.dataset.tab==='analytics'?'news':'analytics';switchTab(tab);document.querySelector(`[data-tab="${tab}"]`).focus();
});
const tabFromHash=()=>['#noticias','#sobre-o-programa'].includes(location.hash)?'news':'analytics';
window.addEventListener('hashchange',()=>{if(data)switchTab(tabFromHash());});
async function boot() {
  try {
    data=await loadData();
    document.querySelector('#source-period').textContent=dateRange(data.meta.dateStart,data.meta.dateEnd);
    renderAnalytics();news.innerHTML=newsControls(data.news,newsState);renderNewsControls();refreshNews();
    const status=document.createElement('div');status.id='interaction-status';status.className='interaction-status';status.setAttribute('role','status');status.hidden=true;document.body.append(status);
    document.querySelector('#loading').remove();document.querySelector('#app-content').hidden=false;
    switchTab(tabFromHash());
    document.querySelectorAll('[data-methodology]').forEach(b=>b.disabled=false);
  } catch(error) {
    const loading=document.querySelector('#loading');
    loading.innerHTML=`<h2>Não foi possível carregar os dados</h2><p>${e(error.message)}</p><p>Confira os arquivos de dados e as instruções do README.</p><button class="button primary-button" id="retry">Tentar novamente</button>`;
    document.querySelector('#retry').onclick=()=>location.reload();
  }
}
boot();
