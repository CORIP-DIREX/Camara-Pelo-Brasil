import {number as n} from '../utils/format.js';
import {icon} from './icons.js';
export function statCards(summary) {
  return `<div class="stat-grid">
    <button type="button" class="stat-card primary" data-summary="count" aria-label="Detalhar ${n(summary.count)} publicações na seleção"><span class="stat-label">Publicações na seleção ${icon('news')}</span><strong data-testid="publications">${n(summary.count)}</strong><span class="stat-description">Distribuídas em ${n(summary.networks)} ${summary.networks===1?'rede social':'redes sociais'}</span><span class="stat-action">Ver detalhes por rede ${icon('info')}</span></button>
    <button type="button" class="stat-card" data-summary="views" aria-label="Detalhar ${n(summary.views.value)} visualizações informadas"><span class="stat-label">Visualizações informadas ${icon('eye')}</span><strong data-testid="views">${n(summary.views.value)}</strong><span class="stat-description">${n(summary.views.known)} de ${n(summary.count)} publicações com informação</span><span class="stat-action">Ver detalhes por rede ${icon('info')}</span></button>
    <button type="button" class="stat-card" data-summary="interactions" aria-label="Detalhar ${n(summary.interactions)} interações informadas"><span class="stat-label">Interações informadas ${icon('message')}</span><strong data-testid="interactions">${n(summary.interactions)}</strong><span class="stat-description">Curtidas + comentários + compartilhamentos</span><span class="stat-foot">Três métricas completas em ${n(summary.completeInteractions)} de ${n(summary.count)} publicações</span><span class="stat-action">Ver composição e detalhes ${icon('info')}</span></button>
  </div>`;
}
