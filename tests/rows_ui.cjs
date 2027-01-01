'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),qa=path.join(root,'_work/qa');
const lab=require('../'),edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
async function main(){
 const browser=await chromium.launch({executablePath:edge,headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({offline:true,viewport:{width:1250,height:840}});
 const p=await ctx.newPage(),error=[],out={mobile:0,desktop:0,sorts:0,pages:0,searches:0,downloads:0,issues:error};
 p.setDefaultTimeout(7500);
 p.on('pageerror',e=>error.push(e.message));
 ctx.on('request',r=>{if(/^https?:/.test(r.url()))error.push(r.url())});
 const action=k=>p.locator('[data-action="'+k+'"]').first().click();
 const fmt=(v,lang)=>typeof v==='number'?v.toLocaleString(lang==='fi'?'fi-FI':'en-GB',{maximumFractionDigits:5}):String(v??'–');
 const mode=async k=>{await p.locator(`button[data-action="tableStyle"][data-arg="${k}"]`).click();assert.ok(await p.locator(`button[data-action="tableStyle"][data-arg="${k}"]:focus`).count())};
 async function download(lang,table,rows){
   const [f]=await Promise.all([p.waitForEvent('download'),action('tableCSV')]);
   assert.equal(fs.readFileSync(await f.path(),'utf8').replace(/^\uFEFF/,''),lab.csv([table.headers,...rows],lang==='fi'?';':',',lang==='fi'));
   out.downloads++;
 }
 async function checkRows(tab,rows,lang,id,offset=0){
   const vals=await p.locator('.resultEntry').evaluateAll(nodes=>nodes.map(el=>({
       title:el.querySelector('h3 span').textContent,
       cols:Array.from(el.querySelectorAll('dt'),e=>e.textContent),
       cells:Array.from(el.querySelectorAll('dd'),e=>e.textContent)
   })));
   assert.equal(vals.length,Math.min(rows.length-offset,10));
   for(const [j,z]of vals.entries()){
      const row=rows[offset+j];
      assert.equal(z.title,tab.headers[0]+' · '+fmt(row[0],lang));
      assert.deepEqual(z.cols,tab.headers.slice(1));
      assert.deepEqual(z.cells,row.slice(1).map(w=>w==null||w===''?'–':fmt(w,lang)));
   }
   const overflow=await p.evaluate(()=>[document.body,...document.querySelectorAll('#table,.resultRows,.resultEntry,.resultEntry dd,.resultEntry dt,.viewBar,.rowOrder,.pager,.resultEntry h3,.resultEntry h3 span')].filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.nodeName,e.className,e.scrollWidth,e.clientWidth]));
   assert.deepEqual(overflow,[],String(id)+' '+lang+' '+JSON.stringify(overflow));
 }
 try{
  for(const s of lab.tools){
   for(const [lang,width]of [['fi',320],['en',1080]]){
    const id=s.id;
    const url=pathToFileURL(path.join(root,'jakelu/Liikelabra.html')).href+'#'+id;
    await p.setViewportSize({width,height:800});
    await p.goto(url);await p.reload();
    await p.locator('button[lang='+lang+']').click();
    await p.locator('#tabular summary').click();
    const tab=lab.run(id,lab.exampleCSV(id),{},lang).table;
    let x=tab.rows,idx=tab.headers.findIndex((v,j)=>x.every(r=>typeof r[j]==='number'));
    if(idx<0)idx=0;
    if(width>740){
      assert.ok(await p.locator('.tablewrap').isVisible());out.desktop++;
      await mode('rows');
    }else{
      assert.ok(await p.locator('.resultRows').isVisible());out.mobile++;
    }
    await checkRows(tab,x,lang,id);
    await p.locator('#sortField').selectOption({value:String(idx)});
    const cmp=(a,b)=>{let x=a[idx],y=b[idx];return x===y?0:x==null?1:y==null?-1:typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),lang,{numeric:true})};
    await checkRows(tab,[...x].sort(cmp),lang,id);
    assert.ok(await p.locator('#sortField:focus').count());out.sorts++;
    await action('reverseRows');
    const desc=[...x].sort((a,b)=>cmp(b,a));
    await checkRows(tab,desc,lang,id);out.sorts++;
    await download(lang,tab,desc);
    const input=p.locator('#rowFilter');
    await input.fill('not-found___5262');
    assert.equal(await p.locator('#rowCount').textContent(),'0');
    assert.equal(await p.locator('.resultEntry').count(),0);
    assert.ok(await p.locator('[data-action="tableCSV"]').isDisabled());
    await input.fill('');out.searches++;
    if(x.length>10){
      await p.locator('[data-arg="1"][data-action="page"]').click();
      await checkRows(tab,desc,lang,id,10);out.pages++;
    }
    await mode('grid');
    assert.equal(await p.locator('.tablewrap th[aria-sort="descending"]').count(),1);
    await download(lang,tab,desc);
    await mode('rows');
    await checkRows(tab,desc,lang,id,x.length>10?10:0);
   }
   if(s.id%5===0)console.log('PASS through',s.id)
  }
  assert.equal(out.mobile,20);assert.equal(out.desktop,20);assert.equal(out.sorts,80);assert.equal(out.downloads,80);
  assert.deepEqual(error,[]);
  fs.writeFileSync(path.join(root,'tests/results/rows-ui.json'),JSON.stringify(out,null,2)+'\n');
  console.log(out)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
