'use strict';
module.exports=function hakukaanne(a,{budget,protect},{t,check,fmt,metric:m,pack,chart,sum,distinct,rnd,index}){
 distinct(a,['stream']);
 check(a.length>=2&&a.every(r=>r.early_yes<=r.early_n&&r.late_yes<=r.late_n),'Tarvitaan kaksi lajia ja mahdolliset myöntömäärät.','Need at least two streams and valid positive counts.');
 const ne=sum(a.map(r=>r.early_n)),nl=sum(a.map(r=>r.late_n));
 const classes=a.map(r=>({name:r.stream,p:.5*(r.early_n/ne+r.late_n/nl),floor:protect/100*Math.min(r.early_n/ne,r.late_n/nl),d:100*(r.late_yes/r.late_n-r.early_yes/r.early_n)})).sort((a,b)=>a.d-b.d||index(a.name,b.name));
 const raw=100*(sum(a.map(r=>r.late_yes))/nl-sum(a.map(r=>r.early_yes))/ne);
 const central=sum(classes.map(k=>k.p*k.d));
 // One common, standardised application distribution is used for both years.
 // With a total-variation budget b, send the least favourable mass to the extremal component.
 function edge(b,side){
  const n=classes.length,top=side>0?n-1:0;let left=Math.min(1-classes[top].p,b),result=central;
  const weights=classes.map(c=>c.p);
  for(let h=0;h<n-1&&left>1e-15;h++){
    const j=side>0?h:n-1-h;
    const moved=Math.min(left,Math.max(0,classes[j].p-classes[j].floor));
    result+=moved*(classes[top].d-classes[j].d);weights[j]-=moved;weights[top]+=moved;left-=moved;
  }
  return {result,weights};
 }
 const side=central>0?-1:1;
 let flip=null;
 if(Math.abs(central)<1e-11)flip=0;
 else if(edge(1,side).result*side>=-1e-11){
   // Invert the monotone piecewise-linear path exactly between kinks.
   let remaining=Math.abs(central),moved=0;
   const dest=side>0?classes.at(-1):classes[0];
   for(const c of side>0?classes:[...classes].reverse()){
     const contrast=Math.abs(dest.d-c.d);
     if(!contrast)continue;
     const x=Math.min(Math.max(0,c.p-c.floor),remaining/contrast);
     remaining-=x*contrast;moved+=x;
     if(remaining<=1e-12)break;
   }
   if(remaining<=1e-10)flip=100*moved;
 }
 const low=edge(budget/100,-1),high=edge(budget/100,1);
 const witness=flip===null?null:edge(flip/100,side);
 const canReverse=edge(1,side).result*side>1e-9;
 const sensitivity=low.result<-1e-9&&high.result>1e-9?t(' Muutoksen suunta voi vaihtua tällä budjetilla.',' Both directions are possible at this budget.'):
   Math.min(Math.abs(low.result),Math.abs(high.result))<1e-9?t(' Annetulla budjetilla nolla on rajatapaus.',' A tie is an endpoint at this budget.'):t(' Annetulla budjetilla muutoksen suunta säilyy.',' The sign is stable within this budget.');
 const result=pack([m(t('Vakioitu muutos','Standardised change'),central,'pp',2),m(t('Raaka muutos','Raw change'),raw,'pp',2),m(t('Siirto nollaan','Mix shift to zero'),flip===null?t('Ei onnistu','Impossible'):flip,flip===null?'':'%',2)],
 t('Kun hakemuspainosta voi siirtää enintään '+budget+' %, muutos on '+fmt(low.result,2)+'…'+fmt(high.result,2)+' prosenttiyksikköä. Kullekin lajille jää vähintään '+protect+' % sen pienemmästä vuosiosuudesta.',
 'With up to '+budget+'% of application weight moving, the change ranges from '+fmt(low.result,2)+' to '+fmt(high.result,2)+' percentage points. Each stream retains at least '+protect+'% of its smaller annual share.')+sensitivity,
 chart('line',t('Muutos ja sallittu painojen siirto (%)','Change vs permitted weight shift (%)'),[t('Alaraja','Lower bound'),t('Yläraja','Upper bound')],Array.from({length:51},(_,i)=>[i*2,edge(i/50,-1).result,edge(i/50,1).result]),{marker:budget,unit:'pp'}),
 [t('Laji','Stream'),t('Muutos, pp','Change, pp'),t('Lähtöpaino %','Start weight %'),t('Vähintään %','Floor %'),t('Alarajan paino %','Weight at lower %'),t('Ylärajan paino %','Weight at upper %'),t('Paino nollatulokseen %','Weight at tie %'),t('Siirto nollaan pp','Shift to tie pp')],
 classes.map((r,i)=>[r.name,rnd(r.d),rnd(100*r.p),rnd(100*r.floor),rnd(100*low.weights[i]),rnd(100*high.weights[i]),witness?rnd(100*witness.weights[i],8):null,witness?rnd(100*(witness.weights[i]-r.p),8):null]),
 {raw,central,low:low.result,high:high.result,flip,canReverse,witness:witness?classes.map((r,j)=>[r.name,witness.weights[j]]):null});
 // Swap labels within each year. This preserves application counts and both
 // yearly approval totals. A convex mix of the two annual population weights
 // is a subset of the larger TV ball above. Its endpoints are sufficient.
 const B=BigInt,E=B(ne),L=B(nl);
 const gcd=(x,y)=>{while(y){const z=x%y;x=y;y=z}return x};
 const rows=a.map(r=>({name:r.stream,e:B(r.early_n),l:B(r.late_n),u:B(r.early_yes),v:B(r.late_yes)}));
 let D=1n,spread=0n;
 for(const {e,l} of rows){
   D=D/gcd(D,e)*e;D=D/gcd(D,l)*l;
   const d=e*L-l*E;spread+=d>0n?d:-d;
 }
 let X=0n,Y=0n;
 for(const {e,l,u,v} of rows){
   X+=(e*v*(D/l)-D*u)*L;
   Y+=(D*v-l*u*(D/e))*E;
 }
 const scale=E*L*D;
 // Endpoints are lo/den and hi/den. Their midpoint is exactly one half.
 const cap=100n*spread,wide=4n*E*L*B(budget);
 const den=wide>=cap?2n:2n*cap,lo=wide>=cap?0n:cap-wide,hi=den-lo,mid=den/2n;
 const ratio=(n,d)=>{
   if(!n)return 0;
   const abs=n<0n?-n:n;
   const keep=z=>Math.max(0,z.toString(2).length-53);
   const p=keep(abs),q=keep(d);
   return (n<0n?-100:100)*(Number(abs>>B(p))/Number(d>>B(q)))*2**(p-q);
 };
 const pct=v=>ratio(v,scale*den);
 const direction=X+Y>0n?1:X+Y<0n?-1:0,sig=B(direction);
 const aim=[t('Jokin painotus','At least one mix'),t('Vuosien keskiarvo','Midpoint'),t('Jokainen painotus','Every mix')];
 const cell=v=>Math.abs(v)>0&&Math.abs(v)<1e-8?v:rnd(v,9);
 const mix=(x,y,u)=>(den-u)*x+u*y;
 const values=(x,y)=>[lo,mid,hi].map(p=>pct(mix(x,y,p)));
 const initial=values(X,Y);
 const interval=[ratio(lo,den),ratio(hi,den)];
 const audit={direction,interval,initial,plans:[]};
 result.audit.swaps=audit;
 const headers=[t('Vuosipainot','Year weights'),t('Tavoite','Target'),t('Vaihtoja','Swaps'),t('Vaihtoja aiemmin','Earlier swaps'),t('Vaihtoja myöhemmin','Later swaps'),
  t('Pienin paino, pp','Change at low weight, pp'),t('Keskellä, pp','Midpoint, pp'),t('Suurin paino, pp','High weight, pp'),t('Esimerkki','Example')];
 const now=[t('Lähtötilanne','Observed'),t('Ei vaihtoja','No swaps'),0,0,0,...initial.map(cell),null];
 const options=[now],proof=[];
 const details=t('Jälkimmäisen vuoden paino on '+fmt(interval[0],3)+'–'+fmt(interval[1],3)+' %. Kokeessa vaihdetaan yhden vuoden sisällä myönteinen ja kielteinen luokitus keskenään. Yksi vaihto koskee kahta hakemusta. Molempien vuosien päätösmäärät säilyvät.',
  'Later year weight is '+fmt(interval[0],3)+'–'+fmt(interval[1],3)+'%. One swap exchanges a positive and a negative label in the same year. Two applications change, both annual totals stay fixed.');
 const show=()=>{result.reports=[{title:t('Päätösten vaihdot','Decision swaps'),description:details+(!direction?t(' Tasatuloksella ei ole lähtösuuntaa.',' There is no initial direction for a tie.'):t(' Vuosipainot ovat kahden vuosijakauman sekoituksia siirtorajan sisällä. Päätaulukko sallii muitakin painoja. Viimeinen rivi näyttää ääriesimerkin ilman vaihtorajaa.',' Weights combine the annual shares within the shift limit. The main table also allows other weights. The last row shows an extreme example without a swap limit.')),headers,rows:options}];
  if(proof.length)result.reports.push({title:t('Vaihtoesimerkit','Swap examples'),description:t('Esimerkin numero yhdistää lisätaulukot. Näytetään muuttuneet lajit. Kyseessä on laskennallinen esimerkki. Aineistossa ei ole todettu virhettä.','Example numbers link the additional tables. Only affected streams appear. These are hypothetical examples. No data errors were diagnosed.'),
   headers:[t('Esimerkki','Example'),t('Avustuslaji','Stream'),t('Alun myönteiset','Earlier approvals'),t('Kokeessa alussa','Earlier in test'),t('Lopun myönteiset','Later approvals'),t('Kokeessa lopussa','Later in test')],rows:proof})};
 if(!direction){
  result.summary+=t(' Vuosien keskimääräisillä painoilla saadaan tasatulos. Vaihtokoe ei silloin määritä lähtösuuntaa.',' The average annual mix gives a tie. The swaps test has no starting direction.');
  show();return result;
 }
 // Only changes in later labels can alter X, and only earlier ones Y.
 // With fixed totals, the best k exchanges pair the largest remaining
 // removable weight with the smallest available replacement (or vice versa).
 rows.sort((a,b)=>{const d=sig*(a.l*b.e-b.l*a.e);return d<0n?-1:d>0n?1:index(a.name,b.name)});
 function marginal(early){
   const chunks=[];let count=0,gain=0n;
   const coeff=rows.map(({e,l})=>early?sig*l*(D/e)*E:-sig*e*(D/l)*L);
   const avail=rows.map(r=>Number(early?r.u:r.v)),room=rows.map(r=>Number(early?r.e-r.u:r.l-r.v));
   let i=0,j=rows.length-1;
   while(i<j){
     if(!avail[i]){i++;continue}
     if(!room[j]){j--;continue}
     const delta=coeff[j]-coeff[i];if(delta<=0n)break;
     const n=Math.min(avail[i],room[j]);
     chunks.push({i,j,n,delta,from:count,before:gain});
     gain+=B(n)*delta;count+=n;avail[i]-=n;room[j]-=n;
   }
   function total(z){
      if(z===0)return 0n;
      if(z===count)return gain;
      let a=0,b=chunks.length;
      while(a+1<b){const m=Math.floor((a+b)/2);if(chunks[m].from<=z)a=m;else b=m}
      const c=chunks[a];return c.before+B(z-c.from)*c.delta;
   }
   function apply(z){
     const y=rows.map(r=>Number(early?r.u:r.v));
     for(const c of chunks){if(!z)break;const x=Math.min(z,c.n);y[c.i]-=x;y[c.j]+=x;z-=x}
     return y;
   }
   return {count,total,apply};
 }
 const early=marginal(true),late=marginal(false);
 function evaluate(k,j){
   const x=X-sig*late.total(j),y=Y-sig*early.total(k-j);
   return {x,y,j,k,left:sig*mix(x,y,lo),right:sig*mix(x,y,hi),centre:sig*mix(x,y,mid)};
 }
 // Minimise the maximum signed endpoint for a common decision over all
 // weights. For a fixed number of swaps this objective is discrete convex.
 function best(k,kind){
   function solve(code){
     const point=j=>{
        const z=evaluate(k,j);
        const cost=code===0?z.left:code===1?z.right:code===2?z.centre:z.left>z.right?z.left:z.right;
        return {...z,cost};
     };
     let a=Math.max(0,k-early.count),b=Math.min(k,late.count);
     while(a<b){
       const m=Math.floor((a+b)/2);
       if(point(m+1).cost<point(m).cost)a=m+1;else b=m;
     }
     return point(a);
   }
   if(kind!==0)return solve(kind===1?2:3);
   const l=solve(0),r=solve(1);return l.cost<=r.cost?l:r;
 }
 const recipe=new Map();
 for(let kind=0;kind<3;kind++){
   const cache=new Map();
   const get=k=>{if(!cache.has(k))cache.set(k,best(k,kind));return cache.get(k)};
   for(const strict of [false,true]){
    const target=strict?-1n:0n;
    let a=0,b=early.count+late.count;
    const label=strict?t('Suunta vaihtuu','Opposite sign'):t('Tasan tai ohi','Tie or beyond');
    if(get(b).cost>target){
      options.push([aim[kind],label,t('Ei onnistu','Impossible'),null,null,null,null,null,null]);
      audit.plans.push({kind,strict,count:null});continue;
    }
    while(a<b){const m=Math.floor((a+b)/2);if(get(m).cost<=target)b=m;else a=m+1}
    const {x,y,j,k}=get(a);
    const vals=values(x,y),{id,changed}=recordExample(k,j);
    audit.plans.push({kind,strict,count:k,early:k-j,late:j,values:vals,changed});
    options.push([aim[kind],label,k,k-j,j,...vals.map(cell),id]);
   }
 }
 // A stronger audit. If the annual weight is revealed first, the least
 // budget for every possible weight is K or K-1, K the common minimum.
 // Adjacent splits at the change of slope certify when the one-unit
 // improvement is possible. Compare signs exactly, including strict ties.
 const timing=[];
 const maximum=early.count+late.count;
 const {x:ex,y:ey}=evaluate(maximum,late.count);
 const sign=x=>x>0n?1:x<0n?-1:0;
 check(sign(ex)===sign(ey),'Vaihtojen rajoissa on virhe.','Inconsistent annual limits.');
 const extreme=recordExample(maximum,late.count);
 const edgeVals=values(ex,ey);
 audit.extreme={...extreme,initialYear:ratio(ex,scale),finalYear:ratio(ey,scale),values:edgeVals};
 options.push([t('Koko painoväli','Full weight range'),t('Ääriesimerkki','Extreme case'),maximum,extreme.early,extreme.late,...edgeVals.map(cell),extreme.id]);
 function recordExample(k,j){
    const changes=[],key=[k,j].join('/');
    if(k===0)return {n:0,id:null,early:0,late:0,changed:changes};
    const known=recipe.has(key),id=recipe.get(key)??(recipe.size+1);
    recipe.set(key,id);
    const u=early.apply(k-j),v=late.apply(j);
    rows.forEach((r,h)=>{
       if(u[h]===Number(r.u)&&v[h]===Number(r.v))return;
       changes.push([r.name,u[h],v[h]]);
       if(!known)proof.push([id,r.name,Number(r.u),u[h],Number(r.v),v[h]]);
    });
    return {n:k,early:k-j,late:j,id,changed:changes};
 }
 audit.timing=[];
 for(const strict of [false,true]){
   const j0=Number(strict),universal=audit.plans[4+j0],K=universal.count;
   check((K===null)===(audit.plans[j0].count===null),'Vuosipainojen tarkistus epäonnistui.','Annual mix check failed.');
   let after=K,lowMix=null,highMix=null;
   if(K!==null&&K>0){
     const k=K-1;
     let a=Math.max(0,k-early.count),b=Math.min(k,late.count);
     const rising=j=>{const z=evaluate(k,j);return sig*(z.y-z.x)>=0n};
     if(!rising(a)&&rising(b)){
       while(a+1<b){const m=Math.floor((a+b)/2);if(rising(m))b=m;else a=m}
       const h=evaluate(k,b),l=evaluate(k,a);
       const dx=sig*(l.x-h.x),dy=sig*(h.y-l.y);
       const test=sig*(h.x*dy+h.y*dx);
       if((strict?test<0n:test<=0n)&&lo*(dx+dy)<=den*dx&&den*dx<=hi*(dx+dy)){
          after=k;lowMix=recordExample(k,b);highMix=recordExample(k,a);
       }
     }
   }
   if(after===K&&K!==null){lowMix=recordExample(K,universal.late);highMix=lowMix}
   audit.timing.push({strict,common:K,after,lowMix,highMix});
   const none=t('Ei onnistu','Impossible');
   timing.push([strict?t('Suunta vaihtuu','Opposite sign'):t('Tasan tai ohi','Tie or beyond'),
       K??none,after??none,K===null?null:K-after,lowMix?.id??null,highMix?.id??null]);
 }
 const definition=t('Sama korjaus toimii kaikilla sallituilla vuosipainoilla. Kun paino tunnetaan, vaihtotavan voi valita erikseen. Tällöin tarvitaan pahimmillaan sama määrä tai yksi vaihto vähemmän. Jos esimerkkejä on kaksi, jokaisella sallitulla painolla vähintään toinen niistä toimii.',
  'A common plan must work for every allowed annual mix. When the mix is known first, the worst case requires the same number or one fewer swap. With two examples, at least one works for any given mix.');
 const countText=i=>{const x=audit.plans[i].count;return x===null?t('ei onnistu','impossible'):fmt(x,0)};
 const least=audit.plans[1].count;
 if(least===null)result.summary+=ex===0n?t(' Päätösluokkia vaihtamalla pääsee vuosipainoilla tasatulokseen. Suunta ei voi vaihtua.',' Swapping decision labels can produce a tie under annual weights. A reversal is impossible.'):
   t(' Päätösluokkia vaihtamalla suunta ei vaihdu millään sallitulla vuosipainolla.',' No swaps of decision labels can reverse the result within the allowed annual mixtures.');
 else{
   result.summary+=least===0?t(' Pelkkä vuosipainojen valinta voi vaihtaa suunnan.',' The choice of annual mix alone can reverse the result.'):
    t(' Sopivalla vuosipainolla suunnan vaihtamiseen riittää '+countText(1)+' '+(least===1?'vaihto.':'vaihtoa.'),
      ' At least '+countText(1)+' label swaps are necessary to reverse the sign for some annual mix.');
   result.summary+=t(' Kaikille vuosipainoille yhteinen vähimmäismäärä on '+countText(5)+'.',
        ' The minimum for one set of swaps that works for every annual mix is '+countText(5)+'.');
 }
 show();
 result.reports.push({title:t('Kun vuosipaino tunnetaan','Knowing the annual mix'),description:definition,
    headers:[t('Tavoite','Target'),t('Samat vaihdot','Common swaps'),t('Paino tiedossa','Mix known'),t('Säästö','Saved swaps'),t('Esimerkki A','Example A'),t('Esimerkki B','Example B')],rows:timing});
 return result;
};
