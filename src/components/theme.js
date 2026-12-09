export const THEME_KEY='camara-pelo-brasil-theme';

export function syncThemeButtons(doc=document) {
  const dark=doc.documentElement.dataset.theme==='dark';
  for(const button of doc.querySelectorAll('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed',String(dark));
    button.setAttribute('aria-label',dark?'Ativar modo claro':'Ativar modo escuro');
    button.querySelector('.theme-toggle-label').textContent=dark?'Modo claro':'Modo escuro';
  }
}

export function setTheme(theme,{doc=document,storage}={}) {
  const selected=theme==='dark'?'dark':'light';
  doc.documentElement.dataset.theme=selected;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content',selected==='dark'?'#0b171a':'#092e36');
  try {(storage??window.localStorage).setItem(THEME_KEY,selected);} catch { /* O tema continua ativo nesta página. */ }
  syncThemeButtons(doc);
}
