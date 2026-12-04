import {number as n} from '../utils/format.js';
import {icon} from './icons.js';
export function statCards(summary) {
  return `<div class="stat-grid">
    <article class="stat-card primary"><div class="stat-label">Publicações na seleção ${icon('news')}</div><strong data-testid="publications">${n(summary.count)}</strong><p>Distribuídas em ${n(summary.networks)} ${summary.networks===1?'rede social':'redes sociais'}</p></article>
    <article class="stat-card"><div class="stat-label">Visualizações informadas ${icon('eye')}</div><strong data-testid="views">${n(summary.views.value)}</strong><p>${n(summary.views.known)} de ${n(summary.count)} publicações com informação</p></article>
    <article class="stat-card"><div class="stat-label">Interações informadas ${icon('message')}</div><strong data-testid="interactions">${n(summary.interactions)}</strong><p>Curtidas + comentários + compartilhamentos</p><span class="stat-foot">Três métricas completas em ${n(summary.completeInteractions)} de ${n(summary.count)} publicações</span></article>
  </div>`;
}
