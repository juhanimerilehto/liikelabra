'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),qa=path.join(root,'_work/qa');
const lab=require('../'),edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
async function main(){
 const browser=await chromium.launch({executablePath:edge,headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1250,height:840}});
 const p=await ctx.newPage(),error=[],out={checks:0,tied:0,strict:0,uncertain:0,chartLabels:0,exports:0,issues:error};
 p.setDefaultTimeout(7500);
 p.on('pageerror',e=>error.push(e.message));
 ctx.on('request',r=>{if(/^https?:/.test(r.url()))error.push(r.url())});
 const action=k=>p.locator('[data-action="'+k+'"]').first().click();
 const type='#tableNote';
 const open=()=>p.locator('.extraReports [data-action="detail"]').last().click();
 const file='area,below_hour,short_sleep,lonely\nX,50,75,75\n';
 fs.mkdirSync(qa,{recursive:true});
 async function check(expected,mode,lang){
   const text=expected.reports.at(-1).description;
   await p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent===t,[type,text]);
   const note=await p.locator(type).textContent();
   assert.equal(note,text);
   assert.equal(/theoretical|teoreettinen/.test(note),mode!=='uncertain');
   const layout=await p.evaluate(()=>[document.body,document.querySelector('#tableNote'),document.querySelector('#tabular')].map(e=>[e.scrollWidth,e.clientWidth]));
   assert.ok(layout.every(([s,c])=>c&&s<=c+3),JSON.stringify(layout));
   if(mode==='tied')assert.ok(note.includes(lang==='fi'?'0–23':'0 to 23'));
   if(mode==='strict')assert.ok(note.includes('12 '));
   out.checks++;out[mode]++;
 }
 try{
  for(const pathName of ['tyokalut/36-kyselykolmio.html','jakelu/Liikelabra.html']){
   for(const width of [1340,768,375,320]){
    for(const lang of ['fi','en']){
     await p.setViewportSize({width,height:840});
     await p.goto(pathToFileURL(path.join(root,pathName)).href+'#36');
     await p.locator('button[lang='+lang+']').click();
     await p.locator('[data-action="alternative"][data-arg="1"]').click();
     await open();
     await check(lab.runCase(36,2,{},lang),'strict',lang);
     const expected=lang==='fi'?['19,5','28,5','32,5']:['19.5','28.5','32.5'];
     const labels=await p.locator('#plot text').allTextContents();
     for(const label of expected)assert.ok(labels.includes(label),label+' missing from '+JSON.stringify(labels));
     out.chartLabels+=expected.length;
     if([1340,375].includes(width)){
       for(const format of ['figure','png']){
         const [download]=await Promise.all([p.waitForEvent('download'),action(format)]);
         const bytes=fs.readFileSync(await download.path());
         if(format==='figure'){
           for(const label of expected)assert.ok(bytes.toString('utf8').includes('>'+label+'</text>'));
         }else{
           assert.deepEqual([...bytes.slice(0,8)],[137,80,78,71,13,10,26,10]);
           assert.ok(bytes.readUInt32BE(16)>=800&&bytes.readUInt32BE(20)>170);
           fs.writeFileSync(path.join(qa,'regret-output-'+lang+'.png'),bytes);
         }
         out.exports++;
       }
     }
     if(pathName.startsWith('tyokalut')&&width===1340&&lang==='fi'){
       await p.locator('#tabular').scrollIntoViewIfNeeded();
       await p.screenshot({path:path.join(qa,'regret-strict.png')});
     }
     await action('import');
     await p.locator('#fileinput').setInputFiles({name:'one.csv',mimeType:'text/csv',buffer:Buffer.from(file)});
     await p.locator('[data-action="apply"]:enabled').click();
     await open();
     await check(lab.run(36,file,{},lang),'tied',lang);
     await p.locator('#slider-marginal').press('ArrowRight');
     await p.waitForFunction(()=>Number(document.querySelector('#slider-marginal').value)===.5);
     await open();
     await check(lab.run(36,file,{marginal:.5},lang),'uncertain',lang);
    }
   }
  }
  assert.equal(out.checks,48);assert.equal(out.chartLabels,48);assert.equal(out.exports,16);
  assert.deepEqual(error,[]);
  fs.writeFileSync(path.join(root,'tests/results/regret-ui.json'),JSON.stringify(out,null,2)+'\n');
  console.log(out)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
