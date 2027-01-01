'use strict';
// A nonnegative two-channel shrinkage fit on three-year diagonals. No pupil identifiers.
module.exports=function ikaviive(a,{ridge},{t,check,metric:m,fmt,pack,chart,unique,group,num,avg,sum,median,rnd,distinct,clamp}){
 distinct(a,['area','year']);const areas=unique(a.map(r=>r.area)).sort(),ys=unique(a.map(r=>r.year)).sort(num);
 check(areas.length>=4&&ys.length>=7&&ys.length<=30&&ys.at(-1)-ys[0]===ys.length-1,
  'Tarvitaan vähintään 4 aluetta ja 7–30 peräkkäistä vuotta.',
  'Use at least four areas and 7–30 consecutive years.');
 const raw=new Map([...group(a,'year')].map(([y,v])=>[y,new Map(v.map(r=>[r.area,r]))]));
 const scores=[],summary=[],eligible=[];
 let outlook,coefficients,fixedOut;
 const future=ys.at(-1)+1;
 for(const test of [...ys.slice(6).slice(-3),future]){
   const origin=test-3;
   // Freeze membership at forecast origin. Later availability never chooses
   // the training set or the reference medians. Score only observed outcomes.
   const history=ys.filter(y=>y<=origin),cohort=areas.filter(c=>history.every(y=>{
     const v=raw.get(y).get(c);return v?.grade5!=null&&v.grade8!=null
   }));
   check(cohort.length>=4,'Tarvitaan neljä aluetta, joilla on täydet tiedot lähtövuoteen '+origin+' asti.','Need four areas with a complete history through '+origin+'.');
   const byYear=new Map();
   for(const year of history){
     const rr=cohort.map(c=>raw.get(year).get(c));
     const ref8=median(rr.map(r=>r.grade8)),ref5=median(rr.map(r=>r.grade5));
     byYear.set(year,{level:ref8,areas:new Map(rr.map(r=>[r.area,{x:r.grade8-ref8,y:r.grade5-ref5,v:r.grade8}]))});
   }
   let A=0,B=0,C=0,D=0,E=0,count=0;
   for(const yr of ys)if(yr+3<=origin)for(const area of cohort){
     const {x,y}=byYear.get(yr).areas.get(area),target=byYear.get(yr+3).areas.get(area).x;
     A+=x*x;B+=x*y;C+=y*y;D+=x*target;E+=y*target;count++;
   }
   A+=count*(ridge+1e-8);C+=count*(ridge+1e-8);
   const one=clamp(D/A,0,1),only5=clamp(E/C,0,1);
   const edge=clamp((D-E+C-B)/Math.max(1e-12,A+C-2*B),0,1);
   const candidates=[[one,0],[0,clamp(E/C,0,1)],[edge,1-edge]];
   const det=A*C-B*B;
   if(det>0){const u=(C*D-B*E)/det,v=(A*E-B*D)/det;if(u>=0&&v>=0&&u+v<=1)candidates.push([u,v])}
   function cost([u,v]){return A*u*u+2*B*u*v+C*v*v-2*D*u-2*E*v}
   const [u,v]=candidates.sort((a,b)=>cost(a)-cost(b))[0];
   const level=byYear.get(origin).level;
   const predictions=cohort.map(area=>{
    const col=byYear.get(origin).areas.get(area),truth=raw.get(test)?.get(area)?.grade8;
    // A matched negative control shifts only the grade-5 signal one wave
    // earlier at prediction time, keeping all fitted coefficients fixed.
    const older=byYear.get(origin-1).areas.get(area).y;
    return [area,test,truth,clamp(level+u*col.x+v*col.y,0,100),clamp(level+one*col.x,0,100),col.v,clamp(level+only5*col.y,0,100),level,clamp(level+u*col.x+v*older,0,100),clamp(level+(col.x+col.y)/3,0,100)];
   });
   if(test===future){
     fixedOut=predictions.map(r=>[r[0],origin,test,rnd(r[9],6),rnd(r[3],6),rnd(r[4],6)]);
     coefficients={year:future,origin,trainPairs:count,grade8:u,grade5:v,intercept:1-u-v};
     outlook={title:t('Kokeellinen arvio vuodelle ','Experimental estimate for ')+future,
      description:t('Lähtövuosi on '+origin+'. Arvio koskee kuntaosuuksia. Varmista tulkinta tulevista julkaistuista mittauksista.','The forecast origin is '+origin+'. These are area shares. Check them against forthcoming measurements.'),
      headers:[t('Alue','Area'),t('Lähtövuosi','Origin'),t('Kohdevuosi','Target'),t('Arvio %','Estimate %'),t('Vain 8. %','Grade 8 only %'),t('Vain 5. %','Grade 5 only %'),t('Lähtötaso %','Initial %'),t('5. luokka vuotta aiemmin %','Grade 5 shifted back %')],
      rows:predictions.map(r=>[r[0],origin,test,...[r[3],r[4],r[6],r[5],r[8]].map(x=>rnd(x,2))])};
     continue;
   }
   const scored=predictions.filter(r=>r[2]!=null);
   check(scored.length>=1,'Ei yhtään toteumaa vuodelta '+test+'.','No outcomes for '+test+'.');
   eligible.push([test,origin,cohort.length,scored.length,predictions.length-scored.length]);
   const err=j=>avg(scored.map(r=>Math.abs(r[2]-r[j])));
   scores.push(...scored);
   summary.push([test,err(3),err(4),err(5),u,v,1-u-v,count,err(6),err(7),err(8),err(9)]);
 }
 const mae=avg(summary.map(r=>r[1])),base=avg(summary.map(r=>r[2])),naive=avg(summary.map(r=>r[3]));
 const shifted=avg(summary.map(r=>r[10]));
 const fixed=avg(summary.map(r=>r[11]));
 const out=pack([m(t('Kahden luokan virhe','Two grades MAE'),mae,'pp',2),m(t('Vain 8. luokka','Grade 8 only'),base,'pp',2),m(t('Kiinteät kolmasosat','Fixed equal thirds'),fixed,'pp',2)],
 t('Testissä on '+scores.length+' toteumaa. Viidennen luokan tieto '+(mae<base?'pienensi':'ei pienentänyt')+' virhettä verrattuna pelkkään 8. luokkaan. Vuotta vanhemmalla 5. luokan tiedolla virhe oli '+fmt(shifted,2)+' prosenttiyksikköä. Yksittäisiä oppilaita ei seurata.',
 'Across '+scores.length+' observed outcomes, adding grade 5 '+(mae<base?'reduced':'did not reduce')+' error versus grade 8 alone. Shifting grade 5 back one year gave an error of '+fmt(shifted,2)+' points. No pupils are linked.'),
 chart('bars',t('Keskimääräinen itseisarvovirhe kohdevuosittain','Mean absolute error by target year'),[t('Molemmat luokat','Both grades'),t('Vain 8. luokka','Grade 8 only'),t('Kiinteät kolmasosat','Fixed equal thirds')],summary.map(r=>[String(r[0]),r[1],r[2],r[11]]),{unit:'pp'}),
 [t('Vuosi','Year'),t('Virhe pp','MAE pp'),t('Vain 8. pp','8 only pp'),t('Edellinen pp','Prior pp'),t('8. paino','Grade 8 wt'),t('5. paino','Grade 5 wt'),t('Mediaanin paino','Median wt'),t('Opetuspareja','Training pairs'),t('Vain 5. pp','5 only pp'),t('Mediaani pp','Median pp'),t('5. luokka vuotta aiemmin pp','Grade 5 shifted back pp'),t('Kiinteät kolmasosat pp','Fixed equal thirds pp')],summary.map(r=>r.map(x=>rnd(x))),
 {mae,base,naive,shifted,fixed,areas:areas.length,n:scores.length,years:summary.map(r=>r[0]),grade5:avg(summary.map(r=>r[8])),median:avg(summary.map(r=>r[9])),byYear:summary,coefficients,eligible});
 out.summary+=mae<fixed?t(' Kahden luokan sovitus oli kiinteitä kolmasosia tarkempi.',' The fitted model had a lower error than the fixed thirds.'):t(' Kiinteät kolmasosat olivat vähintään yhtä tarkat.',' Fixed thirds were at least as accurate.');
 return {...out,outlook,reports:[
 {title:t('Kiinteä vertailu','Fixed benchmark'),description:t('Kahdeksannen luokan tasoon lisätään kolmannes kummankin luokan poikkeamasta oman luokkansa mediaaniin.','Add one third of each grade’s deviation from its own median to the grade 8 median.'),
 headers:[t('Alue','Area'),t('Lähtövuosi','Origin'),t('Kohdevuosi','Target'),t('Kolmasosat %','Thirds %'),t('Sovitus %','Fitted %'),t('Vain 8. %','Grade 8 only %')],rows:fixedOut},
 {title:t('Testin kattavuus','Test coverage'),description:t('Alueet valitaan lähtövuoden lopussa. Tulevan vuoden puuttuva tieto jää vain virhelaskelman ulkopuolelle.','Eligibility is fixed at the forecast origin. Missing outcomes only affect scoring.'),
 headers:[t('Kohde','Target'),t('Lähtö','Origin'),t('Mukana','Eligible'),t('Arvioitu','Scored'),t('Toteuma puuttuu','No outcome')],rows:eligible}]};
};
