import {escape as e,fullMonth} from '../utils/format.js';
import {UNKNOWN} from '../data/metrics.js';
import {icon} from './icons.js';
const options=(list,value)=>list.map(([key,label])=>`<option value="${e(key)}" ${key===value?'selected':''}>${e(label)}</option>`).join('');
export function filterBar(records,filters) {
  const periods=[...new Set(records.map(r=>r.date.slice(0,7)))].sort().reverse();
  const networks=[...new Set(records.map(r=>r.network))].sort();
  const cities=[...new Set(records.flatMap(r=>r.places.map(p=>p.city)))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const proposals=[...new Set(records.map(r=>r.proposal).filter(Boolean))].sort();
  const fields=[['period','Período',[['','Todo o período'],...periods.map(p=>[p,fullMonth(p)])]],['network','Rede social',[['','Todas as redes'],...networks.map(n=>[n,n])]],['city','Cidade citada',[['','Todas as cidades'],...cities.map(c=>[c,c]),[UNKNOWN,'Sem cidade identificada']]],['proposal','Proposta',[['','Todas as propostas'],...proposals.map(p=>[p,p]),[UNKNOWN,'Não informada']]]];
  return `<section class="filter-panel" aria-label="Filtros da visão geral"><span class="filter-caption">${icon('filter')}Explorar dados</span><div class="filter-fields">${fields.map(([key,label,list])=>`<label for="filter-${key}">${label}<select id="filter-${key}" data-filter="${key}">${options(list,filters[key])}</select></label>`).join('')}<button class="reset-button" id="reset-filters" title="Limpar filtros">${icon('reset')}<span>Limpar</span></button></div></section>`;
}
