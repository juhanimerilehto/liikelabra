'use strict';
// Evening counts already point in the reverse direction. Control swaps use other dates of the same weekday.
module.exports=function paluukaiku(a,{minDays,withinMonth},{t,check,metric:m,fmt,pack,chart,distinct,day,group,avg,sum,rnd}){
 distinct(a,['route','day']);
 const dates=group(a,'day'),routes=group(a,'route');
 check(routes.size>=2&&[...dates.values()].every(rr=>rr.length===routes.size),'Tarvitaan vähintään kaksi reittiä ja jokainen päivä jokaiselle reitille. Merkitse todellinen nolla luvulla 0.','Need at least two routes with the same set of dates. Record true zeros explicitly.');
 let dropped=0;
 for(const rows of dates.values()){
   const am=sum(rows.map(r=>r.morning)),pm=sum(rows.map(r=>r.evening));
   if(!am||!pm){dropped++;continue}
   for(const r of rows){r.x=100*r.morning/am;r.y=100*r.evening/pm;r.w=new Date(r.day).getUTCDay()}
 }
 // Include the observed pairing in the randomisation reference.
 // At a fixed stratum size n, replacing the diagonal changes the contrast
 // by n/(n-1) times the diagonal change. The off-diagonal total is fixed.
 const series=[...dates.values()].filter(r=>r[0].w!==undefined).map(v=>v.slice().sort((x,y)=>x.route<y.route?-1:x.route>y.route?1:0)).sort((x,y)=>x[0].day<y[0].day?-1:1);
 const blocksPerm=[...group(series,r=>withinMonth?r[0].day.slice(0,7)+'/'+r[0].w:r[0].w).values()].filter(v=>v.length>1);
 const effort=sum(blocksPerm.map(b=>b.length*b.length*routes.size));
 let pValue=null;
 const draws=1999;
 if(effort<=5000000&&series.length<=2000){
   const matrices=blocksPerm.map(rr=>rr.map(day=>rr.map(other=>day.reduce((s,x,k)=>s+Math.min(x.x,other[k].y),0)*rr.length/(rr.length-1))));
   const observed=matrices.reduce((s,z)=>s+z.reduce((v,row,i)=>v+row[i],0),0);
   let state=872061,atLeast=0;
   const rand=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
   const permutations=matrices.map(z=>z.map((_,i)=>i));
   for(let draw=0;draw<draws;draw++){
     let score=0;
     for(let j=0;j<matrices.length;j++){
       const q=permutations[j],z=matrices[j];
       for(let i=q.length-1;i>0;i--){const k=Math.floor(rand()*(i+1));[q[i],q[k]]=[q[k],q[i]]}
       for(let i=0;i<q.length;i++)score+=z[i][q[i]];
     }
     if(score>=observed-1e-8)atLeast++;
   }
   pValue=(1+atLeast)/(draws+1);
 }
 const result=[];
 for(const [route,rr] of routes){
  const blocks=[];
  for(const z of group(rr.filter(r=>r.w!==undefined),r=>withinMonth?r.day.slice(0,7)+'/'+r.w:r.w).values()){
    if(z.length<2)continue;
    const y=z.map(r=>r.y).sort((a,b)=>a-b),p=[0];
    for(const v of y)p.push(p.at(-1)+v);
    let aligned=0,control=0,raw=0;
    for(const r of z){
      let l=0,h=y.length;
      while(l<h){const mid=(l+h)>>1;if(y[mid]<=r.x)l=mid+1;else h=mid}
      const self=Math.min(r.x,r.y);aligned+=self;
      control+=(p[l]+(y.length-l)*r.x-self)/(y.length-1);
      raw+=Math.min(r.morning,r.evening)
    }
    blocks.push({weekday:z[0].w,count:z.length,aligned,control,raw});
  }
  const total=k=>sum(blocks.map(o=>o[k])),n=total('count');
  if(n<minDays)continue;
  const delta=total('aligned')-total('control');
  const weekdays=[...group(blocks,'weekday').values()];
  const jack=weekdays.length>=2?weekdays.map(items=>(delta-sum(items.map(z=>z.aligned-z.control)))/(n-sum(items.map(z=>z.count)))):[];
  result.push([route,n,total('aligned')/n,total('control')/n,delta/n,jack.length?Math.min(...jack):null,total('raw')/n])
 }
 check(result.length>0,'Ei tarpeeksi keskenään vertailtavia päiviä. Pienennä päivärajaa tai lisää havaintoja.','Not enough comparable dates. Reduce the day threshold or add observations.');
 result.sort((a,b)=>b[4]-a[4]);
 const gain=sum(result.map(x=>x[4])),same=sum(result.map(x=>x[2])),ctrl=sum(result.map(x=>x[3])),stable=result.filter(x=>x[5]>0).length;
 const out=pack([m(t('Saman päivän lisä','Same-day excess'),gain,'pp',2),m(t('Päällekkäisyys','Overlap'),same,'%',1),m(t('Vakaa suunta','Stable positive'),stable,'/ '+result.length,0)],
 t('Vastakkaisten reittiosuuksien päällekkäisyys on '+fmt(same,2)+' %. Saman viikonpäivän muina iltoina vertailu on '+fmt(ctrl,2)+' %. Yksittäisiä matkoja ei yhdistetä.'+(dropped?' Pois jäi '+dropped+' tyhjää päivää.':''),
 'Reverse route shares overlap by '+fmt(same,2)+'%. Other evenings on the same weekday give '+fmt(ctrl,2)+'%. No individual trips are linked.'+(dropped?' Omitted '+dropped+' empty days.':'')),
 chart('bars',t('Suurin ero muihin saman viikonpäivän iltoihin','Largest differences from other same-weekday evenings'),[t('Lisä, pp','Excess, pp')],result.slice(0,8).map(r=>[r[0],r[4]])),
 [t('Reitti','Route'),t('Päiviä','Days'),t('Sama %','Same %'),t('Muu %','Other %'),t('Lisä pp','Excess pp'),t('Pienin ilman yhtä viikonpäivää','Min. weekday omitted'),t('Raakapareja/pv','Raw pairs/day')],result.map(r=>r.map(x=>rnd(x,5))),
 {gain,same,ctrl,stable,dropped,n:result.length,days:result[0][1],pValue,draws:pValue==null?0:draws,strata:blocksPerm.length});
 out.summary+=pValue==null?t(' Aineisto on liian suuri satunnaistustestiin.',' Too many observations for the randomisation test.'):
   t(' Yksisuuntaisen sekoitustestin p = '+fmt(pValue,4)+' (1 999 arvontaa). Koko illan reittijakauma vaihtaa päivää saman viikonpäivän sisällä'+(withinMonth?' samassa kuussa':'')+'.',
     ' One-sided permutation p = '+fmt(pValue,4)+' (1,999 draws). Whole evenings move between dates with the same weekday'+(withinMonth?' in the same month':'')+'.');
 return out;
};
