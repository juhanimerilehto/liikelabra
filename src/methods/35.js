'use strict';
// Exact per-transition support under a bounded change for incomplete pairs only. No small-cell values exported.
module.exports=function peittoraja(a,{step,exceptions:budget},{t,check,metric:m,fmt,pack,chart,unique,group,num,avg,rnd,distinct}){
 distinct(a,['area','year']);
 const years=unique(a.map(r=>r.year)).sort(num),areas=[...group(a,'area').values()].map(rr=>new Map(rr.map(r=>[r.year,r.percent])));
 check(years.length>=2&&years.length<=40&&areas.length>=2&&years.length*areas.length===a.length,
  'Jokaiselle kunnalle tarvitaan rivi jokaiselta vuodelta. Jätä puuttuva prosentti tyhjäksi. Käytä 2–40 vuotta.',
  'Include a row per municipality per year and leave missing percentages empty. Use 2–40 years.');
 function bounds(y,z,d){
  const sl=[],sh=[];
  let low=0,high=0,changes=[],first=[],last=[];
  for(const M of areas){
    const u=M.get(y),v=M.get(z);
    if(u!=null)first.push(u);if(v!=null)last.push(v);
    if(u!=null&&v!=null){low+=v-u;high+=v-u;changes.push(v-u);continue}
    const lower=Math.min(u??100,v==null?100:100-v),upper=Math.min(u==null?100:100-u,v??100);
    low-=Math.min(d,lower);high+=Math.min(d,upper);
    if(budget){sl.push(Math.max(0,lower-d));sh.push(Math.max(0,upper-d))}
  }
  const top=k=>k.sort((a,b)=>b-a).slice(0,budget).reduce((s,x)=>s+x,0);
  low-=top(sl);high+=top(sh);
  return {low:low/areas.length,high:high/areas.length,pairs:changes.length,paired:changes.length?avg(changes):null,
    cross:first.length&&last.length?avg(last)-avg(first):null};
 }
 // How many of the incomplete transitions must be exceptions to the
 // chosen cap before zero is attainable? Free their full support first.
 function exceptions(y,z,b){
  if(b.low<=1e-9&&b.high>=-1e-9)return 0;
  let gap=(b.low>0?b.low:-b.high)*areas.length;const slack=[];
  for(const M of areas){
    const u=M.get(y),v=M.get(z);if(u!=null&&v!=null)continue;
    const capacity=b.low>0?Math.min(u??100,v==null?100:100-v):Math.min(u==null?100:100-u,v??100);
    slack.push(Math.max(0,capacity-step));
  }
  slack.sort((a,b)=>b-a);
  for(let i=budget;i<slack.length;i++){gap-=slack[i];if(gap<=1e-8)return i+1-budget}
  return null;
 }
 const records=[];
 for(let i=1;i<years.length;i++){
   const x=years[i-1],y=years[i];
   const cur=bounds(x,y,step);let critical=null;
   const possible=d=>{const b=bounds(x,y,d);return b.low<=1e-9&&b.high>=-1e-9};
   if(possible(100)){let lo=0,hi=100;for(let j=0;j<39;j++){const mid=(lo+hi)/2;if(possible(mid))hi=mid;else lo=mid}critical=hi}
   records.push([x+'–'+y,cur.low,cur.high,cur.paired,cur.cross,cur.pairs,areas.length-cur.pairs,critical,exceptions(x,y,cur)]);
 }
 const q=records.at(-1),stable=q[1]>1e-9||q[2]<-1e-9;
 const a0=years.at(-2),a1=years.at(-1);
 const exceeded=areas.filter(M=>M.get(a0)!=null&&M.get(a1)!=null&&Math.abs(M.get(a1)-M.get(a0))>step+1e-9).length;
 const scope=step===100?t('ilman erillistä muutosrajaa','without a change cap'):t('jos puuttuvan parin muutos on enintään '+step+' prosenttiyksikköä','if incomplete pairs change by at most '+step+' points');
 const caution=step===100?'':q[5]?t(' Havaituista pareista '+exceeded+'/'+q[5]+' ylittää asetetun rajan.',' Among observed pairs, '+exceeded+'/'+q[5]+' exceed the chosen cap.'):t(' Rajaa ei voitu verrata havaittuihin pareihin.','No complete pairs for checking the cap.');
 return pack([m(t('Alaraja','Lower bound'),q[1],'pp',2),m(t('Yläraja','Upper bound'),q[2],'pp',2),
 m(t('Havaittu molemmissa','Observed in both'),q[5],'/ '+areas.length,0)],
 t(q[0]+' muutos '+(stable?'säilyttää suuntansa':'voi osua nollaan')+(step===100?' ':', ')+scope+'. Kukin kunta painaa yhtä paljon.',
 q[0]+' change '+(stable?'keeps its sign':'can include zero')+' '+scope+'. Municipalities have equal weights.')+caution+(budget?t(' Enintään '+budget+' puutteellista paria saa poiketa muutosrajasta kutakin väliä kohti.',' Up to '+budget+' incomplete pairs per interval can exceed the cap.'):''),
 chart('range',t('Kuntien keskimääräisen muutoksen rajat','Bounds on mean municipal change'),[t('Alaraja','Lower'),t('Yläraja','Upper')],records.slice(-10).map(r=>r.slice(0,3)),{unit:'pp'}),
 [t('Väli','Waves'),t('Alaraja pp','Lower pp'),t('Yläraja pp','Upper pp'),t('Yhteiset pp','Matched pp'),t('Kaikki näkyvät pp','Available pp'),t('Parit','Pairs'),t('Puutteelliset','Incomplete'),t('Nollaraja pp','Tipping point pp'),t('Lisäpoikkeuksia nollaan','Extra exceptions to zero')],
 records.map(r=>r.map(x=>rnd(x))),
 {areas:areas.length,lower:q[1],upper:q[2],critical:q[7],exceptions:q[8],paired:q[3],available:q[4],n:q[5],exceeded});
};
