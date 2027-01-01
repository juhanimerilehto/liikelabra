'use strict';
// A test-only bridge. Each line contains a JSON job and returns one line.
const lab=require('../'),readline=require('node:readline'),fs=require('node:fs');
const labFeatures=lab.tools.some(s=>s.id===39)&&require('../src/core.js')(require('../src/specs.json'),{39:require('../src/methods/39.js')},{},{39:{training:true}});
const labTiming=lab.tools.some(s=>s.id===40)&&require('../src/core.js')(require('../src/specs.json'),{40:require('../src/methods/40.js')},{},{40:{training:true}});
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
rl.on('line',line=>{
 try{
  const {id,rows,opts,keep,station}=JSON.parse(line);
  const a=rows??(station?fs.readFileSync(__dirname+'/other/station'+Number(station)+'.csv','utf8'):lab.exampleCSV(id));
  const result=(keep?.includes('features')?labFeatures:keep?.includes('bothScores')?labTiming:lab).run(id,a,opts,'en');
  if(keep?.includes('features'))result.features=result.audit.features;
  const data=keep?Object.fromEntries(keep.map(k=>[k,result[k]])):result.audit;
  process.stdout.write(JSON.stringify(data)+'\n');
 }catch(e){process.stdout.write(JSON.stringify({err:e.message})+'\n')}
});
