import {escape as e,date,safeUrl} from '../utils/format.js';
import {selectNews} from '../data/news.js';
import {icon} from '../components/icons.js';
import {selectField} from '../components/select.js';
import {networkLabel} from '../components/social.js';
export function newsControls(news,state={search:'',network:'',order:'newest'}) {
  return `<div class="news-intro"><span class="eyebrow">Acompanhe o programa</span><h2>Notícias e publicações</h2><p>Conteúdos selecionados na base para acompanhar os debates do Câmara pelo Brasil.</p></div><div id="news-results" aria-live="polite"></div>`;
}
export function newsFilterBar(news,state) {
  const networks=[...new Set(news.map(n=>n.network))].sort();
  return `<div class="news-controls"><label class="search-field" for="news-search">Buscar conteúdo<span>${icon('search')}<input type="search" id="news-search" placeholder="Busque por assunto, cidade ou palavra" autocomplete="off" value="${e(state.search)}"></span></label>${selectField({id:'news-network',label:'Rede social',options:[['','Todas as redes'],...networks.map(n=>[n,n])],value:state.network,networks:true,multiple:true})}${selectField({id:'news-order',label:'Ordenar por',options:[['newest','Mais recentes'],['oldest','Mais antigas']],value:state.order})}</div>`;
}
function card(item,featured=false,reason='') {
  const imageUrl=safeUrl(item.image,true);
  const sources=item.sources||[item];
  const links=sources.map(source=>{const url=safeUrl(source.url);return url?`<a class="news-link" href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir publicação original de ${e(source.network)} (nova aba)">${sources.length>1?e(source.network):'Ver na fonte'}</a>`:'<span class="unavailable-link">Link não disponível</span>';}).join('');
  return `<article class="news-card ${featured?'featured-news':''}">${imageUrl?`<img class="news-image" src="${e(imageUrl)}" alt="${e(item.imageAlt)}" loading="lazy">`:''}<div class="news-card-body">${featured?`<span class="feature-label">${icon('news')}${e(reason)}</span>`:''}<div class="news-meta"><div class="news-networks">${[...new Set(sources.map(s=>s.network))].map(network=>`<button class="network-badge" data-news-network="${e(network)}" aria-label="Filtrar notícias de ${e(network)}">${networkLabel(network)}</button>`).join('')}</div><time datetime="${e(item.date)}">${date(item.date)}</time></div><h3><button class="text-button" data-news="${e(item.id)}">${e(item.title)}</button></h3>${item.summary?`<p>${e(item.summary)}</p>`:''}<div class="news-card-bottom"><span class="news-category">${e(item.categories.join(' · ')||'Proposta não informada')}</span><div class="news-links">${links}</div></div></div></article>`;
}
export function renderNews(news,state) {
  const selection=selectNews(news,state),rows=selection.groups;
  if(!rows.length) return `<div class="empty-state">${icon('search')}<h3>Nenhum conteúdo encontrado</h3><p>Tente outra palavra ou rede social.</p><button class="button subtle" id="reset-news">Limpar busca</button></div>`;
  const chosen=rows.find(n=>n.featured===true)||rows[0];
  const reason=chosen.featured?'Destaque editorial':state.order==='oldest'?'Primeiro registro da seleção':'Publicação mais recente da seleção';
  return `<div class="news-results-label">${rows.length} ${rows.length===1?'conteúdo':'conteúdos'} · ${selection.publications} ${selection.publications===1?'publicação na fonte':'publicações na fonte'}</div>${card(chosen,true,reason)}<div class="news-grid">${rows.filter(n=>n.id!==chosen.id).map(n=>card(n)).join('')}</div><p class="news-source-note">${icon('info')} Os conteúdos importados são publicações da aba “Notícia Programa”. Textos idênticos na mesma data são reunidos, mantendo os links e os códigos de cada origem. Títulos e resumos são excertos originais. Os filtros da visão geral não se aplicam aqui.</p>`;
}
