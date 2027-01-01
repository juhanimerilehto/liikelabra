'use strict';
// A small read-only OOXML reader for flat, tabular .xlsx sheets. Browser only.
// It reads a selected sheet, never evaluates formulas, follows no external
// relationships and writes no files. All numeric display conversions are explicit.
module.exports=async function openExcel(buffer,lang='fi'){
 const text=(fi,en)=>lang==='en'?en:fi;
 const fail=(fi,en)=>{throw Error(text(fi,en))};
 const invalid=()=>fail('Tarkista, että tiedosto on tavallinen, suojaamaton XLSX-työkirja.','Check that the file is a standard, unencrypted XLSX workbook.');
 const large=()=>fail('Työkirja on liian suuri. Kopioi tarvittava taulukko omaan tiedostoon.','This workbook is too large. Copy just the needed table to a new file.');
 const decoder=new TextDecoder('utf-8',{fatal:true});
 const decode=a=>{try{return decoder.decode(a)}catch{invalid()}};
 const v=new DataView(buffer);
 const b=new Uint8Array(buffer);
 const u16=i=>i<0||i+2>b.length?invalid():v.getUint16(i,true);
 const u32=i=>i<0||i+4>b.length?invalid():v.getUint32(i,true);
 if(b.length>12*1024*1024)large();
 if(b.length<22||u32(0)!==0x04034b50)invalid();
 let end=b.length-22;
 while(end>=Math.max(0,b.length-65557)&&(u32(end)!==0x06054b50||end+22+u16(end+20)!==b.length))end--;
 if(end<0||u32(end)!==0x06054b50||u16(end+4)||u16(end+6))invalid();
 const count=u16(end+10),directory=u32(end+16);
 if(count>4096)large();
 if(directory+u32(end+12)!==end||u16(end+8)!==count)invalid();
 const files=new Map();
 let pos=directory;
 for(let j=0;j<count;j++){
  if(u32(pos)!==0x02014b50)invalid();
  const start=u32(pos+42),method=u16(pos+10),compressed=u32(pos+20),size=u32(pos+24),crc=u32(pos+16);
  const nameLength=u16(pos+28);
  const name=decode(b.subarray(pos+46,pos+46+nameLength));
  if(!name||name.includes('\\')||name.startsWith('/')||name.split('/').includes('..')||files.has(name)||u16(pos+8)&1)invalid();
  if(/vbaProject\.bin$/i.test(name))fail('Käytä makrotonta XLSX-tiedostoa.','Use a macro-free XLSX file.');
  files.set(name,{start,method,compressed,size,crc});
  pos+=46+nameLength+u16(pos+30)+u16(pos+32);
 }
 if(pos!==end)invalid();
 const lookup=Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0);return x});
 async function entry(name,limit){
  const item=files.get(name);if(!item)invalid();
  const {start,method,compressed,size,crc}=item;
  if(size>limit)large();
  if(u32(start)!==0x04034b50||u16(start+8)!==method||u16(start+6)&1)invalid();
  const offset=start+30+u16(start+26)+u16(start+28);
  if(offset+compressed>directory||name!==decode(b.subarray(start+30,start+30+u16(start+26))))invalid();
  const bytes=b.subarray(offset,offset+compressed);
  let out;
  if(method===0)out=bytes;
  else if(method===8){
   let stream;
   try{stream=new DecompressionStream('deflate-raw')}
   catch{fail('Selain ei voi avata pakattua Excel-tiedostoa. Kokeile CSV-tiedostoa.','This browser cannot decompress Excel files. Try CSV.')}
   const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
   out=new Uint8Array(size);
   let i=0;
   for(;;){
    let chunk;
    try{chunk=await reader.read()}catch{invalid()}
    if(chunk.done)break;
    if(i+chunk.value.length>size){await reader.cancel();invalid()}
    out.set(chunk.value,i);i+=chunk.value.length;
   }
   if(i!==size)invalid();
  }else invalid();
  if(size!==out.length)invalid();
  let sum=-1;
  for(let i=0;i<out.length;i++)sum=(sum>>>8)^lookup[(sum^out[i])&255];
  if(((sum^-1)>>>0)!==crc)invalid();
  return decode(out);
 }
 const tags=(n,k)=>n.getElementsByTagNameNS('*',k);
 const first=(n,k)=>tags(n,k)[0];
 const attr=(n,k)=>n?.getAttribute(k);
 async function xml(name,limitMB=1){
  const s=await entry(name,limitMB*1024*1024);
  if(/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(s))invalid();
  const doc=new DOMParser().parseFromString(s,'application/xml');
  if(first(doc,'parsererror'))invalid();
  return doc;
 }
 const book=await xml('xl/workbook.xml');
 const rel=await xml('xl/_rels/workbook.xml.rels');
 const paths=new Map();
 for(const r of tags(rel,'Relationship')){
  if(attr(r,'TargetMode')==='External'||!attr(r,'Type')?.endsWith('/worksheet'))continue;
  const target=attr(r,'Target')||'';
  const file=target.startsWith('/')?target.slice(1):'xl/'+target.replace(/^\.\//,'');
  if(!/^xl\/worksheets\/[^/\\]+\.xml$/i.test(file)||!files.has(file))continue;
  paths.set(attr(r,'Id'),file);
 }
 const dated1904=['1','true'].includes(attr(first(book,'workbookPr'),'date1904'));
 const sheets=[];
 for(const node of tags(book,'sheet')){
  if(['hidden','veryHidden'].includes(attr(node,'state')))continue;
  const id=Array.from(node.attributes).find(a=>a.localName==='id')?.value;
  if(paths.has(id))sheets.push({name:attr(node,'name'),path:paths.get(id)});
 }
 if(!sheets.length)fail('Työkirjassa ei ole näkyviä taulukoita.','There are no visible worksheets.');
 const styles=[];
 if(files.has('xl/styles.xml')){
  const doc=await xml('xl/styles.xml',3);
  const codes=new Map(Array.from(tags(doc,'numFmt'),f=>[Number(attr(f,'numFmtId')),attr(f,'formatCode')]));
  const styleList=first(doc,'cellXfs');
  if(styleList)for(const xf of tags(styleList,'xf')){
   const id=Number(attr(xf,'numFmtId'));
   const code=(codes.get(id)||'').replace(/"[^"]*"|\\.|_.|\*.|\[[^\]]*\]/g,'').split(';')[0];
   const percent=[9,10].includes(id)||code.includes('%');
   const date=(id>=14&&id<=17)||id===22||(id>=27&&id<=36)||(id>=50&&id<=58)||/[dy]/i.test(code);
   const clock=(id>=18&&id<=21)||[45,46,47].includes(id)||/[hs]/i.test(code);
   const pad=/^0{2,25}$/.test(code)?code.length:0;
   styles.push({percent,date,clock,pad});
  }
 }
 const readString=n=>Array.from(tags(n,'t')).filter(x=>x.parentNode.localName!=='rPh').map(x=>x.textContent).join('').replace(/_x([0-9a-f]{4})_/gi,(s,t)=>String.fromCharCode(parseInt(t,16)));
 let shared;
 if(files.has('xl/sharedStrings.xml')){
  const ss=await xml('xl/sharedStrings.xml',12);
  const strings=tags(ss,'si');if(strings.length>250000)large();
  shared=Array.from(strings,readString);
 }
 function number(value,style){
  const n=Number(value);
  if(!Number.isFinite(n))invalid();
  if(style?.date){
   if(n<0||n>2958465||(!dated1904&&Math.floor(n)===60))invalid();
   const origin=dated1904?24107:n<60?25568:25569;
   if(Math.abs(n-Math.round(n))>1e-8)fail('Päivämäärässä on myös kellonaika. Erottele päivä ja kellonaika omiin sarakkeisiinsa.','A date includes time. Split dates and times into separate columns.');
   return new Date((Math.round(n)-origin)*86400000).toISOString().slice(0,10)
  }
  if(style?.clock){
   const minute=n*1440;
   if(n<0||n>=1||Math.abs(minute-Math.round(minute))>1e-5)fail('Anna kellonaika minuutin tarkkuudella.','Use whole-minute times within one day.');
   return String(Math.round(minute))
  }
  if(style?.percent)return String(Number((100*n).toPrecision(15)));
  if(style?.pad&&Number.isInteger(n)&&n>=0)return String(n).padStart(style.pad,'0');
  return value;
 }

 async function read(index,header=0){
  if(!Number.isInteger(index)||!sheets[index]||!Number.isInteger(header)||header<0||header>10000)invalid();
  const doc=await xml(sheets[index].path,22);
  const data=first(doc,'sheetData');
  if(!data)invalid();
  let labels,firstCol=0,rowNo=0,itemCount=0,cached=0,hidden=0,headRow=0;
  const records=[];
  for(const row of tags(data,'row')){
   const current=Number(attr(row,'r')||rowNo+1);
   if(current<=rowNo||!Number.isInteger(current))invalid();
   rowNo=current;
   if(header&&rowNo<header)continue;
   const cols=new Map();
   let col=-1;
   for(const c of tags(row,'c')){
    if(++itemCount>500000)large();
    const ref=attr(c,'r')||'';
    const letters=ref.match(/^[A-Z]{1,3}/)?.[0];
    const j=letters?Array.from(letters).reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1:col+1;
    if(j<=col||j>=16384)invalid();
    col=j;
    const type=attr(c,'t')||'n',v=first(c,'v'),f=first(c,'f');
    if(f){
     if(!v)fail('Kaavan arvo puuttuu solusta '+ref+'. Tallenna tiedosto laskennan jälkeen tai liitä pelkät arvot.','Missing formula result in '+ref+'. Recalculate and save, or paste values only.');
     cached++;
    }
    let value=v?.textContent??'';
    if(type==='inlineStr')value=readString(c);
    else if(type==='e')fail('Excel-virhe solussa '+ref+'. Korjaa solu ennen tuontia.','Excel error in '+ref+'. Correct it before importing.');
    else if(value!==''){
      if(type==='s'){
       if(!shared||shared[Number(value)]===undefined)invalid();
       value=shared[Number(value)];
      }else if(type==='n')value=number(value,styles[Number(attr(c,'s')||0)]);
      else if(type==='d'&&/^\d{4}-\d\d-\d\d(?:T00:00:00(?:\.0+)?Z?)?$/.test(value))value=value.slice(0,10);
      else if(!['str','b','d'].includes(type))invalid();
    }
    value=value.trim();
    if(value.length>2048)large();
    if(value!=='')cols.set(col,value);
    if(cols.size>100)large();
   }
   if(!cols.size)continue;
   if(!labels){
    firstCol=Math.min(...cols.keys());
    const width=Math.max(...cols.keys())-firstCol+1;
    if(header&&rowNo!==header)fail('Valittu otsikkorivi on tyhjä.','The selected header row is blank.');
    if(width<2||width>100||width!==cols.size||new Set(Array.from(cols.values(),v=>v.toLowerCase())).size!==width)
      fail('Tarvitaan yhtenäinen otsikkorivi ja eri nimi jokaiselle sarakkeelle. Tarkista otsikkorivin numero.','Use a continuous header with unique column names. Check the header row number.');
    labels=[...cols.values()];headRow=rowNo;
   }else{
    if([...cols.keys()].some(j=>j<firstCol||j>=firstCol+labels.length))
     fail('Rivillä '+rowNo+' on arvoja otsikoiden ulkopuolella. Valitse oikea otsikkorivi tai yksi taulukko.','Row '+rowNo+' has values outside the header. Check the header row or use a single table.');
    if(attr(row,'hidden')==='1'||attr(row,'hidden')==='true')hidden++;
    records.push(labels.map((_,j)=>cols.get(j+firstCol)??''));
    if(records.length>90000||records.length*labels.length>650000)large();
   }
  }
  if(!labels||!records.length)fail('Valitse taulukko, jossa on otsikot ja aineistorivejä.','Choose a sheet with headers and data rows.');
  return {headers:labels,records,cached,hidden,headRow};
 }
 return {names:sheets.map(q=>q.name),read};
};
