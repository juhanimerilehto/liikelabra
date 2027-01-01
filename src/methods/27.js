'use strict';
module.exports=function rajavuoro(a,{quota,error},{t,check,spatial,metric:m,fmt,pack,chart,unique,group,index,rnd}){
 const {homes,sites,distance}=spatial(['home','site']);
 const towns=unique(homes.map(r=>r.city)).sort(index),by=group(sites,'city');
 check(towns.length>=2&&towns.length<=18&&towns.every(c=>by.has(c))&&[...by.keys()].every(c=>towns.includes(c)),'Tarvitaan 2–18 kuntaa, joissa jokaisessa on asukkaita ja liikuntapaikkoja.','Use 2–18 municipalities each with residents and venues.');
 const buffers=new Map(towns.map(c=>[c,new Map(towns.map(d=>[d,[]]))]));
 const limits=new Map(towns.map(c=>[c,new Map(towns.map(d=>[d,0]))]));
 const robust=new Map(towns.map(c=>[c,new Map(towns.map(d=>[d,[]]))]));
 // Moving a single home affects both distances together. A lower bound on
 // the difference of squared distances can be divided by an upper bound
 // on their sum if that numerator is positive. Compare all home venues.
 let work=0;
 for(const h of homes){
   const dist=new Map(sites.map(s=>[s,distance(h,s)]));
   const near=new Map(towns.map(c=>[c,Math.min(...by.get(c).map(s=>dist.get(s)))]));
   for(const c of towns)if(c!==h.city){
    const gain=near.get(h.city)-near.get(c);
    if(gain<=0)continue;
    buffers.get(h.city).get(c).push([gain,h.people]);
    let cert=Math.max(0,gain-2*error);
    let reaches=0;
    for(const b of by.get(c)){
      const db=dist.get(b);
      if(near.get(h.city)<=db)continue;
      let min=Infinity,tol=Infinity;
      for(const z of by.get(h.city)){
       work++;check(work<=20000000,'Rajaa kuntia tai liikuntapaikkojen määrää.','Reduce the number of towns or venues.');
       const da=dist.get(z),den=da+db+2*error;
       const sep=distance(z,b),sq=(da-db)*(da+db);
       min=Math.min(min,(sq-2*error*sep)/den);
       tol=Math.min(tol,sep?sq/(2*sep):0);
       if(min<=cert&&tol<=reaches)break;
      }
      cert=Math.max(cert,min);reaches=Math.max(reaches,tol);
    }
    const thresholds=limits.get(h.city);
    thresholds.set(c,Math.max(thresholds.get(c),reaches));
    if(cert>1e-10)robust.get(h.city).get(c).push([cert,h.people]);
   }
 }
 for(const rows of [robust,buffers])for(const map of rows.values())for(const z of map.values())z.sort((a,b)=>b[0]-a[0]);
 const curve=(a,b)=>buffers.get(a).get(b);
 const available=(rr,e)=>rr.reduce((s,[x,w])=>s+(x>2*e?w:0),0);
 function value(rr,k,e){
   let total=0;
   for(const [x,w] of rr){
     const n=Math.min(w,k);total+=n*Math.max(x-2*e,0);k-=n;if(!k)break;
   }return total
 }
 const pairs=[];
 for(let i=0;i<towns.length;i++)for(let j=i+1;j<towns.length;j++){
  const x=towns[i],y=towns[j],L=curve(x,y),R=curve(y,x),left=robust.get(x).get(y),right=robust.get(y).get(x);
  const k=Math.min(quota,available(left,0),available(right,0));
  const l=value(left,k,0),r=value(right,k,0),basic=Math.min(quota,available(L,error),available(R,error));
  const a=Math.min(quota,available(left,0)),b=Math.min(quota,available(right,0));
  const ax=limits.get(x).get(y),bx=limits.get(y).get(x);
  pairs.push({x,y,left,right,k,l,r,basic,a,b,al:value(left,a,0),bl:value(right,b,0),ax,bx,cutoff:Math.min(ax,bx),balance:Math.min(l,r),overall:value(L,quota,0)+value(R,quota,0)})
 }
 pairs.sort((a,b)=>b.balance-a.balance||b.k-a.k||b.overall-a.overall);
 const p=pairs[0],grid=unique(Array.from({length:31},(_,i)=>Math.round(i*quota/30)));
 const result=pack([m(t('Paikkoja / suunta','Places per direction'),p.k,'',0),m(t('Pienempi hyöty','Smaller gain'),p.balance,t('as.km','res.km')),m(t('Yhteensä','Combined'),p.l+p.r,t('as.km','res.km'))],
 p.k?t('Pari '+p.x+' ja '+p.y+' antaa suurimman vähimmäishyödyn. Yhteen suuntaan laskettu etäisyyssäästö huomioi ruudun sijaintivirheen.',
 p.x+' and '+p.y+' maximise the smaller gain. The one-way distance reduction allows for location uncertainty.'):
 t('Vastavuoroista hyötyä ei voi varmistaa. Tarkista erikseen kummankin suunnan paikat. Pienempi sijaintivirhe vaatii tarkemmat koordinaatit.','No two-way benefit can be certified. Check the two directions separately. Tighter uncertainty requires more precise coordinates.'),
 chart('line',t('Säästö samalla paikkamäärällä kumpaankin suuntaan','Savings with equal quotas in both directions'),[p.x,p.y],grid.map(k=>[k,value(p.left,Math.min(k,p.k),0),value(p.right,Math.min(k,p.k),0)]),{marker:p.k,unit:t('as.km','res.km')}),
 [t('Kunta A','Town A'),t('Kunta B','Town B'),t('Paikkoja / suunta','Places each way'),t('A:n säästö','Gain A'),t('B:n säästö','Gain B'),t('Vapaa vertailu','Unconstrained'),t('Paikkoja 2ε-rajalla','Places with 2ε bound')],
 pairs.map(z=>[z.x,z.y,z.k,rnd(z.l),rnd(z.r),rnd(z.overall),z.basic]),
 {quota:p.k,simple:p.basic,balance:p.balance,left:p.l,right:p.r,unconstrained:Math.max(...pairs.map(z=>z.overall)),cutoff:p.cutoff,bestCutoff:Math.max(...pairs.map(z=>z.cutoff))});
 result.reports=[{title:t('Suunnat ja sijaintivirhe','Directions and location error'),description:t('Paikat lasketaan kumpaankin suuntaan itsenäisesti. Virherajan alapuolella on ainakin yksi ruutu, jonka asukkaalle sama naapurisali on kaikkia omia saleja lähempänä. Tasan rajalla hyötyä ei taata.','Each direction has its own quota. Below the threshold there is at least one cell where a fixed neighbouring hall beats every local hall. Equality is insufficient.'),
 headers:[t('Lähtökunta','Origin'),t('Naapuri','Destination'),t('Paikkoja','Places'),t('Hyöty as.km','Gain res.km'),t('Virheraja km','Error limit km'),t('Yhteinen raja km','Both ways km')],
 rows:pairs.flatMap(z=>[[z.x,z.y,z.a,rnd(z.al),rnd(z.ax,8),rnd(z.cutoff,8)],[z.y,z.x,z.b,rnd(z.bl),rnd(z.bx,8),rnd(z.cutoff,8)]])}];
 return result;
};
