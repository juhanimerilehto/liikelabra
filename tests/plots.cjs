'use strict';
// Capture the same computed SVG as in the local app for the printable dossier.
const lab=require('../'),drawFigure=require('../ui/chart.js');
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'..'),plots=path.join(base,'_work','plots');
async function render(){
 fs.mkdirSync(plots,{recursive:true});
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch({...fs.existsSync(edge)?{executablePath:edge}:{},headless:true,args:['--disable-background-networking']});
 const ctx=await browser.newContext({deviceScaleFactor:2,offline:true,viewport:{width:920,height:980}});
 const page=await ctx.newPage(),out={};
 try{
  for(const s of lab.tools){
   const id=s.id;out[id]={};
   for(const lang of ['fi','en']){
     const r=lab.run(id,lab.exampleCSV(id),{},lang),c=r.chart;
     // Keep a readable chart size on A4. The table in the app always retains all rows.
     let data=c.data;
     if(id===39)data=data.filter(x=>x[1]>0);
     else if(c.type==='bars')data=data.slice(0,7);
     else if(c.type==='range')data=data.slice(0,8);
     const svg=drawFigure({...c,data},lang,720);
     await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block;font-variant-numeric:tabular-nums}</style>'+svg);
     await page.locator('text[data-width]').evaluateAll(nodes=>{for(const n of nodes){let v=n.textContent;while(v.length>4&&n.getComputedTextLength()>+n.dataset.width){v=v.slice(0,-1).trimEnd();n.textContent=v+'…'}}});
     const box=await page.locator('svg').boundingBox();
     await page.locator('svg').screenshot({path:path.join(plots,lang+id+'.png'),animations:'disabled'});
     const {metrics,summary,n,options}=r;
     out[id][lang]={n,options,metrics,summary,figureTitle:c.title,unit:c.unit||'',width:box.width,height:box.height,displayed:data.length,available:c.data.length};
   }
  }
 }finally{await browser.close()}
 fs.writeFileSync(path.join(plots,'plots.json'),JSON.stringify(out,null,1));
 console.log(Object.entries(out).map(([k,r])=>k+'='+Math.round(r.fi.height)).join(' '));
}
render().catch(e=>{console.error(e);process.exitCode=1});
