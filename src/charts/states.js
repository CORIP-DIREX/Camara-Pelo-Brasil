import {byState} from '../data/metrics.js';
import {brazilStates} from '../data/brazil-states.js';
import {escape as e,number as n} from '../utils/format.js';

export function stateChart(records,{selectedUf=''}={}) {
  const counts=new Map(byState(records).map(item=>[item.uf,item.count]));
  const states=brazilStates.map(({uf,name})=>({uf,name,count:counts.get(uf)||0}))
    .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'pt-BR'));
  const max=Math.max(1,...states.map(item=>item.count));
  return `<div class="states-chart-heading"><div><span class="eyebrow">Compare os estados</span><h4 id="states-chart-title">Publicações por estado</h4></div><button type="button" class="text-button state-clear" data-map-clear data-state-clear ${selectedUf?'':'hidden'}>Limpar estado</button></div><p class="states-chart-hint">Selecione uma barra para filtrar o ranking.</p>
    <div class="states-chart-scroll" tabindex="0" role="region" aria-label="Publicações por estado; role para ver todas as UFs"><ol class="states-chart">${states.map(item=>`<li><button type="button" class="state-bar" data-state-uf="${item.uf}" aria-pressed="${item.uf===selectedUf}" aria-label="${e(item.name)} (${item.uf}): ${n(item.count)} publicações identificadas. Clique para selecionar ou limpar o estado."><span class="state-bar-heading"><span>${e(item.name)} <small>${item.uf}</small></span><strong>${n(item.count)}</strong></span><span class="state-bar-track" aria-hidden="true"><i style="width:${item.count/max*100}%"></i></span></button></li>`).join('')}</ol></div><p class="states-chart-note">Role para ver todas as UFs. Sem localização fica fora desta comparação.</p>`;
}
