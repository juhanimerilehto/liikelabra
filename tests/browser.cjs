'use strict';
// Browser acceptance tests. Set EDGE_PATH for a locally installed Chromium-compatible browser.
// Playwright is a test dependency only. Requires no running server and blocks all HTTP.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const lab=require('../'),root=path.join(__dirname,'..'),artifacts=path.join(root,'_work','qa');
const url=pathToFileURL(path.join(root,'jakelu','Liikelabra.html')).href;
const numbers={toolViews:0,singleFiles:0,roundtrips:0,downloads:0,plans:0,printed:0};
async function main(){
 fs.mkdirSync(artifacts,{recursive:true});
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const chromiumOptions=fs.existsSync(edge)?{executablePath:edge}:{};
 const browser=await chromium.launch({...chromiumOptions,headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1366,height:980},acceptDownloads:true});
 const warnings=[],requests=[],errors=[],page=await ctx.newPage();
 ctx.on('request',req=>{if(/^https?:/.test(req.url()))requests.push(req.url())});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(7500);
 const click=s=>page.locator(s).first().click(),action=k=>click('[data-action="'+k+'"]');
 const en=()=>click('button[lang=en]'),fi=()=>click('button[lang=fi]');
 async function download(s){
   const [file]=await Promise.all([page.waitForEvent('download'),click(s)]);
   const filePath=await file.path();assert.ok(filePath);numbers.downloads++;
   return fs.readFileSync(filePath,'utf8');
 }
 function idcheck(s){return page.waitForFunction(t=>document.querySelector('h1')?.textContent===t&&document.querySelector('#plot svg'),s.name)}
 async function testLayout(id,mode){
  const issues=await page.evaluate(()=>{
   let msgs=[];
   if(document.body.scrollWidth>innerWidth+2)msgs.push('body '+document.body.scrollWidth+'>'+innerWidth);
   const get=(s)=>Array.from(document.querySelectorAll(s));
   for(const node of get('.metric, .toolcard, .block, .paragraph, .pick, .controlname, .resulttop, .tooltitle, .tabs, .panelTop, .intro, .modalBody, .entry, .mapRow')){
    if(node.clientWidth&&node.scrollWidth>node.clientWidth+3)msgs.push(node.className+' overflow '+node.scrollWidth+'>'+node.clientWidth);
   }
   const svg=document.querySelector('#plot svg');
   if(svg){
    const W=svg.viewBox.baseVal.width,H=svg.viewBox.baseVal.height,texts=get('#plot svg text');
    const seen=[];
    for(const n of texts){
     const {x,y,width,height}=n.getBBox();
     if(x< -2||y< -3||x+width>W+3||y+height>H+3)msgs.push('bounds '+n.textContent);
     for(const [a,b,x2,y2,name] of seen)if(Math.min(x+width,x2)-Math.max(x,a)>2&&Math.min(y+height,y2)-Math.max(y,b)>4)msgs.push('overlap '+name+' / '+n.textContent);
     seen.push([x,y,x+width,y+height,n.textContent]);
    }
   }
   if(get('main .alert').length||/\b(undefined|NaN|Infinity)\b/.test(document.querySelector('main').innerText))msgs.push('invalid or missing output');
   return msgs
  });
  if(issues.length)warnings.push([id,mode,issues.slice(0,6)]);
 }
 async function waitPaint(){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))}
 try{
  await page.goto(url);await page.locator('.toolcard').first().waitFor();
  assert.equal(await page.locator('.toolcard').count(),20);
  await page.screenshot({path:path.join(artifacts,'front.png'),animations:'disabled'});
  await click('.hero .primary');await idcheck(lab.describe(28));
  await action('scenario');await waitPaint();
  assert.equal(await page.locator('.takeaway').textContent(),lab.run(28,lab.example(28),{sectors:1}).summary);
  await action('reset');await page.goto(url+'#home');await page.locator('#filter').waitFor();
  await page.locator('#filter').fill('leimavarjo');assert.equal(await page.locator('.toolcard').count(),1);
  await page.locator('#filter').fill('');await click('.cat[data-arg="1"]');assert.equal(await page.locator('.toolcard').count(),4);
  await click('.cat[data-arg="-1"]');
  for(const w of [1366,920,768,600,390,320]){
   await page.setViewportSize({width:w,height:870});await waitPaint();await testLayout('home',w);
   await en();await testLayout('home',w+'en');await fi();
  }
  await page.setViewportSize({width:1366,height:980});
  for(const s of lab.tools){
   await page.goto(url+'#'+s.key);await idcheck(s);
   assert.equal(await page.locator('.metric').count(),3);
   for(const l of ['fi','en']){
     if(l==='en')await en();else await fi();
     await idcheck(s);await waitPaint();await testLayout(s.id,l);
     assert.equal(await page.locator('.takeaway').textContent(),lab.run(s.id,lab.example(s.id),{},l).summary);
     if([21,28,35,37].includes(s.id))await page.screenshot({path:path.join(artifacts,l+s.id+'.png'),animations:'disabled'});
     numbers.toolViews++;
     await click('[data-arg="plan"]');await testLayout(s.id,l+' plan');
     assert.ok((await page.locator('.notebook').innerText()).length>520);
     numbers.plans++;await click('[data-arg="results"]');await idcheck(s);
     const example=await download('.panel [data-action="example"]');
     const expected=lab.run(s.id,example,{},l);
     assert.deepEqual(expected.audit,lab.run(s.id,lab.example(s.id),{},l).audit);
     await action('import');
     await page.locator('#fileinput').setInputFiles({name:'oma-'+s.id+'.csv',mimeType:'text/csv',buffer:Buffer.from(example)});
     await page.locator('#mapping select').first().waitFor();
     assert.equal(await page.locator('#mapping select').count(),lab.columns(s.id).length);
     assert.ok(await page.locator('[data-action="apply"]').isEnabled());
     await action('apply');await page.locator('dialog').waitFor({state:'hidden'});
     assert.equal(await page.locator('.takeaway').textContent(),expected.summary);
     numbers.roundtrips++;
     const csv=await download('[data-action="export"]');
     assert.equal(lab.parse(csv,l).records.length,expected.table.rows.length);
     if(expected.outlook){
       const extra=await download('[data-action="forecast"]');
       assert.equal(lab.parse(extra,l).records.length,expected.outlook.rows.length);
       await click('section [data-action="outlook"]');
       assert.equal(await page.locator('#rowCount').textContent(),String(expected.outlook.rows.length));
       await action('mainTable');await click('#tabular summary');
     }
     const graph=await download('[data-action="figure"]');
     assert.ok(graph.includes('<svg')&&!/NaN|undefined|<script/.test(graph));
     assert.equal(await page.evaluate(text=>new DOMParser().parseFromString(text,'image/svg+xml').querySelectorAll('parsererror').length,graph),0);
     await click('#tabular summary');await click('th button');
     if(expected.table.rows.length>10){await click('[data-arg="1"][data-action="page"]');assert.match(await page.locator('.pager span').textContent(),/^11/)}
     await action('revert');
     const setting=s.params[0];await page.locator('input[type="range"]').first().press(setting.default<setting.max?'ArrowRight':'ArrowLeft');await waitPaint();
     assert.ok(!await page.locator('.alert').count());
     await action('reset');
     await action('scenario');await waitPaint();await testLayout(s.id,l+' comparison');
     assert.equal(await page.locator('.baseline').count(),3);
     const configured=require('../src/scenarios.json')[s.id].options;
     assert.equal(await page.locator('.takeaway').textContent(),lab.run(s.id,lab.example(s.id),configured,l).summary);
     await action('reset');
     if(l==='fi'){
      await page.pdf({path:path.join(artifacts,'print'+s.id+'.pdf'),printBackground:true,preferCSSPageSize:true});
      numbers.printed++;
     }
   }
   await fi();
   for(const width of [820,390,320]){
    await page.setViewportSize({width,height:844});await waitPaint();await testLayout(s.id,width);numbers.toolViews++;
    if(width===390){await en();await waitPaint();await testLayout(s.id,width+'en');numbers.toolViews++;await fi()}
   }
   await page.setViewportSize({width:1366,height:980});await waitPaint();
   if(s.id%5===0)console.log('Tested through',s.id,'warnings',warnings.length);
  }
  await page.goto(url+'#kenttakato');await idcheck(lab.describe(26));await action('import');
  const metric='id;x;y;people;kind\nA;440 000;6 900 000;3;ruutu\nB;440600;6900000;0;kenttä\nC;440700;6900000;0;site';
  await page.locator('#fileinput').setInputFiles({name:'metric.csv',mimeType:'text/csv',buffer:Buffer.from(metric)});
  await page.locator('#mapping select').first().waitFor();
  await page.locator('#units').selectOption('1000');await action('apply');
  await page.locator('dialog').waitFor({state:'hidden'});
  assert.equal(await page.locator('.metric strong').first().textContent(),'3');
  await action('revert');
  await page.goto(url+'#tukilovi');await idcheck(lab.describe(21));await action('import');
  await click('.paste summary');
  await page.locator('#pastearea').fill('saaja;osa;eurot\nA;X;10,50\nB;Y;12,00\nC;Y;4,50');
  await action('paste');assert.ok(await page.locator('[data-action=apply]').isDisabled());
  for(const j of [0,1,2])await page.locator('#map-'+j).selectOption(String(j));
  await action('apply');await page.locator('dialog').waitFor({state:'hidden'});
  assert.match(await page.locator('.sourcetag').textContent(),/3 riviä/);
  await action('import');await click('.paste summary');await page.locator('#pastearea').fill('org,stream,amount\nA,test,-9');
  await action('paste');await action('apply');await page.locator('#inputError').waitFor();
  await action('close');assert.match(await page.locator('.sourcetag').textContent(),/3 riviä/);
  await action('revert');
  await action('import');
  const raw='org,stream,amount\nA,<img src=x>,9\nB,=fun(),12';
  await page.locator('#fileinput').setInputFiles({name:'safe.csv',mimeType:'text/csv',buffer:Buffer.from(raw)});
  await page.locator('#mapping select').first().waitFor();await action('apply');await click('#tabular summary');
  assert.equal(await page.locator('main img').count(),0);
  assert.ok((await download('[data-action=export]')).includes("'=fun()"));
  for(const v of ['research','help']){
    await page.goto(url+'#'+v);await page.locator('.reading').waitFor();
    if(v==='research')assert.equal(await page.locator('.pick').count(),4);
    for(const width of [320,390,820,1366]){
      await page.setViewportSize({width,height:900});await testLayout(v,width);
      await en();await waitPaint();await testLayout(v,width+'en');await fi();
    }
    await page.screenshot({path:path.join(artifacts,v+'.png'),animations:'disabled'});
  }
  for(const s of lab.tools){
    const single=pathToFileURL(path.join(root,'tyokalut',s.id+'-'+s.key+'.html')).href;
    await page.goto(single);await idcheck(s);await en();await idcheck(s);
    assert.equal(await page.locator('h1').textContent(),s.name);
    assert.equal(await page.locator('.takeaway').textContent(),lab.run(s.id,lab.example(s.id),{},'en').summary);
    numbers.singleFiles++;
  }
 }finally{
   const log={numbers,errors,requests,warnings};
   console.log(JSON.stringify(log).slice(0,1750));fs.writeFileSync(path.join(artifacts,'browser.json'),JSON.stringify(log,null,2));
   await browser.close();
 }
 assert.equal(errors.length+requests.length+warnings.length,0);
 const results=path.join(root,'tests','results');fs.mkdirSync(results,{recursive:true});
 fs.writeFileSync(path.join(results,'browser.json'),JSON.stringify({numbers,errors,requests,warnings},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
