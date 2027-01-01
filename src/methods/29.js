'use strict';
// A field audit resolves "any free pitch nearby". Compress ambiguous sets into marginal and pair counts.
module.exports=function maksuaukko(a,{radius,audits,freeRate,expected},{t,check,spatial,metric:m,fmt,pack,chart,rnd,index}){
 const {homes,sites,distance,pop}=spatial(['home','site']);
 check(sites.every(s=>['yes','no','unknown'].includes(s.free)),'Kentän free-sarakkeeseen käy yes, no tai unknown.','Enter yes, no or unknown in the free column for each pitch.');
 const fixed=sites.filter(s=>s.free==='yes'),un=sites.filter(s=>s.free==='unknown').sort((a,b)=>index(a.id,b.id)),n=un.length;
 check(n<=250,'Enintään 250 tuntematonta maksutietoa.','At most 250 unknown fee flags.');
 const total=new Float64Array(n),single=new Float64Array(n),double=new Float64Array(n*n),joint=new Float64Array(n*n);
 let covered=0,ambiguous=0,work=0;
 for(const h of homes){
   if(fixed.some(s=>distance(h,s)<=radius)){covered+=h.people;continue}
   const ids=[];for(let i=0;i<n;i++)if(distance(h,un[i])<=radius)ids.push(i);
   if(!ids.length)continue;
   work+=ids.length**2;check(work<15000000,'Rajaa alue tai pienennä etäisyyttä.','Restrict the area or reduce distance.');
   ambiguous+=h.people;
   for(const i of ids){
    total[i]+=h.people;
    if(ids.length===1)single[i]+=h.people;
    for(const j of ids)if(i!==j){joint[i*n+j]+=h.people;if(ids.length===2)double[i*n+j]+=h.people}
   }
 }
 // Only p is known for each site. A second call is definitive only at that
 // site. A shared second site has one joint probability, not two.
 const a100=freeRate,b100=100-freeRate,ell=Math.max(0,2*a100-100);
 const adapt=(i,y,n0)=>{
    const up=y.yy-y.yn,down=n0.ny-n0.nn;
    const base=a100*y.yn+b100*n0.nn;
    const same=y.j===n0.j;
    // up-down = exact-pair weight minus joint weight <= 0 for one fixed pair.
    const lower=base+(same?a100:ell)*up;
    const upper=base+(same?ell:a100)*up+(a100-ell)*down;
    return {i,j:y.j,k:n0.j,floor:Math.min(y.yn,n0.nn),mean:blend(y,n0),lower:lower/100,upper:upper/100};
 };
 // Prefer a fixed plan on a tie after the guarantee. Within each family
 // we break remaining ties deterministically. Keep integers for centi-residents.
 const safeCmp=(x,y)=>(expected?0:y.floor-x.floor)||y.lower-x.lower||y.floor-x.floor||Number(x.j!==x.k)-Number(y.j!==y.k)||x.i-y.i||x.j-y.j||x.k-y.k;
 let safe=null,safePair=null,fixedData=null;
 const plans=[];let fixedBest={guarantee:0,avg:0,indices:null};
 const prob=freeRate/100;
 const yesMean=z=>prob*z.yy+(1-prob)*z.yn,noMean=z=>prob*z.ny+(1-prob)*z.nn;
 const blend=(y,n)=>prob*yesMean(y)+(1-prob)*noMean(n);
 const order=(x,y)=>expected?(y.avg-x.avg||y.guarantee-x.guarantee):(y.guarantee-x.guarantee||y.avg-x.avg);
 // Branch scores are independent once the first pitch is fixed. With a
 // guarantee first, no positive branch may drop below the all-negative bound.
 for(let i=0;i<n;i++){
  const candidates=audits===1||n===1?[-1]:Array.from({length:n},(_,j)=>j).filter(j=>j!==i);
  const F=candidates.map(j=>{
    const yesyes=total[i]+(j<0?0:total[j]-joint[i*n+j]), yesno=total[i]+(j<0?0:single[j]);
    const noyes=single[i]+(j<0?0:total[j]),nono=single[i]+(j<0?0:single[j]+double[i*n+j]);
    return {j,yy:yesyes,yn:yesno,ny:noyes,nn:nono};
  });
  for(const z of F){const target={guarantee:z.nn,avg:blend(z,z),indices:[i,z.j]};
    if(!fixedBest.indices||order(target,fixedBest)<0){fixedBest=target;fixedData=adapt(i,z,z)}
  }
  const no=F.sort((a,b)=>((expected&&prob!==1)?noMean(b)-noMean(a):0)||b.nn-a.nn||b.ny-a.ny||a.j-b.j)[0];
  const yes=F.filter(v=>expected||v.yn>=no.nn).sort((a,b)=>((expected&&prob===0)?0:yesMean(b)-yesMean(a))||(expected?b.yn-a.yn:0)||a.j-b.j)[0];
  // After a negative reply maximise the all-negative count. After a
  // positive reply maximise a separate contribution. An apparent diagonal
  // choice is dominated by its fixed version. Evaluate all fixed pairs.
  let yBest=null,nBest=null,score=-Infinity;
  const need=expected?0:no.nn;
  for(const z of F){
    if(z.nn>=need){
      const fix=adapt(i,z,z);
      if(!safePair||safeCmp(fix,safePair)<0)safePair=fix;
      if(!nBest||z.nn>nBest.nn||z.nn===nBest.nn&&z.j<nBest.j)nBest=z;
    }
    const value=a100*z.yn+ell*(z.yy-z.yn);
    if(z.yn>=need&&(value>score||value===score&&(z.yn>yBest.yn||z.yn===yBest.yn&&z.j<yBest.j))){score=value;yBest=z}
  }
  const both=adapt(i,yBest,nBest);
  if(!safe||safeCmp(both,safe)<0)safe=both;
  plans.push({i,yes,no,guarantee:Math.min(no.nn,yes.yn),avg:blend(yes,no)});
 }
 plans.sort((a,b)=>order(a,b)||a.i-b.i);
 const p=plans[0],name=i=>i<0?'–':un[i].id;
 if(fixedBest.indices){fixedBest.sites=fixedBest.indices.filter(i=>i>=0).map(name);delete fixedBest.indices}
 const result=pack([m(t('Epäselvä kattavuus','Uncertain coverage'),ambiguous,t('asukasta','residents'),0),
  m(t('Selviää vähintään','Guaranteed resolved'),p?.guarantee||0,'',0),m(t('Keskimäärin','Mean across branches'),p?.avg||0,'',1)],
 p&&ambiguous?t('Tarkista ensin '+name(p.i).replace(/^L\d+ · /,'')+'. '+(audits===2&&n>=2?'Jos kenttä on maksuton, tarkista seuraavaksi '+name(p.yes.j).replace(/^L\d+ · /,'')+'. Muuten tarkista '+name(p.no.j).replace(/^L\d+ · /,'')+'. ':'')+'Tarkat tunnisteet ovat taulukossa.',
 'Check '+name(p.i).replace(/^L\d+ · /,'')+' first. '+(audits===2&&n>=2?'If free, check '+name(p.yes.j).replace(/^L\d+ · /,'')+'. Otherwise check '+name(p.no.j).replace(/^L\d+ · /,'')+'. ':'')+'The table lists the full IDs.'):
 t('Selvitettävillä tiedoilla ei ole vaikutusta tällä säteellä.','No unresolved fee affects coverage at this radius.'),
 chart('bars',t('Kuinka monen asukkaan tilanne selviää?','How many residents get a definite answer?'),[t('Vähintään','Minimum'),t('Odotusarvo','Expected')],plans.slice(0,8).map(x=>[name(x.i),x.guarantee,x.avg])),
 [t('Ensin','First'),t('Jos maksuton','If free'),t('Jos maksullinen','If paid'),t('Vähintään','Guaranteed'),t('Keskiarvo','Mean'),t('Yhdellä varmasti','Single minimum')],
 plans.map(z=>[name(z.i),name(z.yes.j),name(z.no.j),z.guarantee,rnd(z.avg),single[z.i]]),
 {pop,covered,ambiguous,uncertainSites:n,guarantee:p?.guarantee||0,mean:p?.avg||0,fixedBest,first:p?name(p.i):null,ifFree:p&&p.yes.j>=0?name(p.yes.j):null,ifPaid:p&&p.no.j>=0?name(p.no.j):null,oneAudit:Math.max(0,...single),freeRate,objective:expected?'mean':'minimum'});
 if(p&&ambiguous){
   result.summary+=t(' Laskennassa kunkin kentän maksuttomuuden todennäköisyys on '+freeRate+' % muista riippumatta. Se on oletus. Kiinteä valinta varmistaa '+fmt(fixedBest.guarantee,0)+' asukkaan tilanteen.',
     ' The model assumes independent '+freeRate+'% chances of free use. A fixed plan guarantees an answer for '+fmt(fixedBest.guarantee,0)+' residents.');
   const yes=t('Maksuton','Free'),no=t('Maksullinen','Paid');
   const lines=[[yes,yes,p.yes.j,p.yes.yy,prob*prob],[yes,no,p.yes.j,p.yes.yn,prob*(1-prob)],[no,yes,p.no.j,p.no.ny,(1-prob)*prob],[no,no,p.no.j,p.no.nn,(1-prob)**2]];
   result.reports=[{title:t('Tarkistuspolut','Check outcomes'),description:t('Kiinteä valinta','Fixed plan')+' · '+fixedBest.sites.join(' + ')+'. '+t('Odotusarvo','Expected')+' '+fmt(fixedBest.avg)+'.',
   headers:[t('Ensin','First'),t('Vastaus 1','Answer 1'),t('Toiseksi','Second'),t('Vastaus 2','Answer 2'),t('Asukkaita','People'),t('Oletettu osuus %','Assumed chance %')],
   rows:p.yes.j<0?[[name(p.i),yes,'','',p.yes.yy,freeRate],[name(p.i),no,'','',p.no.nn,100-freeRate]]:lines.map(([a,b,j,y,w])=>[name(p.i),a,name(j),b,y,rnd(100*w)])}];
 }
 if(p&&ambiguous&&audits===2&&n>=2){
   if(safeCmp(safePair,safe)<0)safe=safePair;
   const independent=adapt(p.i,p.yes,p.no);
   const one=z=>({first:name(z.i),ifFree:name(z.j),ifPaid:name(z.k),minimum:z.floor,mean:rnd(z.mean,4),lower:z.lower,upper:z.upper});
   const dependence={independent:one(independent),robust:one(safe),fixed:one(fixedData),fixedRobust:one(safePair),
     factorLimit:expected?1+freeRate*(100-freeRate)/10000:null};
   result.audit.dependence=dependence;
   const improvement=safe.lower-independent.lower;
   const rule=expected?t('Tavoite on suurin keskiarvo.','Maximise the mean.'):t('Kaikki vaihtoehdot säilyttävät parhaan vähimmäistuloksen.','Every choice retains the best guaranteed count.');
   const plus=t(' Kun hintatiedot voivat riippua toisistaan, alimman keskiarvon voi nostaa luvusta '+fmt(independent.lower,2)+' lukuun '+fmt(safe.lower,2)+'. Katso Maksutietojen riippuvuus.',
   ' If fees are related, the lowest mean can be raised from '+fmt(independent.lower,2)+' to '+fmt(safe.lower,2)+'. See Fee dependence.');
   if(improvement>1e-8)result.summary+=plus;
   const label=[t('Nykyinen valinta','Current plan'),t('Suojaa alaraja','Protect the lower bound'),t('Kiinteä pari','Fixed pair'),t('Kiinteä, suojaa alaraja','Fixed, protect lower bound')];
   const options=[independent,safe,fixedData,safePair];
   result.reports.push({
     title:t('Maksutietojen riippuvuus','Fee dependence'),
     description:rule+t(' Jokaisella kohteella sama '+freeRate+' %:n oletus. Ala- ja yläraja koskevat keskiarvoa kaikilla mahdollisilla riippuvuuksilla. Vain soitolla varmistettu tieto hyväksytään. Toisen puhelun kohde riippuu ensimmäisestä vastauksesta.',
     ' Each site has the same assumed '+freeRate+'% chance. Low and high bound the mean over all dependence patterns. Only direct checks count. The first reply can change the second call.'),
     headers:[t('Valinta','Plan'),t('Ensin','First'),t('Jos maksuton','If free'),t('Jos maksullinen','If paid'),t('Varma määrä','Guaranteed count'),t('Alin keskiarvo','Lowest mean'),t('Riippumattomina','Independent mean'),t('Ylin keskiarvo','Highest mean')],
     rows:options.map((z,j)=>[label[j],name(z.i),name(z.j),name(z.k),z.floor,z.lower,rnd(z.mean,4),z.upper])
   });
 }
 return result;
};
