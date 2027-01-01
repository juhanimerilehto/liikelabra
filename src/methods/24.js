'use strict';
module.exports=function vuorojousto(a,{preferred,change,nextWeek},{t,check,metric:m,pack,chart,num,distinct,group,fmt}){
 distinct(a,['week','minute']);
 const weeks=[...group(a,'week')].sort((a,b)=>a[0]-b[0]);
 const choices=weeks.map(w=>w[1].map(r=>r.minute).sort(num)),n=choices.length;
 check(n>=2&&n<=52&&choices.every(x=>x.length>=2&&x.length<=8),'Tarvitaan 2–52 harjoitusviikkoa, joilla kullakin on 2–8 eri vuorovaihtoehtoa.','Use 2–52 training weeks, each with 2–8 distinct slots.');
 const link=(x,y)=>x==null||y==null?0:change*Math.abs(x-y),pref=x=>Math.abs(x-preferred);
 const cache=new Map();
 function repair(i,l,x,r,s){
  if(!nextWeek)s=null;
  const key=[i,l,x,r,s].join('|');if(cache.has(key))return cache.get(key);
  const cost=(v,w)=>pref(v)+link(l,v)+link(v,w)+(w==null?0:pref(w)+link(w,s));
  const options=nextWeek&&r!=null?choices[i+1]:[r];
  let pick=null;
  for(const alt of choices[i])if(alt!==x)for(const after of options){
    const value=cost(alt,after);
    if(!pick||value<pick.value||value===pick.value&&after===r&&pick.after!==r)pick={value,alt,after};
  }
  pick.delta=pick.value-cost(x,r);cache.set(key,pick);
  return pick;
 }
 const at=(path,i)=>repair(i,path[i-1],path[i],path[i+1],path[i+2]);
 // Each partial path stores cost and worst increase if a decision with both neighbours fixed is cancelled.
 let prev=choices[0].map(x=>({path:[x],cost:pref(x),extra:0}));
 for(let i=1;i<n;i++){
  const pool=new Map();
  for(const z of prev)for(const now of choices[i]){
   const path=z.path.concat(now),last=z.path.at(-1),j=i-1-nextWeek;
   const delta=j<0?0:at(path,j).delta;
   const cost=z.cost+pref(now)+link(now,last),extra=Math.max(z.extra,delta),key=path.slice(-2-nextWeek).join(',');
   const bucket=pool.get(key)??[];
   // Dominated labels can never win even when a later repair is worse.
   if(bucket.some(q=>q.cost<=cost&&q.cost+q.extra<=cost+extra))continue;
   const keep=bucket.filter(q=>!(cost<=q.cost&&cost+extra<=q.cost+q.extra));
   keep.push({path,cost,extra});pool.set(key,keep);
  }
  prev=[...pool.values()].flat();
 }
 for(const v of prev){
    for(let j=n-1-nextWeek;j<n;j++)v.extra=Math.max(v.extra,at(v.path,j).delta);
    v.worst=v.cost+v.extra
 }
 const best=prev.sort((a,b)=>a.worst-b.worst||a.cost-b.cost)[0],plain=prev.sort((a,b)=>a.cost-b.cost||a.worst-b.worst)[0];
 const clock=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
 const out=best.path.map((x,i)=>{const e=at(best.path,i);return [weeks[i][0],clock(x),clock(e.alt),e.delta,clock(plain.path[i]),e.after==null?'':clock(e.after),best.cost+e.delta]});
 return pack([m(t('Pahin haitta','Worst cost'),best.worst,t('pistettä','points')),m(t('Ilman varautumista','Unprotected worst'),plain.worst),m(t('Varmuuden hinta','Extra normal cost'),best.cost-plain.cost)],
 t((nextWeek?'Peruutusviikon lisäksi myös seuraava aika saa muuttua. ':'Jos vuoro peruuntuu, vain sen viikon aikaa vaihdetaan. ')+(plain.worst===best.worst?'Tässä aikataulussa myös tavallinen valinta kestää peruutuksen yhtä hyvin.':'Pahin kokonaiskustannus pienenee '+fmt(plain.worst-best.worst)+' painotettua minuuttia.'),
 (nextWeek?'The following week may also change. ':'Only the cancelled week changes. ')+(plain.worst===best.worst?'The regular schedule is just as robust for these slots.':'The worst total cost falls by '+fmt(plain.worst-best.worst)+' weighted minutes.')),
 chart('line',t('Aloitusajat harjoitusviikoittain','Start times by practice week'),[t('Valinta','Primary'),t('Varavuoro','Fallback')],out.map((r,i)=>[r[0],best.path[i],at(best.path,i).alt]),{clock:true,markerY:preferred}),
 [t('Viikko','Week'),t('Vuoro','Primary'),t('Varalla','Backup'),t('Muutos pisteissä','Cost change'),t('Perusratkaisu','Nominal'),t('Seuraava silloin','Next after repair'),t('Kausihaitta','Season cost')],out,
 {regular:best.cost,worst:best.worst,base:plain.cost,baseWorst:plain.worst});
};
