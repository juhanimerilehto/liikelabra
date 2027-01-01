'use strict';
// Robust inventory envelope under independent timestamp shifts. Returns at the same instant are usable first.
module.exports=function kiertovara(a,{delay,clock,faults,repair},{t,check,metric:m,fmt,pack,chart,distinct,group,sum}){
 distinct(a,['station','minute']);
 const result=[],docks=[];
 function inventory(rows,lag,k=0,shift=0){
   let balance=0,peak=0,time=null,j=0,b=0,susceptible=0,c=0;
   // At a fixed prefix, only recently usable returns can be knocked out.
   // Maximise over the prefix and at most k disrupted returns in either order.
   for(const r of rows){
     while(j<rows.length&&rows[j].minute+lag<=r.minute){
       susceptible+=rows[j].arrives;balance-=rows[j++].arrives;
     }
     while(b<j&&rows[b].minute+lag+repair<=r.minute)susceptible-=rows[b++].arrives;
     while(c<rows.length&&rows[c].minute+shift<=r.minute)balance-=rows[c++].add||0;
     balance+=r.leaves+(r.remove||0);
     const need=balance+Math.min(k,susceptible);
     if(need>peak){peak=need;time=r.minute}
   }
   return {peak,time}
 }
 for(const [station,rows] of group(a,'station')){
   rows.sort((a,b)=>a.minute-b.minute);
   const idle=inventory(rows,0),typical=inventory(rows,delay);
   const lower=inventory(rows,delay-2*clock,0,-2*clock),upper=inventory(rows,delay+2*clock,0,2*clock);
   const net=Math.max(0,sum(rows.map(r=>r.leaves-r.arrives+(r.remove||0)-(r.add||0))));
   const impaired=inventory(rows,delay+2*clock,faults,2*clock);
   const counts=[...new Set(rows.map(r=>r.docks).filter(x=>x!=null))];
   check(counts.length<=1,'Saman aseman telakkamäärä vaihtelee.','Inconsistent capacity for one station.');
   const cap=counts[0]??null;
   // Physical occupancy peaks when all incoming bikes are early. At a tie
   // they occupy a dock before a departure frees one. No turnaround on docks.
   let high=0,delta=0,idx=0;
   for(const r of rows){
     while(idx<rows.length&&rows[idx].minute+2*clock<r.minute){
       const z=rows[idx++];delta-=z.leaves+(z.remove||0)
     }
     delta+=r.arrives+(r.add||0);high=Math.max(high,delta);
   }
   const safe=impaired.peak+high;
   docks.push([station,cap,impaired.peak,high,safe,cap==null?null:cap-high,cap==null?null:Math.max(0,safe-cap),sum(rows.map(z=>z.add||0)),sum(rows.map(z=>z.remove||0))]);
   result.push([station,lower.peak,typical.peak,impaired.peak,idle.peak,net,impaired.time,upper.peak]);
 }
 result.sort((a,b)=>b[3]-a[3]);
 const total=i=>sum(result.map(r=>r[i]));
 const nShort=docks.filter(x=>x[6]>0).length,known=docks.filter(x=>x[1]!=null).length;
 const resultPack=pack([m(t('Kellon mukaan','At recorded times'),total(2),t('pyörää','bikes'),0),m(t('Pienin tarve','Lower bound'),total(1),'',0),m(t('Suurin tarve','Upper bound'),total(3),'',0)],
 t('Annetuilla tapahtumilla päivän alkuun tarvitaan '+total(1)+'–'+total(3)+' pyörää. Kellovirhe yksin nostaa ylärajan '+total(7)+' pyörään. Erotus kuvaa ylimääräisten viiveiden varaa.',
 'Under the supplied flows, the day requires '+total(1)+'–'+total(3)+' bikes at opening. Clock uncertainty alone gives an upper limit of '+total(7)+'. The difference covers extra delays.'),
 chart('range',t('Aloituspyörien tarve asemittain','Opening inventory by station'),[t('Alaraja','Lower'),t('Yläraja','Upper')],result.slice(0,9).map(r=>[r[0],r[1],r[3]])),
 [t('Asema','Station'),t('Alaraja','Lower'),t('Arvio','Estimate'),t('Yläraja','Upper'),t('Heti käytössä','Instant'),t('Päivän netto','Daily net'),t('Huippuminuutti','Peak minute'),t('Vain kellovirhe','Clock only')],result,
 {min:total(1),typical:total(2),max:total(3),instant:total(4),net:total(5),clockOnly:total(7),knownCapacity:known,insufficient:nShort,requiredDocks:sum(docks.map(x=>x[4]))});
 resultPack.summary+=known?t(' Telakkamäärä tiedossa '+known+' asemalla, joista '+nShort+' jää alle häiriövaran.',' Capacity supplied for '+known+' stations. '+nShort+' cannot cover all modelled disruptions.'):t(' Tarvittavat telakat näkyvät lisätaulukossa.',' See the extra table for required docks.');
 resultPack.reports=[{title:t('Telakat ja siirrot','Docks and transfers'),description:t('Palautus vie telakan heti. Alussa tarvitaan sekä varapyöriä että tyhjiä telakoita. Jos yläraja alittaa vähimmäistarpeen, annettu kapasiteetti ei riitä kaikkiin skenaarioihin.','Returns occupy docks immediately. Keep both bikes and empty docks at opening. If the upper limit is below the minimum, no opening stock covers all scenarios.'),
   headers:[t('Asema','Station'),t('Telakoita','Capacity'),t('Alussa vähintään','Minimum opening'),t('Tyhjiä alussa','Empty at opening'),t('Tarvittavat telakat','Required docks'),t('Alussa enintään','Maximum opening'),t('Puuttuu telakoita','Dock deficit'),t('Tuodut','Added'),t('Viedyt','Removed')],rows:docks.sort((a,b)=>b[6]-a[6]||b[4]-a[4])}];
 return resultPack;
};
