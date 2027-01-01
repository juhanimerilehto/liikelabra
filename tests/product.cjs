'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const lab=require('../'),cases=require('../src/cases.json');
const read=f=>fs.readFileSync(path.join(__dirname,'..','examples',f),'utf8');
for(const s of lab.tools){
 const id=s.id;
 test(`${s.name} · examples and work files`,()=>{
  for(const item of [{file:`${id}.csv`,options:{}},...cases[id]]){
   const csv=read(item.file);
   const fields=lab.columns(id);
   const p=lab.parse(csv);
   assert.equal(new Set(lab.guess(id,p.headers,true).filter(n=>n>=0)).size,p.headers.length);
   const original=lab.run(id,csv,item.options);
   const source=item.file===id+'.csv'?'primary':'case'+cases[id].indexOf(item);
   const saved=lab.saveWork(id,csv,item.options,'fi',source);
   const restored=lab.loadWork(id,saved);
   assert.equal(restored.source,source);
   assert.deepEqual(restored.rows,lab.validate(id,csv));
   assert.deepEqual(restored.options,original.options);
   assert.deepEqual(lab.run(id,restored.rows,restored.options),original);
   const other=lab.run(id,csv,item.options,'en');
   assert.equal(other.n,original.n);assert.equal(other.table.rows.length,original.table.rows.length);
   assert.ok(other.summary&&original.summary);
   assert.equal(other.reports?.length,original.reports?.length);
   for(const r of [original,other]){
    for(const table of [r.table,...(r.reports||[]),r.outlook].filter(Boolean)){
      assert.ok(table.headers.length);
      assert.ok(table.rows.every(a=>a.length===table.headers.length));
      assert.ok(table.rows.flat().every(v=>v===null||typeof v==='string'||Number.isFinite(v)));
    }
   }
   const data=JSON.parse(saved);
   for(const change of [{source:'not a valid label'},{source:[]},{format:'invalid'},{version:'0'},{id:id+1},{tool:'x'},{options:{}},{records:[[]]},{columns:[]},{columns:data.columns.concat(['bogus'])},{columns:data.columns.map(_=>'venue')}]){
     assert.throws(()=>lab.loadWork(id,JSON.stringify({...data,...change})));
   }
   for(const bad of ['[]','null','',saved.slice(0,-4),'{','{"version":1}'])assert.throws(()=>lab.loadWork(id,bad));
   assert.ok(fields.length>=s.fields.length);
  }
  const input=lab.example(id).map(v=>({...v,rejectUnmapped:'personal name'}));
  assert.ok(!lab.saveWork(id,input).includes('personal name'));
 });
}
if(lab.tools.some(x=>x.id===38)){
 test('only opposite views of one fixture may be pooled',()=>{
   const base=[{minute:7,own:0},{minute:18,own:1}].map(r=>({...r,fixture:'F',game:'A'}));
   const other=base.map(r=>({...r,game:'B',own:1-r.own}));
   assert.equal(lab.run(38,[...base,...other]).audit.matches,1);
   for(const bad of [base.map(r=>({...r,game:'B'})),other.slice(1),other.map(r=>({...r,minute:r.minute+1})),[...other,...base.map(r=>({...r,game:'C'}))]]){
      assert.throws(()=>lab.run(38,[...base,...bad]),/näkökulmaa|näkökulmiin/);
   }
 });
}
if(lab.tools.length>1){
 test('a self-declared built-in origin is verified against the actual data',()=>{
    const sample=lab.example(21);sample[0].amount+=1;
    const job=lab.saveWork(21,sample,{},'fi','primary');
    assert.equal(JSON.parse(job).source,'import');
    assert.equal(lab.loadWork(21,JSON.stringify({...JSON.parse(job),source:'primary'})).source,'import');
    assert.equal(lab.loadWork(21,JSON.stringify({...JSON.parse(job),source:'case0'})).source,'import');
 });
 test('work files cannot be applied to another method',()=>{
   assert.throws(()=>lab.loadWork(22,lab.saveWork(21,lab.exampleCSV(21))),/eri työkalulla/);
 });
 test('Shortcut is strictly worse on the two-area dataset',()=>{
  let study=cases[36][1];
  const r=lab.run(36,read(study.file),study.options);
  assert.equal(r.audit.gapBest,9);
  assert.equal(r.audit.gapWorst,9);
  assert.equal(r.reports[0].rows[1][3],9);
 });
 test('Optional fields pass through translated mappings',()=>{
   for(const s of lab.tools.filter(x=>x.extras?.length)){
    const c=cases[s.id][0],txt=read(c.file),p=lab.parse(txt);
    const idx=lab.guess(s.id,p.headers,true);
    for(const k of [2,3]){
     const trans=p.headers.map((name,i)=>lab.columns(s.id)[idx.indexOf(i)][k]);
     assert.deepEqual(lab.guess(s.id,trans,true),idx);
    }
   }
 });
}
function caseResult(id,index=0,opts={}){
 const x=cases[id][index];return lab.run(id,read(x.file),{...x.options,...opts})
}
const has=id=>lab.tools.some(x=>x.id===id);
if(has(22)){
 test('Annual mixtures · the Helsinki case distinguishes before and after the weight is known',()=>{
  const s=lab.runCase(22,2).audit.swaps;
  assert.deepEqual(s.plans.map(x=>x.count),[17,17,29,29,36,36]);
  assert.deepEqual(s.timing.map(x=>[x.common,x.after]),[[36,35],[36,35]]);
  for(const plan of s.plans)assert.equal(plan.early+plan.late,plan.count);
  const c=lab.runCase(22,2,{budget:0}).audit.swaps;
  assert.ok(c.plans.every(x=>x.count===29));
  assert.ok(c.timing.every(x=>x.after===x.common));
 });
 test('Annual mixtures · sharp bound even for a strict reversal and two streams',()=>{
  const x='stream,early_n,early_yes,late_n,late_yes\nA,1,0,2,0\nB,3,1,2,1';
  const s=lab.run(22,x,{budget:100}).audit.swaps;
  assert.deepEqual(s.timing.map(x=>[x.common,x.after]),[[2,1],[2,1]]);
  assert.ok(s.timing.some(x=>x.strict&&x.after===1));
  assert.equal(s.timing[1].lowMix.late,1);
  assert.equal(s.timing[1].highMix.early,1);
 });
}
if(has(30)){
 test('Hour uncertainty · the original profile remains available alongside sharp endpoints',()=>{
   const base=lab.run(30,lab.exampleCSV(30)),z=lab.run(30,lab.exampleCSV(30),{drift:10});
   assert.equal(base.reports.length,1);assert.equal(base.audit.drift,undefined);
   assert.equal(z.audit.flow,base.audit.flow);assert.equal(z.reports.length,3);
   const v=z.audit.drift;
   assert.ok(Math.abs(v.low.value-94.40965946467257)<1e-8);
   assert.ok(Math.abs(v.high.value-97.4977378743974)<1e-8);
   assert.equal(v.critical,5.24);
   for(const p of [v.low,v.high]){
    const rows=p.ref.map((v,i)=>[i,v,p.obs[i]].join(','));
    const r=lab.run(30,['hour,reference,observed',...rows].join('\n'));
    assert.ok(Math.abs(r.audit.flow-p.value)<1e-7);
   }
 });
 test('Hour uncertainty · extremes of a line and a circle',()=>{
   const x='hour,reference,observed\n0,1,1\n1,1,1';
   const a=lab.run(30,x,{window:0,drift:100}).audit.drift;
   assert.equal(a.low.value,0);assert.equal(a.high.value,100);
   const b=lab.runCase(30,1,{window:12,drift:100}).audit.drift;
   assert.ok(Math.abs(b.low.value-100)<1e-8);
   assert.equal(b.critical,100);
 });
 test('Hour uncertainty · load the prior two-option work file and reject malformed files',()=>{
   const w=JSON.parse(lab.saveWork(30,lab.exampleCSV(30),{window:3,wrap:1}));
   delete w.options.drift;
   assert.deepEqual({...lab.loadWork(30,JSON.stringify(w)).options},{window:3,wrap:1,drift:0});
   delete w.options.wrap;
   assert.throws(()=>lab.loadWork(30,JSON.stringify(w)));
 });
}
if(has(25)){
 test('calendar matching never reuses a day and never equates missing records with closures',()=>{
   const r=caseResult(25),rows=r.reports[1].rows;
   assert.equal(r.audit.matched.n,10);assert.equal(new Set(rows.flatMap(r=>r.slice(0,2))).size,20);
   for(const a of rows){assert(a[2]>=r.options.breakDays&&a[3]<r.options.breakDays&&a[4]%7===0&&a[4]<=56)}
   const city=caseResult(25,1);
   assert(city.audit.counts);assert(city.audit.incomplete>0);assert.equal(city.audit.matched.n,0)
 });
}
if(has(26)){
 test('Kenttäkato · exact contact, unreachable pair and a cluster covering a disk',()=>{
   const r=(v,options={})=>lab.run(26,[{id:'H',x:0,y:0,kind:'home',people:17},...v.map(([x,y],j)=>({id:String(j),x,y,kind:'site',people:0}))],options,'en');
   const tie=r([[-1.5,0],[2.5,0]],{error:.5});
   assert.equal(tie.audit.geometry.bestHigh,17);
   assert.equal(tie.audit.geometry.bestLow,0);
   const no=r([[-1.5,0],[2.50000000001,0]],{error:.51});
   assert.equal(no.audit.upper,17);assert.equal(no.audit.geometry.bestHigh,0);
   assert.equal(no.audit.geometry.possiblePairs,0);
   assert.ok(!no.reports.some(x=>x.title==='Pairs to review'));
   const centres=[[0,0],...Array.from({length:12},(_,j)=>[.5*Math.cos(Math.PI*j/6),.5*Math.sin(Math.PI*j/6)])];
   const q=r(centres,{radius:1,error:1,cluster:400});
   assert.equal(q.audit.lower,0);assert.equal(q.audit.geometry.bestLow,17);
   assert.equal(q.audit.geometry.lists[0].regret,0);
 });
 test('Kenttäkato · best one, two or three on the built-in map',()=>{
   const d=lab.run(26,lab.exampleCSV(26)).audit.geometry;
   assert.deepEqual(d.lists.map(z=>z.regret),[4413,2872,2040]);
   assert.deepEqual(d.byCentre.map(z=>z.regret),[4563,4563,4563]);
   assert.equal(d.eliminated,705);assert.ok(d.exact);
 });
}
if(has(29)){
 test('Maksuaukko · tight two-question bound, same or different second calls',()=>{
   const a='id,x,y,people,kind,free\nA,0,0,100,home,\nB,7,0,50,home,\ni,0,1,0,site,unknown\nj,7,1,0,site,unknown\nk,1,0,0,site,unknown';
   const q=lab.run(29,a,{expected:1}).audit.dependence;
   assert.equal(q.robust.lower,125);assert.equal(q.independent.mean,125);
   assert.equal(q.fixedRobust.lower,100);assert.equal(q.fixed.mean,100);
   assert.equal(q.factorLimit,1.25);
   assert.equal(lab.run(29,a,{}).audit.dependence.factorLimit,null);
   assert.equal(lab.run(29,a,{audits:1}).audit.dependence,undefined);
   const fixed=lab.run(29,a.split('\n').filter(l=>!l.startsWith('j,')).join('\n'),{expected:1}).audit.dependence;
   for(const p of [fixed.independent,fixed.robust]){assert.equal(p.lower,100);assert.equal(p.upper,100)}
 });
 test('Maksuaukko · dependence limits stay distinct from pathwise guarantee',()=>{
   const q=lab.run(29,lab.exampleCSV(29)).audit.dependence;
   assert.deepEqual([q.independent.minimum,q.independent.lower,q.independent.mean,q.independent.upper],[2945,3455.5,3564,3672.5]);
   assert.equal(q.fixedRobust.minimum,2945);
 });
}
if(has(36)){
 test('worst shortcut loss has separate ceilings for unique and tied choices',()=>{
   const area=(a,b,c,i=1)=>({area:String(i),below_hour:a,short_sleep:b,lonely:c});
   const tie=lab.run(36,[area(50,75,75)]);
   assert.deepEqual(tie.audit.widths,[50,27,27]);
   assert.equal(tie.audit.regretLimit,23);
   assert.equal(tie.audit.uniqueRegretLimit,0);
   assert.match(tie.reports.at(-1).description,/0–23/);
   const strict=lab.run(36,[area(50,75.999,74.001),area(52,50,50,2)],{},'en');
   assert.equal(strict.audit.uniqueRegretLimit,12);
   assert.equal(strict.audit.regretLimit,23);
   assert.ok(Math.abs(strict.audit.gapBest-11.9995)<1e-8);
   assert.match(strict.reports.at(-1).description,/12 percentage points/);
   const uncertain=lab.run(36,[area(50,75,75)],{marginal:.5});
   assert.equal(uncertain.audit.uniqueRegretLimit,null);
   assert.equal(uncertain.audit.regretLimit,null);
   assert.doesNotMatch(uncertain.reports.at(-1).description,/teoreettinen/i);
   const noInfo=lab.run(36,[area(50,75,75)],{rounding:25});
   assert.equal(noInfo.audit.regretLimit,0);
 });
 test('one common question for the sixteen held-out survey groups',()=>{
   const all=caseResult(36,2);
   assert.equal(all.n,16);assert.equal(all.audit.choice,1);
   assert(Math.abs(all.audit.best-24.650948134)<1e-6);
 });
   const plot=require('../ui/chart.js');
   for(const width of [284,495,980]){
    const chart=lab.runCase(36,2).chart;
    for(const lang of ['fi','en']){
     const svg=plot(chart,lang,width);
     for(const num of ['19.5','28.5','32.5'])assert.ok(svg.includes('>'+(lang==='fi'?num.replace('.',','):num)+'</text>'));
    }
   }
 test('joint rounding bounds are distinct from choosing a separate question per grade',()=>{
   const r=caseResult(36);
   assert(Math.abs(r.audit.knownWidth-23.175088775)<1e-7);
   const v=lab.run(36,lab.exampleCSV(36),{marginal:0.5});
   assert(Math.abs(v.audit.avgWidth-41.02631578947)<1e-6);
   const x={area:'region',below_hour:90,short_sleep:80,lonely:20,ab:15};
   assert.throws(()=>lab.run(36,[x],{marginal:1,rounding:1}),/Mahdoton/);
 });
}
if(has(39)){
 test('a threshold may empty the entire queue without altering either detector',()=>{
   const base=caseResult(39),one=caseResult(39,0,{reviewMin:30});
   assert.equal(base.audit.review.chosen.length,8);
   assert.equal(one.audit.review.chosen.length,6);
   assert.deepEqual(one.audit.learned,base.audit.learned);
   assert.deepEqual(one.audit.rule,base.audit.rule);
   const empty=caseResult(39,0,{reviewMin:100});
   assert.equal(empty.reports.at(-1).rows.length,0);
   assert.equal(empty.audit.review.total,0);
   assert.equal(caseResult(39,1).audit.review.chosen.length,4);
   assert.throws(()=>caseResult(39,1,{reviewMin:101}));
 });

 test('manual queue respects a global budget and never reuses a leg',()=>{
   for(const review of [1,8,24,40]){
     const q=caseResult(39,0,{review}).reports.at(-1).rows;
     assert.equal(q.length,review);
     const used=new Set(q.flatMap(([,who,i])=>[who+'-'+i,who+'-'+(+i+1)]));
     assert.equal(used.size,2*q.length);
   }
 });
}
if(has(40)){
 test('shared clock errors are applied once per cue only to the external reference',()=>{
    const c=lab.caseInput(40,2),data=lab.validate(40,c.data);
    const alt=caseResult(40,1),base=caseResult(40);
    assert.deepEqual(alt.audit.shared,base.audit.shared);
    const strip=data.map(({clock_ms,...v})=>v),raw=lab.run(40,strip,c.options);
    assert.deepEqual(raw.audit.shared.groups.map(r=>r.start),[12,20]);
    const one=data.map(r=>r.skater==='L01'?r:{...r,clock_ms:null});
    assert.deepEqual(lab.run(40,one,c.options).audit.shared,alt.audit.shared);
    assert.deepEqual(lab.run(40,data).table.rows,lab.run(40,strip).table.rows);
    const saved=lab.saveWork(40,one,c.options);
    const got=lab.loadWork(40,saved);
    assert.deepEqual(lab.run(40,got.rows,got.options).audit.shared,base.audit.shared);
    const bad=structuredClone(data);bad[0].clock_ms=10;
    assert.throws(()=>lab.run(40,bad,c.options),/kellovirheen/);
    const hole=one.map(r=>r.cue===1?{...r,clock_ms:null}:r);
    assert.throws(()=>lab.run(40,hole,c.options,'en'),/shared clock error/);
 });

 test('joint timing result requires an external clock and interval mode',()=>{
   const r=caseResult(40);
   assert.deepEqual(r.reports.at(-2).rows[0].slice(1,5),[12,16,175,8]);
   assert.equal(r.reports.at(-1).rows.length,40);
   for(const opt of [{external:0},{episodes:0}]){
     const x=caseResult(40,0,opt);assert(!x.audit.shared);
   }
 });
}
test('pasted or saved TSV keeps an empty final field on the last row',()=>{
 const text='area\tyear\tvalue\r\nEast\t2021\t5\r\nEast\t2023\t';
 for(const x of [text,text+'\r\n',text+'\n\n']){
   assert.deepEqual(lab.parse(x).records[1],['East','2023','']);
 }
});
test('alternate inputs, suggested tool and installed API agree for all supplied templates',()=>{
  let n=0;
  for(const s of lab.tools){
   for(const e of [{number:0},...lab.cases(s.id)]){
    const c=e.number?lab.caseInput(s.id,e.number):{data:lab.exampleCSV(s.id),options:{}};
    const [top]=lab.suggest(c.data);assert.equal(top.id,s.id);assert(top.complete);
    if(e.number)assert.deepEqual(lab.runCase(s.key,e.number,{},'en'),lab.run(s.name,c.data,c.options,'en'));
    n++;
   }
   for(const number of [0,-1,'1',12,.5])assert.throws(()=>lab.caseInput(s.id,number));
  }
  if(lab.tools.length===20)assert.equal(n,47);
  assert.deepEqual(lab.suggest('unknown,b\nx,1\n'),[]);
});



