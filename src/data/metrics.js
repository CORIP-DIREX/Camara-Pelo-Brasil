const NONE=Object.freeze([]);
export const EMPTY_FILTERS = Object.freeze({period:NONE, network:NONE, city:NONE, proposal:NONE, format:NONE, onlyProposals:NONE});
export const UNKNOWN = '__unknown__';
export function filterValues(value) {return [...new Set((Array.isArray(value)?value:[value]).filter(Boolean))];}
export function toggleFilterValue(value,choice) {
  const values=filterValues(value);
  return values.includes(choice)?values.filter(item=>item!==choice):[...values,choice];
}
export function filterRecords(records, filters) {
  const {period,network,city,proposal,format,onlyProposals}=Object.fromEntries(Object.entries(filters).map(([key,value])=>[key,filterValues(value)]));
  return records.filter(r=>(!period?.length || period.some(month=>r.date.startsWith(month))) &&
    (!network?.length || network.includes(r.network)) &&
    (!format?.length || format.includes(r.format?.trim()||'Não informado')) &&
    (!city?.length || city.some(value=>value===UNKNOWN ? !r.places.length : r.places.some(p=>p.city===value))) &&
    (!proposal?.length || proposal.some(value=>value===UNKNOWN ? !r.proposal : r.proposal===value)) &&
    (!onlyProposals?.length || Boolean(r.proposal?.trim())));
}
export function recordsInState(records,uf='') {
  return uf?records.filter(record=>primaryState(record)===uf):records;
}
export function primaryState(record) {
  return record.geography ? record.geography.uf : (record.places[0]?.uf ?? null);
}
export function sumKnown(records,key) {
  const values=records.map(r=>r[key]).filter(v=>v!==null && v!==undefined);
  return {value:values.length ? values.reduce((a,b)=>a+b,0) : null,known:values.length,missing:records.length-values.length};
}
export function overview(records) {
  const likes=sumKnown(records,'likes'),comments=sumKnown(records,'comments'),shares=sumKnown(records,'shares');
  const informed=[likes,comments,shares].filter(s=>s.value!==null);
  return {count:records.length,views:sumKnown(records,'views'),likes,comments,shares,
    interactions:informed.length ? informed.reduce((n,s)=>n+s.value,0) : null,
    completeInteractions:records.filter(r=>['likes','comments','shares'].every(k=>r[k]!==null&&r[k]!==undefined)).length,
    networks:new Set(records.map(r=>r.network)).size,
    located:records.filter(r=>primaryState(r)).length,
    cityCount:new Set(records.flatMap(r=>r.places.map(p=>p.city))).size};
}
export function byNetwork(records,metric='views') {
  const groups=Map.groupBy(records,r=>r.network);
  return [...groups].map(([name,rows])=>({name,count:rows.length,...(metric==='interactions'?{value:overview(rows).interactions,known:rows.filter(row=>postEngagement(row)!==null).length,missing:rows.filter(row=>postEngagement(row)===null).length}:sumKnown(rows,'views'))}))
    .sort((a,b)=>(b.value??-1)-(a.value??-1)||a.name.localeCompare(b.name,'pt-BR'));
}
export function byCity(records) {
  const groups = new Map();
  for (const record of records) for (const place of record.places) {
    const key=place.city;
    if (!groups.has(key)) groups.set(key,{...place,name:key,count:0});
    groups.get(key).count++;
  }
  return [...groups.values()].sort((a,b)=>b.count-a.count||a.city.localeCompare(b.city,'pt-BR'));
}
export function byState(records) {
  const groups=new Map();
  for(const record of records) {
    const uf=primaryState(record);
    if(!uf)continue;
    if(!groups.has(uf))groups.set(uf,[]);
    groups.get(uf).push(record);
  }
  const keys=['likes','comments','shares'];
  return [...groups].map(([uf,rows])=>{
    const summary=overview(rows);
    return {uf,count:rows.length,engagement:summary.interactions,likes:summary.likes.value,comments:summary.comments.value,shares:summary.shares.value,
      known:rows.filter(row=>keys.some(key=>row[key]!==null&&row[key]!==undefined)).length,
      complete:rows.filter(row=>keys.every(key=>row[key]!==null&&row[key]!==undefined)).length};
  });
}
export function monthSeries(records,start,end) {
  const counts=new Map();
  for (const r of records) {const key=r.date.slice(0,7);counts.set(key,(counts.get(key)||0)+1);}
  const result=[];
  const cursor = new Date(start.slice(0,7)+'-01T12:00:00Z');
  const last = new Date(end.slice(0,7)+'-01T12:00:00Z');
  for (;cursor<=last;cursor.setUTCMonth(cursor.getUTCMonth()+1)) {
    const key=cursor.toISOString().slice(0,7);
    result.push({key,count:counts.get(key)||0});
  }
  return result;
}
export function sortRecords(records,order='date') {
  return [...records].sort((a,b)=>(order==='views'?(b.views??-1)-(a.views??-1):order==='engagement'?(postEngagement(b)??-1)-(postEngagement(a)??-1):0)||(order==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date))||a.id.localeCompare(b.id));
}
export function dateExtent(records) {
  const dates=records.map(record=>record.date).sort();
  return dates.length?{start:dates[0],end:dates.at(-1)}:null;
}
export function byFormat(records) {
  return [...Map.groupBy(records,record=>record.format?.trim()||'Não informado')]
    .map(([name,rows])=>({name,count:rows.length}))
    .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'pt-BR'));
}
export function monthlyViews(records,range) {
  const span=range?.start&&range?.end?range:dateExtent(records);
  if(!span)return [];
  const groups=Map.groupBy(records,record=>record.date.slice(0,7));
  return monthSeries(records,span.start,span.end).map(item=>({...item,...sumKnown(groups.get(item.key)||[],'views')}));
}
export function topPost(records) { return sortRecords(records.filter(r=>r.views!==null),'views')[0] ?? null; }
export function postEngagement(record) {
  const values=['likes','comments','shares'].map(key=>record[key]).filter(value=>value!==null&&value!==undefined);
  return values.length?values.reduce((sum,value)=>sum+value,0):null;
}
export function mostEngagedPosts(records,limit=5) {
  return records.map(record=>({...record,engagement:postEngagement(record)})).filter(record=>record.engagement!==null)
    .sort((a,b)=>b.engagement-a.engagement||b.date.localeCompare(a.date)||a.id.localeCompare(b.id)).slice(0,limit);
}
