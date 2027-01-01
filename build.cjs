'use strict';
// Rebuild both the suite and the per-method applications with Node alone.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),base=__dirname;
const lab=require('./index'),specs=require('./src/specs.json'),{notes,sources}=require('./src/notes.json'),literature=require('./src/literature.json');
const read=f=>fs.readFileSync(path.join(base,f),'utf8').replace(/\r\n/g,'\n');
const asset=f=>fs.readFileSync(path.join(base,f)).toString('base64');
const appPath=path.join(base,'jakelu'),singles=path.join(base,'tyokalut');
for(const dir of [appPath,singles])fs.mkdirSync(dir,{recursive:true});
const asJSON=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const moduleWrap=f=>'(()=>{const module={exports:{}};\n'+read(f)+'\nreturn module.exports})()';
const style=read('ui/styles.css'),js=read('ui/app.js');
const cover=specs.tools.length>1?'data:image/webp;base64,'+asset('src/maisema.webp'):null;
const figures={};
for(const entry of lab.tools){
 const c=lab.run(entry.id,lab.exampleCSV(entry.id)).chart;
 let data=c.data;
 if(c.type==='map'){
   // Compact thumbnail: non-empty residents per category across easting bands.
   const min=Math.min(...data.map(x=>x[0])),max=Math.max(...data.map(x=>x[0]));
   const bins=Array.from({length:26},(_,i)=>[i,0,0]);
   for(const [x,y,p,j] of data){const b=bins[Math.floor(25*(x-min)/(max-min||1))];b[1]+=p;if(j===2)b[2]+=p}
   figures[entry.id]={...c,type:'line',title:entry.name,labels:['Σ','+'],data:bins};continue;
 }
 figures[entry.id]=c;
}
function build(entries,filename){
 const all=entries.length>1,ids=entries.map(e=>e.id);
 const x={...specs,tools:entries},subset=ob=>Object.fromEntries(ids.map(i=>[i,ob[i]]));
 const cases=Object.fromEntries(ids.map(i=>[i,require('./src/cases.json')[i].map(item=>({...item,csv:read('examples/'+item.file)}))]));
 const usedSources=new Set(ids.flatMap(i=>notes[i].sources));
 const appConfig={cases,sources:Object.fromEntries(Object.entries(sources).filter(([k])=>usedSources.has(k))),notes:subset(notes),literature:literature.filter(r=>ids.includes(r.id)),figures:all?figures:{},cover:all?cover:null,license:read('LICENSE'),scenarios:subset(require('./src/scenarios.json'))};
 const code=["'use strict';", '(()=>{','const config='+asJSON(appConfig)+';',
   'const makeLab='+moduleWrap('src/core.js')+';',
   'const drawFigure='+moduleWrap('ui/chart.js')+';',
   'const openExcel='+moduleWrap('ui/excel.js')+';',
   'const solvers={'+ids.map(i=>i+':'+moduleWrap('src/methods/'+i+'.js')).join(',\n')+'};',
   'const lab=makeLab('+asJSON(x)+',solvers,'+asJSON(Object.fromEntries(ids.map(i=>[i,lab.exampleCSV(i)])))+','+asJSON(ids.includes(39)?{39:require('./src/rank39.json')}:{})+',(id,j)=>config.cases[id]?.[j]?.csv);',
   js,'})();'].join('\n');
 if(/<\/script/i.test(code))throw new Error('Unescaped script terminator');
 const hash=crypto.createHash('sha256').update(code).digest('base64');
 const html='<!doctype html>\n<html lang="fi"><head><meta charset="utf-8">'+
 '<meta name="viewport" content="width=device-width, initial-scale=1">'+
 '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-'+hash+'\'; style-src \'unsafe-inline\'; img-src data: blob:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">'+
 '<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#11034a">'+
 '<link rel="icon" href="data:,"><title>Liikelabra · '+(all?'21–40':entries[0].name)+'</title><style>'+style+'</style></head>'+
 '<body><a class="skip" href="#content">Siirry sisältöön / Skip to main content</a><header id="head"></header><main id="content" tabindex="-1"></main>'+
 '<footer id="foot"></footer><dialog id="dialog" aria-labelledby="modalHeading"></dialog><div class="tooltip" id="tip" hidden></div><div role="status" id="toast" hidden></div>'+
 '<noscript>Ota JavaScript käyttöön paikallista laskentaa varten. Enable JavaScript for local analysis.</noscript><script>'+code+'</script></body></html>\n';
 fs.writeFileSync(filename,html);
}
if(specs.tools.length>1)build(specs.tools,path.join(appPath,'Liikelabra.html'));
for(const entry of specs.tools)build([entry],path.join(singles,entry.id+'-'+entry.key+'.html'));
console.log((specs.tools.length>1?'Liikelabra.html + ':'')+specs.tools.length+' independent HTML tools');
