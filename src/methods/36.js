'use strict';
// Query selection for the hypothetical share meeting at least two of three conditions.
// Knowing z=P(A and B) leaves the unknown overlap of C with exactly one of A,B.
module.exports=function kyselykolmio(a,{rounding:e,goal,marginal:d},{t,check,metric:m,fmt,pack,chart,unique,distinct,avg,sum,rnd,clamp}){
 distinct(a,['area']);
 const defaults=[t('Liikunta','Activity'),t('Uni','Sleep'),t('Yksinäisyys','Loneliness')];
 const labels=['label_a','label_b','label_c'].map((k,j)=>{
    const l=unique(a.map(r=>r[k]).filter(Boolean));
    check(l.length<=1,'Käytä samoja mittarinimiä kaikilla riveillä.','Use consistent indicator names on all rows.');
    const builtIn=new Map([
      ['not_active_daily',t('ei tuntia liikuntaa päivittäin','under an hour on at least one day')],
      ['sleep_under8',t('arkiunta alle 8 h','under 8 h sleep on school nights')],
      ['no_team',t('ei urheilujoukkuetta','no sports team')]
    ]);
    return builtIn.get(l[0])||l[0]||defaults[j];
 });
 check(unique(labels).length===3,'Anna mittareille eri nimet.','Use three distinct labels.');
 // The dual signs are fixed in each orthant. All possible vertices and
 // nontrivial rays generated with rational arithmetic in tools/certificates36.py.
 const planes36={"lower":[[-2,2,2,2,-1,-1,-1],[-1,0,1,1,-1,0,1],[-1,0,1,1,0,0,0],[-1,0,1,1,1,0,-1],[-1,1,0,1,-1,1,0],[-1,1,0,1,0,0,0],[-1,1,0,1,1,-1,0],[-1,1,1,0,0,-1,1],[-1,1,1,0,0,0,0],[-1,1,1,0,0,1,-1],[-1,1,1,1,-1,0,0],[-1,1,1,1,0,-1,0],[-1,1,1,1,0,0,-1],[-0.5,0.5,0.5,0.5,0,0,0],[0,0,0,0,-1,1,1],[0,0,0,0,0,0,0],[0,0,0,0,0,0,1],[0,0,0,0,0,1,0],[0,0,0,0,1,-1,1],[0,0,0,0,1,0,0],[0,0,0,0,1,1,-1]],"upper":[[0,0,0,0,1,1,1],[0,0,0,1,1,0,0],[0,0,0,2,1,-1,-1],[0,0,1,0,0,0,1],[0,0,1,1,0,-1,0],[0,0,1,1,0,0,0],[0,0,2,0,-1,-1,1],[0,0.5,0.5,0.5,0,0,0],[0,1,0,0,0,1,0],[0,1,0,1,0,0,-1],[0,1,0,1,0,0,0],[0,1,1,0,-1,0,0],[0,1,1,0,0,0,0],[0,2,0,0,-1,1,-1],[1,-1,0,0,1,0,1],[1,-1,0,1,1,-1,0],[1,-1,1,0,0,-1,1],[1,0,-1,0,1,1,0],[1,0,-1,1,1,0,-1],[1,0,0,-1,0,1,1],[1,0,0,0,0,0,0],[1,0,1,-1,-1,0,1],[1,1,-1,0,0,1,-1],[1,1,0,-1,-1,1,0],[2,-2,0,0,1,-1,1],[2,0,-2,0,1,1,-1],[2,0,0,-2,-1,1,1]],"feasible":[[0,0,0,1,0,-1,0],[0,0,0,1,0,0,-1],[0,0,0,1,1,-1,-1],[0,0,1,0,-1,-1,1],[0,0,1,0,-1,0,0],[0,0,1,0,0,-1,0],[0,1,0,0,-1,0,0],[0,1,0,0,-1,1,-1],[0,1,0,0,0,0,-1],[1,-1,-1,-1,1,1,1],[1,-1,-1,0,1,0,0],[1,-1,0,-1,0,0,1],[1,-1,0,0,0,-1,1],[1,-1,0,0,0,0,0],[1,-1,0,0,1,-1,0],[1,0,-1,-1,0,1,0],[1,0,-1,0,0,0,0],[1,0,-1,0,0,1,-1],[1,0,-1,0,1,0,-1],[1,0,0,-1,-1,0,1],[1,0,0,-1,-1,1,0],[1,0,0,-1,0,0,0],[1,0,0,0,-1,-1,1],[1,0,0,0,-1,0,0],[1,0,0,0,-1,1,-1],[1,0,0,0,0,-1,0],[1,0,0,0,0,0,-1],[1,0,0,0,1,-1,-1]]};
 function constrained(x,y,z,targets,region){
   const intervals=[[100,100],...[x,y,z].map(v=>[Math.max(0,v-d),Math.min(100,v+d)]),
     ...targets.map(v=>v==null?[0,100]:[Math.max(0,v-e),Math.min(100,v+e)])];
   // Lower planes need the minimum over the box. For upper planes and
   // feasibility rays use the maximum (each valid ray is nonnegative).
   function support(c,maximise){
     let out=0;
     for(let j=0;j<c.length;j++)out+=c[j]*intervals[j][Number((c[j]>0)===maximise)];
     return out;
   }
   const possible=planes36.feasible.every(c=>support(c,true)>=-1e-8);
   const low=Math.max(...planes36.lower.map(c=>support(c,false)));
   const high=Math.min(...planes36.upper.map(c=>support(c,true)));
   check(possible&&low<=high+1e-8,'Mahdoton ristiintaulukko alueella '+region+'. Tarkista osuudet ja tarkkuus.','Infeasible intersections for '+region+'. Check shares and tolerances.');
   return low<=high?[low,high]:[(low+high)/2,(low+high)/2];
 }
 const narrowed=[];
 // For a fixed true intersection z, lower(z) and upper(z) are truncated
 // V shapes. Their flat sections include every optimal endpoint. Distance
 // between these sets, reduced by 2e, is the guaranteed narrowing.
 function query(a,b,c){
   const A0=Math.max(0,a-d),B0=Math.max(0,b-d),C0=Math.max(0,c-d);
   const A1=Math.min(100,a+d),B1=Math.min(100,b+d),C1=Math.min(100,c+d);
   const lo=Math.max(0,A0+B0-100),hi=Math.min(A1,B1);
   const k=A0+B0+C0-100,top=A1+B1;
   const q1=clamp(k/2,lo,hi),q2=clamp((top-C1)/2,lo,hi);
   const lower=Math.max(q1,k-q1,A0+C0-100,B0+C0-100);
   const upper=Math.min(100,top-q2,C1+q2);
   const l0=Math.max(lo,k-lower),l1=Math.min(hi,lower);
   const u0=Math.max(lo,upper-C1),u1=Math.min(hi,top-upper);
   const gap=Math.max(0,l0-u1,u0-l1);
   const worst=Math.max(0,upper-lower-Math.max(0,gap-2*e));
   return {lower,upper,worst,gap,spread:hi-lo};
 }
 const free=[0,0,0],summaries=[],totals=[0,0,0],gaps=[[],[],[]],pairs=labels.map((_,j)=>labels[(j+1)%3]+' + '+labels[(j+2)%3]);
 for(const r of a){
  const x=[r.below_hour,r.short_sleep,r.lonely];
  const s=x.map((c,j)=>query(x[(j+1)%3],x[(j+2)%3],c));
  const widths=s.map(q=>q.worst),winner=widths.indexOf(Math.min(...widths));
  widths.forEach((v,j)=>{
    totals[j]+=v;
    free[j]+=s[j].spread;
  });
  s.forEach((v,j)=>gaps[j].push(v.gap));
  const targets=[r.ab,r.bc,r.ca];
  if(targets.some(y=>y!=null)){
    const [lo,hi]=constrained(...x,targets,r.area);
    narrowed.push([r.area,...targets.map(m=>m??null),lo,hi,hi-lo,Math.max(0,s[0].upper-s[0].lower-hi+lo)]);
  }
  summaries.push([r.area,s[0].lower,s[0].upper,pairs[winner],...widths,...s.map(v=>v.gap/2)]);
 }
 const avgWidth=avg(summaries.map(r=>r[2]-r[1]));
 const widths=totals.map(x=>x/a.length),best=Math.min(...widths),who=widths.indexOf(best);
 const ties=widths.flatMap((w,i)=>w<=best+1e-8?[pairs[i]]:[]);
 // Solve sum(max(0,d_i - 2*e)) >= n*goal exactly. The left side is the
 // maximum of all sorted prefix sums less twice e times the prefix length.
 const tolerances=gaps.map(g=>{
   let budget=-a.length*goal,maximum=-Infinity;
   g.sort((u,v)=>v-u);
   for(let j=0;j<g.length;j++){budget+=g[j];maximum=Math.max(maximum,budget/(2*(j+1)))}
   return maximum<-1e-9?null:Math.max(0,maximum);
 });
 const targetMax=tolerances.every(z=>z===null)?null:Math.max(...tolerances.filter(z=>z!==null));
 const targetChoice=targetMax===null?[]:tolerances.flatMap((e,j)=>e!==null&&e>=targetMax-1e-9?[j]:[]);
 // Round down if the recommendation is printed to two decimals.
 const limit=targetMax===null?'':fmt(Math.floor((targetMax+1e-10)*100)/100,2);
 const names=targetChoice.map(j=>pairs[j]).join(' / ');
 const guidance=targetMax===null?t('Edes tarkka vastaus ei takaa '+fmt(goal,1)+' pisteen kavennusta.','Even an exact answer cannot guarantee a '+fmt(goal,1)+' point reduction.'):
   t('Keskimäärin vähintään '+fmt(goal,1)+' pisteen kavennukseen riittää '+names+' virheellä enintään ±'+limit+' prosenttiyksikköä.',
     'To narrow the mean interval by at least '+fmt(goal,1)+' points, request '+names+' with error at most ±'+limit+' points.');
 const result=pack([m(t('Väli aluksi','Initial width'),avgWidth,'pp'),m(t('Jäljelle enintään','Worst width after'),best,'pp'),m(t('Taattu kaventuma','Guaranteed narrowing'),Math.max(0,avgWidth-best),'pp')],
 t('Jos osuudet koskisivat samoja vastaajia, paras pari tällä tarkkuudella olisi '+ties.join(' / ')+'. Tavoitemittari on vähintään kaksi ehtoa kolmesta. ',
 'With the same respondents, the best pair at this precision would be '+ties.join(' / ')+'. The target is at least two of three conditions. ')+guidance,
 chart('bars',t('Välin keskileveys ennen ja jälkeen kyselyn','Mean width before and after the query'),[t('Aluksi','Before'),t('Pahimmillaan','Worst case')],pairs.map((k,j)=>[k,avgWidth,widths[j]]),{unit:'pp'}),
 [t('Alue','Area'),t('Alaraja %','Lower %'),t('Yläraja %','Upper %'),t('Kapein pari','Best pair'),...pairs.map(x=>x+' (pp)'),...pairs.map(x=>t('Hyöty katoaa, ','Benefit lost, ')+x+' (±pp)')],
 summaries.map(row=>row.map(x=>rnd(x))),{avgWidth,best,widths,choice:who,regions:a.length,goal,tolerances,targetMax,targetChoice});
 if(narrowed.length){
   const knownWidth=avg(narrowed.map(r=>r[6])),delta=avg(narrowed.map(r=>r[7]));
   const initial=knownWidth+delta;
   result.reports=[{...result.table,title:t('Ennen lisätietoa','Before extra information'),description:result.summary}];
   result.metrics=[m(t('Lähtöleveys','Initial width'),initial,'pp'),m(t('Uusi leveys','New width'),knownWidth,'pp'),m(t('Kaventuma','Narrowing'),delta,'pp')];
   result.table={headers:[t('Alue','Area'),'A + B %','B + C %','C + A %',t('Alaraja %','Lower %'),t('Yläraja %','Upper %'),t('Leveys pp','Width pp'),t('Kaventuma pp','Narrowing pp')],rows:narrowed.map(r=>r.map(x=>rnd(x,6)))};
   result.chart=chart('range',t('Vähintään kaksi kolmesta lisätiedon jälkeen','At least two of three after added information'),[t('Vähintään','Minimum'),t('Enintään','Maximum')],narrowed.slice(0,12).map(r=>[r[0],r[4],r[5]]),{unit:'%'});
   result.summary=t('Lisätieto saatiin '+narrowed.length+' riville aineiston '+a.length+' rivistä. Kaikkien osuuksien on koskettava samoja vastaajia. Ristiosuuksien virheeksi sallitaan ±'+fmt(e)+' prosenttiyksikköä.',
    'Intersections supplied for '+narrowed.length+' of '+a.length+' rows. All shares must use the same respondents. Joint shares allow ±'+fmt(e)+' points.')+' A = '+labels[0]+', B = '+labels[1]+', C = '+labels[2]+'.';
   Object.assign(result.audit,{updated:narrowed.length,knownWidth,delta});
 }
 if(d>0){
    const note=t(' Lähtöosuuksien sallittu virhe on ±'+fmt(d,2)+' prosenttiyksikköä.',' Each input share allows ±'+fmt(d,2)+' percentage points of error.');
    result.summary+=note;
    if(narrowed.length)result.reports[0].description+=note;
    result.audit.marginal=d;
 }
 const ranges=free.map(v=>v/a.length),largest=Math.max(...ranges);
 const simple=ranges.flatMap((v,i)=>v>=largest-1e-8?[i]:[]);
 const gapBest=Math.max(0,Math.min(...simple.map(j=>widths[j]))-best);
 const gapWorst=Math.max(0,Math.max(...simple.map(j=>widths[j]))-best);
 // Sharp bounds for the loss from maximising mean intersection span.
 // Exact marginal shares, common joint tolerance and equally weighted groups.
 // m counts groups in which the competing pair guarantees a larger reduction.
 // With a unique widest pair at least one group must not favour the competitor.
 const regretBound=(strict)=>{
   if(d!==0)return null;
   // The two affine upper bounds intersect at n*u/(50+u).
   // Their lower envelope is concave, so we need at most four candidates.
   const n=a.length,u=2*e,last=n-Number(strict),k=Math.floor(n*u/(50+u));
   const score=m=>Math.min(m*(50-u),m*(25-u)+(n-m)*u/2)/n;
   return Math.max(0,score(last),score(Math.min(last,k)),score(Math.min(last,k+1)));
 };
 const regretLimit=regretBound(false),uniqueRegretLimit=regretBound(true);
 const inData=gapWorst<1e-8?
    t(' Tässä aineistossa sääntö saavuttaa parhaan tuloksen.',' Here every shortcut choice is optimal.'):
    simple.length>1&&gapWorst-gapBest>1e-8?
    t(' Tässä aineistossa tasatilanteen ratkaisu vaikuttaa tulokseen. Lisäleveys on '+fmt(gapBest,4)+'–'+fmt(gapWorst,4)+' prosenttiyksikköä.',
      ' In these data the tie-break matters. Excess width ranges from '+fmt(gapBest,4)+' to '+fmt(gapWorst,4)+' percentage points.'):
    t(' Tässä aineistossa säännön valinta kasvattaa enimmäisleveyttä '+fmt(gapWorst,4)+' prosenttiyksikköä.',
      ' Here the shortcut adds '+fmt(gapWorst,4)+' percentage points to the worst-case width.');
 const shownLimit=simple.length===1?uniqueRegretLimit:regretLimit;
 // Round the printed ceiling up, never down. Keep unrounded numbers in audit.
 const boundText=shownLimit===null?'':
    t(' Lisäleveyden teoreettinen yläraja samalla ryhmämäärällä '+(simple.length===1?'ilman tasatilannetta':'tasatilanteet mukaan lukien')+' on '+fmt(Math.ceil(shownLimit*1000-1e-9)/1000,3)+' prosenttiyksikköä. Raja koskee tarkkoja lähtöosuuksia.',
      ' For the same number of groups '+(simple.length===1?'with a unique shortcut choice':'allowing ties')+', the theoretical ceiling on excess width is '+fmt(Math.ceil(shownLimit*1000-1e-9)/1000,3)+' percentage points when margins are exact.');
 const comp={title:t('Kolmen parin vertailu','Compare all pairs'),
   description:t('Ennen lisätietoa yksinkertainen sääntö valitsee parin, jonka yhteisosuuden mahdollinen vaihteluväli on keskimäärin levein. Sen valinta on '+simple.map(i=>pairs[i]).join(' / ')+'. Tavoitteen kannalta paras pari on '+ties.join(' / ')+'.',
     'Before extra information the shortcut picks the widest possible intersection on average. It picks '+simple.map(i=>pairs[i]).join(' / ')+'. The best pair for this target is '+ties.join(' / ')+'.')+inData+boundText,
   headers:[t('Pari','Pair'),t('Yhteisosuuden vaihteluväli pp','Possible intersection width pp'),t('Tavoitteen enimmäisleveys pp','Worst target width pp'),t('Ero parhaaseen pp','Excess width pp'),t('Riittävä tarkkuus ±pp','Sufficient tolerance ±pp')],
   rows:pairs.map((k,i)=>[k,rnd(ranges[i],6),rnd(widths[i],6),rnd(Math.max(0,widths[i]-best),6),tolerances[i]===null?null:Math.floor((tolerances[i]+1e-10)*1e4)/1e4])};
 result.reports=[...(result.reports||[]),comp];
 Object.assign(result.audit,{ranges,simple,gapBest,gapWorst,regretLimit,uniqueRegretLimit});
 if(!narrowed.length&&gapBest>1e-8)result.summary+=t(' Leveimmän yhteisosuuden sääntö jättäisi tavoitteeseen vähintään '+fmt(gapBest,2)+' prosenttiyksikköä leveämmän enimmäisvälin.',
   ' The widest-intersection rule would leave a worst-case interval at least '+fmt(gapBest,2)+' points wider.');
 return result;
};
