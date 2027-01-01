'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),qa=path.join(root,'_work/qa');
const lab=require('../'),edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
async function main(){
 const browser=await chromium.launch({executablePath:edge,headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1250,height:840}});
 const p=await ctx.newPage(),error=[],out={checks:0,reload:0,focused:0,exports:0,issues:error};
 p.setDefaultTimeout(14000);
 p.on('pageerror',e=>error.push(e.message));
 ctx.on('request',r=>{if(/^https?:/.test(r.url()))error.push(r.url())});
 const action=k=>p.locator('[data-action="'+k+'"]').first().click();
 const type='#tableNote';
 fs.mkdirSync(qa,{recursive:true});
 async function check(id,z,k,lang,tag,exported){
   const rec=z.reports[k];
   await p.locator('.extraReports [data-action="detail"][data-arg="'+k+'"]').click();
   await p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent===t,[type,rec.description]);
   const layout=await p.evaluate(()=>[document.body,...document.querySelectorAll('.panel,.extraReports,#tableNote,#tabular,#table,.reportList')].map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]));
   assert.ok(layout.every(([,s,c])=>s<=c+3),tag+' '+JSON.stringify(layout));
   assert.ok(await p.locator('#table').getByText(String(rec.headers[0]),{exact:false}).count());
   if(exported){
      const [dl]=await Promise.all([p.waitForEvent('download'),action('tableCSV')]);
      const csv=fs.readFileSync(await dl.path(),'utf8').replace(/^\uFEFF/,'');
      assert.equal(csv,lab.csv([rec.headers,...rec.rows],lang==='fi'?';':',',lang==='fi'),tag+' CSV mismatch');
      assert.ok(dl.suggestedFilename().endsWith(`-report${k+1}-${lang}.csv`));out.exports++;
   }
   out.checks++;
 }
 async function load(name,buffer){
   await action('import');
   await p.locator('#fileinput').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(buffer)});
   await p.locator('[data-action="apply"]:enabled').click();
   await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
 }
 try{
  for(const id of [22,30]){
   for(const pathName of ['tyokalut/'+id+'-'+lab.describe(id).key+'.html','jakelu/Liikelabra.html']){
    for(const width of [1340,320]){
     for(const lang of ['fi','en']){
      await p.setViewportSize({width,height:840});
      const url=pathToFileURL(path.join(root,pathName)).href+'#'+id;
      await p.goto(url);await p.reload();
      await p.locator('button[lang='+lang+']').click();
      await p.locator('[data-action="example"],.extraReports').first().waitFor({state:'visible'});
      const z=lab.run(id,lab.exampleCSV(id),{},lang);
      let tag=[id,pathName,lang,width].join(' ');
      for(let k=0;k<z.reports.length;k++)await check(id,z,k,lang,tag,true);
      const c=lab.caseInput(id,id===22?2:1);
      const work=lab.saveWork(id,c.data,c.options,lang,c.source);
      await load('kokeilu.json',work);
      const w=lab.run(id,c.data,c.options,lang);
      for(let k=0;k<w.reports.length;k++){
        await check(id,w,k,lang,tag+' saved',true);
        if(pathName.startsWith('tyokalut')&&lang==='fi'){
          await p.locator('#tabular').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
          await p.screenshot({path:path.join(qa,'e-'+id+'-'+width+'-'+k+'.png')});
        }
      }
      out.reload++;
      if(id===30){
        const legacy=JSON.parse(work);delete legacy.options.drift;
        await load('vanha.json',JSON.stringify(legacy));
        assert.equal(await p.locator('.extraReports [data-action="detail"]').count(),1);
      }else{
        assert.ok((await p.locator('#table').textContent()).includes('35'));
      }
      out.focused++;
     }
    }
   }
  }
  assert.equal(out.checks,80);assert.equal(out.exports,80);assert.equal(out.reload,16);
  assert.deepEqual(error,[]);
  fs.writeFileSync(path.join(root,'tests/results/annual-ui.json'),JSON.stringify(out,null,2)+'\n');console.log(out)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
