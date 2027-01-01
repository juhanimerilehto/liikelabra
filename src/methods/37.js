'use strict';
// A non-crossing alignment retains three witnesses at each optimal cardinality:
// the closest-in-time path (sum), and both extremes independent of its time cost.
module.exports=function vastapari(a,{days,cap},{t,check,metric:m,fmt,pack,chart,unique,day,distinct,rnd,group,index,clamp,sum,avg}){
 distinct(a,['team','day']);const teams=unique(a.map(x=>x.team)).sort(index);
 check(teams.length===2&&a.every(r=>!teams.includes(r.opponent)),'Anna kahden joukkueen pelit muita vastustajia vastaan. Rajaa keskinäiset pelit pois.','Supply matches of two teams against other opponents. Exclude head-to-head fixtures.');
 const witness=[];
 const score=r=>clamp(r.margin,-cap,cap);
 a.sort((r,s)=>index(r.day,s.day));const pairs=[];
 const zero={n:0,cost:0,sum:0,min:0,max:0};
 function join(u,v){
  if(u.n!==v.n)return u.n>v.n?u:v;
  return {...(u.cost<=v.cost?u:v),min:Math.min(u.min,v.min),max:Math.max(u.max,v.max)};
 }
 for(const rows of group(a,r=>JSON.stringify([r.opponent,r.venue])).values()){
   const [u,v]=teams.map(k=>rows.filter(r=>r.team===k));
   if(!u.length||!v.length)continue;
   for(const r of rows)r.d=day(r.day);
   let last=Array(v.length+1).fill(zero);
   // Three traceback paths packed into one byte per cell.
   const width=v.length+1,steps=new Uint8Array((u.length+1)*width);let rix=0;
   for(const l of u){
    rix++;const row=[zero];
    for(let j=0;j<v.length;j++){
     const above=last[j+1],left=row[j];let diag=null;
     let best=join(above,left);
     const gap=Math.abs(l.d-v[j].d);
     if(gap<=days){
      const p=last[j],delta=score(l)-score(v[j]);
      diag={n:p.n+1,cost:p.cost+gap,sum:p.sum+delta,min:p.min+delta,max:p.max+delta};best=join(diag,best);
     }
     const prev=key=>diag&&diag.n===best.n&&diag[key]===best[key]?3:above.n===best.n&&above[key]===best[key]?1:2;
     steps[rix*width+j+1]=prev('cost')+(prev('min')<<2)+(prev('max')<<4);
     row.push(best);
    }
    last=row;
   }
   const end=last.at(-1);
   for(let mode=0;mode<3;mode++){
     const labels=[t('Lähin','Closest'),t('Alaraja','Minimum'),t('Yläraja','Maximum')];
     let i=u.length,j=v.length;
     while(i&&j){
       const how=(steps[i*width+j]>>(mode*2))&3;
       if(how===3){
         const x=u[i-1],y=v[j-1];witness.push([labels[mode],x.opponent,x.venue,x.day,y.day,Math.abs(x.d-y.d),score(x),score(y),score(x)-score(y)]);
       }
       if(how&1)i--;if(how&2)j--;
     }
   }
   if(end.n)pairs.push({name:rows[0].opponent,venue:rows[0].venue,...end});
 }
 check(pairs.length,'Aikarajan sisällä ei ole pareja samassa pelipaikkaluokassa. Kokeile pidempää väliä.','No pairs meet the time and venue constraints. Try a longer window.');
 pairs.sort((a,b)=>b.n-a.n||index(a.name,b.name)||index(a.venue,b.venue));
 const n=sum(pairs.map(r=>r.n)),mean=k=>sum(pairs.map(r=>r[k]))/n;
 const lo=mean('min'),hi=mean('max'),value=mean('sum'),gap=mean('cost');
 const simple=avg(a.filter(r=>r.team===teams[0]).map(score))-avg(a.filter(r=>r.team===teams[1]).map(score));
 const coverage=2*n/a.length;
 const note=t('Pareihin kuuluu '+fmt(100*coverage,1)+' % otteluista. ','Pairs cover '+fmt(100*coverage,1)+'% of fixtures. ')+(coverage<.30?t('Alle 30 %:n kattavuudella tulkinta rajataan näihin peleihin. ','Below 30% coverage, limit conclusions to these games. '):'');
 const result=pack([m(t('Pareja','Pairs'),n,'',0),m(t('Maalierojen ero','Margin contrast'),value,t('maalia','goals'),2),m(t('Parituksen vaihteluväli','Pairing range'),fmt(lo,2)+' … '+fmt(hi,2))],
 note+t(teams[0]+' miinus '+teams[1]+'. Parien keskimääräinen aikaväli on '+fmt(gap,0)+' päivää. Ilman paritusta ero on '+fmt(simple,2)+' maalia.',
 teams[0]+' minus '+teams[1]+'. The closest maximum matching has an average gap of '+fmt(gap,0)+' days. The unpaired difference using every match is '+fmt(simple,2)+' goals.'),
 chart('range',t('Ero vastustajan ja pelipaikan mukaan','Difference by opponent and venue'),[t('Pienin','Minimum'),t('Suurin','Maximum'),t('Lyhin aikaväli','Closest in time')],pairs.slice(0,10).map(p=>[p.name+' · '+p.venue,p.min/p.n,p.max/p.n,p.sum/p.n])),
 [t('Vastustaja','Opponent'),t('Paikka','Venue'),t('Pareja','Pairs'),t('Aikaväli pv','Mean gap, d'),t('Alaraja','Minimum'),t('Ero','Difference'),t('Yläraja','Maximum')],pairs.map(p=>[p.name,p.venue,p.n,rnd(p.cost/p.n,1),rnd(p.min/p.n),rnd(p.sum/p.n),rnd(p.max/p.n)]),
 {n,lo,hi,value,gap,simple,teams,coverage,unstable:lo<0&&hi>0,unpaired:a.length-2*n});
 if(lo<0&&hi>0)result.summary+=t(' Parituksen valinta voi vaihtaa eron suuntaa.',' Another valid matching can reverse the contrast.');
 else if(lo===0||hi===0)result.summary+=t(' Myös tasatulos on mahdollinen.',' A tie is also feasible.');
 result.reports=[{title:t('Otteluparit','Fixture pairs'),description:t('Kolme sallittua ratkaisua. Kunkin maalierot on rajattu ennen vähennystä.','Three feasible solutions. Goal margins are capped before subtraction.'),
 headers:[t('Valinta','Selection'),t('Vastustaja','Opponent'),t('Kenttä','Venue'),teams[0],teams[1],t('Ero pv','Days apart'),teams[0]+' Δ',teams[1]+' Δ',t('Ero','Contrast')],rows:witness}];
 return result;
};
