import {mostEngagedPosts,recordsInState} from '../data/metrics.js';
import {brazilStates} from '../data/brazil-states.js';
import {escape as e,number as n,safeUrl} from '../utils/format.js';
import {networkLabel} from './social.js';
import {icon} from './icons.js';

export function engagementRanking(records,{embedded=false,uf=''}={}) {
  const rows=recordsInState(records,uf),posts=mostEngagedPosts(rows);
  const selected=brazilStates.find(state=>state.uf===uf);
  const scope=selected?`${selected.name} (${selected.uf})`:'';
  return `<section class="${embedded?'':'panel '}engagement-ranking-panel" aria-labelledby="engagement-ranking-title"><div class="section-heading"><span class="eyebrow">${scope?'Postagens do estado':'Postagens da seleção'}</span><h3 id="engagement-ranking-title">Mais engajamento</h3><p>${scope?`Até cinco postagens de ${e(scope)}, conforme os filtros.`:'As cinco maiores somas de interações informadas.'}</p>${scope?`<button type="button" class="ranking-state-filter" data-map-clear aria-label="Limpar seleção de estado: ${e(scope)}">${e(scope)}${icon('close')}</button>`:''}</div>${posts.length?`<ol class="engagement-ranking" aria-label="Postagens em ordem decrescente de engajamento">${posts.map(post=>{
    const url=safeUrl(post.url);
    const open=url?`<a class="button ranking-open" href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir publicação no ${e(post.network)} com ${n(post.engagement)} interações (nova aba)">Abrir publicação</a>`:`<button class="button ranking-open" data-post="${e(post.id)}" aria-label="Abrir publicação na base: ${e(post.network)}, ${n(post.engagement)} interações">Abrir publicação</button>`;
    return `<li><article class="engagement-card"><strong class="ranking-value" aria-label="${n(post.engagement)} interações informadas">${n(post.engagement)}</strong><span class="ranking-network">${networkLabel(post.network)}</span>${open}</article></li>`;
  }).join('')}</ol><p class="ranking-note">Engajamento = curtidas + comentários + compartilhamentos informados. Campos ausentes não entram na soma.</p>`:`<p class="ranking-empty">${scope&&!rows.length?'Nenhuma postagem deste estado nos filtros atuais.':'Não há métricas de engajamento informadas nesta seleção.'}</p>`}</section>`;
}
