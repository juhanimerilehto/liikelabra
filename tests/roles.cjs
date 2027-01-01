'use strict';
// Controlled timing comparison: both methods run on the same V8 process.
// The ordinary method recomputes a maximum matching for every skill and absence.
const lab=require('../'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const cmp=(a,b)=>a<b?-1:Number(a>b);
function team(seed){
 let x=seed;
 const pick=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
 const rows=[];
 for(let i=0;i<30;i++){
  const first=i<28?i%10:Math.floor(pick()*10);
  for(let j=0;j<10;j++)if(j===first||pick()<.075)rows.push({person:'P'+(i+1).toString().padStart(2,'0'),role:'R'+j,need:j<8?3:2});
 }
 return rows
}
function full(rows){
 const skills=Array.from({length:30},(_,i)=>new Set(rows.filter(r=>r.person==='P'+(i+1).toString().padStart(2,'0')).map(r=>r.role)));
 const places=Array.from({length:10},(_,i)=>'R'+i).flatMap((r,j)=>Array(j<8?3:2).fill(r));
 const roles=[...new Set(places)],edges=skills.map(s=>places.flatMap((r,j)=>s.has(r)?[j]:[]));
 const gap=out=>{
  const assign=new Int16Array(places.length).fill(-1),seen=new Int16Array(places.length).fill(-1);
  function put(p,loop){
   for(const j of edges[p]){
    if(seen[j]===loop)continue;
    seen[j]=loop;
    if(assign[j]<0||put(assign[j],loop)){assign[j]=p;return true}
   }
   return false
  }
  let n=places.length;
  for(let i=0;i<skills.length&&n;i++)if(out!==i&&put(i,i))n--;
  return n
 };
 const before=skills.map((_,i)=>gap(i));
 const result=[];
 for(const [i,set] of skills.entries())for(const r of roles)if(!set.has(r)){
  const prev=edges[i];
  edges[i]=prev.concat(places.flatMap((k,j)=>k===r?[j]:[]));
  const after=skills.map((_,j)=>gap(j));edges[i]=prev;
  result.push(['P'+(i+1).toString().padStart(2,'0'),r,after.filter((v,j)=>v<before[j]).length,after.filter((v,j)=>!v&&before[j]).length,Math.max(...after)]);
 }
 return result.sort((a,b)=>a[4]-b[4]||b[3]-a[3]||b[2]-a[2]||cmp(a[1],b[1])||cmp(a[0],b[0]));
}
const fast=rows=>lab.run(23,rows).table.rows;
const time=fn=>{let start=process.hrtime.bigint();const result=fn();return [Number(process.hrtime.bigint()-start)/1e6,result]};
const median=x=>{x.sort((a,b)=>a-b);return (x[Math.floor((x.length-1)/2)]+x[Math.floor(x.length/2)])/2};
for(let i=0;i<4;i++){const rows=team(271+i);full(rows);fast(rows)}
let stats=[];
for(let i=0;i<24;i++){
 const a=team(7540+i);
 let regular,actual;
 if(i%2){regular=time(()=>full(a));actual=time(()=>fast(a))}else{actual=time(()=>fast(a));regular=time(()=>full(a))}
 assert.deepEqual(actual[1],regular[1]);
 const supply=k=>a.filter(r=>r.role===k).length/a.find(r=>r.role===k).need;
 const flexible=p=>a.filter(r=>r.person===p).length;
 const rare=[...regular[1]].sort((u,v)=>supply(u[1])-supply(v[1])||cmp(u[1],v[1])||flexible(v[0])-flexible(u[0])||cmp(u[0],v[0]))[0];
 const best=actual[1][0];
 stats.push({seed:7540+i,exactMs:actual[0],recomputeMs:regular[0],candidates:regular[1].length,fixed:best[3],rareFixed:rare[3],worst:best[4],rareWorst:rare[4]});
}
const total=k=>stats.reduce((t,v)=>t+v[k],0);
const proposal=median(stats.map(s=>s.exactMs)),recompute=median(stats.map(s=>s.recomputeMs));
const report={node:process.version,n:stats.length,proposal,recompute,speedup:recompute/proposal,checked:total('candidates'),fixes:total('fixed'),rareFixes:total('rareFixed'),more:stats.filter(s=>s.fixed>s.rareFixed).length,less:stats.filter(s=>s.fixed<s.rareFixed).length};
console.log(JSON.stringify(report));
const dest=process.env.LIIKELABRA_RESULTS||path.join(__dirname,'results');
fs.mkdirSync(dest,{recursive:true});
fs.writeFileSync(path.join(dest,'roles.json'),JSON.stringify({...report,stats},null,2)+'\n');
