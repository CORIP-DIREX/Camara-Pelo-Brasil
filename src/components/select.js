import {escape as e} from '../utils/format.js';
import {icon} from './icons.js';
import {socialLogo} from './social.js';
import {filterValues} from '../data/metrics.js';
import {scaledPixels} from '../utils/layout.js';

export function selectField({id,label,options,value='',filter='',networks=false,cls='',multiple=false}) {
  if(multiple)return multiSelect({id,label,options,value,filter,networks,cls});
  const selected=options.find(([key])=>key===value)||options[0];
  const content=([key,text])=>`${networks?socialLogo(key):''}<span>${e(text)}</span>`;
  return `<div class="select-field ${cls}"><label id="${id}-label" for="${id}-trigger">${e(label)}</label><div class="select-control" data-select="${id}">
    <select id="${id}" ${filter?`data-filter="${filter}"`:''} hidden tabindex="-1" aria-hidden="true">${options.map(([key,text])=>`<option value="${e(key)}" ${key===value?'selected':''}>${e(text)}</option>`).join('')}</select>
    <button type="button" class="select-trigger" id="${id}-trigger" data-select-trigger aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-listbox" aria-labelledby="${id}-label ${id}-value"><span class="select-value" id="${id}-value">${content(selected)}</span>${icon('chevron')}</button>
    <div class="select-popup" hidden><div role="listbox" id="${id}-listbox" aria-labelledby="${id}-label">${options.map(option=>`<button type="button" class="select-option" role="option" tabindex="-1" aria-selected="${option[0]===value}" data-value="${e(option[0])}" data-label="${e(option[1])}"><span class="select-option-label">${content(option)}</span>${icon('check','select-check')}</button>`).join('')}</div></div>
  </div></div>`;
}
function multiSelect({id,label,options,value,filter,networks,cls}) {
  const values=filterValues(value),choices=options.filter(([key])=>key);
  const content=([key,text])=>`${networks?socialLogo(key):''}<span>${e(text)}</span>`;
  const selected=choices.filter(([key])=>values.includes(key));
  const summary=selected.length===1?content(selected[0]):selected.length?`${networks?socialLogo(selected[0][0]):''}<span>${selected.length} ${networks?'redes':'opções'}</span>`:content(options[0]);
  return `<div class="select-field ${cls}"><label id="${id}-label" for="${id}-trigger">${e(label)}</label><div class="select-control multi-select" data-select="${id}">
    <select id="${id}" ${filter?`data-filter="${filter}"`:''} multiple hidden tabindex="-1" aria-hidden="true">${choices.map(([key,text])=>`<option value="${e(key)}" ${values.includes(key)?'selected':''}>${e(text)}</option>`).join('')}</select>
    <button type="button" class="select-trigger" id="${id}-trigger" data-select-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}-choices" aria-labelledby="${id}-label ${id}-value"><span class="select-value" id="${id}-value">${summary}</span>${icon('chevron')}</button>
    <template data-select-empty>${content(options[0])}</template>
    <div class="select-popup" id="${id}-choices" role="dialog" aria-labelledby="${id}-label" hidden><p class="select-help">Marque uma ou mais opções</p><div class="select-choices">${choices.map(option=>`<label class="select-checkbox"><input type="checkbox" data-select-choice value="${e(option[0])}" data-label="${e(option[1])}" ${values.includes(option[0])?'checked':''}><span class="select-option-label">${content(option)}</span></label>`).join('')}</div><div class="select-footer"><button type="button" data-select-clear>Limpar</button><button type="button" data-select-done>Concluir ${icon('check')}</button></div></div>
  </div></div>`;
}
function selectable(control) {return [...control.querySelectorAll('[role="option"], [data-select-choice]')];}
function syncMultiple(control) {
  const choices=[...control.querySelectorAll('[data-select-choice]')],selected=choices.filter(input=>input.checked);
  const select=control.querySelector('select');
  for(const option of select.options)option.selected=selected.some(input=>input.value===option.value);
  const content=input=>input.closest('label').querySelector('.select-option-label');
  control.querySelector('.select-value').innerHTML=selected.length===1?content(selected[0]).innerHTML:selected.length?`${content(selected[0]).querySelector('.social-logo')?.outerHTML||''}<span>${selected.length} ${content(selected[0]).querySelector('.social-logo')?'redes':'opções'}</span>`:control.querySelector('[data-select-empty]').innerHTML;
  select.dispatchEvent(new Event('change',{bubbles:true}));
}
function close(control,restoreFocus=false) {
  control.querySelector('.select-popup').hidden=true;
  control.querySelector('[data-select-trigger]').setAttribute('aria-expanded','false');
  control.classList.remove('is-open');
  if(restoreFocus)control.querySelector('[data-select-trigger]').focus({preventScroll:true});
}
function open(control,last=false) {
  document.querySelectorAll('.select-control.is-open').forEach(other=>{if(other!==control)close(other);});
  control.classList.add('is-open');
  const popup=control.querySelector('.select-popup'),bounds=control.getBoundingClientRect();
  const gap=scaledPixels(16);
  const below=window.innerHeight-bounds.bottom-gap,above=below<scaledPixels(240)&&bounds.top>below;
  popup.classList.toggle('opens-above',above);
  popup.style.maxHeight=Math.max(scaledPixels(120),Math.min(scaledPixels(340),(above?bounds.top:below)-gap))+'px';
  popup.hidden=false;
  control.querySelector('[data-select-trigger]').setAttribute('aria-expanded','true');
  const options=selectable(control);
  const current=options.find(option=>option.checked||option.getAttribute('aria-selected')==='true');
  (current||options[last?options.length-1:0])?.focus({preventScroll:true});
  current?.scrollIntoView({block:'nearest'});
}
function choose(control,option) {
  const id=control.dataset.select,select=control.querySelector('select');
  select.value=option.dataset.value;
  control.querySelector('.select-value').innerHTML=option.querySelector('.select-option-label').innerHTML;
  control.querySelectorAll('[role="option"]').forEach(item=>item.setAttribute('aria-selected',String(item===option)));
  close(control);
  select.dispatchEvent(new Event('change',{bubbles:true}));
  document.getElementById(id+'-trigger')?.focus({preventScroll:true});
}
export function closeSelects() {document.querySelectorAll('.select-control.is-open').forEach(control=>close(control));}
export function initSelects() {
  let typed='',timer,typingControl;
  document.addEventListener('click',event=>{
    const control=event.target.closest('.select-control');
    if(!control){closeSelects();return;}
    const option=event.target.closest('[role="option"]');
    if(option){choose(control,option);return;}
    if(event.target.closest('[data-select-done]')){close(control,true);return;}
    if(event.target.closest('[data-select-clear]')){control.querySelectorAll('[data-select-choice]').forEach(input=>input.checked=false);syncMultiple(control);return;}
    if(event.target.closest('[data-select-trigger]'))control.classList.contains('is-open')?close(control,true):open(control);
  });
  document.addEventListener('change',event=>{if(event.target.matches('[data-select-choice]'))syncMultiple(event.target.closest('.select-control'));});
  document.addEventListener('focusin',event=>{
    document.querySelectorAll('.select-control.is-open').forEach(control=>{if(!control.contains(event.target))close(control);});
  });
  document.addEventListener('keydown',event=>{
    const control=event.target.closest('.select-control');
    if(!control)return;
    const expanded=control.classList.contains('is-open');
    if(event.key==='Escape'){if(expanded){event.preventDefault();close(control,true);}return;}
    if(event.key==='Tab'){if(expanded&&!control.classList.contains('multi-select'))close(control,true);return;}
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();
      if(!expanded){open(control);if(event.key==='Home'||event.key==='End'){const options=selectable(control);options[event.key==='Home'?0:options.length-1].focus();}return;}
      const options=selectable(control),index=options.indexOf(document.activeElement);
      const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;
      options[next].focus();return;
    }
    if(event.key.length===1 && event.key!==' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();if(typingControl!==control){typed='';typingControl=control;}clearTimeout(timer);typed+=event.key.toLocaleLowerCase('pt-BR');timer=setTimeout(()=>typed='',600);
      if(!expanded)open(control);
      selectable(control).find(option=>option.dataset.label.toLocaleLowerCase('pt-BR').startsWith(typed))?.focus();
    }
  });
}
