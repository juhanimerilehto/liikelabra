'use strict';
// A single static SVG, also usable when saved outside this app. No external dependencies.
function drawFigure(c,lang='fi',container=760,mini=false){
 const t=(f,e)=>lang==='en'?e:f;
 const esc=x=>String(x).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
 const R=x=>Math.round(x*100)/100;
 const f=(v,d=1)=>Number(v).toLocaleString(lang==='fi'?'fi-FI':'en-GB',{maximumFractionDigits:d});
 const clock=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0');
 const {type,labels,data}=c;
 const name=(v,n)=>{let x=String(v).replace(/^L\d+ · /,'');return x.length>n?x.slice(0,n-1).trimEnd()+'…':x};
 const ink='#170d49',soft='#504e68',light='#dedfe9',pale='#f2f3f8',navy='#291b70',pink='#d71c5d',teal='#007b76';
 const col=type==='map'?['#c4cbd9','#62b7ad',pink]:type==='range'?[teal,pink,navy]:type==='heat'?[teal,pink]:[navy,pink,teal];
 const w=mini?300:Math.max(284,Math.min(type==='heat'?8200:1260,Math.floor(container))),mobile=w<495;
 let h=mini?58:300,svg='',top=0;
 const line=(x,y,u,v,color=light,width=1,attr='')=>svg+='<line x1="'+R(x)+'" y1="'+R(y)+'" x2="'+R(u)+'" y2="'+R(v)+'" stroke="'+color+'" stroke-width="'+width+'" '+attr+'/>';
 function rect(x,y,a,b,color,r=0,attr=''){svg+='<rect x="'+R(x)+'" y="'+R(y)+'" width="'+R(Math.max(0,a))+'" height="'+R(Math.max(0,b))+'" rx="'+r+'" fill="'+color+'" '+attr+'/>'}
 function dot(x,y,r,color,attr=''){svg+='<circle cx="'+R(x)+'" cy="'+R(y)+'" r="'+r+'" fill="'+color+'" '+attr+'/>'}
 const txt=(x,y,s,size=12,color=soft,anchor='start',weight=500,attr='')=>svg+='<text x="'+R(x)+'" y="'+R(y)+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" '+attr+'>'+esc(s)+'</text>';
 function group(s){svg+='<g data-hint="'+esc(s)+'"><title>'+esc(s)+'</title>'}
 function end(){svg+='</g>'}
 function mark(x,y,i,sz=4){
   if(i===1)rect(x-sz,y-sz,2*sz,2*sz,col[i],1);
   else if(i===2)svg+='<path d="M'+R(x)+' '+R(y-sz-1)+' l'+(sz+1)+' '+(sz+1)+' l-'+(sz+1)+' '+(sz+1)+' l-'+(sz+1)+' -'+(sz+1)+'Z" fill="'+col[i]+'"/>';
   else dot(x,y,sz,col[i]);
 }
 if(!mini){
  let x=9,y=15;
  for(let i=0;i<labels.length;i++){
    const label=labels[i],s=q=>q.length*6.35+33;
    if(x>9&&x+s(label)>w){x=9;y+=22}
    const shown=name(label,Math.max(16,Math.floor((w-x-22)/6.7)));
    group(label);mark(x,y-4,i,4.7);txt(x+12,y,shown,12,ink);end();x+=s(shown)
  }
  top=y+19;
 }
 if(!data.length){
   h=110;txt(w/2,top+36,t('Ei vertailtavia kohteita','Nothing to compare'),12,soft,'middle');
 }else if(type==='line'){
   const xs=data.map(r=>r[0]),ys=data.flatMap(r=>r.slice(1)).filter(Number.isFinite);
   if(c.markerY!=null)ys.push(c.markerY);
   let lo=Math.min(...ys),hi=Math.max(...ys);
   if(c.unit==='pp'||hi-lo<.001||(!c.clock&&lo<.12*hi))lo=Math.min(lo,0);
   if(hi-lo<.001)hi=lo+1;
   let step=(hi-lo)/4;
   if(c.clock){step=[10,20,30,60,90,120,180,240,360,480].find(s=>s>=step)||480}
   else{const p=10**Math.floor(Math.log10(step));step=([1,1.5,2,2.5,3,4,5,6,8,10].find(s=>p*s>=step)||10)*p}
   const floor=Math.floor(lo/step)*step,ceiling=Math.ceil(hi/step)*step;
   const numbers=v=>c.clock?clock((v+1440)%1440):f(v,step>=1?1:step<.05?3:2);
   const L=mini?3:Math.max(46,numbers(ceiling).length*7.7+12,numbers(floor).length*7.7+12);
   const Rg=w-(mini?4:c.labelsX?44:c.xUnit?35:18),ty=mini?4:top+10,bt=ty+(mini?49:mobile?175:205);
   const minx=Math.min(...xs),maxx=Math.max(...xs),X=x=>minx===maxx?(L+Rg)/2:L+(x-minx)/(maxx-minx)*(Rg-L),Y=y=>bt-(y-floor)/(ceiling-floor)*(bt-ty);
   h=mini?58:bt+34;
   if(!mini){
    for(let i=0;i<=Math.round((ceiling-floor)/step);i++){
     const v=floor+i*step,yy=Y(v);line(L,yy,Rg,yy,Math.abs(v)<1e-8?'#9395a8':light);
     txt(L-9,yy+4,numbers(Math.abs(v)<1e-9?0:v)+(c.unit==='%'?'%':''),11,soft,'end');
    }
    const ticks=Math.min(xs.length,Math.max(2,Math.floor((Rg-L)/(c.labelsX?100:58))+1));
    for(let i=0;i<ticks;i++){
      const j=ticks===1?0:Math.round((xs.length-1)*i/(ticks-1));
      txt(X(xs[j]),bt+21,c.labelsX?.[j]??f(xs[j],0),11,soft,'middle');
    }
    if(c.xUnit)txt(w-2,bt+21,c.xUnit,10,soft,'end');
    if(c.markerY!=null)line(L,Y(c.markerY),Rg,Y(c.markerY),teal,1.5,'stroke-dasharray="4 4"');
    if(c.marker!=null)line(X(c.marker),ty,X(c.marker),bt,'#65607b',1.5,'stroke-dasharray="3 4"');
   }
   for(let j=labels.length-1;j>=0;j--){
     const pts=data.filter(r=>Number.isFinite(r[j+1]));
     svg+='<polyline stroke="'+col[j]+'" stroke-width="'+(mini?2:2.6)+'" fill="none" stroke-linejoin="round" stroke-linecap="round" points="'+pts.map(r=>R(X(r[0]))+','+R(Y(r[j+1]))).join(' ')+'"/>';
     if(!mini&&data.length<=25)for(const r of pts)mark(X(r[0]),Y(r[j+1]),j,3);
   }
   if(!mini)for(let i=0;i<data.length;i++){
     const r=data[i],x=X(r[0]),start=i?(X(xs[i-1])+x)/2:L-4,stop=i+1<xs.length?(X(xs[i+1])+x)/2:Rg+4;
     group([c.labelsX?.[i]??r[0],...labels.map((l,k)=>l+' '+(c.clock?clock(r[k+1]):f(r[k+1],2)))].join(' · '));
     rect(start,ty-4,stop-start,bt-ty+8,'transparent');end()
   }
 }else if(type==='range'||type==='bars'){
   const isRange=type==='range',yy=data.flatMap(r=>r.slice(1)).filter(Number.isFinite);
   let lo=Math.min(0,...yy),hi=Math.max(0,...yy);
   if(hi===lo)hi=lo+1;
   const labW=mini?0:mobile?0:Math.min(Math.floor(w*.38),Math.max(72,...data.map(r=>String(r[0]).length*6.5+14)),247);
   // Quantities in percentage points are compared with the table even for long bars.
   const digits=c.unit==='pp'||c.unit==='%'||hi-lo<4?2:hi-lo<=25?1:0;
   const cap=mini?1:(isRange?(mobile?0:Math.max(...data.map(r=>(f(r[1],digits)+' – '+f(r[2],digits)).length*7+18))):Math.max(30,...yy.map(v=>f(v,digits).length*7+14)));
   const left=mini?2:labW+(lo<0&&!isRange?cap+4:6),right=w-cap-6;
   const x=v=>left+(v-lo)/(hi-lo)*(right-left);
   const lines=mini?data.slice(0,12):data;
   const row=mini?54/lines.length:(mobile?19:0)+(isRange?29:Math.max(29,13*labels.length+11)),r0=mini?2:top;
   h=mini?58:r0+row*lines.length+7;
   if(lo<0&&!mini&&!mobile)line(x(0),r0,x(0),h-5,'#b1b2c3');
   lines.forEach((v,i)=>{
     const center=r0+row*(i+.5)+(mobile&&!mini?9:0),hint=[v[0],...labels.map((l,k)=>l+' '+f(v[k+1],2))].join(' · ');
     if(!mini){
      group(hint);rect(0,r0+row*i,w,row,'transparent');
      const space=mobile?w-(isRange?138:4):labW-8;
      txt(1,mobile?r0+row*i+12:center+4,name(v[0],Math.max(9,Math.floor(space/6.7))),12,ink,'start',540,'data-width="'+space+'"');
      if(i)line(0,r0+row*i,w,r0+row*i,pale);
     }
     if(isRange){
       const a=x(v[1]),b=x(v[2]);line(left,center,right,center,pale,mini?1:3);
       line(a,center,b,center,'#84909e',mini?1.7:3);
       if(mini){dot(a,center,1.8,col[0]);dot(b,center,1.8,col[1])}
       else{
        mark(a,center,0,4);mark(b,center,1,4);
        if(Number.isFinite(v[3]))mark(x(v[3]),center,2,3);
        txt(w-3,mobile?r0+row*i+12:center+4,f(v[1],digits)+' – '+f(v[2],digits),11.5,ink,'end',650)
       }
     }else{
       const bw=mini?Math.max(.7,row/(labels.length+1)-.5):8,gap=mini?.45:4;
       for(let j=0;j<labels.length;j++){
        const val=v[j+1],xx=x(val),y=center+(j-(labels.length-1)/2)*(bw+gap);
        rect(Math.min(xx,x(0)),y-bw/2,Math.abs(xx-x(0)),bw,col[j],mini?.5:2.3);
        if(!mini)txt(xx+(val<0?-5:5),y+3.6,f(val,digits),11,ink,val<0?'end':'start',600);
       }
     }
     if(!mini)end();
   })
 }else if(type==='map'){
   const focus=c.focus||[],all=data.concat(focus),xs=all.map(r=>r[0]),ys=all.map(r=>r[1]);
   const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
   const height=mini?56:mobile?298:345,pad=mini?4:20;
   h=mini?58:top+height+6;
   const hasDetail=!mini&&focus.length>0&&w>535;
   const panel=(start,width,xc,yc,spanX,spanY,label,idx)=>{
     const scale=Math.min((width-2*pad)/Math.max(spanX,.02),(height-2*pad)/Math.max(spanY,.02));
     const X=x=>start+width/2+(x-xc)*scale,Y=y=>top+height/2+(yc-y)*scale;
     if(!mini){
      rect(start,top,width,height,'#f3f6fa',9);
      let unit=[.01,.05,.1,.2,.5,1,2,5,10,20,50,100,500,1000,5000].filter(x=>x*scale<width*.24).pop();
      if(unit){line(start+13,top+height-13,start+13+unit*scale,top+height-13,ink,2);txt(start+20+unit*scale,top+height-10,f(unit,2)+' km',10,soft)}
      txt(start+11,top+18,label,11,ink,'start',650);
      txt(start+width-10,top+18,'N ↑',11,ink,'end',650);
     }
     const sorted=[...data].sort((a,b)=>a[3]-b[3]);
     for(const [x,y,p,j,id] of sorted){
       const xx=X(x),yy=Y(y);if(xx<start+6||xx>start+width-6||yy<top+7||yy>top+height-7)continue;
       if(!mini)group(id+' · '+f(p,0)+' · '+labels[j]);
       const v=mini?.95:Math.min(5,Math.max(1.6,Math.log2(1+p)*.39));
       dot(xx,yy,v,col[j],j===2?'stroke="#fff" stroke-width=".45"':'');
       if(!mini)end()
     }
     if(!mini)for(const [x,y,id] of focus){
       group(id);const a=X(x),b=Y(y);dot(a,b,6.6,'white');dot(a,b,5.6,ink);line(a-3,b,a+3,b,'white',1.6);line(a,b-3,a,b+3,'white',1.6);end();
     }
   };
   const half=hasDetail?(w-12)/2:w;
   panel(0,half,(xmin+xmax)/2,(ymin+ymax)/2,xmax-xmin,ymax-ymin,t('Koko alue','Full area'));
   if(hasDetail){
     const x=focus.map(r=>r[0]),y=focus.map(r=>r[1]),low=Math.min(...x),high=Math.max(...x),south=Math.min(...y),north=Math.max(...y);
     panel(half+12,half,(high+low)/2,(north+south)/2,high-low+6,north-south+6,t('Kenttäparin ympäristö','Around the selected pair'));
   }
 }else if(type==='heat'){
   const L=mini?1:Math.min(w*.24,112,Math.max(33,...data.map(r=>r[0].length*7+8))),size=(w-L-4)/c.cues.length;
   const rh=mini?54/data.length:Math.max(15,Math.min(28,255/data.length)),y0=mini?2:top+19;
   const flagged=new Set(c.found.map(r=>JSON.stringify(r)));
   h=mini?58:y0+rh*data.length+7;
   if(!mini)for(let j=0;j<c.cues.length;j+=Math.max(1,Math.ceil(28/size)))txt(L+size*(j+.5),y0-7,c.cues[j],10,soft,'middle');
   data.forEach((row,i)=>{
    const y=y0+rh*i;
    if(!mini)txt(0,y+rh*.5+4,name(row[0],Math.floor((L-3)/7)),11,ink,'start',500,'data-width="'+(L-4)+'"');
    for(let j=0;j<c.cues.length;j++){
      const val=row[j+1],key=JSON.stringify([row[0],c.cues[j]]);
      if(!mini)group(row[0]+' · '+c.cues[j]+' · '+(val==null?t('Puuttuu','Missing'):f(val)+' ms'));
      const x=L+j*size;
      if(val!=null)rect(x+.3,y+.5,Math.max(.1,size-.65),rh-1,val>0?pink:teal,mini?0:Math.min(size/6,2),'fill-opacity="'+R(Math.min(1,.08+.87*Math.abs(val)/c.threshold))+'"');
      if(!mini){
        if(flagged.has(key))rect(x+.8,y+1,Math.max(.1,size-1.6),rh-2,'none',1,'stroke="'+ink+'" stroke-width="1.5"');
        if(val===null)line(x+1,y+rh-2,x+size-1,y+2,light,1.2);
        end()
      }
    }
   })
 }
 const title=esc(c.title+(c.unit?' ('+c.unit+')':''));
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+title+'" width="'+w+'" height="'+R(h)+'" viewBox="0 0 '+w+' '+R(h)+'" font-family="Segoe UI, Arial, sans-serif"><title>'+title+'</title>'+svg+'</svg>';
}
if(typeof module!=='undefined')module.exports=drawFigure;
