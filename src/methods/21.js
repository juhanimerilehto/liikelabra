'use strict';
// A cut is a fraction of each affected stream. Sweep threshold crossings, including ties.
module.exports=function tukilovi(a,{cut,loss,grid},{t,check,fmt,metric:m,pack,chart,unique,index,sum,group,rnd}){
 const streams=unique(a.map(r=>r.stream)).sort(index);
 check(streams.length<=24,'Käytä enintään 24 avustuslajia.','Use up to 24 grant streams.');
 const totals=new Map([...group(a,'stream')].map(([k,v])=>[k,sum(v.map(r=>r.amount))]));
 const orgs=[...group(a,'org').values()].map(rr=>{
   const grand=sum(rr.map(x=>x.amount));const shares=new Map();
   for(const e of rr)shares.set(e.stream,(shares.get(e.stream)||0)+e.amount/grand);
   return shares;
 });
 const total=sum([...totals.values()]),threshold=loss/100,eps=1e-10;
 const unit=[0,1,100,10000,100000][grid],goal=total*cut/100;
 let target=goal,flatHigh=cut>=loss;
 // When cuts must be in whole units, derive an exact integer interval for
 // every recipient's threshold. Monetary inputs are parsed to cents.
 const money=new Map(),funds=new Map();let T=0n,G=BigInt(unit),cents=0n;
 if(unit){
   for(const r of a){
     const x=Math.round(r.amount*100);
     check(x>0&&Number.isSafeInteger(x)&&Math.abs(r.amount*100-x)<=Math.max(1e-7,x*Number.EPSILON),
       'Pyöristetyssä jaossa syötä avustukset sentin tarkkuudella.','In stepped mode supply amounts to the nearest cent.');
     const n=BigInt(x),o=money.get(r.org)??{all:0n,s:new Map()};
     o.all+=n;o.s.set(r.stream,(o.s.get(r.stream)||0n)+n);money.set(r.org,o);
     funds.set(r.stream,(funds.get(r.stream)||0n)+n);cents+=n;
   }
   T=(cents*BigInt(cut)+50n*G)/(100n*G);
   check(T>0n&&T*G<=(1n<<51n),'Valitse pienempi askel tai tarkista kokonaismäärä.','Choose a smaller step or check the total.');
   flatHigh=100n*T*G>=BigInt(loss)*cents;
   target=Number(T*G)/100;
 }
 const eur=n=>Number(n*G)/100;
 const fl=(n,d)=>n>=0n?n/d:-((-n+d-1n)/d);
 function discrete(u,v){
   const A=funds.get(u),B=v?funds.get(v):1n;
   const lo=v&&B/G>=T?0n:v?T-B/G:T,hi=A/G<T?A/G:T;
   if(lo>hi)return;
   const events=new Map([[lo,0],[hi+1n,0]]);
   const add=(p,k)=>events.set(p,(events.get(p)||0)+k);
   for(const r of money.values()){
     const x=(r.s.get(u)||0n)*B,y=(r.s.get(v)||0n)*A;
     const slope=100n*G*(x-y),need=BigInt(loss)*r.all*A*B-100n*G*T*y;
     if(!slope&&need>0n)continue;
     let l=lo,h=hi;
     if(slope>0n){const q=-fl(-need,slope);if(q>l)l=q}
     if(slope<0n){const q=fl(-need,-slope);if(q<h)h=q}
     if(l<=h){add(l,1);add(h+1n,-1)}
   }
   let n=0,worst=-1,best=Infinity,left=lo,right=lo,minX=lo;
   const z=[...events].filter(([p,d])=>d||p===lo||p===hi+1n).sort(([a],[b])=>a<b?-1:a>b?1:0);
   for(let j=0;j+1<z.length;j++){
     const [l,f]=z[j],r=z[j+1][0]-1n;n+=f;
     if(n<best){best=n;minX=l}
     if(n>worst||(n===worst&&r-l>right-left)){worst=n;left=l;right=r}
   }
   return {u,v,tu:Number(A)/100,tv:Number(B)/100,best,worst,x:eur((left+right)/2n),minX:eur(minX),left:eur(left),right:eur(right),width:eur(right-left)};
 }
 const records=[];let single=-1;
 for(let i=0;i<streams.length;i++)for(let j=i;j<streams.length;j++){
  const u=streams[i],v=streams[j],tu=totals.get(u),tv=totals.get(v);
  if(unit){
    const row=discrete(u,i===j?'':v);if(!row)continue;
    records.push(row);if(i===j)single=Math.max(single,row.worst);continue
  }
  if(i===j){
    if(tu+eps<target)continue;
    const count=orgs.filter(o=>(o.get(u)||0)*target/tu>=threshold-eps).length;
    single=Math.max(count,single);records.push({u,v:'',worst:count,best:count,minX:target,x:target,tu,tv:1,left:target,right:target,width:0});continue;
  }
  // y in [0,1] measures the share of the total cut taken from u.
  const lo=Math.max(0,1-tv/target),hi=Math.min(1,tu/target);if(hi+eps<lo)continue;
  const changes=[];let n=0;
  for(const g of orgs){
    const base=target/tv*(g.get(v)||0),s=target/tu*(g.get(u)||0)-base;
    if(Math.abs(s)<1e-13){if(base>=threshold-eps)n++;continue}
    const cross=(threshold-base)/s;
    if(cross<lo-eps||cross>hi+eps){if(base+s*lo>=threshold-eps)n++;continue}
    if(s<0)n++;
    changes.push([Math.min(hi,Math.max(lo,cross)),s>0?1:-1]);
  }
  changes.sort((a,b)=>a[0]-b[0]);
  let best=Infinity,worst=-1,left=lo,right=lo,minX=lo;
  // A maximal open interval is also maximal at both endpoints because
  // equality counts. Retain the longest such interval and its midpoint.
  function see(x,z,end=x){
    if(z<best){minX=(x+end)/2;best=z}
    if(z>worst||(z===worst&&end-x>right-left)){worst=z;left=x;right=end}
  }
  if(!changes.length||changes[0][0]>lo+eps)see(lo,n,changes[0]?.[0]??hi);
  for(let k=0;k<changes.length;){
    const x=changes[k][0];let inc=0,dec=0;
    while(k<changes.length&&Math.abs(changes[k][0]-x)<=eps){if(changes[k][1]>0)inc++;else dec++;k++}
    see(x,n+inc);n+=inc-dec;
    if(x<hi-eps)see(x,n,changes[k]?.[0]??hi);
  }
  records.push({u,v,worst,best,minX:minX*target,x:(left+right)*target/2,tu,tv,left:left*target,right:right*target,width:(right-left)*target});
 }
 check(records.length,'Leikkaus ei mahdu kahteen lajiin. Pienennä prosenttia.','The cut cannot fit in two streams. Reduce the percentage.');
 records.sort((a,b)=>b.worst-a.worst||b.width-a.width||a.best-b.best||index(a.u,b.u));const first=records[0];
 const best=Math.min(...records.map(z=>z.best)),flat=flatHigh?orgs.length:0;
 const mild=records.find(r=>r.best===best);
 const explanation=unit?t(' Lajien välinen askel on '+fmt(unit/100,2)+' €. Säästö pyöristetään lähimpään askeleeseen.',' Stream allocations are in steps of €'+fmt(unit/100,2)+'. The saving is rounded to the closest step.'):'';
 const xFor=(z,key)=>[z.u,z.v,rnd(z[key],8),z.v?rnd(target-z[key],8):0];
 // Keep official names in the CSV. Short labels prevent different grant
 // pairs from appearing identical when the axis has little space.
 const short=new Map([
   ['Muiden liikuntaa edistävien yhteisöjen avustus',t('Muut yhteisöt','Other groups')],
   ['Tilankäyttöavustus',t('Tilankäyttö','Facilities')],['Toiminta-avustus',t('Toiminta','Operations')],
   ['Starttiavustus',t('Startti','Start-up')],['Tapahtuma-avustus',t('Tapahtuma','Events')],
   ['Kohdeavustus',t('Kohde','Projects')],['Suunnistuskartta-avustus',t('Suunnistuskartta','Orienteering maps')]
 ]);
 const compact=x=>short.get(x)??x;
 const name=o=>compact(o.u)+(o.v?' + '+compact(o.v):'');
 const detail=first.v?t(' Kärkiparissa sama enimmäismäärä säilyy pisimmillään '+fmt(first.width,2)+' euron jakovälillä.',
   ' For the leading pair, the widest allocation interval attaining this maximum spans €'+fmt(first.width,2)+'.'):'';
 const ranked=records.slice(0,8).map(z=>[name(z),z.best,z.worst]);
 const result=pack([m(t('Enimmillään','At most'),first.worst,t('saajaa','recipients'),0),m(t('Vähimmillään','At least'),best,'',0),m(t('Tasaleikkauksella','Uniform cut'),flat,'',0)],
  t('Sama '+fmt(target,2)+' euron leikkaus voi viedä vähintään '+loss+' % tässä näkyvästä tuesta '+best+'–'+first.worst+' saajalta. Saajia on '+orgs.length+'.',
  'The same €'+fmt(target,2)+' cut could cost '+best+'–'+first.worst+' of '+orgs.length+' recipients at least '+loss+'% of the grants shown.')+detail+explanation,
  chart('range',t('Rajan ylittävien tai saavuttavien saajien määrä','Recipients at or above the loss threshold'),[t('Vähintään','Minimum'),t('Enintään','Maximum')],ranked),
  [t('Laji A','Stream A'),t('Laji B','Stream B'),t('Vähintään','Minimum'),t('Enintään','Maximum'),t('A:n leikkaus silloin %','A cut at max %'),t('B:n leikkaus silloin %','B cut at max %'),
    t('A:n alaraja maksimissa €','Max interval start A €'),t('A:n yläraja maksimissa €','Max interval end A €'),t('Pisin jakoväli €','Longest span €')],
  records.map(z=>[z.u,z.v,z.best,z.worst,rnd(100*z.x/z.tu),z.v?rnd(100*(target-z.x)/z.tv):null,rnd(z.left),rnd(z.right),rnd(z.width)]),
  {best,worst:first.worst,recipients:orgs.length,target,oneStream:single===-1?null:single,proportional:flat,spanEUR:first.width,intervalEUR:[first.left,first.right],unitEUR:unit/100,requested:goal,lowAllocation:xFor(mild,'minX'),highAllocation:xFor(first,'x')});
 result.reports=[{title:t('Kaksi mahdollista jakoa','Two feasible allocations'),description:t('Säästö euroissa avustuslajeittain. Jatkuvassa mallissa rajatapaus voi vaatia osasenttejä.','Savings by stream in euros. A continuous boundary may require fractions of a cent.'),
 headers:[t('Tapaus','Scenario'),t('Laji A','Stream A'),t('Laji B','Stream B'),t('A:n säästö €','Cut A €'),t('B:n säästö €','Cut B €'),t('Rajan saavuttavia','At threshold or above')],
 rows:[[t('Pienin määrä','Fewest'),...xFor(mild,'minX'),best],[t('Suurin määrä','Most'),...xFor(first,'x'),first.worst]]}];
 return result;
};
