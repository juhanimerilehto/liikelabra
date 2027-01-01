'use strict';
// Exact conditional counts over label permutations. The denominator varies
// across permutations, hence this is E[successes] / E[opportunities].
module.exports=function tasoitusikkuna(a,{window},{t,check,metric:m,fmt,pack,chart,distinct,rnd,group,sum,ratio}){
 distinct(a,['game','minute']);
 const games=group(a,'game'),events=[],keyed=a.some(r=>r.fixture);
 check(!keyed||a.every(r=>r.fixture),'Anna yhteinen ottelutunnus jokaisella rivillä tai jätä sarake kokonaan pois.','Provide a match ID on every row or omit that column.');
 const choose=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=Math.min(k,n-k);i++)r=r*(n-i+1)/i;return r};
 for(const g of games.values()){
  g.sort((x,y)=>x.minute-y.minute);
  check(!keyed||g.every(z=>z.fixture===g[0].fixture),'Yhdellä näkökulmalla voi olla vain yksi ottelutunnus.','Each view belongs to one match.');
  const F=sum(g.map(r=>r.own)),n=g.length,all=choose(n,F);let before=0;
  for(let j=0;j<n;j++){
   if(j%2===0){
    const r=j/2,expected=choose(j,r)*choose(n-j-1,F-r)/all;
    const obs=Number(before===r&&!g[j].own);
    events.push({fixture:g[0].fixture||g[0].game,time:g[j].minute,wait:j<n-1?g[j+1].minute-g[j].minute:Infinity,obs,expected,
     ok:obs*(g[j+1]?.own??0),nullOk:j<n-1?expected*(F-r)/(n-j-1):0});
   }
   before+=g[j].own;
  }
 }
 if(keyed){
  for(const views of group([...games.values()],g=>g[0].fixture).values()){
   check(views.length<=2,'Ottelulla voi olla enintään kaksi näkökulmaa.','A fixture can have at most two views.');
   if(views.length===2){
    const [x,y]=views;
    check(x.length===y.length&&x.every((z,i)=>z.minute===y[i].minute&&z.own+y[i].own===1),
     'Ottelun molempiin näkökulmiin tarvitaan samat minuutit ja vastakkaiset maalintekijät.',
     'Both views of a fixture must have identical minutes and opposite scoring sides.');
   }
  }
 }
 function evaluate(w){
   let n=0,s=0,expected=0,expectedS=0;
   for(const e of events)if(e.time+w<=90){n+=e.obs;expected+=e.expected;if(e.wait<=w){s+=e.ok;expectedS+=e.nullOk}}
   return {w,n,s,expected,expectedS,rate:n?ratio(s,n):null,control:expected?ratio(expectedS,expected):null};
 }
 const points=Array.from({length:33},(_,i)=>evaluate(i+3));
 const {n,s,expected,expectedS,rate,control}=points[window-3];
 check(n&&expected>0,'Ei yhtään koko ikkunan mittaista takaiskutilannetta tasatilanteesta.','No goals conceded from a draw with the full follow-up window.');
 // Cluster resampling by actual match, preserving linked home/away views.
 const groups=group(events,'fixture');
 const contributions=[...groups].map(([id,rr])=>{
    let n=0,s=0,base=0,wins=0;
    for(const z of rr)if(z.time+window<=90){
      n+=z.obs;base+=z.expected;
      if(z.wait<=window){s+=z.ok;wins+=z.nullOk}
    }
    return [id,n,s,base,wins]
 }).sort((a,b)=>a[0]<b[0]?-1:1);
 let seed=38159;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const sample=[];
 if(groups.size>=10&&n>=10&&groups.size<=5000){
   for(let i=0;i<2000;i++){
     let a=0,b=0,c=0,d=0;
     for(let q=0;q<groups.size;q++){
       const r=contributions[Math.floor(rand()*groups.size)];a+=r[1];b+=r[2];c+=r[3];d+=r[4];
     }
     if(a&&c)sample.push(100*(b/a-d/c));
   }
 }
 sample.sort((x,y)=>x-y);
 const bounds=sample.length>=1900?[sample[Math.floor(.025*sample.length)],sample[Math.ceil(.975*sample.length)-1]]:null;
 const result=pack([m(t('Tasoituksia','Equalisers'),s+' / '+n),m(t('Osuus','Observed'),rate,'%'),m(t('Sekoitusvertailu','Shuffled baseline'),control,'%')],
 t('Ero sekoitusvertailuun on '+fmt(rate-control)+' prosenttiyksikköä. Mukana on '+groups.size+' ottelua. Vertailu säilyttää maalien minuutit ja ottelukohtaiset loppuluvut. Viimeiset '+window+' minuuttia on rajattu seurannan aloituksista.',
 'The difference from the shuffled reference is '+fmt(rate-control)+' percentage points across '+groups.size+' matches. The reference keeps goal times and final scores. A window must fit within 90 minutes.'),
 chart('line',t('Tasoitusten osuus aikaikkunan mukaan','Equalisers by window length'),[t('Havaittu','Observed'),t('Sekoitettu','Shuffled')],points.filter(p=>p.n).map(p=>[p.w,p.rate,p.control]),{marker:window,unit:'%',xUnit:'min'}),
 [t('Ikkuna min','Window min'),t('Tilanteita','Opportunities'),t('Tasoituksia','Equalisers'),t('Havaittu %','Observed %'),t('Odotetut tilanteet','Expected chances'),t('Odotetut tasoitukset','Expected equalisers'),t('Vertailu %','Baseline %')],points.map(p=>[p.w,p.n,p.s,rnd(p.rate),rnd(p.expected),rnd(p.expectedS),rnd(p.control)]),
 {n,s,expected,expectedS,rate,control,games:games.size,matches:groups.size,interval:bounds,draws:sample.length});
 result.summary+=bounds?t(' Eron 95 %:n uusintaotantaväli on '+fmt(bounds[0])+'…'+fmt(bounds[1])+' prosenttiyksikköä. Yksikkö on ottelu.',
 ' A 95% match bootstrap interval for the gap is '+fmt(bounds[0])+' to '+fmt(bounds[1])+' points.'):t(' Uusintaotanta edellyttää 10–5 000 ottelua ja vähintään 10 tilannetta.',' Resampling needs 10–5,000 matches and at least 10 opportunities.');
 result.reports=[{title:t('Ottelukohtainen vertailu','Contributions by match'),description:t('Sama ottelutunnus yhdistää joukkueiden näkökulmat uusintaotantaan.','A common fixture ID groups both teams in resampling.'),
 headers:[t('Ottelu','Match'),t('Tilanteita','Opportunities'),t('Tasoituksia','Equalisers'),t('Odotetut tilanteet','Expected chances'),t('Odotetut tasoitukset','Expected successes')],rows:contributions.map(r=>r.map(x=>rnd(x,8)))}];
 return result;
};
