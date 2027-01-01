'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const lab=require('../'),draw=require('../ui/chart'),{notes,sources}=require('../src/notes.json'),lit=require('../src/literature.json');
const eq=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
test('The catalogue and literature cover 20 separate questions',()=>{
 assert.deepEqual(lab.tools.map(x=>x.id),Array.from({length:20},(_,j)=>j+21));
 assert.equal(new Set(lab.tools.map(x=>x.key)).size,20);
 for(const s of lab.tools){
   assert.ok(notes[s.id].sources.every(k=>sources[k]));
   assert.ok(lit.some(r=>r.id===s.id&&r.url.startsWith('https://')));
   for(const k of ['known','proposal','pilot','test','schema'])assert.ok(notes[s.id][k].every(text=>text.length>20));
 }
});
function clean(x){
 if(typeof x==='number')assert.ok(Number.isFinite(x));
 if(typeof x==='object'&&x)for(const y of Object.values(x))clean(y)
}
for(const s of lab.tools){
 const id=s.id;
 test(id+' · '+s.name+' · Finnish & English, CSV round trips, immutable rows and plots',()=>{
   assert.equal(lab.describe(s.key),s);assert.equal(lab.describe(s.name),s);
   const raw=lab.example(id),copy=JSON.stringify(raw);
   const a=lab.run(id,raw),b=lab.run(id,lab.exampleCSV(id),{},'en');
   assert.equal(JSON.stringify(raw),copy);assert.deepEqual(a.audit,b.audit);
   assert.equal(a.metrics.length,3);assert.ok(a.summary&&a.summary!==b.summary);clean(a);
   assert.ok(a.table.rows.length&&a.table.rows.every(r=>r.length===a.table.headers.length));
   for(const lang of ['fi','en']){
     const typed=lab.validate(id,raw,lang),header=s.fields.map(r=>r[lang==='fi'?2:3]);
     const sep=lang==='fi'?';':',';
     const text=lab.csv([header,...typed.map(r=>s.fields.map(([k])=>r[k]))],sep,lang==='fi');
     assert.deepEqual(lab.validate(id,text,lang),typed);
     for(const w of [310,590,970])assert.doesNotMatch(draw((lang==='fi'?a:b).chart,lang,w),/NaN|undefined|<script|Infinity/);
   }
   for(const p of s.params)assert.throws(()=>lab.run(id,raw,{[p.key]:p.max+1}));
   assert.throws(()=>lab.run(id,raw,{missing:1}));assert.throws(()=>lab.run(id,[]));
   const bad={...raw[0]};bad[s.fields.find(f=>!f[1].endsWith('?'))[0]]='';
   assert.throws(()=>lab.run(id,[bad]));
 });
}
test('CSV accepts an explicit tab delimiter, Finnish decimals, quoted commas, BOM and apostrophes',()=>{
 const s='\uFEFFsep=;\r\nsaajatunnus;avustuslaji;myönnetty summa\r\n"K01";"a;b""c";"1 245,12"\r\n';
 assert.deepEqual(lab.validate(21,s),[{org:'K01',stream:'a;b"c',amount:1245.12}]);
 assert.ok(lab.csv([['=x','@fun',' -stop',-1]]).startsWith("'=x,'@fun,' -stop,-1"));
 assert.equal(lab.parse('id\tu\nabc\t12\n').records[0][1],'12');
 for(const bad of ['one column','a,b\na,b,c','x,X\n1,2','x,y\n1,"2','x,z\n1,"5"z','x,z\n1,\u0000'])assert.throws(()=>lab.parse(bad));
 assert.throws(()=>lab.validate(21,'org,stream,amount\nx,y,1e99'));
 assert.throws(()=>lab.validate(37,'day,team,opponent,venue,margin\n2023-02-29,t,o,a,1'));
 const m=lab.parse('a;b;c\nx;z;1');assert.throws(()=>lab.fromParsed(21,m,[0,0,2]));
 assert.deepEqual(lab.fromParsed(21,m,[1,0,2]),[{org:'z',stream:'x',amount:'1'}]);
});
test('Boundary ties, total-variation protection and venue types',()=>{
 const t=lab.run(21,[{org:'X',stream:'A',amount:1},{org:'Y',stream:'B',amount:1}],{cut:20,loss:20});
 assert.equal(t.audit.worst,2);assert.equal(t.audit.best,1);
 assert.equal(lab.run(22,lab.example(22)).audit.flip,null);
 eq(lab.run(22,lab.example(22),{protect:0}).audit.flip,16.6583705886);
 assert.throws(()=>lab.run(26,[{id:'home',kind:'home',x:1,y:1,people:0}]));
});
test('Boundaries for uncertain paid fields, opposing times and location aggregation',()=>{
 const a=lab.example(29).map(r=>r.kind==='site'?{...r,free:'no'}:r);
 assert.equal(lab.run(29,a).audit.guarantee,0);
 const b=lab.run(26,lab.example(26),{cluster:150});assert.equal(b.audit.pairLoss,2914);
 assert.ok(b.table.rows[0][0].includes(' / '));
 let noGap=lab.run(25,lab.example(25),{gapWeight:0});
 eq(noGap.audit.mae,noGap.audit.noGap);
 assert.ok(lab.run(25,lab.example(25),{next:5}).outlook.rows[0][1]>=4);
});
test('Forecast control, trace lag ablation and sample invariance',()=>{
 let r=lab.run(34,lab.example(34));assert.equal(r.outlook.rows.length,192);
 assert.ok(r.outlook.rows.every(z=>z[1]===2024&&z[2]===2027&&z.slice(3).every(v=>v>=0&&v<=100)));
 const changed=lab.example(34).map(row=>+row.year>2024?{...row,grade8:0,grade5:100}:row);
 assert.deepEqual(lab.run(34,changed).outlook,r.outlook);
 r=lab.run(31,lab.example(31));assert.ok(r.audit.lag.mae<r.audit.mae);
});
test('All-or-none survey margins, no feasible pairs, missing cue and constant pace',()=>{
 for(const z of [0,100]){
   const a=lab.run(36,[{area:'a',below_hour:z,short_sleep:z,lonely:z}]);
   assert.equal(a.audit.avgWidth,0);assert.equal(a.audit.best,0);
 }
 const w=lab.example(37);assert.throws(()=>lab.run(37,[w[0],w[0]]));
 assert.throws(()=>lab.run(38,[{game:'a',minute:3,own:1}]));
 assert.throws(()=>lab.run(39,lab.example(39).slice(1)));
 const h=lab.example(40).filter(x=>!(x.skater==='L02'&&x.cue==='13'));
 assert.ok(!lab.run(40,h).audit.found.some(([p])=>p==='L02'));
});
test('The default municipal interval makes no cap assumption and the tighter scenario is flagged',()=>{
 const sample=lab.example(35),q=lab.run(35,sample),test=lab.run(35,sample,{step:10});
 assert.ok(q.audit.lower<0&&q.audit.upper>0);assert.equal(q.audit.exceeded,0);
 assert.ok(test.audit.lower>0);assert.equal(test.audit.exceeded,30);assert.equal(test.audit.exceptions,6);
 assert.ok(test.summary.includes('30/241'));
 const football=lab.example(37),orig=lab.run(37,football);
 const converted=football.map(r=>({...r,venue:({H:'koti',A:'away',N:'N'})[r.venue]}));
 assert.deepEqual(lab.run(37,converted).audit,orig.audit);
 assert.throws(()=>lab.validate(37,[{...football[0],venue:'?'}]));
 assert.ok(orig.summary.includes('22,5 %'));
});
test('Finnish second-region files fit, and every method has a bilingual evidence statement',()=>{
 const cases=fs.readFileSync(path.join(__dirname,'other/city91.csv'),'utf8');
 assert.equal(lab.run(26,cases).audit.clusters,379);
 for(const s of lab.tools)assert.ok(notes[s.id].verdict.length===2&&notes[s.id].verdict.every(v=>v.length>25));
});
test('The command-line wrapper runs outside the package root',()=>{
 const exec=args=>cp.execFileSync(process.execPath,[path.join(__dirname,'..','cli.cjs'),...args],{cwd:__dirname,encoding:'utf8'});
 assert.equal(exec(['list']).trim().split('\n').length,20);
 assert.equal(JSON.parse(exec(['run','tukilovi','--set','cut=10','--en'])).audit.worst,122);
 assert.equal(lab.parse(exec(['run','34','--format','estimate'])).records.length,192);
});
test('Grant extrema expose their stability to changes in the allocation',()=>{
 const r=lab.run(21,lab.example(21));
 eq(r.audit.spanEUR,20.0924080665);eq(r.audit.intervalEUR[0],24700);
 const tied=lab.run(21,[{org:'X',stream:'A',amount:1},{org:'Y',stream:'B',amount:1}],{cut:20,loss:20});
 eq(tied.audit.spanEUR,0);eq(tied.audit.intervalEUR[0],.2);
 const whole=lab.run(21,[{org:'X',stream:'A',amount:1},{org:'X',stream:'B',amount:1}],{cut:20,loss:20});
 eq(whole.audit.spanEUR,.4);
 const p=lab.run(34,lab.example(34));
 eq(p.audit.fixed,6.566493055555555);assert.ok(p.audit.fixed<p.audit.mae);
});
test('A polygon cover increases certified access and returns route witnesses for each tile',()=>{
 const rows=lab.example(28),base=lab.run(28,rows),r=lab.run(28,rows,{sectors:1});
 assert.equal(r.audit.certain,145212);assert.equal(r.audit.maybe,base.audit.maybe);
 assert.equal(r.audit.fixedExtra,1793);assert.equal(r.audit.switchExtra,840);
 assert.equal(r.certificates.proofs.length,6);
 assert.ok(r.certificates.proofs.every(p=>p.constant?.length===2||p.outer.length+p.inner.length===48));
 const toy=[{kind:'home',id:'H',x:0,y:0,people:1}];
 for(let i=0;i<4;i++)for(let kind of ['swim','gym']){
   toy.push({id:kind+i,kind,x:.6*Math.cos(Math.PI*i/2),y:.6*Math.sin(Math.PI*i/2),people:0});
 }
 const exact=lab.run(28,toy,{sectors:1,loop:1.5,error:.71});
 assert.equal(exact.audit.switchExtra,1);assert.equal(exact.audit.certain,1);
 assert.equal(lab.run(28,toy,{loop:1.5,error:.71}).audit.certain,0);
 assert.equal(lab.run(28,toy,{sectors:1,error:0}).certificates.proofs.length,0);
});
test('Inverse survey design distinguishes impossible targets, exact data and positive error margins',()=>{
 const data=lab.example(36),r=lab.run(36,data);
 eq(r.audit.targetMax,8.171052631578947);assert.deepEqual(r.audit.targetChoice,[2]);
 assert.match(r.summary,/±8,17/);
 assert.equal(lab.run(36,data,{goal:45}).audit.targetMax,null);
 const exact=[{area:'only',below_hour:25,short_sleep:25,lonely:25}];
 const a=lab.run(36,exact,{rounding:0,goal:12.5});
 eq(a.audit.avgWidth-a.audit.best,12.5);eq(a.audit.targetMax,0);
 assert.deepEqual(a.audit.targetChoice,[0,1,2]);
 assert.deepEqual(r.audit,lab.run(36,data,{rounding:1,goal:10},'en').audit);
 const s=lab.run(36,data,{goal:1});
 assert.ok(s.audit.targetMax>8.17);
});
test('Selected endpoint settings remain finite or return a descriptive domain error',()=>{
 for(const s of lab.tools)for(const p of s.params)for(const x of [p.min,p.max]){
  try{clean(lab.run(s.id,lab.example(s.id),{[p.key]:x},'en'))}
  catch(e){assert.ok([21,26,32,37,38].includes(s.id)&&!/undefined|NaN|RangeError|TypeError/.test(e.toString()),s.key+' '+e)}
 }
});
