'use strict';
// Open all 20 real sheets in the local UI. The test only reads the supplied workbook.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),lab=require('../');
const file=path.join(root,'jakelu','Liikelabra-esimerkit.xlsx'),base=pathToFileURL(path.join(root,'jakelu','Liikelabra.html')).href;
const out=path.join(root,'_work','qa');
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch({...fs.existsSync(edge)?{executablePath:edge}:{},headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1366,height:980},acceptDownloads:true});
 const pg=await ctx.newPage(),errors=[],network=[];
 ctx.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
 pg.on('pageerror',e=>errors.push(String(e)));
 pg.setDefaultTimeout(7500);
 const act=k=>pg.locator('[data-action="'+k+'"]').first().click();
 let verified=0,rows=0;
 try{
  for(const s of lab.tools){
   await pg.goto(base+'#'+s.key);
   await pg.waitForFunction(name=>document.querySelector('h1')?.textContent===name,s.name);
   for(const l of ['fi','en']){
    await pg.locator('button[lang='+l+']').first().click();
    await act('import');await pg.locator('#fileinput').setInputFiles(file);
    await pg.waitForSelector('#map-0:visible,#inputError:not([hidden])');
    if(await pg.locator('#inputError').isVisible())throw Error(s.id+' '+(await pg.locator('#inputError').textContent()));
    assert.equal(await pg.locator('#sheetPick option:checked').innerText(),s.id+' '+s.name);
    assert.equal(await pg.locator('#sheetPick option').count(),23);
    assert.equal(await pg.locator('[data-action="apply"]').isEnabled(),true);
    if(s.id===21&&l==='fi'){
     await pg.screenshot({path:path.join(out,'excel.png')});
     await pg.locator('#sheetPick').selectOption({label:'22 Hakukäänne'});
     await pg.waitForSelector('#inputError:not([hidden])');
     assert.ok(!await pg.locator('[data-action="apply"]').isEnabled());
     await pg.locator('#sheetPick').selectOption({label:'21 Tukilovi'});
     await pg.waitForSelector('#map-0');await pg.waitForSelector('[data-action="apply"]:enabled');
     await pg.locator('#sheetHeader').fill('2');await pg.locator('#sheetHeader').press('Tab');
     await pg.waitForSelector('#inputError:not([hidden])');
     await pg.locator('#sheetHeader').fill('1');await pg.locator('#sheetHeader').press('Tab');
     await pg.waitForSelector('[data-action="apply"]:enabled');
    }
    if(s.id===27&&l==='en'){
     await pg.setViewportSize({width:320,height:780});
     assert.ok(await pg.locator('.modalBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
     await pg.screenshot({path:path.join(out,'excel320.png')});
     await pg.setViewportSize({width:1366,height:980});
    }
    await act('apply');
    if(await pg.locator('#inputError').isVisible())throw Error(s.id+' '+(await pg.locator('#inputError').textContent()));
    await pg.locator('dialog').waitFor({state:'hidden'});
    const r=lab.run(s.id,lab.example(s.id),{},l);
    assert.equal(await pg.locator('.takeaway').textContent(),r.summary);
    const [download]=await Promise.all([pg.waitForEvent('download'),act('export')]);
    const csv=fs.readFileSync(await download.path(),'utf8').replace(/^\uFEFF/,'');
    assert.equal(csv,lab.csv([r.table.headers,...r.table.rows],l==='fi'?';':',',l==='fi'),s.id+' exported rows');
    await download.delete();await act('revert');
    rows+=r.n;verified++;
   }
   if(s.id%5===0)console.log('Verified through',s.id);
  }
  await act('import');
  await pg.locator('#fileinput').setInputFiles({name:'invalid.xlsx',mimeType:'application/octet-stream',buffer:Buffer.from('bad file')});
  await pg.waitForSelector('#inputError:not([hidden])');
  assert.ok(!await pg.locator('[data-action="apply"]').isEnabled());
  assert.equal(errors.length+network.length,0);
  const rec={verified,rows,errors,network};
  fs.writeFileSync(path.join(__dirname,'results','excel.json'),JSON.stringify(rec,null,2)+'\n');
  console.log(rec);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
