#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),lab=require('./index.js'),drawFigure=require('./ui/chart.js');
const args=process.argv.slice(2);
const help=[
 'Liikelabra '+lab.version,
 'node cli.cjs list [--en]',
 'node cli.cjs describe NAME [--en]',
 'node cli.cjs run NAME [file.csv|work.json|-|--case N] [--en] [--set key=value] [--format json|csv|estimate|report1|report2|svg|work]',
 'node cli.cjs run '+lab.tools[0].id+' --format work',
 'Use --case 1 for the first alternative with its settings. See describe for details.',
 'Omit the input for the bundled example. The dash reads UTF-8 text from stdin.'
].join('\n');
function fail(msg){throw Error(msg)}
function print(text){process.stdout.write(text)}
function json(x){print(JSON.stringify(x,null,2)+'\n')}
function sourceOf(id,input,options,lang,work=false,caseNumber=null){
 if(caseNumber!==null){
   if(input!=null)fail('Choose a file or --case, not both.');
   const c=lab.caseInput(id,caseNumber);return [c.data,{...c.options,...options},c.source];
 }
 if(typeof input==='string'&&(work||/^\s*\{/.test(input))){
    const job=lab.loadWork(id,input,lang);
    return [job.rows,{...job.options,...options},job.source];
 }
 return [input??lab.exampleCSV(id),options,input==null?'primary':'import'];
}
function main(){
 let [command,...params]=args;if(!command||command==='--help'||command==='help'){print(help+'\n');return}
 if(command==='bridge'){
   const {id,rows,options,lang,caseNumber,save}=JSON.parse(fs.readFileSync(0,'utf8'));
   if(!['en','fi'].includes(lang))fail('Unknown language');
   const [data,settings,origin]=sourceOf(id,rows,options,lang,false,caseNumber);
   if(save)print(lab.saveWork(id,data,settings,lang,origin));else json(lab.run(id,data,settings,lang));return
 }
 const lang=params.includes('--en')?'en':'fi';params=params.filter(x=>x!=='--en');
 if(command==='list'){if(params.length)fail(help);for(const s of lab.tools)print([s.id,s.name,s.key,s.question[+(lang==='en')]].join('\t')+'\n');return}
 const s=lab.describe(params.shift());
 if(command==='describe'){json({...s,study:require('./src/notes.json').notes[s.id],examples:lab.cases(s.id)});return}
 if(command!=='run')fail(help);
 let format='json',path=null,caseNumber=null;const options=Object.create(null);
 while(params.length){
  const k=params.shift();
  if(k==='--format')format=params.shift();
  else if(k==='--case'){if(caseNumber!==null)fail(help);caseNumber=Number(params.shift())}
  else if(k==='--set'){
   const item=params.shift()||'';
   const m=item.match(/^([a-zA-Z]+)=(.+)$/);if(!m)fail(help);options[m[1]]=Number(m[2].replace(',','.'));
  }else if(path!==null||k.startsWith('--'))fail(help);
  else path=k;
 }
 if(path!==null&&caseNumber!==null)fail(help);
 const source=path===null?null:fs.readFileSync(path==='-'?0:path,'utf8');
 const [data,settings,origin]=sourceOf(s.id,source,options,lang,/\.json$/i.test(path||''),caseNumber);
 if(format==='work'){print(lab.saveWork(s.id,data,settings,lang,origin));return}
 const r=lab.run(s.id,data,settings,lang);
 if(format==='json')json(r);
 else if(format==='csv'||format==='estimate'||/^report[1-9]\d*$/.test(format)){
   const a=format==='csv'?r.table:format==='estimate'?r.outlook:r.reports?.[+format.slice(6)-1];
   if(!a)fail('Tälle valinnalle ei ole tällaista taulukkoa. / No such table for this selection.');
   print(lab.csv([a.headers,...a.rows],lang==='fi'?';':',',lang==='fi'));
 }else if(format==='svg')print(drawFigure(r.chart,lang,r.chart.type==='heat'?Math.max(920,r.chart.cues.length*12+118):920)+'\n');
 else fail(help)
}
try{main()}catch(e){process.stderr.write(e.message+'\n');process.exitCode=2}
