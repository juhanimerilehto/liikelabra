'use strict';
// A known stagger is part of the score. Estimate personal offsets by median
// polish, then remove a peer pulse which excludes the event being inspected.
module.exports=function tahtipoimu(a,{threshold,span,external,smooth,episodes,instrument,rho},{model,t,check,metric:m,fmt,pack,chart,unique,group,num,index,median,rnd,distinct,sum}){
 distinct(a,['skater','cue']);const byPerson=group(a,'skater'),byCue=group(a,'cue');
 const people=[...byPerson.keys()].sort(index),cues=[...byCue.keys()].sort(num);
 check(people.length>=4&&people.length<=80&&cues.length<=500&&[...byPerson.values()].every(g=>g.length>=5)&&[...byCue.values()].every(g=>g.length>=4),
 'Tarvitaan 4–80 luistelijaa, vähintään viisi liikettä kultakin ja neljä havaintoa liikkeeltä. Liikkeitä voi olla enintään 500.',
 'Supply 4–80 skaters with at least five cues per skater and four observations per cue, up to 500 cues.');
 // An optional independently measured clock discrepancy is common to a cue.
 // It cannot be inferred from the athletes' timing. Never fill gaps silently.
 const reference=new Map(),pulseRows=[];
 const supplied=a.some(r=>r.clock_ms!=null);
 if(supplied)for(const cue of cues){
   const g=byCue.get(cue),values=unique(g.map(x=>x.clock_ms).filter(x=>x!=null));
   check(values.length===1,'Liike '+cue+' tarvitsee yhden yhteisen kellovirheen. Anna arvo joka liikkeelle, myös 0.','Cue '+cue+' needs one shared clock error. Provide a value for every cue, including zero.');
   reference.set(cue,values[0]);pulseRows.push([cue,values[0],g.length,g.filter(x=>x.clock_ms!=null).length]);
 }
 for(const g of byPerson.values()){
   const values=unique(g.map(x=>x.offset_ms).filter(x=>x!=null));
   check(values.length<=1,'Käytä yhtä kellokorjausta luistelijaa kohti.','Supply one calibration per skater.');
   for(const r of g){r.delta=r.observed-r.scheduled;r.offset=0;r.pulse=0;r.flag=0;r.cal=values[0]??0}
 }
 for(let i=0;i<16;i++){
   for(const g of byCue.values()){const p=median(g.map(r=>r.delta-r.offset));for(const r of g)r.pulse=p}
   for(const g of byPerson.values()){const b=median(g.map(r=>r.delta-r.pulse));for(const r of g)r.offset=b}
 }
 for(const g of byCue.values())for(const r of g){
   r.peers=median(g.filter(z=>z!==r).map(z=>z.delta-z.offset));
   r.peerResidual=r.delta-r.offset-r.peers;r.external=r.delta-r.cal-(reference.get(r.cue)??0);
   r.res=external?r.external:r.peerResidual;
 }
 // A sustained two-bloc split cannot identify which bloc is off-beat
 // without an external reference. Mark that ambiguity for the reviewer.
 const splitCues=new Set();
 for(const [cue,g] of byCue){
   const times=g.map(r=>r.delta-r.offset).sort(num),n=times.length;
   for(let j=Math.ceil(n/3);j<=Math.floor(2*n/3);j++){
     if(times[j]-times[j-1]>=threshold*.70)splitCues.add(cue);
   }
 }
 const found=[],plain=[],isolated=[],rows=[],comparisons=[];
 function mark(g,fn,key){
   let buf=[],last,sign;
   for(const r of g){
    const v=fn(r);
    if(last!==r.cue-1||Math.sign(v)!==sign||Math.abs(v)<threshold)buf=[];
    if(Math.abs(v)>=threshold)buf.push(r);
    if(buf.length===span)for(const z of buf)z[key]=1;else if(buf.length>span)r[key]=1;
    last=r.cue;sign=Math.sign(v);
   }
 }
// Profile two-sided Gaussian mean shifts over contiguous intervals.
 // Select a set of disjoint intervals after a cost for starting each one.
 const diffs=[];
 for(const a of byPerson.values()){
    const ordered=[...a].sort((x,y)=>x.cue-y.cue);
    for(let i=1;i<ordered.length;i++)if(ordered[i].cue===ordered[i-1].cue+1)diffs.push(ordered[i].res-ordered[i-1].res);
 }
 const med=diffs.length?median(diffs):0;
 const scatter=diffs.length?median(diffs.map(x=>Math.abs(x-med)))*1.4826/Math.SQRT2:null;
 const correlation=episodes?rho:0;
 const sigma=instrument||Math.max(1,(scatter||1)/Math.sqrt(1-correlation));
 // Inflation of the sample-mean variance for an AR(1) noise process:
 // 1 + 2 sum_{lag=1..n-1}(1-lag/n)*rho^lag. This is a segment score,
 // not a joint likelihood for separate intervals.
 const inflation=[1,1];
 let partial=0,power=1,triangle=0;
 for(let n=2;n<=cues.length;n++){
   power*=correlation;partial+=power;triangle+=partial;inflation[n]=1+2*triangle/n;
 }
 const penalty=Math.log(2*a.length/.01);
 const intervals=[];
 if(episodes)check(instrument||diffs.length>=10,'Anna mitattu hajonta tai vähintään kymmenen peräkkäistä havaintoparia.','Specify measured noise or include at least ten adjacent observations.');
 function fitSegments(person,g){
    const dp=[0],last=[null];
    for(let i=1;i<=g.length;i++){
       let total=0,best=dp[i-1],choice=null;
       for(let j=i-1;j>=0;j--){
          if(j<i-1&&g[j+1].cue!==g[j].cue+1)break;
          total+=g[j].res;
          const n=i-j;if(n<span)continue;
          const mu=Math.sign(total||1)*Math.max(threshold,Math.abs(total)/n);
          const net=(mu*total-n*mu*mu/2)/(sigma*sigma*inflation[n])-penalty;
          if(dp[j]+net>best+1e-10){choice=[j,total/n,net];best=dp[j]+net}
       }
       dp.push(best);last.push(choice);
    }
    for(let i=g.length;i>0;){
       const choice=last[i];
       if(choice==null){i--;continue}
       const [start,mean,net]=choice;
       for(let j=start;j<i;j++)g[j].flag=1;
       intervals.push([person,g[start].cue,g[i-1].cue,i-start,rnd(mean,2),rnd(net,4)]);
       i=start;
    }
    return dp.at(-1);
 }
 let totalGain=0;

 let runs=0;
 for(const p of people){
   const g=byPerson.get(p).sort((a,b)=>a.cue-b.cue);
   if(smooth&&!episodes){
     const original=g.map(v=>v.res);
     for(let i=1;i<g.length-1;i++)if(g[i-1].cue+2===g[i+1].cue)g[i].res=median(original.slice(i-1,i+2));
   }
   if(episodes)totalGain+=fitSegments(p,g);
   else mark(g,r=>r.res,'flag');
   mark(g,r=>r.delta,'base');mark(g,r=>r.peerResidual,'groupFlag');mark(g,r=>r.external,'extFlag');
   comparisons.push([p,g.length,rnd(g[0].offset,1),g[0].cal,g.filter(r=>r.groupFlag).length,g.filter(r=>r.extFlag).length,sum(g.map(r=>Number(Boolean(r.groupFlag)!==Boolean(r.extFlag))))]);
   for(let i=0;i<g.length;i++){
    const r=g[i],prev=g[i-1];
    if(r.flag){found.push([p,r.cue]);if(!prev?.flag||prev.cue+1!==r.cue||Math.sign(prev.res)!==Math.sign(r.res))runs++}
    if(r.base)plain.push([p,r.cue]);
    if(Math.abs(r.res)>=threshold)isolated.push([p,r.cue]);
    rows.push([p,r.cue,r.scheduled,r.observed,rnd(r.offset,1),rnd(r.peers,1),rnd(r.res,1),r.flag,r.base??0,Number(splitCues.has(r.cue))]);
   }
 }
 rows.sort((a,b)=>b[7]-a[7]||a[1]-b[1]||index(a[0],b[0]));
 const matrix=people.map(k=>{const rr=new Map(byPerson.get(k).map(r=>[r.cue,r]));return [k,...cues.map(j=>rr.has(j)?rnd(rr.get(j).res,1):null)]});
 const result=pack([m(t('Poikkeamajaksoja','Runs for review'),runs),m(t('Merkittyjä havaintoja','Flagged events'),found.length),m(t('Suoralla aikavertailulla','Direct timing flags'),plain.length)],
 external?t('Aikaero lasketaan suunnitellusta hetkestä. Positiivinen kellokorjaus vähennetään havainnosta. Tarkista kellot ja ohjelman ajoitus ennen tulkintaa.','Subtract the planned time and the signed calibration from the recorded time. Verify clocks and choreography first.'):splitCues.size?t('Ryhmä jakautuu kahteen tahtiin '+splitCues.size+' liikkeessä. Enemmistökin voi olla myöhässä. Tarkista nämä liikkeet musiikista tai videolta ennen yksilötulkintaa.',
 'The group splits into two timing clusters at '+splitCues.size+' cues. A majority can be late. Check against the music or video before attributing an error to anyone.'):
 t('Positiivinen ero tarkoittaa myöhästymistä suhteessa ryhmään. Jos enemmistö myöhästyy, malli voi merkitä ajoissa olevat. Tarkista liikkeet videolta.',
 'A positive residual means a delay relative to peers. If most skaters are late, the model may flag those on time. Review the video.'),
 chart('heat',external?t('Ero ulkoiseen aikaan','Difference from external clock'):t('Ero ryhmän rytmiin liikkeittäin','Time relative to peers by cue'),[t('Edellä','Early'),t('Jäljessä','Late')],matrix,{cues,unit:'ms',threshold,found}),
 [t('Koodi','Code'),t('Liike','Cue'),t('Suunnitelma ms','Plan ms'),t('Havainto ms','Observed ms'),t('Henkilöero ms','Offset ms'),t('Ryhmä ms','Peers ms'),smooth&&!episodes?t('Tasoitettu ms','Smoothed ms'):t('Jäännös ms','Residual ms'),t('Tarkista','Review'),t('Suora raja','Direct flag'),t('Kaksi ryhmää','Split cue')],rows,
 {found,plain,isolated,runs,n:rows.length,splitCues:[...splitCues].sort(num),reference:external?'clock':'peers'});
 if(smooth&&!episodes)result.summary+=t(' Kolmen peräkkäisen liikkeen mediaani vaimentaa yksittäisiä virheitä. Lisätaulukon vertailut ovat ilman tasoitusta.',' A rolling three-cue median smooths isolated variations. The comparison table is unsmoothed.');
 result.reports=[{title:t('Kahden vertailun erot','Compare references'),description:t('Ryhmävertailu voi jättää yhteisen viiveen huomaamatta. Kellovirhe voi näyttää yhteiseltä viiveeltä.','Peer timing can miss a shared delay. A clock error can resemble a shared delay.'),
 headers:[t('Tunnus','ID'),t('Liikkeitä','Cues'),t('Henkilöero ms','Peer offset ms'),t('Kellokorjaus ms','Calibration ms'),t('Ryhmä','Peers'),t('Kello','Clock'),t('Eri luokitus','Disagreement')],rows:comparisons}];
if(external&&[...byPerson.values()].some(g=>!g.some(r=>r.offset_ms!=null)))result.summary+=t(' Puuttuvaksi kellokorjaukseksi oletetaan 0 ms.',' Missing clock calibrations default to 0 ms.');
 if(episodes){
   result.metrics[0].value=intervals.length;
   result.summary+=t(' Sovitus käyttää '+fmt(sigma,1)+' ms:n hajontaa ja jakson aloitushaittaa '+fmt(penalty,2)+'. Tarkistusraja koskee sovitettua viivettä. Yksittäiset liikkeet voivat alittaa rajan. Mediaanitasoitus ei ole tässä tilassa käytössä.',
   ' The fit uses '+fmt(sigma,1)+' ms noise and a start cost of '+fmt(penalty,2)+'. The threshold applies to the fitted shift. Individual cues can be below it. Median smoothing is inactive in this mode.');
   result.reports.push({title:t('Sovitetut jaksot','Fitted intervals'),
    description:t('Sovitus etsii peräkkäisiä liikkeitä, joiden yhteinen aikaero erottuu kohinasta. Taulukossa on havaittu keskiarvo. Pisteet mittaavat sovituksen paranemista aloitushaitan jälkeen. Tulos voi muuttua, jos virheet liittyvät toisiinsa tai kello on väärässä.',
    'Find contiguous cues whose common shift stands out from noise. The reported mean is observed. Scores measure fit improvement after the start cost. Correlated errors and clock bias can change the result.'),
    headers:[t('Tunnus','ID'),t('Alku','First'),t('Loppu','Last'),t('Liikkeitä','Cues'),t('Keskiarvo ms','Mean ms'),t('Pisteet','Score')],rows:intervals.sort((u,v)=>v[5]-u[5])});
   Object.assign(result.audit,{runs:intervals.length,intervals,totalGain,sigma,penalty,scatter,rho:correlation});
   if(correlation)result.summary+=t(' Laskennassa oletetaan virheiden riippuvuudeksi ρ = '+fmt(correlation,2)+'. Käytä erillisessä mittauksessa varmennettua arvoa. Suuri arvo voi peittää yksilöiden viiveitä.',' The calculation assumes noise autocorrelation ρ = '+fmt(correlation,2)+'. Use an independently verified value. High settings may mask individual delays.');
 }
 // Report persistent disagreement with the external reference after subtracting
 // the specified offset. Adjacent trimmed residuals illustrate serial dependence.
 const ticks=[],x0=[],x1=[];
 for(const p of people){
    const g=byPerson.get(p),values=g.map(r=>r.external);
    const centre=median(values),mad=1.4826*median(values.map(v=>Math.abs(v-centre)));
    const trimmed=values.map(v=>Math.max(-2.5*mad,Math.min(2.5*mad,v-centre)));
    for(let i=1;i<g.length;i++)if(g[i-1].cue+1===g[i].cue){x0.push(trimmed[i-1]);x1.push(trimmed[i])}
    const bound=Math.max(threshold*.30,3*mad*1.2533/Math.sqrt(values.length));
    ticks.push([p,values.length,Number(g.some(r=>r.offset_ms!=null)),rnd(centre,2),rnd(mad,2),rnd(bound,2),Number(Math.abs(centre)>bound)]);
 }
 const denominator=Math.sqrt(sum(x0.map(v=>v*v))*sum(x1.map(v=>v*v)));
 const association=x0.length>=20&&denominator>0?sum(x0.map((v,j)=>v*x1[j]))/denominator:null;
 const offsets=ticks.filter(r=>r[6]).length;
 const dependent=association!==null&&Math.abs(association)>.40;
 const warning=t('Kelloon nähden pysyvä ero näkyy '+offsets+' henkilöllä. ','A persistent clock discrepancy appears for '+offsets+' participants. ')+
  (association==null?t('Riippuvuutta ei voitu tutkia.','Serial dependence could not be assessed.'):t('Peräkkäisten poikkeamien yhteys on '+fmt(association,2)+'.','Adjacent residual association is '+fmt(association,2)+'.'));
 result.reports.push({title:t('Kellon tarkistus','Check timing'),description:warning+' '+t('Ero voi johtua myös suorituksesta. Raja on suuntaa antava. Yli 0,40:n yhteys itseisarvona voi heikentää jaksosovitusta. Käytä riippumatonta kalibrointia.',
  'A discrepancy may also reflect performance. Screening limits are illustrative. Absolute association over 0.40 can weaken interval fitting. Use independent calibration.'),
  headers:[t('Tunnus','ID'),t('Liikkeitä','Cues'),t('Korjaus annettu','Calibration supplied'),t('Mediaani ms','Median ms'),t('Hajonta ms','Spread ms'),t('Raja ms','Limit ms'),t('Tarkista','Review')],rows:ticks});
 Object.assign(result.audit,{offsets,association,dependent});
 if(external&&(dependent||offsets||episodes&&association===null))result.summary+=' '+warning+' '+t('Varmista kellot ja mittausvirhe ennen tulkintaa.','Check clocks and noise before interpreting.');
// A common temporary step, with an independent intercept per person.
 // Precompute the row sums and tridiagonal action of AR(1) precision
 // on irregularly observed dates. A window then needs four prefix sums.
 function groupTiming(freeIntercept){
   const times=new Map(cues.map((x,i)=>[x,i])),K=cues.length;
   function prepare(person){
     const g=byPerson.get(person),n=g.length;
     const diagonal=new Float64Array(n),off=new Float64Array(n+1),index=new Uint16Array(K+1);
     const z=g.map(r=>r.external-(freeIntercept?g[0].external:0));
     diagonal[0]=1;
     for(let i=1;i<n;i++){
       const q=Math.pow(correlation,g[i].cue-g[i-1].cue),h=1/(1-q*q);
       diagonal[i-1]+=q*q*h;diagonal[i]+=h;off[i]=-q*h;
     }
     const aa=[0],bb=[0],xx=[0];
     for(let i=0;i<n;i++){
       aa.push(aa[i]+diagonal[i]+off[i]+off[i+1]);
       bb.push(bb[i]+diagonal[i]+2*off[i]);
       xx.push(xx[i]+diagonal[i]*z[i]+off[i]*(z[i-1]??0)+off[i+1]*(z[i+1]??0));
       index[times.get(g[i].cue)+1]++;
     }
     for(let j=1;j<=K;j++)index[j]+=index[j-1];
     return {person,g,n,index,aa,bb,xx,off};
   }
   const signals=people.map(prepare);
   const costs=[1,1.25,1.5,1.75,2,2.5,3,4].flatMap(h=>[h*threshold,-h*threshold]);
   const startCost=Math.log(2*8*20*K/.01),individual=Math.log(9),v=sigma*sigma;
   const dp=[0],last=[null];
   for(let j=1;j<=K;j++){
     let best=dp[j-1],choice=null;
     for(let i=j-1;i>=Math.max(0,j-20);i--){
       if(cues[j-1]-cues[i]!==j-1-i)break;
       const length=j-i;
       if(length<span)continue;
       const min=Math.max(Math.ceil(.6*length),span),coeff=[];
       for(const entry of signals){
         const {n,index,aa,bb,xx}=entry,L=index[i],R=index[j];
         if(R-L<min||n-(R-L)<3)continue;
         const z=aa[R]-aa[L],b=bb[R]-bb[L]-2*entry.off[L]-(freeIntercept?z*z/aa[n]:0);
         const a=xx[R]-xx[L]-(freeIntercept?z*xx[n]/aa[n]:0);
         if(b>1e-10)coeff.push([entry,a/v,b/(2*v),L,R]);
       }
       if(coeff.length<2)continue;
       const before=Math.max(0,i-1);
       for(const h of costs){
         let gain=-startCost,count=0;
         for(const [,u,b]of coeff){
           const x=h*u-h*h*b-individual;
           if(x>0){gain+=x;count++}
         }
         if(count>=2&&gain>0&&dp[before]+gain>best+1e-9){
           best=dp[before]+gain;
           const members=coeff.filter(([,a,b])=>h*a-h*h*b>individual);
           choice={before,i,j,h,gain,members};
         }
       }
     }
     dp.push(best);last.push(choice);
   }
   const groups=[],marked=[];
   for(let j=K;j>0;){
     const selected=last[j];
     if(!selected){j--;continue}
     const {before,i,h,gain,members}=selected;
     const ids=members.map(([e])=>e.person);
     for(const [e,,,l,r]of members)for(let k=l;k<r;k++)marked.push([e.person,e.g[k].cue]);
     groups.unshift({start:cues[i],end:cues[j-1],shift:h,gain,ids});
     j=before;
   }
   return {groups,marked,best:dp[K],individual,startCost};
 }

 if(supplied){
    result.audit.clockCorrection=pulseRows.map(r=>r.slice(0,2));
    result.summary+=external?t(' Ulkoisesta ajasta on lisäksi vähennetty liikkeittäin mitattu yhteinen kellovirhe.',' A measured common clock error has also been subtracted for each cue.'):
        t(' Yhteinen kellovirhe vaikuttaa vain ulkoiseen aikaan. Vaihda kelloon, jos haluat nähdä sen päätaulukossa.',' The supplied correction affects only clock timing. Select the external reference to apply it to the main table.');
    result.reports.push({title:t('Vertailupulssit','Reference pulses'),
       description:t('Kellovirhe on mittauskellon aika miinus riippumaton vertailuaika. Korjaus koskee saman liikkeen kaikkia havaintoja. Älä arvioi sitä ryhmän omasta viiveestä. Suora raja ja ryhmävertailu säilyvät ennallaan.','Clock error is the recording clock minus an independent reference. The correction applies to every observation of the cue. Do not estimate it from the group delay. Direct flags and peer comparisons are unchanged.'),
       headers:[t('Liike','Cue'),t('Kellovirhe ms','Clock error ms'),t('Havaintoja','Observations'),t('Annettu riveillä','Rows supplying value')],rows:pulseRows});
 }
 if(external&&episodes){
   result.audit.shared=groupTiming(false);
   if(model?.training)result.audit.relativeGroup=groupTiming(true);
   const g=result.audit.shared,ref=new Map(ticks.map(z=>[z[0],z[2]]));
   const noCalibration=ticks.filter(r=>!r[2]).length;
   const warning=t(' Varmista kellon nollapiste. Yhteinen kellovirhe voi näyttää ryhmän myöhästymiseltä. Eri suuntiin liikkuvat ryhmät ja yksilövirheet voivat jäädä piiloon.',
     ' Check time zero. A shared clock error can look like a late group. Opposing groups and isolated errors can be missed.');
   const limit=t('Haku kattaa enintään 20 liikkeen jaksot ja edellyttää ainakin kahta samaan suuntaan siirtyvää henkilöä. Suunniteltu porrastus on vähennetty. Kuva ja päätaulukko koskevat yksilöitä.',
     'The search covers up to 20 cues and requires at least two people shifting in the same direction. Planned staggering has been subtracted. The chart and main table concern individuals.');
   result.summary+=t(' Ryhmän yhteisiä jaksoja löytyi '+g.groups.length+'. Katso lisätulos Ryhmän jaksot.',' Shared intervals found '+g.groups.length+'. See Group intervals in further results.')+warning;
   const headers=[t('Jakso','Interval'),t('Alku','First cue'),t('Loppu','Last cue'),t('Yhteinen ero ms','Common shift ms'),t('Henkilöitä','People'),t('Tunnukset','Codes'),t('Pisteet','Score')];
   result.reports.push({title:t('Ryhmän jaksot','Group intervals'),headers,description:limit+warning+
    t(' Kellokorjaus puuttuu '+noCalibration+' henkilöllä.',' Missing clock calibrations for '+noCalibration+' people.'),
    rows:g.groups.map((r,j)=>[j+1,r.start,r.end,r.shift,r.ids.length,r.ids.join(' · '),rnd(r.gain,2)])});
   if(g.marked.length){
     const rows=[];
     for(const [j,z]of g.groups.entries())for(const k of z.ids)for(const r of byPerson.get(k)){
       if(r.cue>=z.start&&r.cue<=z.end)rows.push([j+1,k,r.cue,rnd(r.external,2),z.shift,rnd(r.external-z.shift,2),ref.get(k)]);
     }
     result.reports.push({title:t('Ryhmän havainnot','Group observations'),
       description:t('Taulukossa ovat vain ehdotettujen jaksojen mitatut liikkeet. Varmista havainnot videolta.','Only observed cues in the proposed intervals are shown. Verify them on video.'),
       headers:[headers[0],t('Tunnus','ID'),t('Liike','Cue'),t('Havaittu ero ms','Observed shift ms'),headers[3],t('Erotus ms','Difference ms'),t('Korjaus annettu','Calibration supplied')],rows});
   }
 }
 return result;


};
