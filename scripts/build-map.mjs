import {readFile,writeFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const geo=JSON.parse(await readFile(new URL('data/geography/br-uf.geojson',root),'utf8'));
const states=JSON.parse(await readFile(new URL('data/geography/states.json',root),'utf8'));
const project=([lon,lat])=>[lon*Math.PI/180,-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))];
const polygons=geometry=>geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
const points=geo.features.flatMap(feature=>polygons(feature.geometry).flatMap(polygon=>polygon.flatMap(ring=>ring.map(project))));
const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
const scale=Math.min(560/(maxX-minX),560/(maxY-minY));
const point=coordinate=>{const [x,y]=project(coordinate);return [(x-minX)*scale+20,(y-minY)*scale+20];};
const area=ring=>ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0)/2;
function centroid(ring) {
  const sum=ring.reduce((result,p,i)=>{const q=ring[(i+1)%ring.length],a=p[0]*q[1]-q[0]*p[1];return [result[0]+(p[0]+q[0])*a,result[1]+(p[1]+q[1])*a];},[0,0]);
  const divisor=6*area(ring);
  return sum.map(value=>Number((value/divisor).toFixed(1)));
}
const result=geo.features.map(feature=>{
  const state=states.find(state=>String(state.id)===String(feature.properties.codarea));
  if(!state)throw new Error('UF desconhecida: '+feature.properties.codarea);
  const shape=polygons(feature.geometry).map(polygon=>polygon.map(ring=>ring.map(point)));
  const outline=shape.flatMap(polygon=>polygon).sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))[0];
  const [x,y]=centroid(outline);
  const d=shape.map(polygon=>polygon.map(ring=>'M'+ring.map(p=>p.map(v=>v.toFixed(1)).join(',')).join('L')+'Z').join('')).join('');
  return {...state,x,y,d};
}).sort((a,b)=>a.uf.localeCompare(b.uf));
if(result.length!==27||new Set(result.map(state=>state.uf)).size!==27)throw new Error('A malha precisa conter as 27 UFs.');
const size=[Number(((maxX-minX)*scale+40).toFixed(1)),Number(((maxY-minY)*scale+40).toFixed(1))];
await writeFile(new URL('src/data/brazil-states.js',root),'// Gerado por scripts/build-map.mjs a partir da malha oficial do IBGE.\nexport const mapViewBox='+JSON.stringify('0 0 '+size.join(' '))+';\nexport const brazilStates='+JSON.stringify(result)+';\n');
console.log(`Mapa gerado com ${result.length} UFs.`);
