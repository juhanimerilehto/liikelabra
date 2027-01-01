'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),lab=require('../'),cases=require('../src/cases.json');
const root=path.join(__dirname,'..'),qa=path.join(root,'_work','qa');
const url=pathToFileURL(path.join(root,'jakelu','Liikelabra.html')).href;
const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
async function main(){
 fs.mkdirSync(qa,{recursive:true});
 const browser=await chromium.launch({...fs.existsSync(edge)?{executablePath:edge}:{},headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1280,height:940},acceptDownloads:true});
 const errors=[],warnings=[],count={keyboard:0,escape:0,dropped:0,svg:0,png:0,oversizedHeat:0};
 ctx.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 const page=await ctx.newPage();page.setDefaultTimeout(7500);
 page.on('pageerror',err=>errors.push(err.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
const sel=(a,v)=>`button[data-action="${a}"]`+(v==null?'':`[data-arg="${v}"]`);
 const keyboard=async (a,v,expected=sel(a,v))=>{
   const b=page.locator(sel(a,v)).first();
   await b.focus();await page.keyboard.press('Enter');
   if(expected){
     const is=await page.evaluate(s=>document.activeElement?.matches(s),expected);
     assert(is,`${a} ${v}, expected focus ${expected}`);
   }
   count.keyboard++;
 };
 async function drop(csv){
   const dt=await page.evaluateHandle(data=>{const t=new DataTransfer();t.items.add(new File([data],'omadata.csv',{type:'text/csv'}));return t},csv);
   await page.dispatchEvent('#drop','dragover',{dataTransfer:dt});
   await page.dispatchEvent('#drop','drop',{dataTransfer:dt});await dt.dispose();
   await page.waitForSelector('dialog [data-action="apply"]:enabled');
   await keyboard('apply',null,'#results');count.dropped++;
 }
 async function exportFile(a){
  const [file]=await Promise.all([page.waitForEvent('download'),keyboard(a)]);
  return fs.readFileSync(await file.path())
 }
 async function checkPlots(key){
  const xml=(await exportFile('figure')).toString('utf8');
  assert(!xml.includes('omadata.csv'));
  const box=await page.evaluate(xml=>{
    const d=new DOMParser().parseFromString(xml,'image/svg+xml');
    if(d.querySelector('parsererror'))throw Error(d.querySelector('parsererror').textContent);
    const f=document.createElement('div');f.style='position:fixed;inset:0 auto auto 0;opacity:0;width:0;height:0';
    f.appendChild(document.importNode(d.documentElement,true));document.body.appendChild(f);
    const svg=f.firstElementChild,rect=svg.getBoundingClientRect(),width=+svg.getAttribute('width'),height=+svg.getAttribute('height');
    const clipped=[];
    for(const text of svg.querySelectorAll('text')){
      const r=text.getBoundingClientRect(),p=text.closest('svg').getBoundingClientRect();
      if(r.left<p.left-3||r.right>p.right+3||r.top<p.top-3||r.bottom>p.bottom+3)clipped.push(text.textContent)
    }
    const len=svg.querySelectorAll('text').length;
    f.remove();return {width,height,clipped,len};
  },xml);
  if(box.clipped.length)warnings.push([key,box.clipped.slice(0,4)]);
  assert(box.width>920&&box.height>200&&box.len>5);count.svg++;
  const png=await exportFile('png');
  assert(png.length>6000&&png.toString('ascii',1,4)==='PNG');
  const scale=Math.min(2,8192/box.width,8192/box.height,Math.sqrt(16e6/(box.width*box.height)));
  assert.equal(png.readUInt32BE(16),Math.round(box.width*scale));assert.equal(png.readUInt32BE(20),Math.round(box.height*scale));count.png++;
  if(['40-fi','39-en','28-fi','36-en'].includes(key)){
    fs.writeFileSync(path.join(qa,'export-'+key+'.png'),png);
    fs.writeFileSync(path.join(qa,'export-'+key+'.svg'),xml);
  }
  return box
 }
 try{
  for(const s of lab.tools){
   for(const lang of ['fi','en']){
    await page.goto(url+'#'+s.key);
    await page.waitForFunction(title=>document.querySelector('h1')?.textContent===title&&document.querySelector('#plot svg'),s.name);
    await keyboard('lang',lang);await keyboard('view','plan');await keyboard('view','results');
    await keyboard('import',null,'dialog *');await page.keyboard.press('Escape');
    await page.waitForSelector('dialog',{state:'hidden'});assert(await page.evaluate(()=>document.activeElement.id==='drop'));count.escape++;
    const csv=lab.exampleCSV(s.id);
    await drop(csv);await keyboard('undo',null,'#drop');
    await keyboard('alternative',0,'#results');
    await checkPlots(s.id+'-'+lang);
    await keyboard('revert',null,'#drop');
    await keyboard('scenario',null,'#results');
    await keyboard('reset');
   }
   if(s.id%5===0)console.log(s.id,JSON.stringify(count));
  }
  const csv=['skater,cue,scheduled,observed'];
  for(let i=1;i<=500;i++)for(let j=1;j<=6;j++)csv.push(`long-performer-${j},${i},${i*500},${i*500+15*j}`);
  await drop(csv.join('\n'));
  const x=await checkPlots('heat');assert(x.width>=6000);count.oversizedHeat++;
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
  console.log('Keyboard, drop, SVG, PNG OK',JSON.stringify(count))
 }finally{
  fs.writeFileSync(path.join(root,'tests/results/accessibility.json'),JSON.stringify({count,errors,warnings},null,1)+'\n');
  await browser.close()
 }

}
main().catch(e=>{console.error(e);process.exitCode=1});
