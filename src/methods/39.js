'use strict';
// Adjacent paired residuals with both test legs omitted. A path DP ensures
// that one observed split cannot explain two suspect timestamps.
module.exports=function leimavarjo(a,{threshold,cancel,noise,weighted,ranked,review,reviewMin},{model,t,check,metric:m,fmt,pack,chart,unique,group,num,index,median,rnd,distinct,sum}){
 const trained=model&&!model.training&&Array.isArray(model.trees);
 const observedFeatures=[],candidateScores=[],candidates=[];
 // Candidates are in runner, leg order. The only possible conflict with
 // an earlier candidate is the immediately preceding edge on this path.
 function reviewQueue(budget){
   const q=Math.min(budget,candidates.length),W=q+1;
   const dp=new Float64Array((candidates.length+1)*W),pred=[0];
   for(let i=1;i<=candidates.length;i++){
     const [runner,leg,score]=candidates[i-1],prev=candidates[i-2];
     const j=prev&&prev[0]===runner&&prev[1]+1===leg?i-2:i-1;
     pred.push(j);
     for(let k=1;k<=q;k++)dp[i*W+k]=Math.max(dp[(i-1)*W+k],score+dp[j*W+k-1]);
   }
   const chosen=[];
   for(let i=candidates.length,k=q;i>0&&k>0;){
     if(dp[i*W+k]>dp[(i-1)*W+k]){
        chosen.push(candidates[i-1]);i=pred[i];k--;
     }else i--;
   }
   chosen.sort((a,b)=>b[2]-a[2]||index(a[0],b[0])||a[1]-b[1]);
   return {capacity:budget,total:dp[candidates.length*W+q],chosen};
 }
function predict(features){
 let score=model.bias;
 for(const tree of model.trees){
  let node=tree[0];
  while(node.length>1)node=tree[Math.fround(features[node[0]])<=node[1]?node[2]:node[3]];
  score+=node[0];
 }
 return 1/(1+Math.exp(-score));
}
function solvePath(edges,key){
 const dp=[0,0],selected=new Set();
 for(let j=0;j<n-1;j++)dp[j+2]=Math.max(dp[j+1],dp[j]+edges[j][key]);
 for(let i=n;i>=2;){if(dp[i]>dp[i-1]){selected.add(i-2);i-=2}else i--}
 return selected;
}
function blend(a,b,t){return Math.max(a,Math.min(b,t))}

 distinct(a,['runner','leg']);
 const people=unique(a.map(r=>r.runner)).sort(index),legs=unique(a.map(r=>r.leg)).sort(num),n=legs.length;
 check(people.length>=5&&n>=7&&n<=55&&n*people.length===a.length&&legs.at(-1)-legs[0]===n-1,
 'Tarvitaan sama 7–55 peräkkäisen välin rata ja kaikki väliajat vähintään viideltä suunnistajalta.',
 'Use a common course of 7–55 consecutive legs with all splits for at least five runners.');
 check(a.every(r=>r.seconds>=1&&r.seconds<=86400),'Anna väliajat sekunteina väliltä 1–86 400.','Enter split times between 1 and 86,400 seconds.');
 const centers=new Map([...group(a,'leg')].map(([k,v])=>[k,median(v.map(r=>r.seconds))]));
 const reliability=[],runners=group(a,'runner'),rows=[],found=[],plain=[],tally=legs.slice(1).map(()=>0),solo=tally.slice();
 // Robust relative spread estimated separately per leg across runners.
 // The target pair is omitted when fitting that runner's local trend.
 const noiseByLeg=new Map();
 if(weighted||model){
   const relative=new Map(legs.map(l=>[l,[]]));
   for(const g of runners.values()){
     const speed=median(g.map(r=>Math.log(r.seconds/centers.get(r.leg))));
     for(const r of g)relative.get(r.leg).push(Math.log(r.seconds/centers.get(r.leg))-speed);
   }
   for(const [k,v] of relative){
     const centre=median(v);
     noiseByLeg.set(k,Math.max(.01,Math.min(.6,median(v.map(x=>Math.abs(x-centre)))*1.4826)));
   }
 }
 for(const runner of people){
  const rr=runners.get(runner).sort((a,b)=>a.leg-b.leg);
  const x=rr.map(r=>Math.log(r.seconds/centers.get(r.leg)));
  const edges=[];
  for(let j=0;j<n-1;j++){
   const past=[];for(let i=0;i<n;i++)if(i!==j&&i!==j+1)past.push(i);
   const slopes=[];
   for(let p=1;p<past.length;p++)for(let q=0;q<p;q++){
    const u=past[p],v=past[q];slopes.push((x[u]-x[v])/(u-v));
   }
   const b=median(slopes),a0=median(past.map(i=>x[i]-b*i));
   const residual=i=>rr[i].seconds-centers.get(rr[i].leg)*Math.exp(a0+b*i);
   const left=residual(j),right=residual(j+1),mass=Math.abs(left)+Math.abs(right);
   const score=mass?Math.max(0,1-Math.abs(left+right)/mass):0;
   const offset=Math.min(Math.abs(left),Math.abs(right));
   const deviations=past.map(i=>Math.abs(x[i]-a0-b*i));
   const robust=median(deviations)*1.4826;
   const predicted=Math.sqrt(Math.max(0,rr[j].seconds-left)*Math.max(0,rr[j+1].seconds-right));
   const spread=predicted*Math.expm1(Math.min(5,robust));
   const basic=left*right<0&&offset>=threshold;
   let typical=spread,signal=offset;
   if(weighted){
      const sd=(i,res)=>Math.max(1,(rr[i].seconds-res)*Math.hypot(noiseByLeg.get(rr[i].leg),robust*.35));
      const l=sd(j,left),r=sd(j+1,right);
      typical=l*r/Math.hypot(l,r);
      signal=Math.abs((left*r*r-right*l*l)/(r*r+l*l));
   }
   const floor=Math.max(threshold,noise*typical);
   const weight=left*right<0&&signal>=floor&&score*100>=cancel?score*signal:0;
   let probability=null;
   if(model&&left*right<0&&mass>=5){
     const l0=rr[j].seconds-left,r0=rr[j+1].seconds-right;
     const l=Math.max(1,l0*Math.hypot(noiseByLeg.get(rr[j].leg),robust*.35));
     const r=Math.max(1,r0*Math.hypot(noiseByLeg.get(rr[j+1].leg),robust*.35));
     const lz=left/l,rz=right/r,typical=l*r/Math.hypot(l,r);
     const shift=(left*r*r-right*l*l)/(r*r+l*l);
     const rest=(left+right)/Math.hypot(l,r);
     const residualCost=lz*lz+rz*rz,save=residualCost-rest*rest;
     const stopCost=(left>0?rz*rz:lz*lz)-rest*rest;
     const ff=[left,right,lz,rz,rest,lz-rz,score,Math.abs(shift),offset,typical,l,r,Math.abs(shift)/typical,
       Math.log(l/r),save,stopCost,Math.abs(rest),predicted,mass/2,score*Math.abs(shift),Math.min(Math.abs(lz),Math.abs(rz)),
       robust,l0,r0,b];
     if(model.training)observedFeatures.push([runner,legs[j],ff.map(v=>rnd(blend(-1e6,1e6,v),6)),Number(basic)]);
     if(trained)probability=predict(ff.map(v=>rnd(blend(-1e6,1e6,v),6)));
   }
   const rankWeight=trained&&probability>=model.cut?probability:0;
   edges.push({j,left,right,score,weight,spread:typical,floor,basic,signal,probability,rankWeight});

   if(Math.abs(left)>=threshold){plain.push([runner,legs[j]]);solo[j]++}
  }
  const standard=solvePath(edges,'weight'),learned=solvePath(edges,'rankWeight'),selected=ranked?learned:standard;
  for(const {j,left,right,score,spread,floor,basic,signal,probability} of edges){
   if(review&&probability!=null&&probability>=reviewMin/100)candidates.push([runner,legs[j],probability,left,right,Number(learned.has(j)),Number(standard.has(j))]);
   if(basic||selected.has(j)||standard.has(j)||learned.has(j)){
    reliability.push([runner,legs[j],rnd(spread,2),rnd(floor,2),rnd(signal,2),rnd(score*100,2),Number(selected.has(j)),Number(basic)]);
    candidateScores.push([runner,legs[j],probability==null?null:rnd(100*probability,4),Number(learned.has(j)),Number(standard.has(j)),Number(basic),rnd(left,1),rnd(right,1)]);
   }
   if(selected.has(j)){found.push([runner,legs[j]]);tally[j]++}
   rows.push([runner,legs[j],rnd(left,1),rnd(right,1),rnd(100*score,1),Number(selected.has(j)),Number(Math.abs(left)>=threshold)]);
  }
 }
 rows.sort((a,b)=>b[5]-a[5]||b[6]-a[6]||b[4]-a[4]||index(a[0],b[0])||a[1]-b[1]);
 const result=pack([m(t('Tarkistettavia leimoja','Check timestamps'),found.length),m(t('Yhden välin hälytyksiä','Single-leg alerts'),plain.length),m(t('Rastipareja','Adjacent pairs'),rows.length)],
 t('Tarkista ensin vastakkaissuuntaiset poikkeamat, joiden summa jää pieneksi. Merkitty numero tarkoittaa ensimmäisen välin pääterastia. Varmista leimaus alkuperäisestä lokista ennen korjauksia.',
 'Start with opposite deviations whose sum is small. The marked control ends the first leg. Check the original timing log before editing a result.'),
 chart('bars',t('Tarkistettavia leimauksia rasteittain','Review flags by control'),[t('Vastakkaiset välit','Paired residuals'),t('Yksi väli','One leg')],tally.map((v,i)=>[String(legs[i]),v,solo[i]])),
 [t('Koodi','Code'),t('Rasti','Control'),t('Ennen s','Before s'),t('Jälkeen s','After s'),t('Kumoutuu %','Cancellation %'),t('Tarkista','Review'),t('Yhden välin raja','One-leg flag')],rows,
 {found,plain,n:rows.length,runners:people.length,opposite:reliability.filter(r=>r[7]).map(r=>r.slice(0,2))});
 result.summary+=t(' Pelkillä vastakkaisilla poikkeamilla tarkistettavia olisi '+result.audit.opposite.length+'.',' Opposite deviations alone would flag '+result.audit.opposite.length+'.');
 result.reports=[{title:t('Ehdokkaat ja kohina','Candidates and noise'),description:t('Kohina arvioidaan muiden välien suhteellisista poikkeamista. Korkeampi raja voi peittää myös oikean virheen.','Noise uses relative deviations on other legs. A higher threshold may hide real errors too.'),
 headers:[t('Tunnus','ID'),t('Rasti','Control'),t('Kohina s','Noise s'),t('Käytetty raja s','Threshold s'),weighted?t('Painotettu ero s','Weighted shift s'):t('Pienempi ero s','Smaller gap s'),t('Kumoutuu %','Cancellation %'),t('Tarkista','Review'),t('Vastamerkki','Opposite')],rows:reliability}];
 if(model?.training)result.audit.features=observedFeatures;
 if(trained){
   candidateScores.sort((u,v)=>v[3]-u[3]||(v[2]??0)-(u[2]??0)||index(u[0],v[0])||u[1]-v[1]);
   result.audit.learned=candidateScores.filter(row=>row[3]).map(row=>row.slice(0,2));
   result.audit.rule=candidateScores.filter(row=>row[4]).map(row=>row.slice(0,2));
   result.audit.cut=model.cut;
   result.reports.push({title:t('Opetettu malli ja säännöt','Model and rules'),description:t('Pisteytys on opetettu keinotekoisilla radoilla. Kynnys on '+fmt(model.cut*100,2)+' pistettä. Listalla ovat vähintään yhden menetelmän esiin nostamat rastit. Piste ei ole todellisen virheen todennäköisyys. Yhteinen väli voi estää toisen merkinnän.',
     'Scores were fitted to simulated courses. The threshold is '+fmt(model.cut*100,2)+' points. Controls flagged by any method appear here. A score is not a real-world probability. Two flags cannot use the same leg.'),
     headers:[t('Tunnus','ID'),t('Rasti','Control'),t('Pisteet','Score'),t('Opetettu','Trained'),t('Sääntö','Rule'),t('Vastamerkki','Opposite'),t('Ennen s','Before s'),t('Jälkeen s','After s')],rows:candidateScores});
   if(review){
     const q=reviewQueue(review);
     result.audit.review=q;
     if(reviewMin)Object.assign(q,{eligible:candidates.length,minimum:reviewMin});
     const below=q.chosen.filter(r=>r[2]<model.cut).length;
     result.reports.push({title:t('Tarkistuslista','Review queue'),
       description:t('Opetetun mallin pisteiden summa on suurin enintään '+review+' tarkistuksella. '+(reviewMin?'Listan vähimmäisraja on '+reviewMin+' pistettä. ':'')+'Mallin 30 pisteen rajan alle jääviä on mukana '+below+'. Sama rastiväli esiintyy vain yhdessä valinnassa. Piste ei ole virhetodennäköisyys. Myös virheetön rata voi täyttää listan.',
         'Highest total trained score with at most '+review+' checks. '+(reviewMin?'The minimum queue score is '+reviewMin+'. ':'')+'Includes '+below+' below the usual threshold. No leg is used twice. Scores are not error probabilities. Even a clean course can fill this list.'),
       headers:[t('Sija','Rank'),t('Koodi','Code'),t('Rasti','Control'),t('Pisteet','Score'),t('Ennen s','Before s'),t('Jälkeen s','After s'),t('Alle pisterajan','Below cut'),t('Mallin löydös','Model flag'),t('Säännön löydös','Rule flag')],
       rows:q.chosen.map(([runner,leg,p,l,r,f,g],i)=>[i+1,runner,leg,rnd(p*100,4),rnd(l,1),rnd(r,1),Number(p<model.cut),f,g])});
     result.summary+=reviewMin?t(' '+reviewMin+' pisteen rajalla tarkistuslistalle tuli '+q.chosen.length+' leimaa. Enimmäismäärä on '+review+'.',' At the '+reviewMin+'-point cut, the separate queue contains '+q.chosen.length+' timestamps. Maximum '+review+'.'):t(' Lisätuloksissa on erillinen '+q.chosen.length+' leiman tarkistuslista. Kokeile listan vähimmäisrajaksi 30 pistettä, jos haluat jättää heikot ehdokkaat pois.',' Further results include a separate review queue of '+q.chosen.length+' controls. Set the queue minimum to 30 points to omit low-scoring candidates.');
   }
   if(ranked)result.summary=t('Käytössä on simulaatiolla opetettu järjestys. Tarkistuslistalla ja vertailusäännöllä on omat asetuksensa. ','Ranking learned on simulations is active. The queue and comparison rule have separate controls. ')+result.summary;
 }
 return result;

};
