const integer = new Intl.NumberFormat('pt-BR');
const decimal = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:1});
export const number = value => value === null || value === undefined ? 'Não informado' : integer.format(value);
export const percent = (part, whole) => whole ? `${decimal.format(part/whole*100)}%` : 'Não disponível';
export const date = value => value ? new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')) : 'Data não informada';
export function dateRange(start,end) {
  const sameYear=start.slice(0,4)===end.slice(0,4);
  const format=(value,includeYear)=>new Intl.DateTimeFormat('pt-BR',{
    day:'2-digit',month:'short',...(includeYear ? {year:'numeric'} : {}),timeZone:'UTC'
  }).format(new Date(value+'T12:00:00Z')).replace('.','').replace(/ de ([a-z])/,(_,letter)=>` de ${letter.toUpperCase()}`);
  return `${format(start,!sameYear)} - ${format(end,true)}`;
}
export const month = value => new Intl.DateTimeFormat('pt-BR',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'-01T12:00:00Z')).replace('.','');
export const fullMonth = value => new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'-01T12:00:00Z'));
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const shorten = (value, max=145) => value.length > max ? value.slice(0,max).replace(/\s+\S*$/,'')+'…' : value;
export const plain = value => String(value).replace(/\s+/g,' ').trim();
export const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export function safeUrl(value, allowLocal=false) {
  if (typeof value !== 'string' || !value || /[\u0000-\u0020]/.test(value)) return null;
  if (allowLocal && /^(?:\.\/)?assets\/[\w./-]+$/.test(value) && !value.includes('..')) return value;
  try { const url = new URL(value); return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null; } catch { return null; }
}
export function csvValue(value) {
  let text = String(value ?? '');
  if (/^[=+@\-\t\r]/.test(text)) text = "'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
