import {loadData} from './services/data.js';
import {EMPTY_FILTERS,filterRecords} from './data/metrics.js';
import {selectNews} from './data/news.js';
import {renderDashboard} from './pages/dashboard.js';
import {newsControls,renderNews} from './pages/news.js';
import {showPost,showMethodology} from './components/modal.js';
import {date,escape as e,csvValue} from './utils/format.js';
const state={filters:{...EMPTY_FILTERS},page:1,order:'date'};
const newsState={search:'',network:'',order:'newest'};
let data;
const analytics=document.querySelector('#analytics-panel'),news=document.querySelector('#news-panel');
function renderAnalytics(restoreId) {
  analytics.innerHTML=renderDashboard(data,state);
  if(restoreId) document.getElementById(restoreId)?.focus({preventScroll:true});
}
function refreshNews() {document.querySelector('#news-results').innerHTML=renderNews(data.news,newsState);}
function switchTab(tab) {
  const isNews=tab==='news';
  analytics.hidden=isNews;news.hidden=!isNews;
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
document.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if(!target||!data)return;
  if(target.dataset.tab) switchTab(target.dataset.tab);
  if(target.hasAttribute('data-methodology')) showMethodology(data);
  if(target.dataset.post) {const record=data.records.find(r=>r.id===target.dataset.post);if(record)showPost(record);}
  if(target.dataset.news) {const record=selectNews(data.news,newsState).groups.find(r=>r.id===target.dataset.news);if(record)showPost(record,true);}
  if(['reset-filters','empty-reset'].includes(target.id)) {state.filters={...EMPTY_FILTERS};state.page=1;renderAnalytics('filter-period');}
  if(target.id==='next-page'||target.id==='previous-page') {state.page+=target.id==='next-page'?1:-1;renderAnalytics();document.querySelector('.publications-panel').scrollIntoView({block:'start'});}
  if(target.id==='download-csv') downloadSelection();
  if(target.id==='reset-news') {Object.assign(newsState,{search:'',network:'',order:'newest'});news.innerHTML=newsControls(data.news);refreshNews();document.querySelector('#news-search').focus();}
});
document.addEventListener('change',event=>{
  if(!data)return;
  const target=event.target;
  if(target.dataset.filter) {state.filters[target.dataset.filter]=target.value;state.page=1;renderAnalytics(target.id);}
  if(target.id==='post-order') {state.order=target.value;state.page=1;renderAnalytics(target.id);}
  if(target.id==='news-network') {newsState.network=target.value;refreshNews();}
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
    document.querySelector('#source-period').textContent=`Publicações de ${date(data.meta.dateStart)} a ${date(data.meta.dateEnd)}`;
    renderAnalytics();news.innerHTML=newsControls(data.news);refreshNews();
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
