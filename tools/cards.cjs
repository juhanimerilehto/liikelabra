'use strict';
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'..'),lab=require('../');
const {sources,notes}=require('../src/notes.json'),lit=require('../src/literature.json'),scenarios=require('../src/scenarios.json'),cases=require('../src/cases.json');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const mkdir=p=>fs.mkdirSync(p,{recursive:true});
const write=(at,file,x)=>{mkdir(at);fs.writeFileSync(path.join(at,file),x.trim()+'\n','utf8')};
const clean=x=>String(x).replace(/\|/g,'\\|').replace(/\n/g,' ');
const demo=new Map();
function result(id,index,k){
 const key=id+'-'+index+'-'+k;if(demo.has(key))return demo.get(key);
 const e=index?cases[id][index-1]:{file:id+'.csv',options:{}};
 const r=lab.run(id,read('examples/'+e.file),e.options,k?'en':'fi');
 demo.set(key,r);return r
}
const units={
 s:['teksti','text'],n:['0, 1, 2…','0, 1, 2…'],'n+':['1, 2, 3…','1, 2, 3…'],int:['kokonaisluku ±1 000','integer ±1,000'],bin:['0 / 1','0 / 1'],date:['VVVV-KK-PP','YYYY-MM-DD'],goal:['1–90','1–90'],hour:['0–23','0–23'],minute:['0–1439 tai TT:MM','0–1439 or HH:MM'],year:['vuosi','year'],pct:['0–100','0–100'],km:['km','km'],temp:['°C','°C'],pos:['> 0','> 0'],u:['≥ 0','≥ 0']
};
const named=(s,k)=>s[k];
function sourceLink(key){
 const {name,url,license}=sources[key];
 const label=url?`[${name}](${url})`:name;
 return label+' · '+(license||'[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)')
}
function card(s,k){
 const l=x=>named(x,k),t=(fi,en)=>k?en:fi,id=s.id,n=notes[id],prefix='../',h='###';
 const fmt=(v,d=4)=>typeof v==='number'?v.toLocaleString(k?'en-GB':'fi-FI',{maximumFractionDigits:d}):v;
 const lines=[];
 const p=x=>lines.push(x);
 const table=(headers,rows)=>p('| '+headers.join(' | ')+' |\n|'+headers.map(()=>'---').join('|')+'|\n'+rows.map(a=>'| '+a.map(clean).join(' | ')+' |').join('\n'));
 p(`## ${id} · ${s.name}\n\n**${l(s.question)}** ${l(n.action)}\n\n[${t('Avaa sovellus','Open tool')}](${prefix}tyokalut/${id}-${s.key}.html) · [${t('Laskenta','Source')}](${prefix}src/methods/${id}.js)\n\n${l(n.verdict)} ${l(n.limit)}`);
 p(h+' '+t('Kokeile ja tarkista','Try and verify'));
 const examples=[{file:id+'.csv',name:['Perusesimerkki','Main example'],data:n.data,options:{}},...cases[id]];
 for(const [j,item]of examples.entries()){
   const r=result(id,j,k);
   p(`**${l(item.name)}** · [${item.file}](${prefix}examples/${item.file}) · ${fmt(r.n)} ${t('riviä','rows')}\n\n${l(item.data)}`);
   const o=Object.entries(item.options).map(([key,v])=>'`'+key+'='+v+'`');
   const setup=o.length?o.join(', '):t('oletusasetukset','defaults');
   p(t('Asetuksina','Settings')+' '+setup+'. '+t('Tarkistusluvut','Check values')+' · '+r.metrics.map(m=>m.label+' **'+fmt(m.value,m.digits)+(m.unit?' '+m.unit:'')+'**').join(' · '));
   const parts=[...(r.reports||[]).map(x=>x.title),...(r.outlook?[r.outlook.title].filter(Boolean):[])];
   if(parts.length)p(t('Lisätaulukot','Additional tables')+' · '+parts.join(' · '));
 }
 p(h+' '+t('Omat tiedot','Your data'));
 p(l(n.schema)+' '+t('Rivejä voi olla enintään ','The row limit is ')+fmt(s.limit)+'.');
 table([t('Sarake','Column'),t('Sisältö','Meaning'),t('Tyyppi','Type'),t('Sarake tarvitaan','Required column'),t('Tyhjä solu sallittu¹','Blank allowed¹')],lab.columns(id).map(([key,kind,fi,en],i)=>['`'+key+'`',t(fi,en),l(units[kind.replace('?','')]),lab.required(id,i)?t('kyllä','yes'):t('ei','no'),kind.endsWith('?')?t('kyllä','yes'):t('ei','no')]));
 p(t('¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.','¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.'));
 p(h+' '+t('Asetukset','Controls'));
 const val=p=>p.unit==='clock'?t('minuuttia keskiyöstä','minutes from midnight'):p.unit==='d'?t('päivää','days'):p.unit;
 table([t('Avain','Key'),t('Selitys','Meaning'),t('Arvot','Range'),t('Askel','Step'),t('Oletus','Default')],s.params.map(a=>['`'+a.key+'`',l(a.label),a.choices?a.choices.map((v,i)=>`${i} = ${l(v)}`).join(', '):a.unit==='bool'?t('0 = ei, 1 = kyllä','0 = no, 1 = yes'):fmt(a.min)+'…'+fmt(a.max)+(val(a)?' '+val(a):''),fmt(a.step),fmt(a.default)]));
 p(h+' '+t('Menetelmä ja näyttö','Method and evidence'));
 for(const [field,title] of [['how',['Laskenta','Calculation']],['known',['Tunnettu tausta','Established work']],['proposal',['Tämän toteutuksen ratkaisu','Design contribution']],['pilot',['Koetulos','Experiment']],['test',['Tarkista myös','Check as well']]])p(`**${l(title)}**  \n${l(n[field])}`);
 p(h+' '+t('Aineistojen alkuperä','Data credits'));
 p(n.sources.map(key=>'- '+sourceLink(key)).join('\n'));
 if(id===40)p(t('Vertailuaineistoa koskeva','For the tapping data see the')+' [MIT License]('+prefix+'research/LICENSE-tapping.txt). Bååth, R. & Madison, G. (2012). The subjective difficulty of tapping to a slow beat. ICMPC, 82–85.');
 p(h+' '+t('Valikoidut vertailut','Selected prior work'));
 p(lit.filter(x=>x.id===id).map(x=>'- ['+x.title.replace(/([\[\]])/g,'\\$1')+']('+x.url+')').join('\n'));
 return lines.join('\n\n')
}
function go(){
 const output=path.join(base,'docs');
 for(const k of [0,1]){
  const title=k?'Liikelabra · Methods and examples':'Liikelabra · Menetelmät ja esimerkit';
  const sections=[`# ${title}\n\n[${k?'Start':'Alkuun'}](../README${k?'.en':''}.md) · [${k?'Suomeksi':'English'}](${k?'suunnitelmat':'plans'}.md) · [${k?'Search log':'Hakupäiväkirja'}](../research/searches.json)`,k?'These are tested implementations. Prior work and contributions are separated below. No international priority is claimed. Check values come from the supplied data and settings. The evidence paragraphs can refer to larger comparison datasets.':'Korteissa erotetaan tunnettu tausta, oma toteutus ja vertailutulos. Maailmanlaajuista ensisijaisuutta ei väitetä. Tarkistusluvut lasketaan mukana tulevista tiedostoista ja asetuksista. Koetulokset voivat koskea laajempia vertailuaineistoja.'];
  for(const s of lab.tools){
   sections.push(card(s,k));
  }
  write(output,k?'plans.md':'suunnitelmat.md',sections.join('\n\n'));
 }
 console.log(`Created ${lab.tools.length} tool profiles in two method guides`);
}
go();
