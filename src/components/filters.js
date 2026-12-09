import {escape as e,fullMonth} from '../utils/format.js';
import {UNKNOWN,filterValues} from '../data/metrics.js';
import {icon} from './icons.js';
import {selectField} from './select.js';
import {socialLogo} from './social.js';
function filterFields(records) {
  const periods=[...new Set(records.map(r=>r.date.slice(0,7)))].sort().reverse();
  const networks=[...new Set(records.map(r=>r.network))].sort();
  const cities=[...new Set(records.flatMap(r=>r.places.map(p=>p.city)))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const proposals=[...new Set(records.map(r=>r.proposal).filter(Boolean))].sort();
  return [['period','Período',[['','Todo o período'],...periods.map(p=>[p,fullMonth(p)])]],['network','Rede social',[['','Todas as redes'],...networks.map(n=>[n,n])]],['city','Cidade citada',[['','Todas as cidades'],...cities.map(c=>[c,c]),[UNKNOWN,'Sem cidade identificada']]],['proposal','Proposta',[['','Todas as propostas'],...proposals.map(p=>[p,p]),[UNKNOWN,'Não informada']]]];
}
export function filterChips(records,filters) {
  const selected=filterFields(records).flatMap(([key,label,list])=>filterValues(filters[key]).map(value=>{
    const text=list.find(([item])=>item===value)?.[1]||value;
    return `<button class="filter-chip" data-clear-filter="${key}" data-clear-value="${e(value)}" aria-label="Remover filtro ${e(label)}: ${e(text)}">${key==='network'?socialLogo(value):''}<span><span class="chip-label">${e(label)}:</span> ${e(text)}</span>${icon('close')}</button>`;
  }));
  selected.push(...filterValues(filters.format).map(value=>`<button class="filter-chip" data-clear-filter="format" data-clear-value="${e(value)}" aria-label="Remover filtro Formato: ${e(value)}"><span><span class="chip-label">Formato:</span> ${e(value)}</span>${icon('close')}</button>`));
  if(filterValues(filters.onlyProposals).length)selected.push(`<button class="filter-chip" data-clear-filter="onlyProposals" data-clear-value="yes" aria-label="Desativar filtro Só propostas"><span>Só propostas</span>${icon('close')}</button>`);
  return selected.join('');
}
export function filterBar(records,filters,{inDock=false,scope='direct'}={}) {
  const chips=filterChips(records,filters);
  const prefix=scope==='indirect'?'news-':'';
  return `<section class="${inDock?'dock-filter-content':'filter-panel'}" aria-label="Filtros de ${scope==='indirect'?'Sobre o Programa':'Do Programa'}"><div class="filter-heading"><span class="filter-caption">${icon('filter')}Explorar dados</span><div class="filter-heading-actions"><span class="filter-help">Marque várias opções e combine os filtros</span><button type="button" class="theme-toggle" id="${prefix}theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Ativar modo escuro">${icon('moon','theme-moon')}${icon('sun','theme-sun')}<span class="theme-toggle-label">Modo escuro</span></button></div></div><div class="filter-fields">${filterFields(records).map(([key,label,list])=>selectField({id:prefix+'filter-'+key,label,options:list,value:filters[key],filter:key,networks:key==='network',multiple:true})).join('')}<div class="proposals-only-field"><span class="filter-switch-label">Exibir</span><button type="button" class="proposals-only-toggle" id="${prefix}only-proposals" data-proposals-only data-scope="${scope}" aria-pressed="${filterValues(filters.onlyProposals).length>0}" aria-label="Mostrar só publicações com proposta identificada"><span class="switch-track" aria-hidden="true"><i></i></span>Só propostas</button></div><button class="reset-button" id="${prefix}reset-filters" title="Limpar filtros">${icon('reset')}<span>Limpar</span></button></div><div class="active-filters" aria-label="Filtros aplicados" ${chips?'':'hidden'}>${chips}</div></section>`;
}
