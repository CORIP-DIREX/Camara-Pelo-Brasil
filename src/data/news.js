import {fold,plain} from '../utils/format.js';
import {filterRecords,sortRecords} from './metrics.js';
// Agrupa apenas textos iguais no mesmo dia; mantém todas as fontes e propostas.
// Conteúdo editorial usa sua identidade própria, para preservar escolhas de edição.
export function selectNews(news,state) {
  const search=fold(state.search||'');
  const filters=state.filters||{network:state.network};
  const rows=sortRecords(filterRecords(news,filters).filter(n=>!search||fold([n.title,n.summary,n.description,n.category,n.proposal,n.network].join(' ')).includes(search)),state.order==='newest'?'date':state.order||'engagement');
  const groups=new Map();
  for(const row of rows) {
    const key=row.origin==='Conteúdo editorial'||!row.description?row.id:row.date+'|'+fold(plain(row.description));
    if(!groups.has(key)) groups.set(key,{...row,sources:[],categories:[],featured:false});
    const group=groups.get(key);group.sources.push(row);group.featured ||= row.featured===true;
    if(row.category && !group.categories.includes(row.category)) group.categories.push(row.category);
  }
  return {publications:rows.length,records:rows,groups:[...groups.values()]};
}
