'use strict';
module.exports=function lajilenkki(a,{loop,error,sectors},{t,check,spatial,metric:m,fmt,pack,chart,sum,rnd}){
 const links=a.filter(z=>z.kind==='link'),locations=a.filter(z=>z.kind!=='link');
 const {homes,sites,distance,pop}=spatial(['home','swim','gym'],locations);
 const keyed=new Map(locations.map(z=>[z.id,z])),matrix=new Map();
 check(locations.every(r=>!r.from&&!r.to&&r.length==null),'Yhteysrivi tarvitsee tyypin link.','Distance rows need kind link.');
 for(const r of links){
   const u=keyed.get(r.from),v=keyed.get(r.to);
   check(u&&v&&u.kind!==v.kind&&r.people===0&&r.length!=null&&r.length+.00025>=distance(u,v),
     'Tarkista verkkomatka, tunnukset ja kilometrit. Yhdistä kaksi erityyppistä pistettä.','Check distance, IDs and km. Each link must join two different kinds of location.');
   for(const [x,y] of [[u,v],[v,u]]){
     if(!matrix.has(x))matrix.set(x,new Map());
     const z=matrix.get(x);
     check(!z.has(y),'Sama yhteys toistuu. Anna vain toinen suunta.','Duplicate link. Supply each undirected pair once.');z.set(y,r.length);
   }
 }
 const network=Boolean(links.length);
 const metric=(u,v)=>matrix.get(u)?.get(v)??Infinity;
 let networkWithin=0,common=0,missing=0,networkChange=0,unlinked=0;
 const connected=[];
 const A=sites.filter(x=>x.kind==='swim'),B=sites.filter(x=>x.kind==='gym');
 check(A.length&&B.length&&A.length*B.length*homes.length<=20000000,'Tarvitaan sekä uimapaikkoja että ulkosaleja ja enintään 20 miljoonaa yhdistelmää.','Need both swimming and gym sites and at most 20 million combinations.');
 const bridge=A.map(x=>B.map(y=>distance(x,y)));
 const netBridge=network?A.map(x=>B.map(y=>metric(x,y))):null;
 let mid=0,certain=0,maybe=0,separate=0,nearest=0,looseLow=0,looseHigh=0;
 const rows=[],points=[];
 // A circumscribed regular polygon contains every possible home. Its inner
 // triangles and outer trapezoids each have a separate feasible pair. Convexity
 // of a fixed pair's route length turns vertex checks into whole-cell proofs.
 const N=24,halo=error*(1+1e-12)/Math.cos(Math.PI/N);
 const rays=Array.from({length:N},(_,k)=>[halo*Math.cos(2*Math.PI*k/N),halo*Math.sin(2*Math.PI*k/N)]);
 let fixedExtra=0,switchExtra=0,work=0,proofs=[];
 function cover(h,u,v){
  const inner=new Array(N).fill(null),outer=new Array(N).fill(null);
  const a=new Map(),b=new Map(),limit=loop-1e-9;
  function legs(cache,site){
   if(!cache.has(site)){
    const x=h.x-site.x,y=h.y-site.y;
    cache.set(site,rays.map(([dx,dy])=>[Math.hypot(x+dx/2,y+dy/2),Math.hypot(x+dx,y+dy)]));
   }
   return cache.get(site);
  }
  for(let i=0;i<A.length;i++){
   for(let j=0;j<B.length;j++){
    const d=bridge[i][j],total=u[i]+d+v[j];
    if(total-2*error>loop||2*d>loop)continue;
    check(++work<=700000,'Rajaa aluetta tai poista lohkotarkistus.','Reduce the area or turn off the sector check.');
    const left=legs(a,A[i]),right=legs(b,B[j]),pair=[A[i].id,B[j].id];
    const ring1=[],ring2=[];
    let whole=true;
    for(let k=0;k<N;k++){
     ring1.push(left[k][0]+d+right[k][0]<=limit);
     ring2.push(left[k][1]+d+right[k][1]<=limit);
     whole=whole&&ring2[k];
    }
    if(whole)return {id:h.id,constant:pair};
    for(let k=0;k<N;k++){
     const next=(k+1)%N;
     if(!ring1[k]||!ring1[next])continue;
     if(total<=limit&&!inner[k])inner[k]=pair;
     if(ring2[k]&&ring2[next]&&!outer[k])outer[k]=pair;
    }
   }
  }
  return inner.every(Boolean)&&outer.every(Boolean)?{id:h.id,inner,outer}:null;
 }
 for(const h of homes){
  const u=A.map(x=>distance(h,x)),v=B.map(y=>distance(h,y));
  const mi=Math.min(...u),mj=Math.min(...v);
  const independent=2*Math.max(mi,mj),naive=mi+mj+bridge[u.indexOf(mi)][v.indexOf(mj)];
  let best=Infinity,ii=0,jj=0,lower=Infinity,upper=Infinity,ui=0,uj=0;
  // Both home legs share a single unknown displacement. The gradient gives
  // a supporting plane below. A tangent of sqrt gives a quadratic majorant.
  for(let i=0;i<A.length;i++){
   for(let j=0;j<B.length;j++){
    const d=u[i]+bridge[i][j]+v[j];
    if(d<best){best=d;ii=i;jj=j}
    let lo=d-2*error,hi=d+2*error;
    if(lo>=upper)continue;
    if(u[i]>0&&v[j]>0){
      const s=Math.min(2,Math.hypot((h.x-A[i].x)/u[i]+(h.x-B[j].x)/v[j],(h.y-A[i].y)/u[i]+(h.y-B[j].y)/v[j]));
      lo=d-s*error;
      hi=Math.min(hi,d+s*error+.5*error*error*(1/u[i]+1/v[j]));
    }
    lower=Math.min(lower,Math.min(d,Math.max(2*bridge[i][j],lo)));
    if(hi<upper){upper=hi;ui=i;uj=j}
   }
  }
  if(best<=loop)mid+=h.people;
  const proof=sectors&&error>0&&best<=loop&&upper>loop?cover(h,u,v):null;
  if(proof){
    proofs.push(proof);
    if(proof.constant)fixedExtra+=h.people;else switchExtra+=h.people;
  }
  const within=upper<=loop||Boolean(proof);
  if(within)certain+=h.people;
  if(network){
    const ha=A.map(x=>metric(h,x)),hb=B.map(y=>metric(h,y));
    let val=Infinity,si=-1,gj=-1;
    for(let i=0;i<A.length;i++)if(Number.isFinite(ha[i]))for(let j=0;j<B.length;j++){
      const length=ha[i]+netBridge[i][j]+hb[j];
      if(length<val){val=length;si=i;gj=j}
    }
    const found=val<=loop+1e-10,known=Number.isFinite(val),same=ha[ii]+netBridge[ii][jj]+hb[jj];
    if(found)networkWithin+=h.people;
    if(found&&within)common+=h.people;
    if(found&&same>loop+1e-10)networkChange+=h.people;
    if(!known)missing+=h.people;
    if(!matrix.has(h))unlinked+=h.people;
    connected.push([h.id,h.people,rnd(best,6),Number(within),known?rnd(val,6):null,known?A[si].id:'',known?B[gj].id:'',Number(found),Number(found&&same>loop+1e-10),matrix.has(h)?1:0]);
  }
  if(lower<=loop)maybe+=h.people;
  if(best+2*error<=loop)looseLow+=h.people;
  if(best-2*error<=loop)looseHigh+=h.people;
  if(independent<=loop)separate+=h.people;
  if(naive<=loop)nearest+=h.people;
  rows.push([h.id,h.people,rnd(best),A[ii].id,B[jj].id,rnd(naive),rnd(Math.max(0,naive-best)),rnd(lower),rnd(upper),A[ui].id,B[uj].id,
   upper<=loop?t('Sama pari','One pair'):proof?.constant?t('Sama pari, lohkot','One pair, sectors'):proof?t('Vaihtuvat parit','Several pairs'):lower>loop?t('Liian pitkä','Too long'):t('Epävarma','Uncertain')]);
  const category=within?2:lower<=loop?1:0;
  points.push([h.x,h.y,h.people,category,h.id]);
 }
 const extra=sectors?t(' Alueen jakaminen osiin varmisti lenkin vielä '+fmt(fixedExtra,0)+' asukkaalle yhdellä parilla ja '+fmt(switchExtra,0)+' asukkaalle kohdepareja vaihtelemalla.',
   ' The sector check confirmed another '+fmt(fixedExtra,0)+' residents with one pair and '+fmt(switchExtra,0)+' with different pairs by location.'):'';
 const result=pack([m(t('Keskipisteestä','At centre'),mid,t('asukasta','people'),0),m(t('Varmasti rajassa','Definitely within'),certain,'',0),m(t('Enintään','At most'),maybe,'',0)],
 t('Kaksi erillistä edestakaista matkaa mahtuisi kumpikin rajaan '+fmt(separate,0)+' asukkaalla. Yhteinen lenkki mahtuu rajaan '+fmt(mid,0)+' asukkaalla. Matkat ovat linnuntietä.',
 'Each return trip separately fits the limit for '+fmt(separate,0)+' residents. A combined loop fits for '+fmt(mid,0)+'. Distances are straight-line.')+extra,
 chart('map',t('Koti, uimapaikka, ulkosali ja takaisin','Home, swim, outdoor gym and back'),[t('Liian pitkä','Too long'),t('Epävarma','Uncertain'),t('Mahtuu rajaan','Within limit')],points),
 [t('Ruutu','Cell'),t('Asukkaita','People'),t('Lenkki km','Loop km'),t('Uintipaikka','Swim'),t('Sali','Gym'),t('Lähimmät km','Nearest km'),t('Ero km','Saved km'),t('Alaraja km','Lower km'),t('Yläraja km','Upper km'),t('Ylärajan uinti','Upper swim'),t('Ylärajan sali','Upper gym'),t('Lenkin arvio','Loop assessment')],
 rows.sort((a,b)=>b[6]-a[6]||b[1]-a[1]),
 {pop,mid,certain,maybe,separate,nearest,looseLow,looseHigh,fixedExtra,switchExtra});
 if(network){
    const g=result.table;
    result.reports=[{...g,title:t('Linnuntiearvio','Straight-line check'),description:t('Sijaintiepävarmuus ja lohkot koskevat vain geometriaa.','Location uncertainty and sectors apply only to geometry.')}];
    result.metrics=[m(t('Verkossa rajassa','Network fits'),networkWithin,t('asukasta','residents'),0),m(t('Linnuntietä rajassa','Direct fits'),mid,'',0),m(t('Parin vaihto auttoi','Gained by switching'),networkChange,'',0)];
    result.summary=t('Verkkomatkat lasketaan ruutujen keskeltä vain annetuista kaksisuuntaisista yhteyksistä. '+fmt(missing,0)+' asukkaalta puuttuu kokonainen lenkki aineistosta. Puuttuva lenkki ei todista mahdottomuutta. Sijaintivirhe koskee vain linnuntietaulukkoa.',
    'Network distances use cell centres and only the supplied undirected links. No complete loop is recorded for '+fmt(missing,0)+' residents. Missing data cannot prove impossibility. Location uncertainty affects only the direct-distance table.');
    const byId=new Map(connected.map(r=>[r[0],r]));
    result.chart=chart('map',t('Lenkki annetuilla yhteyksillä','Loop using supplied links'),[t('Ei tietoa','No known loop'),t('Yli rajan','Over limit'),t('Mahtuu','Fits')],homes.map(h=>{const r=byId.get(h.id);return [h.x,h.y,h.people,r[4]===null?0:r[7]?2:1,h.id]}));
    result.table={headers:[t('Ruutu','Cell'),t('Asukkaita','People'),t('Linnuntietä km','Direct km'),t('Geometriassa varma','Direct certified'),t('Verkossa km','Network km'),t('Uintipaikka','Swim'),t('Sali','Gym'),t('Sopiva lenkki löytyi','Found within budget'),t('Parin vaihto auttoi','Switch helped'),t('Yhteys annettu','Has a link')],rows:connected.sort((a,b)=>b[7]-a[7]||b[1]-a[1])};
    Object.assign(result.audit,{networkWithin,missing,networkChange,common,unlinked,links:links.length});
 }
 return sectors?{...result,certificates:{sides:N,outerRadius:halo,proofs}}:result;
};
