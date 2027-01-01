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
 const errors=[],warnings=[],count={csv:0,xlsx:0,work:0,ambiguous:0,invalid:0,responsive:0};
 ctx.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 const page=await ctx.newPage();page.setDefaultTimeout(7500);
 page.on('pageerror',err=>errors.push(err.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
const action=(a,v)=>page.locator(`[data-action="${a}"]`+(v==null?'':`[data-arg="${v}"]`)).first().click();
 const first='dialog #findTools .candidate';
 async function choose(s){
   await page.waitForSelector(first);
   const id=await page.locator(first).first().getAttribute('data-arg');assert.equal(id,String(s.id));
   await action('pickTool',s.id);await page.waitForSelector('dialog #mapping');
   await page.waitForSelector('dialog [data-action="apply"]:enabled');
   assert.equal(await page.locator('h1').textContent(),s.name);
 }
 async function home(){
   await page.goto(url+'#home');await page.waitForSelector('.findbutton')
 }
 async function drop(csv){
   const dt=await page.evaluateHandle(data=>{const t=new DataTransfer();t.items.add(new File([data],'omadata.csv',{type:'text/csv'}));return t},csv);
   await page.dispatchEvent('.findbutton','dragover',{dataTransfer:dt});
   await page.dispatchEvent('.findbutton','drop',{dataTransfer:dt});await dt.dispose();
 }
 async function responsive(){
   const overflow=await page.evaluate(()=>[document.body,...document.querySelectorAll('.directoryTools,dialog,.modalBody,.candidate,.titles,.findbutton,#findStatus,#findTools')].filter(n=>n.clientWidth&&n.scrollWidth-n.clientWidth>3).map(n=>n.className||n.tagName));
   if(overflow.length)warnings.push(overflow);count.responsive++;
 }
 try{
  for(const s of lab.tools){
   await page.setViewportSize({width:([1280,920,768,375,320])[s.id%5],height:850});
   await home();await responsive();
   if(s.id===25){await page.setViewportSize({width:1376,height:935});await page.screenshot({path:path.join(qa,'finder-home.png')})}
   await drop(lab.exampleCSV(s.id));await page.waitForSelector(first);await responsive();
   if(s.id===27||s.id===29){assert.equal(await page.locator('#findTools>.candidate').count(),2);count.ambiguous++}
   if(s.id===29)await page.screenshot({path:path.join(qa,'finder-narrow.png')});
   await choose(s);await action('apply');
   assert.equal(await page.locator('.takeaway').textContent(),lab.run(s.id,lab.exampleCSV(s.id)).summary);count.csv++;
   await home();await action('finder');await page.locator('#findFile').setInputFiles(path.join(root,'jakelu','Liikelabra-esimerkit.xlsx'));
   await page.locator('#findSheet').selectOption({label:s.id+' '+s.name});await page.waitForSelector(first);await responsive();
   await choose(s);assert.equal(await page.locator('#sheetPick option:checked').innerText(),s.id+' '+s.name);await action('apply');
   assert.equal(await page.locator('.takeaway').textContent(),lab.run(s.id,lab.exampleCSV(s.id)).summary);count.xlsx++;
   for(const c of lab.cases(s.id)){
     const x=lab.caseInput(s.id,c.number);const session=lab.saveWork(s.id,x.data,x.options,'en',x.source);
     await home();await page.locator('button[lang=en]').click();await action('finder');
     const work={name:'my-work.json',mimeType:'application/json',buffer:Buffer.from(session)};
     await page.locator('#findFile').setInputFiles(work);await choose(s);await action('apply');
     assert.equal(await page.locator('.takeaway').textContent(),lab.runCase(s.id,c.number,{},'en').summary);count.work++;
     await page.locator('button[lang=fi]').click();await action('revert');
   }
   if(s.id%5===0)console.log(s.id,JSON.stringify(count))
  }
  await home();await action('finder');
  for(const [name,text]of [['broken.json','{'],['other.json','{"id":555}'],['bad.csv','x\na'],['missing.xlsx','none']]){
    await page.locator('#findFile').setInputFiles({name,buffer:Buffer.from(text),mimeType:'text/plain'});
    await page.waitForSelector('#inputError:not([hidden])');assert.equal(await page.locator(first).count(),0);count.invalid++;
  }
  await page.keyboard.press('Escape');await drop('unrecognised,headings\n1,2');
  await page.waitForSelector(first);assert.equal(await page.locator(first).count(),20);await responsive();await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);
  console.log('Finder OK',JSON.stringify(count));
 }finally{
  fs.writeFileSync(path.join(root,'tests/results/finder.json'),JSON.stringify({count,errors,warnings},null,1)+'\n');
  await browser.close()
 }

}
main().catch(e=>{console.error(e);process.exitCode=1});
