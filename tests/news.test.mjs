import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeNews} from '../src/services/data.js';
import {selectNews} from '../src/data/news.js';
import {safeUrl,escape,csvValue} from '../src/utils/format.js';
const base=[{id:'test-1',title:'Título de teste',date:'2026-01-01',description:'Conteúdo apenas de teste',network:'Teste',url:'https://example.org/item'}];
test('textos iguais são agrupados sem perder links e propostas de cada fonte',()=>{
  const rows=[{...base[0],category:'Código A'},{...base[0],id:'test-2',network:'Outra rede',category:'Código B'}];
  const selection=selectNews(rows,{search:'',network:'',order:'newest'});
  assert.equal(selection.groups.length,1);assert.equal(selection.publications,2);
  assert.equal(selection.groups[0].sources.length,2);assert.deepEqual(selection.groups[0].categories,['Código A','Código B']);
  assert.equal(selectNews(rows,{search:'',network:'Teste',order:'newest'}).publications,1);
});
test('notícias: acrescentar, substituir, ocultar e preservar campos existentes',()=>{
  const result=mergeNews(base,{mode:'merge',items:[{id:'test-1',title:'Título revisado de teste',featured:true}]});
  assert.equal(result[0].title,'Título revisado de teste');assert.equal(result[0].url,base[0].url);
  assert.equal(mergeNews(base,{mode:'replace',items:[]}).length,0);
  assert.equal(mergeNews(base,{mode:'merge',items:[{id:'test-1',hidden:true}]}).length,0);
});
test('notícias: rejeitar datas inválidas, links executáveis e imagem sem descrição',()=>{
  assert.throws(()=>mergeNews([],{mode:'replace',items:[{...base[0],date:'2026-02-31'}]}));
  assert.throws(()=>mergeNews([],{mode:'replace',items:[{...base[0],url:'javascript:alert(1)'}]}));
  assert.throws(()=>mergeNews([],{mode:'replace',items:[{...base[0],image:'assets/noticia.jpg'}]}));
  assert.throws(()=>mergeNews([],{mode:'replace',items:[base[0],base[0]]}));
});
test('texto de origem não é executado; exportação não cria fórmulas',()=>{
  assert.equal(escape('<script>"&'), '&lt;script&gt;&quot;&amp;');
  assert.equal(safeUrl('javascript:alert(1)'),null);
  assert.equal(safeUrl('https://example.org'), 'https://example.org/');
  assert.equal(csvValue('=1+1'), '"\'=1+1"');
  assert.equal(csvValue(null),'""');assert.equal(csvValue(0),'"0"');
});
