import { safeUrl } from '../utils/format.js';
async function getJSON(url) {
  const response=await fetch(url,{cache:'no-store'});
  if (!response.ok) throw new Error(`Não foi possível carregar ${url} (HTTP ${response.status}).`);
  return response.json();
}
export function validateData(data) {
  if(data.schemaVersion!==1 || !Array.isArray(data.records) || !Array.isArray(data.news) || !data.meta?.dateStart || !data.meta?.dateEnd) throw new Error('Formato de dados incompatível. Execute a importação da planilha.');
  for(const records of [data.records,data.news]) {
    const ids=new Set();
    for(const row of records) {
      if(!row.id || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) || typeof row.description!=='string' || typeof row.network!=='string' || !Array.isArray(row.places)) throw new Error('Publicação incompleta no arquivo de dados.');
      if(ids.has(row.id))throw new Error('Publicação repetida dentro da mesma visão. Revise a planilha.');
      ids.add(row.id);
      if(row.geography) {
        const geo=row.geography;
        if(!Array.isArray(geo.mentions) || (geo.uf!==null && (!/^[A-Z]{2}$/.test(geo.uf) || geo.evidence?.uf!==geo.uf || geo.mentions[0]?.uf!==geo.uf)) || (geo.uf===null && (geo.evidence!==null || geo.mentions.length))) throw new Error('Classificação geográfica inválida. Execute a importação da planilha.');
      }
      for(const key of ['views','likes','comments','shares']) if(row[key]!==null && (!Number.isSafeInteger(row[key]) || row[key]<0)) throw new Error('Métrica inválida no arquivo de dados.');
    }
  }
  return data;
}
export function mergeNews(base,editorial) {
  if(!editorial || !['merge','replace'].includes(editorial.mode) || !Array.isArray(editorial.items)) throw new Error('Arquivo editorial inválido: informe mode e items.');
  const map = new Map(editorial.mode==='replace' ? [] : base.map(n=>[n.id,n]));
  const seen=new Set();
  for(const item of editorial.items) {
    if(!item.id || seen.has(item.id)) throw new Error('Cada notícia editorial precisa de um id único.');
    seen.add(item.id);
    if(item.hidden===true) {map.delete(item.id);continue;}
    const news={...map.get(item.id),...item,origin:'Conteúdo editorial'};
    if(typeof news.title!=='string' || !news.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(news.date||'') || Number.isNaN(Date.parse(news.date)) || new Date(news.date).toISOString().slice(0,10)!==news.date) throw new Error(`Notícia ${item.id}: título ou data inválidos.`);
    if(news.url && !safeUrl(news.url)) throw new Error(`Notícia ${item.id}: link inválido.`);
    if(news.image && !safeUrl(news.image,true)) throw new Error(`Notícia ${item.id}: imagem inválida.`);
    if(news.image && !news.imageAlt) throw new Error(`Notícia ${item.id}: informe imageAlt.`);
    news.description=news.description||news.summary||'';
    news.summary=news.summary||'';
    news.network=news.network||'Editorial';
    map.set(news.id,news);
  }
  return [...map.values()];
}
export async function loadData() {
  const config=await getJSON('./config.json');
  const data=await getJSON(config.dataUrl);
  validateData(data);
  return data;
}
