import {fold,plain} from '../utils/format.js';
import {filterValues} from './metrics.js';
// Agrupa apenas textos iguais no mesmo dia; mantém todas as fontes e propostas.
// Conteúdo editorial usa sua identidade própria, para preservar escolhas de edição.
export function selectNews(news,state) {
  const search=fold(state.search||'');
  const networks=filterValues(state.network);
  const rows=news.filter(n=>(!networks.length||networks.includes(n.network)) && (!search||fold([n.title,n.summary,n.description,n.category,n.network].join(' ')).includes(search))).sort((a,b)=>(state.order==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date))||a.id.localeCompare(b.id));
  const groups=new Map();
  for(const row of rows) {
    const key=row.origin==='Conteúdo editorial'||!row.description?row.id:row.date+'|'+fold(plain(row.description));
    if(!groups.has(key)) groups.set(key,{...row,sources:[],categories:[],featured:false});
    const group=groups.get(key);group.sources.push(row);group.featured ||= row.featured===true;
    if(row.category && !group.categories.includes(row.category)) group.categories.push(row.category);
  }
  return {publications:rows.length,groups:[...groups.values()]};
}
