'use strict';
// Two thermal clocks compete with a current-weather-only model. Final year is untouched in selection.
module.exports=function sohjojalki(a,{maxDays},{t,check,metric:m,fmt,pack,chart,unique,day,distinct,rnd,avg,sum,clamp}){
 distinct(a,['day']);a.sort((x,y)=>day(x.day)-day(y.day));
 check(a.every(r=>r.rain<=500&&r.snow<=800),'Tarkista sade (mm) ja lumensyvyys (cm).','Check precipitation (mm) and snow depth (cm).');
 const years=unique(a.map(r=>+r.day.slice(0,4))),test=years.at(-1),val=test-1;
 const start=day(a[0].day);
 for(let i=0;i<a.length;i++){
   const r=a[i];r.y=+r.day.slice(0,4);r.d=day(r.day);
   const phi=(r.d-start)*2*Math.PI/365.2425,wd=new Date(r.day).getUTCDay();
   r.X=[1,(r.d-start)/365.2425,Math.sin(phi),Math.cos(phi),Math.sin(phi*2),Math.cos(phi*2),
    ...[1,2,3,4,5,6].map(k=>Number(wd===k)),r.temp/10,Math.max(0,r.temp-10)/10,Math.log1p(r.rain),Math.log1p(r.snow),Number(r.snow>0)];
 }
 const complete=a.filter(r=>r.count!==null),train=complete.filter(r=>r.y<val),dev=complete.filter(r=>r.y===val),hold=complete.filter(r=>r.y===test);
 check(train.length>=250&&dev.length>=100&&hold.length>=100,'Tarvitaan vähintään kolme vuotta. Opetukseen 250 päivää sekä validointiin ja testiin 100 kumpaankin.','Need at least three years. Supply 250 training days and 100 each in validation and test years.');
 function memory(cold,warm){
   let envelope=0,last=null;
   for(const r of a){
    const sn=Math.log1p(r.snow);
    if(!cold||last===null||r.d-last>1)envelope=sn;
    else envelope=Math.max(sn,envelope*Math.pow(.5,1/(r.temp<=0?cold:warm)));
    r.mem=Math.max(0,envelope-sn);r.x=r.X.concat([r.mem,r.temp<=0?r.mem:0]);last=r.d;
   }
 }
 // A calendar lag has exactly the same two extra columns. Fill absent weather
 // days with today's value and never look forward to recover a missing lag.
 const snow=new Map(a.map(r=>[r.d,Math.log1p(r.snow)]));
 function lagged(d){
  for(const r of a){const s=d?(snow.get(r.d-d)??snow.get(r.d)):0;
    r.x=r.X.concat([s,r.temp<=0?s:0]);
  }
 }
 function fit(rr){
  const p=rr[0].x.length,A=Array.from({length:p},(_,i)=>Array.from({length:p+1},(_,j)=>i===j?(i?2:.000001):0));
  for(const r of rr){
   const b=Math.log1p(r.count),x=r.x;
   for(let i=0;i<p;i++){const ai=A[i];for(let j=0;j<p;j++)ai[j]+=x[i]*x[j];ai[p]+=x[i]*b}
  }
  for(let i=0;i<p;i++){
    const c=A[i][i];for(let j=i;j<=p;j++)A[i][j]/=c;
    for(let j=0;j<p;j++)if(j!==i){const s=A[j][i];for(let k=i;k<=p;k++)A[j][k]-=s*A[i][k]}
  }
  return A.map(row=>row[p]);
 }
 const pred=(r,b)=>Math.max(0,Math.expm1(clamp(sum(r.x.map((v,k)=>v*b[k])),-1,25)));
 const error=(rs,b)=>avg(rs.map(r=>Math.abs(r.count-pred(r,b))));
 memory(0,0);
 const ref=fit(train.concat(dev)),base=hold.map(r=>pred(r,ref));
 let best={cold:0,warm:0,loss:error(dev,fit(train))};const baselineVal=best.loss;
 let single={...best},lag={d:0,loss:baselineVal};
 for(let d=1;d<=maxDays;d++){
   lagged(d);const loss=error(dev,fit(train));if(loss<lag.loss-1e-8)lag={d,loss};
 }
 lagged(lag.d);const lagBeta=fit(train.concat(dev)), lagPred=hold.map(r=>pred(r,lagBeta));
 lag.mae=error(hold,lagBeta);
 for(let h=1;h<=maxDays;h++)for(const g of unique([1,Math.ceil(h/2),h])){
   memory(h,g);
   const beta=fit(train),loss=error(dev,beta);
   if(h===g&&loss<single.loss-1e-8)single={cold:h,warm:g,loss};
   if(loss<best.loss-1e-8)best={cold:h,warm:g,loss};
 }
 memory(single.cold,single.warm);single.mae=error(hold,fit(train.concat(dev)));
 memory(best.cold,best.warm);
 const beta=fit(train.concat(dev)),estimate=hold.map(r=>pred(r,beta)),mae=error(hold,beta);
 const plain=avg(hold.map((r,i)=>Math.abs(r.count-base[i])));
 const rows=hold.map((r,i)=>[r.day,r.count,rnd(estimate[i],1),rnd(base[i],1),rnd(lagPred[i],1),r.snow,rnd(r.mem,3)]);
 // Require a material validation gain before choosing the more complex trace.
 const useTrace=best.cold>0&&best.loss<.97*lag.loss;
 const chosen=useTrace?estimate:lagPred;
 const model=useTrace?t('lumimuisti','snow memory'):lag.d?t('lumiviive','lagged snow'):t('päivän sää','same-day weather');
 rows.forEach((v,i)=>v.push(rnd(chosen[i],1)));
 const months=[];
 for(let i=1;i<=12;i++){
  const group=rows.filter(z=>+z[0].slice(5,7)===i);
  if(group.length)months.push([i,...[1,7].map(j=>avg(group.map(z=>z[j])))]);
 }
 const result=pack([m(t('Valitun virhe','Selected MAE'),useTrace?mae:lag.mae,t('ohitusta/pv','crossings/day')),m(t('Päivän sää','Same-day weather'),plain),useTrace?m(t('Lumiviive','Snow lag')+' ('+lag.d+t(' pv)',' d)'),lag.mae):m(t('Lumimuistihaku','Memory search'),mae)],
 t('Vuoden '+val+' perusteella '+(best.cold?'lumijälki puolittuu pakkasella '+best.cold+' ja suojasäällä '+best.warm+' päivässä.':'malli jätti lumimuistin pois.')+' Vuoden '+test+' testissä on '+hold.length+' päivää. Arvio käyttää saman päivän säätä. Valinta on '+model+'. Muisti vaatii vähintään 3 % edun viiveeseen nähden edellisvuonna. Yhteys ei osoita syyvaikutusta.',
 'The '+val+' selection '+(best.cold?'gave half-lives of '+best.cold+' cold and '+best.warm+' mild days.':'kept the model without memory.')+' The '+test+' test covers '+hold.length+' days and uses observed weather on the same day. Selection is '+model+'. Memory needs a 3% validation gain against the lag. This cannot establish causation.'),
 chart('line',t('Ohituksia päivässä kuukausittain','Daily crossings by month')+' · '+test,[t('Laskuri','Observed'),t('Malli','Model')],months),
 [t('Päivä','Date'),t('Ohitukset','Count'),t('Muistihaku','Memory search'),t('Päivän sää','Same-day'),t('Lumiviive','Lag model'),t('Lumi cm','Snow cm'),t('Muistiarvo','Trace'),t('Valittu','Selected')],rows,
 {test,val,n:hold.length,train:train.length,dev:dev.length,mae,plain,baselineVal,lag,single,...best,selected:useTrace?mae:lag.mae,choice:useTrace?'trace':lag.d?'lag':'weather'});
 const methods=[
   [t('Päivän sää','Same-day weather'),baselineVal,plain,!useTrace&&!lag.d],
   [t('Lumiviive','Snow lag')+' ('+lag.d+t(' pv)',' d)'),lag.loss,lag.mae,!useTrace&&!!lag.d],
   [t('Yksi puoliintumisaika','One half-life'),single.loss,single.mae,false],
   [t('Lumimuistihaku','Memory search'),best.loss,mae,useTrace]];
 result.reports=[{title:t('Mallien vertailu','Model comparison'),description:t('Pienempi keskimääräinen itseisarvovirhe on parempi. Valinta perustuu edeltävään vuoteen. Yksi puoliintumisaika on vertailumalli.',
 'Lower mean absolute error is better. The previous year determines selection. The single half-life is a comparator.'),
 headers:[t('Menetelmä','Method'),String(val)+' MAE',String(test)+' MAE',t('Valittu','Selected')],
 rows:methods.map(([name,v,k,yes])=>[name,rnd(v),rnd(k),yes?t('Kyllä','Yes'):''])}];
 return result;
};
