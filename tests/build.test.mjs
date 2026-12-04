import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {build} from '../scripts/build.mjs';

test('a publicação usa a mesma versão no HTML, nos estilos e em todos os módulos importados',async t=>{
  const output=await mkdtemp(path.join(os.tmpdir(),'camara-build-'));
  t.after(()=>rm(output,{recursive:true,force:true}));
  const {release}=await build({dist:output});
  const html=await readFile(path.join(output,'index.html'),'utf8');
  const references=[...html.matchAll(/(?:src|href)="(\.\/src\/[^\"]+)"/g)].map(match=>match[1]);
  assert.ok(references.length>=2);
  assert.equal(references.filter(reference=>reference.endsWith('/app.js')).length,1);
  for(const reference of references) {
    assert.ok(reference.startsWith(`./src/${release}/`));
    assert.ok((await readFile(path.join(output,reference),'utf8')).length>0);
  }
  const entry=references.find(reference=>reference.endsWith('/app.js'));
  const visited=new Set();
  async function visit(module) {
    if(visited.has(module))return;
    visited.add(module);
    const source=await readFile(module,'utf8');
    for(const match of source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)) {
      if(!match[1].startsWith('.'))continue;
      const dependency=path.resolve(path.dirname(module),match[1]);
      assert.ok(dependency.startsWith(path.join(output,'src',release)+path.sep));
      await visit(dependency);
    }
  }
  await visit(path.join(output,entry));
  assert.ok(visited.size>15);
  const info=JSON.parse(await readFile(path.join(output,'build-info.json'),'utf8'));
  assert.equal(info.release,release);
});

test('alterar uma dependência muda as URLs da próxima publicação, sem depender de limpar o cache',async t=>{
  const fixture=await mkdtemp(path.join(os.tmpdir(),'camara-release-'));
  t.after(()=>rm(fixture,{recursive:true,force:true}));
  for(const directory of ['src','assets','public/data'])await mkdir(path.join(fixture,directory),{recursive:true});
  await writeFile(path.join(fixture,'index.html'),'<meta charset="UTF-8"><script type="module" src="./src/app.js"></script>');
  await writeFile(path.join(fixture,'public/data/dashboard.json'),JSON.stringify({schemaVersion:1,records:[{}],meta:{sourceSha256:'test'}}));
  await writeFile(path.join(fixture,'src/app.js'),"import {value} from './value.js';");
  await writeFile(path.join(fixture,'src/value.js'),'export const value=1;');
  const first=await build({root:fixture});
  assert.equal((await build({root:fixture})).release,first.release);
  await writeFile(path.join(fixture,'src/value.js'),'export const value=2;');
  const second=await build({root:fixture});
  assert.notEqual(first.release,second.release);
  const html=await readFile(path.join(second.dist,'index.html'),'utf8');
  assert.ok(html.includes(`src/${second.release}/app.js`));
  assert.ok(!html.includes(`src/${first.release}/app.js`));
  assert.equal(await readFile(path.join(second.dist,'src',second.release,'value.js'),'utf8'),'export const value=2;');
});
