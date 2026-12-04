import {escape as e} from '../utils/format.js';
import {icon} from './icons.js';
import {socialLogo} from './social.js';

export function selectField({id,label,options,value='',filter='',networks=false,cls=''}) {
  const selected=options.find(([key])=>key===value)||options[0];
  const content=([key,text])=>`${networks?socialLogo(key):''}<span>${e(text)}</span>`;
  return `<div class="select-field ${cls}"><label id="${id}-label" for="${id}-trigger">${e(label)}</label><div class="select-control" data-select="${id}">
    <select id="${id}" ${filter?`data-filter="${filter}"`:''} hidden tabindex="-1" aria-hidden="true">${options.map(([key,text])=>`<option value="${e(key)}" ${key===value?'selected':''}>${e(text)}</option>`).join('')}</select>
    <button type="button" class="select-trigger" id="${id}-trigger" data-select-trigger aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-listbox" aria-labelledby="${id}-label ${id}-value"><span class="select-value" id="${id}-value">${content(selected)}</span>${icon('chevron')}</button>
    <div class="select-popup" hidden><div role="listbox" id="${id}-listbox" aria-labelledby="${id}-label">${options.map(option=>`<button type="button" class="select-option" role="option" tabindex="-1" aria-selected="${option[0]===value}" data-value="${e(option[0])}" data-label="${e(option[1])}"><span class="select-option-label">${content(option)}</span>${icon('check','select-check')}</button>`).join('')}</div></div>
  </div></div>`;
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
  const below=window.innerHeight-bounds.bottom-16,above=below<240&&bounds.top>below;
  popup.classList.toggle('opens-above',above);
  popup.style.maxHeight=Math.max(120,Math.min(340,(above?bounds.top:below)-16))+'px';
  popup.hidden=false;
  control.querySelector('[data-select-trigger]').setAttribute('aria-expanded','true');
  const options=[...control.querySelectorAll('[role="option"]')];
  const current=options.find(option=>option.getAttribute('aria-selected')==='true');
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
    if(event.target.closest('[data-select-trigger]'))control.classList.contains('is-open')?close(control,true):open(control);
  });
  document.addEventListener('focusin',event=>{
    document.querySelectorAll('.select-control.is-open').forEach(control=>{if(!control.contains(event.target))close(control);});
  });
  document.addEventListener('keydown',event=>{
    const control=event.target.closest('.select-control');
    if(!control)return;
    const expanded=control.classList.contains('is-open');
    if(event.key==='Escape'){if(expanded){event.preventDefault();close(control,true);}return;}
    if(event.key==='Tab'){if(expanded)close(control,true);return;}
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();
      if(!expanded){open(control);if(event.key==='Home'||event.key==='End'){const options=control.querySelectorAll('[role="option"]');options[event.key==='Home'?0:options.length-1].focus();}return;}
      const options=[...control.querySelectorAll('[role="option"]')],index=options.indexOf(document.activeElement);
      const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;
      options[next].focus();return;
    }
    if(event.key.length===1 && event.key!==' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();if(typingControl!==control){typed='';typingControl=control;}clearTimeout(timer);typed+=event.key.toLocaleLowerCase('pt-BR');timer=setTimeout(()=>typed='',600);
      if(!expanded)open(control);
      [...control.querySelectorAll('[role="option"]')].find(option=>option.dataset.label.toLocaleLowerCase('pt-BR').startsWith(typed))?.focus();
    }
  });
}
