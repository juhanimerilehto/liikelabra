'use strict';
// Pair-only loss. A home must have precisely two reachable pitches to contribute at its centre.
module.exports=function kenttakato(a,{radius,error,cluster},{t,check,spatial,metric:m,fmt,pack,chart,rnd,index,sum}){
 const {homes,sites:all,distance,pop}=spatial(['home','site']);
 check(all.length>=2&&all.length<=500,'Tarvitaan 2–500 kenttää.','Use 2–500 pitches.');
 // Exact sign tests use the canonical decimal coordinates of validated
 // Numbers in a common integer unit. No inferred precision beyond the input.
 const precision=v=>{
   const [s,e]=String(v).split('e');
   return Math.max(0,(s.split('.')[1]?.length||0)-Number(e||0));
 };
 const dp=a.reduce((n,r)=>Math.max(n,precision(r.x),precision(r.y)),Math.max(3,precision(radius),precision(error)));
 const scaled=x=>{
    const [s,e]=String(x).split('e'),k=(s.split('.')[1]?.length||0)-Number(e||0);
    return BigInt(s.replace('.',''))*10n**BigInt(dp-k);
 };
 const R=scaled(radius),E=scaled(error),C=scaled(cluster)/1000n;
 const coordinates=new Map(a.map(r=>[r,{x:scaled(r.x),y:scaled(r.y)}]));
 function nearHere(u,v,dist,r,exact){
   if(Math.abs(dist-r)>1e-8)return dist<r;
   if(exact<0n)return false;
   const h=coordinates.get(u),s=coordinates.get(v),x=h.x-s.x,y=h.y-s.y;
   return x*x+y*y<=exact*exact;
 }
 all.sort((a,b)=>index(a.id,b.id));
 const sites=[],taken=new Set();
 for(const root of all)if(!taken.has(root)){
   const members=[root];taken.add(root);
   if(cluster)for(const u of members)for(const v of all){
     if(!taken.has(v)&&nearHere(u,v,distance(u,v),cluster/1000,C)){members.push(v);taken.add(v)}
   }
   sites.push({...root,id:root.id+(members.length===1?'':' (+'+(members.length-1)+')'),members});
 }
 check(sites.length>=2,'Kaikki kentät yhdistyivät. Pienennä yhdistämisrajaa.','All pitches were merged. Reduce the merge distance.');
 const singles=new Float64Array(sites.length),stats=new Map(),edges=[];
 let seen=0,work=0,allpairs=0;
 // Power at a circle vertex is (a+b sqrt(w))/d with positive d.
 function sign(u,v,w){
   if(!v||!w)return u<0n?-1:u===0n?0:1;
   if(!u||(u>0n)===(v>0n))return v>0n?1:-1;
   const diff=u*u-v*v*w;
   return !diff?0:(u>0n)===(diff>0n)?1:-1;
 }
 const keys=sites.map((_,j)=>1n<<BigInt(j)),slot=new Map(keys.map((b,j)=>[b,j]));
 let cellPairs=0,eliminated=0,lowerAdded=0,skipped=0,skippedWeight=0,effort=0,analysed=0;
 const CAP=4000000;
 const key=(i,j)=>i*sites.length+j;
 function exactPairs(h,base,border){
    const fixed=base.reduce((m,i)=>m|keys[i],0n),states=new Set();
    function visit(mask){
       mask|=fixed;
       const x=mask&-mask,y=mask^x;
       if(y&&!(y&(y-1n)))states.add(key(slot.get(x),slot.get(y)));
       else states.add(-1);
    }
    const home=coordinates.get(h);
    const circles=[{...home,r:E,t:E*E,b:0n,home:true}],lookup=new Map();
    const ident=(p,r)=>p.x+':'+p.y+':'+r;
    lookup.set(ident(home,E),circles[0]);
    for(const [member,j] of border){
       const point=coordinates.get(member),id=ident(point,R);
       if(lookup.has(id)){lookup.get(id).b|=keys[j];continue}
       const added={...point,r:R,t:R*R,b:keys[j],home:false};
       lookup.set(id,added);circles.push(added)
    }
    const charge=circles.length**3;
    if(circles.length>85||effort+charge>CAP)return null;
    effort+=charge;analysed++;
    // For each oriented circle, test the intersections and both adjacent
    // arcs on it. On each open arc test the faces on both sides as well.
    // An east point represents a circle with no intersections.
    for(const u of circles){
       const deltas=circles.filter(c=>c!==u).map(c=>{
          const x=c.x-u.x,y=c.y-u.y,d=x*x+y*y;
          return {x,y,d,c,b:c.b,p:d+u.t-c.t};
       });
       function sample(mx,my,nx,ny,w,den){
          let point=u.b,left=0n,right=0n;
          let hp=u.home,hl=u.home,hr=u.home;
          for(const {x,y,p,c,b}of deltas){
             const z=mx*x+my*y,v=nx*x+ny*y;
             const s=sign(p*den-2n*z,-2n*v,w);
             if(s>0)continue;
             point|=b;hp=hp||c.home;
             if(s<0){left|=b;right|=b;hl=hl||c.home;hr=hr||c.home;continue}
             const a=sign(my*x-mx*y,ny*x-nx*y,w);
             const b2=a===0?sign(z,v,w):0;
             // If tangential, the second derivative has the same sign
             // on both arcs. Identical circles have already been merged.
             if((a||b2)<0){left|=b;hl=hl||c.home}
             if((-a||b2)<0){right|=b;hr=hr||c.home}
          }
          if(hp)visit(point);
          if(hl){visit(left|u.b);if(!u.home)visit(left)}
          if(hr){visit(right|u.b);if(!u.home)visit(right)}
       }
       let touched=false;
       for(const {x,y,d,p}of deltas){
          if(!d)continue;
          const w=4n*d*u.t-p*p;
          if(w<0n)continue;
          touched=true;
          sample(p*x,p*y,-y,x,w,2n*d);
          if(w>0n)sample(p*x,p*y,y,-x,w,2n*d);
       }
       if(!touched)sample(u.r,0n,0n,0n,0n,1n);
    }
    return states;
 }
 for(const h of homes){
   const certain=[],centre=[],near=[],border=[];
   for(let j=0;j<sites.length;j++){
    let possible=false,central=false,sure=false;const part=[];
    for(const s of sites[j].members){
       const d=distance(h,s);
       if(!nearHere(h,s,d,radius+error,R+E))continue;
       possible=true;
       if(nearHere(h,s,d,radius,R))central=true;
       if(nearHere(h,s,d,radius-error,R-E))sure=true;
       else part.push([s,j]);
    }
    if(possible)near.push(j);
    if(central)centre.push(j);
    if(sure)certain.push(j);else border.push(...part);
   }
   if(centre.length)seen+=h.people;
   if(centre.length===1)singles[centre[0]]+=h.people;
   if(centre.length===2)allpairs+=h.people;
   edges.push(centre);
   if(certain.length>2||near.length<2)continue;
   work+=near.length**2;
   check(work<=10000000,'Liian monta paria. Pienennä sädettä tai rajaa aluetta.','Too many pairs. Reduce the radius or area.');
   const constant=certain.length===2&&near.length===2;
   const states=constant?new Set([key(near[0],near[1])]):exactPairs(h,certain,border);
   if(!states){skipped++;skippedWeight+=h.people}
   else{
     const val=centre.length===2?key(...centre):-1;
     check(states.has(val)&&!(states.size>1&&!states.has(-1)),'Aluetarkistus epäonnistui.','Spatial verification failed.');
   }
   for(let l=0;l<near.length;l++)for(let r=l+1;r<near.length;r++){
    const i=near[l],j=near[r];if(!certain.every(k=>k===i||k===j))continue;
    const k=key(i,j);
    const q=stats.get(k)??{i,j,mid:0,low:0,high:0,conf:0,pot:0};
    q.high+=h.people;cellPairs++;
    if(centre.length===2&&centre[0]===i&&centre[1]===j)q.mid+=h.people;
    if(constant)q.low+=h.people;
    if(!states||states.has(k)){
      q.pot+=h.people;
      if(states?.size===1){q.conf+=h.people;if(!constant)lowerAdded++}
    }else eliminated++;
    stats.set(k,q);
   }
 }
 const ranks=[...stats.values()].sort((a,b)=>b.mid-a.mid||b.low-a.low||b.high-a.high||a.i-b.i||a.j-b.j);
 const best=ranks[0]??{i:-1,j:-1,low:0,mid:0,high:0};
 // A pair with no joint dependency can still cause the largest total loss.
 // Among all zero-interaction pairs the sum is bounded by the two largest single losses.
 const ids=sites.map((_,i)=>i).sort((a,b)=>singles[b]-singles[a]||a-b);
 const singleRanks=ids.map(i=>[i,singles[i]]);
 const size=z=>z.mid+singles[z.i]+singles[z.j];
 let pair={i:ids[0],j:ids[1],mid:0};
 for(const z of ranks)if(size(z)>size(pair)||size(z)===size(pair)&&z.mid>pair.mid)pair=z;
 const points=homes.map((h,k)=>[h.x,h.y,h.people,
  edges[k].length===2&&edges[k][0]===best.i&&edges[k][1]===best.j?2:Number(edges[k].length>0),h.id]);
 const focus=(best.mid?[best.i,best.j]:[pair.i,pair.j]).filter(i=>i>=0).flatMap(i=>sites[i].members.map(s=>[s.x,s.y,s.id]));
 const label=i=>sites[i].members.map(x=>x.id).join(' / ');
 const b=best.mid;
 const clean=z=>z[2].replace(/^L\d+ · /,'');
 const result=pack([m(t('Lisämenetys','Pair-only loss'),b,t('asukasta','residents'),0),
  m(t('Alaraja','Lower bound'),best.low,'',0),m(t('Yläraja','Upper bound'),best.high,'',0)],
 b?t('Ruutujen keskipisteistä laskettuna '+fmt(b,0)+' asukkaan viimeiset vaihtoehdot ovat '+[best.i,best.j].map(i=>clean([0,0,sites[i].id])).join(' ja ')+'. Yksinään kumpikin sulku jättäisi vielä yhden vaihtoehdon.',
 'At cell centres, '+[best.i,best.j].map(i=>clean([0,0,sites[i].id])).join(' and ')+' are the last two options for '+fmt(b,0)+' residents. Either closure alone would leave them an option.'):
 t('Yksikään ruutu ei jää juuri kahden kentän varaan tällä etäisyysrajalla.','No centre relies on exactly two pitches within this radius.'),
 chart('map',t('Eniten vaikuttava kenttäpari','Most consequential pair'),[t('Ulkopuolella','Outside'),t('Palvelualue','In range'),t('Parista riippuva','Pair dependent')],points,{focus}),
 [t('Kenttä A','Pitch A'),t('Kenttä B','Pitch B'),t('Parilisä','Pair only'),t('Alaraja','Lower'),t('Yläraja','Upper'),t('Kaikki menetykset','Total loss')],
 ranks.map(z=>[label(z.i),label(z.j),z.mid,z.low,z.high,z.mid+singles[z.i]+singles[z.j]]),
 {pop,seen,clusters:sites.length,pairLoss:b,lower:best.low,upper:best.high,allpairs,singles:sum(singles),candidates:ranks.length,totalPair:size(pair),maxSingle:singles[ids[0]],lostPair:[label(pair.i),label(pair.j)]});
 result.summary+=t(' Suurin kahden sulun kokonaismenetys on '+fmt(size(pair),0)+' asukasta, kun myös yhdestä kentästä riippuvat lasketaan mukaan.',
 ' The largest total loss from two closures is '+fmt(size(pair),0)+' residents including those who rely on a single pitch.');
 result.reports=[{title:t('Kokonaismenetys','Total losses'),description:t('Ensimmäisellä rivillä on suurimman kokonaismenetyksen aiheuttava pari. Muilla riveillä on yksittäinen sulku. Luvut perustuvat ruutukeskipisteisiin.','The first row shows a pair with the largest combined loss. Other rows show single closures. All are centre estimates.'),headers:[t('Kenttä A','Pitch A'),t('Kenttä B','Pitch B'),t('Ilman vaihtoehtoa','Without an option'),t('Parilisä','Pair only')],rows:[[label(pair.i),label(pair.j),size(pair),pair.mid],...singleRanks.map(([i,v])=>[label(i),'',v,0])]}];
 // For one resident, at most one pair can score. A change of pairs
 // inside a connected disk requires an intermediate non-pair state.
 // For list L, worst regret is [max outside upper - max inside lower]+.
 const sorted=ranks.slice().sort((x,y)=>y.pot-x.pot||y.conf-x.conf||y.mid-x.mid||x.i-y.i||x.j-y.j);
 const lower=ranks.slice().sort((x,y)=>y.conf-x.conf||y.mid-x.mid||y.pot-x.pot||x.i-y.i||x.j-y.j);
 const possible=sorted.filter(z=>z.pot>0);
 const pairIds=z=>[label(z.i),label(z.j)];
 const protect=list=>{
    const missed=possible.find(z=>!list.includes(z));
    const guaranteed=list.reduce((x,z)=>Math.max(x,z.conf),0);
    const missedHigh=missed?.pot||0;
    const regret=Math.max(0,missedHigh-guaranteed);
    return {selected:list.map(pairIds),guaranteed,missed:missed?pairIds(missed):null,missedHigh,regret};
 };
 function shortlist(k){
   const top=possible.slice(0,k),keep=possible.slice(0,k-1);
   const other=lower.find(z=>z.pot>0&&!keep.includes(z));
   if(other)keep.push(other);
   const compare=protect(top),replace=protect(keep);
   return replace.regret<compare.regret||replace.regret===compare.regret&&replace.guaranteed>compare.guaranteed?replace:compare;
 }
 const lists=[1,2,3].map(shortlist);
 const byCentre=[1,2,3].map(k=>protect(ranks.filter(z=>z.pot>0).slice(0,k)));
 const edgesSum=field=>ranks.reduce((a,z)=>a+z[field],0);
 result.audit.geometry={assessed:analysed,cellPairs,eliminated,lowerAdded,skipped,skippedWeight,
    exact:skipped===0,coarseSum:edgesSum('high'),refinedSum:edgesSum('pot'),possiblePairs:possible.length,
    bestLow:best.conf??0,bestHigh:best.pot??0,byCentre,lists};
 if(ranks.length){
   const caveat=skipped?t(' Työraja tuli vastaan '+fmt(skipped,0)+' ruudulla. Niissä säilyvät väljät rajat. Listavertailu koskee näitä ulkorajoja.',
      ' The calculation limit kept loose bounds for '+fmt(skipped,0)+' cells. Lists use these outer bounds.'):
      t(' Tarkistus kattaa myös alueiden reunat.',' Checks include boundaries.');
   const win=byCentre[0].regret-lists[0].regret;
   if(win>0&&!skipped)result.summary+=t(' Kun aikaa on yhden parin tarkistamiseen, suurin mahdollinen ero parhaaseen pienenee luvusta '+fmt(byCentre[0].regret,0)+' lukuun '+fmt(lists[0].regret,0)+' asukasta.',
   ' For a one-pair review the worst gap to the best falls from '+fmt(byCentre[0].regret,0)+' to '+fmt(lists[0].regret,0)+' residents.');
   if(skipped)result.summary+=caveat;
   const rows=[];
   for(let j=0;j<lists.length;j++){
     if(j&&possible.length<=j)continue;
     for(const [name,rec]of [[t('Valittu','Selected'),lists[j]],[t('Keskipisteet','Cell centres'),byCentre[j]]]){
       rows.push([j+1,name,rec.regret,rec.guaranteed,rec.missedHigh,...[0,1,2].map(n=>rec.selected[n]?.join(' + ')||''),rec.missed?.join(' + ')||'']);
     }
   }
   if(possible.length)result.reports.push({
    title:t('Tarkistuslista','Pairs to review'),
    description:t('Mitä pienempi ero, sen parempi. Ero kertoo, kuinka monen asukkaan riippuvuus voi enimmillään jäädä huomaamatta, kun tarkistat listalta parhaan parin kaikkien kenttäparien sijaan. Sama asukas lasketaan vain kerran. Arvio koskee yhteissulun lisämenetystä.',
    'Smaller gaps are better. The gap is the most residents you could miss by choosing the best pair on your list instead of the best overall. Each resident counts once. Only the extra joint loss is considered.')+caveat,
    headers:[t('Pareja','Pairs'),t('Tapa','Method'),t('Suurin ero','Worst gap'),t('Listalla vähintään','List minimum'),t('Muilla enintään','Other maximum'),t('Pari 1','Pair 1'),t('Pari 2','Pair 2'),t('Pari 3','Pair 3'),t('Kilpaileva pari','Rival pair')],rows
   });
   result.reports.push({
    title:t('Yhteinen sijainti','Shared location'),
    description:t('Tässä lasketaan, voiko yksi ja sama kotipaikka olla vain näiden kahden kentän ulottuvilla. Asukas voi sijaita missä tahansa oman ruudun kiekossa. Viimeiset sarakkeet näyttävät alkuperäiset etäisyysrajat.',
    'Could one and the same home be covered by exactly this pair? A resident can be anywhere in their uncertainty disk. The last columns show the original distance bounds.')+caveat,
    headers:[t('Kenttä A','Pitch A'),t('Kenttä B','Pitch B'),t('Tarkennettu alaraja','Refined low'),t('Keskipiste','Centre'),t('Tarkennettu yläraja','Refined high'),t('Aiempi alaraja','Initial low'),t('Aiempi yläraja','Initial high')],
    rows:sorted.map(z=>[label(z.i),label(z.j),z.conf,z.mid,z.pot,z.low,z.high])
   });
 }
 return result;
};
