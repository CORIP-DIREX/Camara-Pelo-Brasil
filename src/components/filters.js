import {escape as e,fullMonth} from '../utils/format.js';
import {UNKNOWN} from '../data/metrics.js';
import {icon} from './icons.js';
import {selectField} from './select.js';
import {socialLogo} from './social.js';
export function filterBar(records,filters) {
  const periods=[...new Set(records.map(r=>r.date.slice(0,7)))].sort().reverse();
  const networks=[...new Set(records.map(r=>r.network))].sort();
  const cities=[...new Set(records.flatMap(r=>r.places.map(p=>p.city)))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const proposals=[...new Set(records.map(r=>r.proposal).filter(Boolean))].sort();
  const fields=[['period','Período',[['','Todo o período'],...periods.map(p=>[p,fullMonth(p)])]],['network','Rede social',[['','Todas as redes'],...networks.map(n=>[n,n])]],['city','Cidade citada',[['','Todas as cidades'],...cities.map(c=>[c,c]),[UNKNOWN,'Sem cidade identificada']]],['proposal','Proposta',[['','Todas as propostas'],...proposals.map(p=>[p,p]),[UNKNOWN,'Não informada']]]];
  const active=fields.filter(([key])=>filters[key]);
  const chips=active.map(([key,label,list])=>{const text=list.find(([value])=>value===filters[key])?.[1]||filters[key];return `<button class="filter-chip" data-clear-filter="${key}" aria-label="Remover filtro ${e(label)}: ${e(text)}">${key==='network'?socialLogo(filters[key]):''}<span><span class="chip-label">${e(label)}:</span> ${e(text)}</span>${icon('close')}</button>`;}).join('');
  return `<section class="filter-panel" aria-label="Filtros da visão geral"><div class="filter-heading"><span class="filter-caption">${icon('filter')}Explorar dados</span><span class="filter-help">Combine os filtros ou selecione os gráficos</span></div><div class="filter-fields">${fields.map(([key,label,list])=>selectField({id:'filter-'+key,label,options:list,value:filters[key],filter:key,networks:key==='network'})).join('')}<button class="reset-button" id="reset-filters" title="Limpar filtros">${icon('reset')}<span>Limpar</span></button></div>${active.length?`<div class="active-filters" aria-label="Filtros aplicados">${chips}</div>`:''}</section>`;
}
