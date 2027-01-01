'use strict';
// A separate clock advances only on training dates. No individual identifiers.
module.exports=function taukakaiku(a,{k,gapWeight,next,margin,breakDays},{t,check,fmt,metric:m,pack,chart,day,distinct,avg,sum,rnd,clamp}){
 distinct(a,['day']);a.sort((x,y)=>day(x.day)-day(y.day));
 const counts=a.every(r=>r.members==null);
 check(counts||a.every(r=>r.members!=null),'Anna ryhmäkoko kaikille päiville tai jätä sarake kokonaan pois käyntimäärän ennustamista varten.','Supply all group sizes or omit the column to estimate counts.');
 check(a.every((r,i)=>(r.open==null?r.visits==null:r.open?r.visits!=null&&(counts||r.visits<=r.members):r.visits===0)&&(!i||day(r.day)-day(a[i-1].day)===1)),
 'Tarvitaan peräkkäiset päivät. Harjoituksen määrä ei saa ylittää ryhmäkokoa. Suljettu päivä merkitään nollilla. Jos tietoa ei ole, jätä molemmat kentät tyhjiksi.',
 'Use consecutive days. Attendance may not exceed group size. Mark closed days with zeros. Leave both session and attendance blank for missing records.');
 const incomplete=a.filter(x=>x.open==null).length;
 const unit=counts?t('käyntiä','visits'):'%',errorUnit=counts?unit:'pp';
 const top=counts?1e8:100;
 const pool=[],obs=[];let prior,observed=true;

 for(const row of a){
   if(row.open==null)observed=false;
   if(!row.open)continue;
  const n=day(row.day),v=counts?row.visits:row.visits/row.members;
  if(prior){
   const gap=n-prior.n-1;
   pool.push({date:row.day,n,observed,wd:(n%7+7)%7,gap,g:Math.log1p(gap),p:prior.v,recent:avg(obs.slice(-4)),v});
  }
  prior={n,v};obs.push(v);observed=true;
 }
 check(pool.length>=k+12,'Tarvitaan vähintään '+(k+13)+' pidettyä harjoitusta.','Provide at least '+(k+13)+' held sessions.');
 // Features known just before the target session. Match opportunity history, day of week, downtime and recency.
 const start=Math.max(k+6,Math.floor(pool.length*.65)),preds=[],dev=[];
 const first=Math.max(k,Math.floor(pool.length*.42));
 // Freeze the distance scale before the first validation prediction.
 const scale=counts?Math.max(1,avg(obs.slice(0,Math.min(first+1,20)))):1,outputScale=counts?1:100;
 function predict(q,start,weight){
   const d=[];
   for(let j=Math.max(0,start-365);j<start;j++){
    const r=pool[j];
    const dist=(5*Math.abs(q.p-r.p)+2.5*Math.abs(q.recent-r.recent))/scale+weight*Math.abs(q.g-r.g)+.65*(q.wd!==r.wd)+.005*(start-j);
    d.push([dist,r.v]);
   }
   const near=d.sort((a,b)=>a[0]-b[0]).slice(0,k),wts=near.map(r=>1/(.2+r[0]));
   return outputScale*sum(near.map((r,j)=>r[1]*wts[j]))/sum(wts);
 }
 for(let i=first;i<pool.length;i++){
   const q=pool[i],base=pool.slice(0,i).filter(r=>r.wd===q.wd).slice(-4);
   (i<start?dev:preds).push([q.date,q.gap,q.v*outputScale,predict(q,i,gapWeight),outputScale*(base.length?avg(base.map(x=>x.v)):q.recent),predict(q,i,0)]);
 }
 const mae=(arr,c)=>avg(arr.map(z=>Math.abs(z[2]-z[c]))),long=preds.filter(z=>z[1]>=4);
 const test=mae(preds,3),simple=mae(preds,4),abl=mae(preds,5);
 const validation=[3,4,5].map(c=>mae(dev,c));
 const simpleCol=validation[1]<=validation[2]?4:5;
 const deltas=dev.map(row=>Math.abs(row[2]-row[simpleCol])-Math.abs(row[2]-row[3]));
 const gain=avg(deltas),blocks=[];
 // Non-overlapping four-session blocks, including the final partial block.
 // This variability penalty is for model selection, not an inference test.
 for(let i=0;i<deltas.length;i+=4)blocks.push(sum(deltas.slice(i,i+4).map(x=>x-gain)));
 const error=blocks.length<2?null:Math.sqrt(sum(blocks.map(x=>x*x))*blocks.length/(blocks.length-1))/deltas.length;
 const chosen=margin===0?(validation[0]<validation[simpleCol-3]?3:simpleCol):
   error!==null&&gain>margin*error+1e-10?3:simpleCol;
 const model=[t('taukomalli','gap model'),t('viikonpäivä','weekday'),t('ilman taukoa','no gap')][chosen-3];
 const eligible=dev.map(x=>Math.abs(x[chosen]-x[2])).sort((a,b)=>a-b);
 const band=eligible[Math.min(eligible.length-1,Math.ceil(.9*(eligible.length+1))-1)];
 const coverage=100*avg(preds.map(x=>Number(Math.abs(x[chosen]-x[2])<=band+1e-10)));
 const selected=mae(preds,chosen);
 const now=day(a.at(-1).day)+next,gap=now-prior.n-1;
 const ask={wd:(now%7+7)%7,n:now,p:prior.v,recent:avg(obs.slice(-4)),g:Math.log1p(gap)};
 const full=predict(ask,pool.length,gapWeight),other=predict(ask,pool.length,0);
 const days=pool.filter(x=>x.wd===ask.wd).slice(-4),weekday=outputScale*(days.length?avg(days.map(x=>x.v)):ask.recent);
 const estimate=[full,weekday,other][chosen-3];
 const unfamiliar=gap>Math.max(...pool.map(r=>r.gap));
 const warning=unfamiliar?t(' Näin pitkää taukoa ei ole aineistossa.',' This gap exceeds all previous gaps.'):'';
 const threshold=error===null&&margin?null:(error||0)*margin;
 const note=t(' Malli valittiin '+dev.length+' aiemman kerran perusteella. Aiemman virheen 90 %:n vaihteluväli kattoi '+fmt(coverage)+' % testikerroista.',' Model selection used '+dev.length+' earlier sessions. The historical 90% error band covered '+fmt(coverage)+'% of test sessions.')+warning+(margin?t(' Tauon valintakynnys huomioi neljän harjoituksen lohkojen vaihtelun.',' The break model must also clear a penalty based on variability across four-session blocks.'):'');
 const iso=new Date(now*86400000).toISOString().slice(0,10);
 const outlook={title:t('Seuraavan harjoituksen arvio','Next session estimate'),
  description:t('Jos seuraava harjoitus on '+iso+', arvioitu osallistumisaste on '+fmt(estimate)+' %. Tarkista taulukosta, miten paljon taukotieto vaikuttaa.','For a session on '+iso+', estimated attendance is '+fmt(estimate)+'%. Compare with the estimate without the gap in the table.')+note,
  headers:[t('Päivä','Date'),t('Välipäiviä','Days off'),t('Arvio %','Estimate %'),t('Ilman taukoa %','No gap %'),t('Taukomalli %','Gap model %'),t('Viikonpäivä %','Weekday %'),t('Valinta','Selection'),t('Alaraja %','Band low %'),t('Yläraja %','Band high %')],rows:[[iso,gap,rnd(estimate,2),rnd(other,2),rnd(full,2),rnd(weekday,2),model,rnd(Math.max(0,estimate-band),2),rnd(Math.min(top,estimate+band),2)]]};
 const out=pack([m(t('Valitun virhe','Selected MAE'),selected,errorUnit),m(t('Viikonpäivävertailu','Weekday baseline'),simple,errorUnit),m(t('Seuraava harjoitus','Next session'),estimate,unit)],
 t('Valinta on '+model+'. Keskimääräinen itseisarvovirhe '+preds.length+' kerralla. Vähintään neljän välipäivän jälkeen testikertoja oli '+long.length+'. Malli käyttää vain aiempia havaintoja.',
 'Selected '+model+'. Mean absolute error across '+preds.length+' sessions. '+long.length+' followed at least four days off. Only earlier sessions inform each prediction.')+note,
 chart('line',t('Osallistumisaste viimeisillä testikerroilla','Attendance at recent test sessions'),[t('Havaittu','Observed'),t('Arvio','Estimate')],preds.slice(-48).map((r,i)=>[i+1,r[2],r[chosen]]),{unit,labelsX:preds.slice(-48).map(r=>r[0])}),
 [t('Päivä','Date'),t('Välipäiviä','Days off'),t('Havaittu %','Observed %'),t('Taukomalli %','Gap model %'),t('Viikonpäivä %','Weekday %'),t('Ilman taukoa %','No break %'),t('Valittu %','Selected %'),t('Alaraja %','Low %'),t('Yläraja %','High %')],preds.map(z=>[...z,z[chosen],Math.max(0,z[chosen]-band),Math.min(top,z[chosen]+band)].map(x=>rnd(x))),
 {mae:test,baseline:simple,noGap:abl,longMAE:long.length?mae(long,3):null,n:preds.length,selected,chosen:['gap','weekday','noGap'][chosen-3],validation,band,coverage,unfamiliar,estimate,gain,blockError:error,threshold,blocks:blocks.length,counts,incomplete,scale});
 const names=[t('Taukomalli','Gap model'),t('Viikonpäivä','Weekday'),t('Ilman taukoa','No gap')];
 const reports=[{title:t('Mallin valinta','Model selection'),
     description:t('Taukomallin etu parhaaseen yksinkertaiseen malliin nähden oli '+fmt(gain,2)+' '+errorUnit+'. Negatiivinen arvo suosii vertailua. '+(threshold==null?'Lohkoja ei riitä varovaiseen valintaan.':'Etuun vaaditaan yli '+fmt(threshold,2)+' '+errorUnit+'.')+' Raja on valintasääntö. Tästä ei voi päätellä tauon aiheuttaneen muutosta.',
     'The gap model’s validation gain was '+fmt(gain,2)+' '+errorUnit+' against the best simpler model. Negative values favour the simpler model. '+(threshold==null?'Too few blocks for conservative selection.':'Selection needs a gain over '+fmt(threshold,2)+' '+errorUnit+'.')+' This is a selection rule. It cannot establish causation.'),
     headers:[t('Malli','Model'),t('Valintavirhe pp','Validation MAE pp'),t('Testivirhe pp','Test MAE pp'),t('Valittu','Selected'),t('Seuraava kerta %','Next session %')],
     rows:names.map((name,i)=>[name,rnd(validation[i]),rnd([test,simple,abl][i]),Number(i===chosen-3),rnd([full,weekday,other][i])])}];
 if(counts){
   const units=table=>{table.headers=table.headers.map(x=>x.replace(/ (?:%|pp)$/, ' · '+unit))};
   units(out.table);units(outlook);units(reports[0]);
   out.chart.title=t('Käynnit viimeisillä testikerroilla','Visits on recent test dates');
   outlook.title=t('Seuraavan kerran käyntimäärä','Next attendance count');
   outlook.description=t('Jos seuraava havainto on '+iso+', arvio on '+fmt(estimate)+' käyntiä.','Estimated visits on '+iso+' are '+fmt(estimate)+'.')+note;
   out.metrics[2].label=t('Seuraava kerta','Next observation');
   out.summary=t('Ryhmäkoko puuttuu, joten arvio koskee käyntimääriä. ','No group size supplied. Estimates are visit counts. ')+out.summary;
 }
 if(incomplete){
   const missing=t(' Merkintä puuttuu '+incomplete+' päivältä. Väli on aika edellisestä kirjatusta kerrasta. Syy ei ole tiedossa.',' There are '+incomplete+' unreported days. The gap is since the last recorded session. Its cause is unknown.');
   out.summary+=missing;outlook.description+=missing;
 }
 // Retrospective comparison, distinct from training and forward predictions.
 // Under an absolute-distance cost a crossing can always be uncrossed
 // without increasing cost or violating the common 56-day caliper.
 const matched=[];
 for(let wd=0;wd<7;wd++){
   const group=pool.filter(x=>x.wd===wd&&x.observed);
   const longer=group.filter(x=>x.gap>=breakDays),shorter=group.filter(x=>x.gap<breakDays);
   const n=longer.length,m=shorter.length,W=m+1;
   if(!m||!n)continue;
   const move=new Uint8Array((n+1)*W),scores=new Float64Array((n+1)*W);
   const reward=Math.min(m,n)*56+1;
   for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
     const delta=Math.abs(longer[i-1].n-shorter[j-1].n),p=i*W+j;
     let value=scores[p-W],dir=1;
     if(scores[p-1]>value){value=scores[p-1];dir=2}
     if(delta<=56&&scores[p-W-1]+reward-delta>value){value=scores[p-W-1]+reward-delta;dir=3}
     scores[p]=value;move[p]=dir;
   }
   for(let i=n,j=m;i>0&&j>0;){
     const dir=move[i*W+j];
     if(dir===1){i--;continue}
     if(dir===2){j--;continue}
     const x=longer[--i],y=shorter[--j];
     matched.push([x.date,y.date,x.gap,y.gap,Math.abs(x.n-y.n),x.v*outputScale,y.v*outputScale,(x.v-y.v)*outputScale]);
   }
 }
 matched.sort((u,v)=>u[0]<v[0]?-1:1);
 const delta=matched.length?avg(matched.map(x=>x[7])):null;
 const missing=pool.filter(r=>!r.observed).length;
 out.audit.matched={n:matched.length,days:sum(matched.map(x=>x[4])),delta,missing,breakDays};
 const sample=delta===null?t('Yhtään paria ei löytynyt.','No eligible pairs.'):
   t('Pareja '+matched.length+'. Ero pitkän tauon jälkeen keskimäärin '+fmt(delta,2)+' '+errorUnit+'.','Pairs '+matched.length+'. Mean difference after the longer gap '+fmt(delta,2)+' '+errorUnit+'.');
 reports.push({title:t('Saman viikonpäivän parit','Same weekday pairs'),
   description:sample+t(' Pitkä tauko on vähintään '+breakDays+' välipäivää. Vastinpari on enintään 56 päivän päässä. Puuttuvien kirjausten takia rajattiin pois '+missing+' väliä. Vertailu on takautuva. Siitä ei voi päätellä syytä.',
     ' A long gap means at least '+breakDays+' days off. Matched dates are at most 56 days apart. Missing records excluded '+missing+' gaps. This is a retrospective comparison. It cannot establish causes.'),
   headers:[t('Pitkän jälkeen','After long gap'),t('Lyhyen jälkeen','After short gap'),t('Pitkä tauko pv','Long gap days'),t('Lyhyt tauko pv','Short gap days'),t('Päiväero','Dates apart'),t('Pitkä','Long')+' · '+unit,t('Lyhyt','Short')+' · '+unit,t('Ero','Difference')+' · '+errorUnit],
   rows:matched.map(r=>r.map(x=>rnd(x,5)))});
 return {...out,outlook,reports};
};
