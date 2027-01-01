'use strict';
// A primal flow and a matching cut. The cut is a set of hours, not necessarily a single interval.
module.exports=function tuntisiirto(a,{window:w,wrap,drift},{t,check,distinct,metric:m,fmt,pack,chart,rnd,sum,ratio}){
 distinct(a,['hour']);a.sort((x,y)=>x.hour-y.hour);
 check(a.length>=2&&a.every((r,i)=>!i||r.hour===a[i-1].hour+1),'Anna yhtenäinen tuntijakso. Puuttuva tunti ei ole nolla.','Supply consecutive hours. Missing is not zero.');
 const A=a.map(r=>r.reference),B=a.map(r=>r.observed),n=a.length;
 const totalA=sum(A),totalB=sum(B);check(totalA>0&&totalB>0,'Molempiin sarjoihin tarvitaan havaintoja.','Each profile must have a positive total.');
 check(!wrap||n===24,'Keskiyön yli sovittamiseen tarvitaan kaikki 24 tuntia.','Midnight wrapping needs a full 24 hours.');
 const distance=(i,j)=>wrap?Math.min(Math.abs(i-j),24-Math.abs(i-j)):Math.abs(i-j);
 function solve(d,A0=A,B0=B){
  const u=[...A0],v=[...B0],M=A0.map(()=>Array(n).fill(0));
  let i=0,j=0;
  if(wrap){
    // Residual-path algorithm with floating capacities and 24+24 vertices.
    const options=A0.map((_,x)=>B0.map((_,y)=>y).filter(y=>distance(x,y)<=d).sort((a,b)=>distance(x,a)-distance(x,b)));
    for(;;){
      const f=Array(n).fill(-1),b=Array(n).fill(-1),Q=[];
      for(let x=0;x<n;x++)if(u[x]>1e-10){f[x]=n;Q.push(x)}
      let end=-1;
      scan:for(const x of Q)for(const y of options[x]){
        if(b[y]>=0)continue;
        b[y]=x;
        if(v[y]>1e-10){end=y;break scan}
        for(let l=0;l<n;l++)if(f[l]<0&&M[l][y]>1e-10){f[l]=y;Q.push(l)}
      }
      if(end<0)break;
      let push=v[end],k=end;
      while(f[b[k]]<n){push=Math.min(push,M[b[k]][f[b[k]]]);k=f[b[k]]}
      push=Math.min(push,u[b[k]]);u[b[k]]-=push;v[end]-=push;
      for(let y=end;y<n;){const x=b[y];M[x][y]+=push;y=f[x];if(y<n)M[x][y]-=push}
    }
  }else while(i<n&&j<n){
   if(i+d<j||u[i]<1e-10){i++;continue}
   if(j+d<i||v[j]<1e-10){j++;continue}
   const z=Math.min(u[i],v[j]);M[i][j]=z;u[i]-=z;v[j]-=z
  }
  // Alternate feasible forward edges and occupied reverse edges, starting at residual reference mass.
  const S=new Set(u.flatMap((x,k)=>x>1e-9?[k]:[])),T=new Set();
  for(const k of S)for(let l=0;l<n;l++){
    if(distance(k,l)>d||T.has(l))continue;T.add(l);
    for(let b=0;b<n;b++)if(M[b][l]>0)S.add(b);
  }
  const certificate=sum([...S].map(k=>A0[k]))-sum([...T].map(k=>B0[k]));
  return {u,v,flow:sum(A0)-sum(u),S,T,certificate,M}
 }
 const q=solve(w),base=solve(0).flow,unmatched=Math.max(0,Math.min(totalA,totalB)-q.flow);
 // A second transport problem fixes both totals at 100. Its cut detects
 // shape differences even when the larger total hides them in raw units.
 const shape=d=>solve(d,A.map(x=>100*x/totalA),B.map(x=>100*x/totalB));
 const scaled=shape(w),radius=Array.from({length:n},(_,i)=>i).find(i=>shape(i).flow>=100-1e-8);
 check(Math.abs(q.certificate-sum(q.u))<=1e-7*Math.max(1,totalA),'Tuntien täsmäytys ei sulkeutunut.','The matching certificate failed.');
 const result=pack([m(t('Sovitettavissa','Can align'),ratio(q.flow,Math.min(totalA,totalB)),'%'),m(t('Aikajouston hyöty','Additional matches'),Math.max(0,q.flow-base)),m(t('Jäljelle jää','Still unmatched'),unmatched)],
 t(w+' tunnin liikkumavara sovittaa enintään '+fmt(q.flow)+' ohitusta. Samankokoisiksi skaalatuista päivistä sopii yhteen '+fmt(scaled.flow)+' %. Koko jakauman sovitus vaatii '+radius+' tunnin jouston.',
 'A '+w+' h allowance can align at most '+fmt(q.flow)+' crossings. At equal totals, '+fmt(scaled.flow)+'% aligns. The full distribution requires a '+radius+' h allowance.')+(wrap?t(' Kello 23 ja 0 ovat vierekkäisiä.',' Hours 23 and 0 are adjacent.'):''),
 chart('line',t('Ohitukset tunneittain','Crossings by hour'),[t('Vertailu','Reference'),t('Havaittu','Observed'),t('Vertailusta yli','Unmatched reference')],a.map((r,i)=>[r.hour,A[i],B[i],q.u[i]]),{unit:t('ohitusta','crossings')}),
 [t('Tunti','Hour'),t('Vertailu','Reference'),t('Havaittu','Observed'),t('Vertailusta yli','Unmatched ref.'),t('Havainnoista yli','Unmatched obs.'),t('Kriittinen tunti','Cut witness'),t('Skaalattu kriittinen','Normalised witness'),t('Skaalattu vastaanottaja','Normalised neighbour')],
 a.map((r,i)=>[r.hour,A[i],B[i],rnd(q.u[i]),rnd(q.v[i]),q.S.has(i)?1:0,Number(scaled.S.has(i)),Number(scaled.T.has(i))]),
 {totalA,totalB,flow:q.flow,base,certificate:q.certificate,unmatched,shape:scaled.flow,radius,frontier:Array.from({length:13},(_,i)=>rnd(solve(i).flow))});
 result.reports=[{title:t('Tuntien kohdistus','Transport plan'),description:t('Yksi mahdollinen sovitus, jossa määrä on suurin. Henkilöitä ei yhdistetä.','One maximum-volume alignment. People are never linked.'),
  headers:[t('Vertailutunti','Reference hour'),t('Havaintotunti','Observed hour'),t('Ero h','Gap h'),t('Määrä','Volume'),t('Skaalattu %','Normalised %')],
  rows:q.M.flatMap((row,i)=>row.flatMap((x,j)=>x>1e-9||scaled.M[i][j]>1e-9?[[a[i].hour,a[j].hour,distance(i,j),rnd(x,9),rnd(scaled.M[i][j],9)]]:[]))}];
 if(drift){
   // The two distributions are each scaled to 100. In every original bin
   // at most f of its mass can move to a directly adjacent bin. Splitting
   // is allowed. All bounds below concern a new best match after the move.
   const clean=v=>v<1e-10?0:v>100-1e-10?100:v;
   const U=A.map(x=>100*x/totalA),V=B.map(x=>100*x/totalB);
   const hours=a.map(r=>r.hour);
   const neighbours=Array.from({length:n},(_,i)=>[i,...hours.flatMap((_,j)=>distance(i,j)===1?[j]:[])]);
   const prefix=x=>{const s=[0];for(let i=0;i<2*n;i++)s.push(s[i]+x[i%n]);return s};
   const P=prefix(U),Q=prefix(V),mass=(s,i,j)=>j<i?0:s[j+1]-s[i];
   // For w >= 1, each gap in the set S of selected reference hours pays
   // one independent cut contribution. At w=0 the expanded complement
   // overlaps S at its boundaries, so a four-state recurrence is used.
   const gain=(i,j,f)=>{
     const l=i+1,r=j-1;
     if(r<l)return 0;
     const a0=!wrap&&i===-1?0:1,b0=!wrap&&j===n?0:1;
     const x=l+w*a0,y=r-w*b0;
     const left=(1-f)*mass(P,l,r)+f*mass(P,l+a0,r-b0);
     if(y<x)return -left;
     return (1-f)*mass(Q,x,y)+f*mass(Q,Math.max(l,x-1),Math.min(y+1,r))-left;
   };
   const bit=(i)=>1<<(i%n);
   function worstGap(f){
     let best=0,bits=0;
     for(let start=wrap?0:-1;start<(wrap?n:0);start++){
        const end=wrap?start+n:n;
        const length=end-start+1,d=new Float64Array(length),track=new Int32Array(length);
        d.fill(-Infinity);d[0]=0;track[0]=wrap?bit(start):0;
        for(let j=start+1;j<=end;j++){
          if(j!==end&&j>=n)continue;
          for(let i=start;i<j&&i<n;i++){
            const v=d[i-start]+gain(i,j,f);
            if(v>d[j-start]){
              d[j-start]=v;track[j-start]=track[i-start]|(j===end?0:bit(j));
            }
          }
        }
        if(d[length-1]>best){best=d[length-1];bits=track[length-1]}
     }
     return {loss:best,bits};
   }
   function worstZero(f){
     const score=(i,l,c,r)=>(1-f)*(U[i]-V[i])*c+f*(U[i]*Math.max(l,c,r)-V[i]*Math.min(l,c,r));
     let best=0,bits=0;
     for(let first=0;first<4;first++){
       const p=first>>1,h=first&1;
       let state=new Map([[first,{loss:0,bits:p+2*h}]]);
       for(let j=2;j<n;j++){
         const next=new Map();
         for(const [pair,o]of state)for(const y of [0,1]){
           const k=(pair%2)*2+y,loss=o.loss+score(j-1,pair>>1,pair&1,y);
           if(!next.has(k)||next.get(k).loss<loss)next.set(k,{loss,bits:o.bits|(y?bit(j):0)});
         }
         state=next;
       }
       for(const [pair,o]of state){
         const loss=o.loss+score(n-1,pair>>1,pair&1,wrap?p:pair&1)+score(0,wrap?pair&1:p,p,h);
         if(loss>best){best=loss;bits=o.bits}
       }
     }
     return {loss:best,bits};
   }
   const worst=w===0?worstZero:worstGap;
   const checkShape=(x,y,target)=>{
      const z=solve(w,x,y);
      check(Math.abs(sum(x)-100)<1e-6&&Math.abs(sum(y)-100)<1e-6&&Math.abs(z.flow-target)<=1e-6,
        'Tuntitaulukon rajat eivät täsmänneet.','Cannot verify the hourly bounds.');
   };
   function low(f){
     const {loss,bits}=worst(f);
     const S=hours.map((_,i)=>Boolean(bits&bit(i)));
     const T=hours.map((_,j)=>S.some((flag,i)=>flag&&distance(i,j)<=w));
     const adjust=(x,membership,flag)=>{
       const y=Array(n).fill(0);
       for(let i=0;i<n;i++){
          const to=neighbours[i].find(k=>membership[k]===flag)??i;
          y[i]+=(1-f)*x[i];y[to]+=f*x[i];
       }
       return y;
     };
     const ref=adjust(U,S,true),obs=adjust(V,T,false);
     const value=clean(100-loss);
     checkShape(ref,obs,value);
     return {value,ref,obs,cut:S.flatMap((s,i)=>s?[hours[i]]:[])};
   }
   // Each hour splits into fixed and movable supply and demand. A pair
   // can match iff its two adjusted hours can be at most w apart.
   const layers=hours.flatMap((_,i)=>[[i],[...neighbours[i]]]),m2=2*n;
   const targets=layers.map((l,i)=>layers.flatMap((r,j)=>{
      if(distance(i>>1,j>>1)>w+(i&1)+(j&1))return [];
      let pair=null;
      for(const x of l)for(const y of r)if(distance(x,y)<=w){
        const moves=Number(x!==(i>>1))+Number(y!==(j>>1));
        if(!pair||moves<pair.moves)pair={j,x,y,moves};
      }
      return pair?[pair]:[];
   }).sort((a,b)=>a.moves-b.moves||a.j-b.j));
   function high(f){
     const split=h=>h.flatMap(x=>[x*(1-f),x*f]);
     const left=split(U),right=split(V),M=layers.map(()=>new Float64Array(m2));
     const EPS=1e-12;
     for(;;){
       const fromX=new Int32Array(m2).fill(-1),fromY=new Int32Array(m2).fill(-1),todo=[];
       for(let i=0;i<m2;i++)if(left[i]>EPS){fromX[i]=m2;todo.push(i)}
       let last=-1;
       path:for(const i of todo)for(const {j}of targets[i]){
          if(fromY[j]>=0)continue;
          fromY[j]=i;
          if(right[j]>EPS){last=j;break path}
          for(let k=0;k<m2;k++)if(fromX[k]<0&&M[k][j]>EPS){fromX[k]=j;todo.push(k)}
       }
       if(last<0)break;
       let amount=right[last],i=fromY[last];
       while(fromX[i]!==m2){amount=Math.min(amount,M[i][fromX[i]]);i=fromY[fromX[i]]}
       amount=Math.min(amount,left[i]);left[i]-=amount;right[last]-=amount;
       for(let k=last;k<m2;){const z=fromY[k];M[z][k]+=amount;k=fromX[z];if(k!==m2)M[z][k]-=amount}
     }
     const ref=hours.map((_,i)=>left[2*i]+left[2*i+1]),obs=hours.map((_,i)=>right[2*i]+right[2*i+1]);
     for(let i=0;i<m2;i++)for(const {j,x,y}of targets[i]){
        ref[x]+=M[i][j];obs[y]+=M[i][j];
     }
     const value=clean(100-sum(left));
     checkShape(ref,obs,value);
     return {value,ref,obs};
   }
   const rates=[...new Set([0,5,10,25,100,drift])].sort((a,b)=>a-b);
   let lo=null,hi=null;
   const curve=rates.map(rate=>{
     const l=low(rate/100),h=high(rate/100);
     if(rate===drift){lo=l;hi=h}
     return [rate,l.value,h.value];
   });
   const at95=v=>v>=95-1e-9;
   // Largest certified share on a 0.01 percent grid. No interpolation
   // across changes of the active set.
   let critical=null;
   if(at95(scaled.flow)){
     let l=0,r=10000;
     while(l<r){const k=Math.ceil((l+r)/2);if(at95(100-worst(k/10000).loss))l=k;else r=k-1}
     critical=l/100;
   }
   const status=(l,h)=>at95(l)?t('Aina','Always'):at95(h)?t('Joskus','Sometimes'):t('Ei koskaan','Never');
   result.audit.drift={rate:drift,low:lo,high:hi,curve,critical};
   result.summary+=t(' Kun enintään '+drift+' % kunkin tunnin määrästä voi kuulua viereiselle tunnille, samankokoisten päivien paras sovitus vaihtelee välillä '+fmt(lo.value,2)+'–'+fmt(hi.value,2)+' %.',
     ' If up to '+drift+'% in each hour may belong to a neighbouring hour, the best equal-total match ranges from '+fmt(lo.value,2)+'% to '+fmt(hi.value,2)+'%.');
   const label=critical===null?t('Tarkkakaan kirjaus ei riitä 95 prosentin sovitukseen.','Even exact recording does not reach a 95% match.'):
    t('Sovitus on aina vähintään 95 %, kun siirtyvä osuus on enintään '+fmt(critical,2)+' % tunnista.','The match is at least 95% for every shift up to '+fmt(critical,2)+'% per hour.');
   result.reports.push({
     title:t('Tunnin epävarmuus','Hour uncertainty'),
     description:label+t(' Raja on laskettu 0,01 prosentin välein. Tuntiosuuksia voi siirtää kumpaankin suuntaan kerran. Kyseessä on herkkyyskoe. Kellovirhettä ei ole todettu.',' The cutoff uses a 0.01% grid. A fraction can shift once in either direction. This is a sensitivity test. It does not diagnose a clock error.'),
     headers:[t('Osuus enintään %','Max share %'),t('Heikoin sovitus %','Lowest match %'),t('Paras sovitus %','Highest match %'),t('Leveys, pp','Width, pp'),t('Saavutetaanko 95 %?','Reaches 95%?')],
     rows:curve.map(([k,l,h])=>[k,rnd(l,7),rnd(h,7),rnd(h-l,7),status(l,h)])});
   result.reports.push({
     title:t('Rajojen tuntijakaumat','Endpoint profiles'),description:t('Esimerkit toteuttavat molemmat rajat valinnalla '+drift+' %. Kukin sarake on osuus koko päivästä. Ääripäät syntyvät eri siirroilla.','These profiles attain the two bounds for '+drift+'%. Each column shows shares of one full total. Each extreme uses its own shifts.'),
     headers:[t('Tunti','Hour'),t('Alkuperäinen A %','Original A %'),t('Alkuperäinen B %','Original B %'),t('Heikoin A %','Worst A %'),t('Heikoin B %','Worst B %'),t('Paras A %','Best A %'),t('Paras B %','Best B %'),t('Kriittinen tunti','Cut witness')],
     rows:hours.map((h,i)=>[h,...[U[i],V[i],lo.ref[i],lo.obs[i],hi.ref[i],hi.obs[i]].map(x=>rnd(x,9)),Number(lo.cut.includes(h))])});
 }
 return result;
};
