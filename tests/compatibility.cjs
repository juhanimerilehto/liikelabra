'use strict';
// Run with a fresh profile and no web traffic. No user browser state is needed.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..'),lab=require('../'),cases=require('../src/cases.json');
const file=path.join(root,'jakelu','Liikelabra-esimerkit.xlsx');
const names={Brave:process.env.BRAVE_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',Chrome:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',Edge:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'};
const summary={};
async function run(name,executablePath){
 const browser=await chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--disable-sync','--no-default-browser-check','--no-first-run']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1080,height:800},acceptDownloads:true});
 const page=await ctx.newPage(),errors=[];
 summary[name]={version:browser.version(),standalone:0,SUITE:0,FI:0,EN:0,XLSX:0,PNG:0,errors};
 const res=summary[name];page.setDefaultTimeout(11000);
 page.on('pageerror',err=>errors.push(err.message));
 ctx.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 const action=a=>page.locator(`[data-action="${a}"]`).first().click();
 const take=()=>page.locator('.takeaway').textContent();
 async function open(pathname,s,fragment=''){
   await page.goto(pathToFileURL(path.join(root,pathname)).href+fragment);
   await page.waitForFunction(title=>document.querySelector('h1')?.textContent===title&&document.querySelector('#plot svg'),s.name);
 }
 try{
  for(const s of lab.tools){
   await open(`tyokalut/${s.id}-${s.key}.html`,s);
   assert.equal(await take(),lab.run(s.id,lab.exampleCSV(s.id),{},'fi').summary);res.standalone++;res.FI++;
   await page.locator('button[lang=en]').click();await action('alternative');
   const c=cases[s.id][0],text=fs.readFileSync(path.join(root,'examples',c.file),'utf8');
   assert.equal(await take(),lab.run(s.id,text,c.options,'en').summary);res.EN++;
   if(s.id%4===0){
     const [d]=await Promise.all([page.waitForEvent('download'),action('png')]);
     assert(fs.readFileSync(await d.path()).length>3000);res.PNG++;
   }
   await open('jakelu/Liikelabra.html',s,'#'+s.id);res.SUITE++;
   await action('import');await page.locator('#fileinput').setInputFiles(file);
   await page.waitForSelector('[data-action="apply"]:enabled');
   assert.equal(await page.locator('#sheetPick option:checked').innerText(),s.id+' '+s.name);
   await action('apply');assert.equal(await take(),lab.run(s.id,lab.exampleCSV(s.id)).summary);res.XLSX++;
  }
  assert.deepEqual(errors,[]);console.log(name,JSON.stringify(res))
 }finally{await browser.close()}
}
async function main(){
 let args=process.argv.slice(2);
 if(!args.length)args=Object.keys(names).filter(k=>fs.existsSync(names[k]));
 assert(args.length);
 for(const name of args)await run(name,names[name]);
 fs.writeFileSync(path.join(root,'tests/results/compatibility.json'),JSON.stringify(summary,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1});
