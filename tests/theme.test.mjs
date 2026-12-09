import test from 'node:test';
import assert from 'node:assert/strict';
import {setTheme,syncThemeButtons,THEME_KEY} from '../src/components/theme.js';

test('modo escuro mantém o controle acessível e salva a escolha',()=>{
  const attributes=new Map(),label={textContent:''},meta={content:''},saved=[];
  meta.setAttribute=(key,value)=>{if(key==='content')meta.content=value;};
  const button={setAttribute:(key,value)=>attributes.set(key,value),querySelector:()=>label};
  const doc={documentElement:{dataset:{}},querySelector:()=>meta,querySelectorAll:()=>[button]};
  const storage={setItem:(key,value)=>saved.push([key,value])};
  setTheme('dark',{doc,storage});
  assert.equal(doc.documentElement.dataset.theme,'dark');
  assert.equal(meta.content,'#0b171a');
  assert.equal(attributes.get('aria-pressed'),'true');
  assert.equal(attributes.get('aria-label'),'Ativar modo claro');
  assert.equal(label.textContent,'Modo claro');
  assert.deepEqual(saved.at(-1),[THEME_KEY,'dark']);
  setTheme('light',{doc,storage});
  assert.equal(meta.content,'#092e36');
  assert.equal(attributes.get('aria-pressed'),'false');
  assert.equal(label.textContent,'Modo escuro');
  assert.deepEqual(saved.at(-1),[THEME_KEY,'light']);
  syncThemeButtons(doc);
  assert.equal(attributes.get('aria-label'),'Ativar modo escuro');
});
