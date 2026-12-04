import { mkdir, cp, readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const projectRoot=fileURLToPath(new URL('../',import.meta.url));

async function sourceFiles(directory) {
  const entries=await readdir(directory,{withFileTypes:true});
  const files=await Promise.all(entries.map(entry=>entry.isDirectory()?sourceFiles(path.join(directory,entry.name)):[path.join(directory,entry.name)]));
  return files.flat().sort();
}

export async function build({root=projectRoot,dist=path.join(root,'dist')}={}) {
  const data=JSON.parse(await readFile(path.join(root,'public/data/dashboard.json'),'utf8'));
  if(data.schemaVersion!==1||!data.records.length)throw new Error('Execute npm run data:update antes do build.');
  const html=await readFile(path.join(root,'index.html'),'utf8');
  const hash=createHash('sha256').update(html);
  for(const file of await sourceFiles(path.join(root,'src')))hash.update(path.relative(root,file).replaceAll('\\','/')).update(await readFile(file));
  const release=hash.digest('hex').slice(0,16);
  await mkdir(dist,{recursive:true});
  for(const name of ['src','assets'])await cp(path.join(root,name),path.join(dist,name),{recursive:true});
  // A pasta da versão mantém também todos os imports relativos na mesma versão.
  // Assim um HTML novo nunca reutiliza módulos ou estilos de uma publicação anterior.
  await cp(path.join(root,'src'),path.join(dist,'src',release),{recursive:true});
  await cp(path.join(root,'public'),dist,{recursive:true});
  const publishedHtml=html.replaceAll('="./src/','="./src/'+release+'/').replace('<meta charset="UTF-8">',`<meta charset="UTF-8">\n  <meta name="dashboard-release" content="${release}">`);
  await writeFile(path.join(dist,'index.html'),publishedHtml);
  await writeFile(path.join(dist,'build-info.json'),JSON.stringify({release,builtAt:new Date().toISOString(),sourceSha256:data.meta.sourceSha256},null,2));
  return {release,dist};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const {release}=await build();
  console.log(`Build ${release} concluído em dist/. Execute npm run preview para conferir.`);
}
