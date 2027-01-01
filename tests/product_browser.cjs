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
 const errors=[],warnings=[],count={cases:0,restored:0,reports:0,filter:0,failClosed:0,optionalChecks:0,exports:0,standalone:0};
 ctx.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 const page=await ctx.newPage();page.setDefaultTimeout(7500);
 page.on('pageerror',err=>errors.push(err.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const click=s=>page.locator(s).first().click(),action=k=>click('[data-action="'+k+'"]');
 const take=()=>page.locator('.takeaway').textContent();
 async function download(s){
   const [file]=await Promise.all([page.waitForEvent('download'),click(s)]);
   const filePath=await file.path();assert.ok(filePath);count.exports++;
   return fs.readFileSync(filePath,'utf8');
 }
 async function file(text,name='session.json'){
   await page.locator('#fileinput').setInputFiles({name,mimeType:name.endsWith('csv')?'text/csv':'application/json',buffer:Buffer.from(text)});
   await page.waitForSelector('dialog [data-action="apply"]:enabled,#inputError:not([hidden])');
 }
 async function layout(tag){
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const bad=await page.evaluate(()=>{
    let out=[];
    const els=document.querySelectorAll('body,.extraReports,.filterrow,.reportList,.caseButton,.panel,.modes,.resulttop,.mapRow,.tablefilter,.metric,.block,.resultbox,.notice,.takeaway,.panelTop,.modalBody,.tooltitle');
    for(let n of els)if(n.scrollWidth>n.clientWidth+3&&n.clientWidth)out.push([n.className||n.tagName,n.scrollWidth,n.clientWidth]);
    for(let n of document.querySelectorAll('#plot text')){
     const g=n.getBoundingClientRect(),box=n.closest('svg').getBoundingClientRect();
     if(g.left<box.left-3||g.right>box.right+3||g.top<box.top-2||g.bottom>box.bottom+3)out.push(['clipped',n.textContent])
    }
    return out;
   });
   if(bad.length)warnings.push([tag,bad.slice(0,4)]);
 }
 try{
  for(const s of lab.tools){
   for(const [j,item]of cases[s.id].entries()){
    const raw=fs.readFileSync(path.join(root,'examples',item.file),'utf8').replace(/\r/g,'');
    for(const lang of ['fi','en']){
     await page.setViewportSize({width:lang==='fi'?1280:360,height:940});
     await page.goto(url+'#'+s.key);
     await page.waitForFunction(title=>document.querySelector('h1')?.textContent===title&&document.querySelector('#plot svg'),s.name);
     await click('button[lang='+lang+']');
     await click(`[data-action="alternative"][data-arg="${j}"]`);
     const exp=lab.run(s.id,raw,item.options,lang);
     assert.equal(await take(),exp.summary);
     await layout(s.id+' '+lang+' '+j);count.cases++;
     assert.equal((await download('[data-action="caseCSV"]')).replace(/^\uFEFF/,'').replace(/\r/g,''),raw);
     const saved=await download('[data-action="save"]'),x=lab.loadWork(s.id,saved,lang);
     assert.equal(x.source,'case'+j);assert.deepEqual(x.options,exp.options);assert.deepEqual(x.rows,lab.validate(s.id,raw,lang));
     if(lang==='fi'&&[23,28,32,36,39,40].includes(s.id)){
       await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(qa,`case-${s.id}-${j}.png`)});
     }
     for(const [i,t] of (exp.reports||[]).entries()){
       await click(`.extraReports [data-action="detail"][data-arg="${i}"]`);
       assert.equal(await page.locator('#tableNote').textContent(),t.description||'');
       if(t.rows.length){
        const downloaded=await download('[data-action="tableCSV"]'),sep=lang==='fi'?';':',';
        assert.equal(downloaded.replace(/^\uFEFF/,''),lab.csv([t.headers,...t.rows],sep,lang==='fi'));
       }
       await layout('report '+s.id+' '+lang+' '+i);count.reports++;
     }
     if(s.id===39&&j===1){
       const later=page.locator('#slider-reviewMin');
       await later.press('End');
       await page.waitForFunction(()=>document.querySelector('#out-reviewMin').textContent.trim()==='100');
       await click('.extraReports [data-action="detail"][data-arg="2"]');
       assert.equal(await page.locator('#rowCount').textContent(),'0');
       assert.equal(await page.locator('[data-action="tableCSV"]').isEnabled(),false);
       await layout('empty queue '+lang);
       await page.locator('#slider-review').press('Home');
       await page.waitForFunction(()=>document.querySelector('#slider-reviewMin').disabled);
       await click('[data-action="alternative"][data-arg="1"]');
       assert.equal(await take(),exp.summary);
       assert.equal(await later.isEnabled(),true);
       count.optionalChecks++;
     }
     if(s.id===40&&j===1){
       const broken=raw.replace(/(L01,1,[^\n]+,)0\n/,'$1-9\n');
       assert.notEqual(broken,raw);
       await action('import');await file(broken,'inconsistent.csv');
       const apply=page.locator('[data-action="apply"]');
       if(await apply.isEnabled())await apply.click();
       assert.ok((await page.locator('#inputError').textContent()).match(/kellovirheen|shared clock error/));
       await action('close');assert.equal(await take(),exp.summary);
       count.optionalChecks++;
     }
     if(!await page.locator('#tabular').evaluate(t=>t.open))await click('#tabular summary');
     if(await page.locator('[data-action="mainTable"]').count())await action('mainTable');
     await page.locator('#rowFilter').fill('clearly-missing-4370-aaa');assert.equal(await page.locator('#rowCount').textContent(),'0');
     assert.equal(await page.locator('[data-action="tableCSV"]').isEnabled(),false);
     await page.locator('#rowFilter').fill('');
     if(exp.table.rows.length){
      const token=String(exp.table.rows[0][0]??'');
      await page.locator('#rowFilter').fill(token);
      if(await page.locator('.resultRows').count()){
        const num=await page.locator('.resultEntry').count();
        assert.ok(num>0);
        await click('[data-action="tableStyle"][data-arg="grid"]');
        assert.equal(await page.locator('#rowFilter').inputValue(),token);
        assert.equal(await page.locator('tbody tr').count(),num);
      }
      assert.ok(await page.locator('tbody tr').count());
      await click('th button');count.filter++;
     }
     await action('revert');const initial=await take();
     await action('import');
     await file(saved.slice(0,-5));
     assert.equal(await page.locator('[data-action="apply"]').isEnabled(),false);
     await action('close');assert.equal(await take(),initial);count.failClosed++;
     await action('import');await file(saved);await layout('import '+s.id+' '+lang);
     assert.equal(await page.locator('#inputError').textContent(),'');
     await action('apply');await page.locator('dialog').waitFor({state:'hidden'});
     assert.equal(await take(),exp.summary);count.restored++;
     assert.equal(await page.locator('.sourcetag strong').textContent(),item.name[lang==='fi'?0:1]);
     await action('revert');await action('undo');assert.equal(await take(),exp.summary);
     await action('import');await file(raw,item.file);await layout('map '+s.id+' '+lang);
     assert.equal(await page.locator('#inputError').textContent(),'');
     assert.equal(await page.locator('#mapping select').count(),lab.columns(s.id).length);
     await action('apply');await page.locator('dialog').waitFor({state:'hidden'});
     assert.equal(await take(),exp.summary);
     await action('revert');
    }
   }
   await page.goto(pathToFileURL(path.join(root,'tyokalut',s.id+'-'+s.key+'.html')).href);
   await page.waitForSelector('#plot svg');
   await action('alternative');assert.equal(await take(),lab.run(s.id,fs.readFileSync(path.join(root,'examples',cases[s.id][0].file),'utf8'),cases[s.id][0].options).summary);
   count.standalone++;
   if(s.id%5===0)console.log('Through',s.id,JSON.stringify(count),'warnings',warnings.length);
  }
  assert.deepEqual(errors,[]);
  console.log('UI summary',JSON.stringify({count,errors,warnings:warnings.slice(0,8)}));
  assert.equal(warnings.length,0);
 }finally{
  for(const dest of [qa,path.join(root,'tests/results')])fs.writeFileSync(path.join(dest,'product-ui.json'),JSON.stringify({count,errors,warnings},null,1)+'\n');
  await browser.close();
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
