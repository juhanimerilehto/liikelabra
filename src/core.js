/* Liikelabra. The same code runs locally in Node and in a browser. */
'use strict';
function makeLab(specs, solvers, examples={},models={},caseData=()=>undefined) {
  const num=(a,b)=>a-b, sum=a=>a.reduce((s,v)=>s+v,0), avg=a=>sum(a)/a.length;
  const median=a=>{const b=[...a].sort(num), n=b.length;return (b[(n-1)>>1]+b[n>>1])/2};
  const group=(a,fn)=>{const m=new Map();for(const r of a){const key=typeof fn==='string'?r[fn]:fn(r);if(!m.has(key))m.set(key,[]);m.get(key).push(r)}return m};
  const unique=a=>[...new Set(a)], clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const index=(a,b)=>String(a)<String(b)?-1:String(a)>String(b)?1:0;
  const rnd=(x,p=4)=>typeof x==='number'?Number(x.toFixed(p)):x;
  const frac=(a,b)=>b?a/b:0,ratio=(a,b)=>100*frac(a,b);
  const day=d=>Date.parse(d+'T00:00:00Z')/86400000;
  const keyOf=s=>String(s).trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]/g,'');
  const label=(lang,fi,en)=>lang==='en'?en:fi;
  function find(id){const k=keyOf(id), spec=specs.tools.find(d=>String(d.id)===String(id)||d.key===k||keyOf(d.name)===k);if(!spec)throw Error('Tuntematon työkalu / Unknown tool');return spec}
  function parse(text,lang='fi'){
    const t=(a,b)=>label(lang,a,b);
    if(typeof text!=='string'||text.length>12*1024*1024)throw Error(t('Käytä alle 12 Mt:n CSV-tiedostoa.','Use a CSV file under 12 MB.'));
    let s=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n+$/,'');
    if(s.includes('\0'))throw Error(t('Tallenna taulukko UTF-8 CSV -muodossa.','Save the table in UTF-8 CSV format.'));
    let sep=s.match(/^sep=([,;\t])\n/i)?.[1];if(sep)s=s.slice(6);
    const head=s.split('\n',1)[0].replace(/"(?:[^"]|"")*"/g,'');
    if(!sep)sep=[';',',','\t'].sort((a,b)=>head.split(b).length-head.split(a).length)[0];
    const records=[];let q=false,afterQuote=false,cell='',row=[];
    const fail=()=>{throw Error(t('Tarkista CSV-rivin lainausmerkit. Rivi ','Check quotation marks on CSV row ')+(records.length+1))};
    const push=()=>{if(cell.length>2048||row.length>99)throw Error(t('Liian leveä CSV tai liian pitkä kenttä.','Too many columns or a field is too long.'));row.push(cell.trim());cell='';afterQuote=false};
    for(let i=0;i<=s.length;i++){
      const c=s[i]??'\n';
      if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else{q=false;afterQuote=true}}else cell+=c;continue}
      if(c===sep)push();
      else if(c==='\n'){push();if(row.some(v=>v!==''))records.push(row);row=[];if(records.length>90001)throw Error(t('Enintään 90 000 havaintoa.','At most 90,000 records.'))}
      else if(c==='"'){if(cell.trim()||afterQuote)fail();q=true;cell=''}
      else if(afterQuote){if(!/\s/.test(c))fail()}
      else cell+=c;
    }
    if(q)fail();
    const headers=records.shift();
    if(!headers||headers.length<2||!records.length)throw Error(t('Tarvitaan otsikkorivi ja havaintoja. Erota sarakkeet pilkulla, puolipisteellä tai sarkaimella.','Include a header and records, separated by commas, semicolons or tabs.'));
    if(headers.some(x=>!x)||unique(headers.map(a=>a.toLowerCase())).length!==headers.length)throw Error(t('Anna jokaiselle sarakkeelle eri otsikko.','Every column must have a unique, non-empty name.'));
    const bad=records.findIndex(r=>r.length!==headers.length);
    if(bad>=0)throw Error(t('Väärä sarakemäärä rivillä ','Different column count on row ')+(bad+2)+'.');
    return {headers,records,separator:sep};
  }
  function csv(rows,sep=',',decimalComma=false){
    return rows.map(row=>row.map(v=>{
      if(v===null||v===undefined)return '';
      let text=typeof v==='number'&&decimalComma?String(v).replace('.',','):String(v);
      if(typeof v==='string'&&/^[\u0000-\u0020]*[=+@-]/.test(v))text="'"+text;
      return text.includes(sep)||/["\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;
    }).join(sep)).join('\r\n')+'\r\n';
  }
  function columns(id){const x=find(id);return x.fields.concat(x.extras||[])}
  function required(id,ix){const s=find(id);return ix<s.fields.length&&!s.optionalColumns?.includes(s.fields[ix][0])}
  function guess(id,headers,withOptions=false){
    return (withOptions?columns(id):find(id).fields).map(([name,,fi,en])=>{
      let n=headers.findIndex(x=>x===name);if(n>=0)return n;
      const opts=[name,fi,en].map(keyOf);
      const idx=headers.map((h,i)=>opts.includes(keyOf(h))?i:-1).filter(i=>i>=0);
      return idx.length===1?idx[0]:-1;
    });
  }
// Suggest by distinct named columns only. Final validation belongs to run().
  function suggest(input,lang='fi'){
    const {headers,records}=typeof input==='string'?parse(input,lang):input;
    if(!Array.isArray(headers)||!Array.isArray(records))throw Error('Missing headers or records');
    const result=[];
    for(const s of specs.tools){
      const ix=guess(s.id,headers,true),fields=columns(s.id),seen=new Set(),missing=[];
      let matched=0,needed=0;
      for(let j=0;j<ix.length;j++){
        const ok=ix[j]>=0&&!seen.has(ix[j]);
        if(ok)seen.add(ix[j]);
        if(!required(s.id,j))continue;
        needed++;
        if(ok)matched++;else missing.push(fields[j][0]);
      }
      if(!matched||matched<Math.min(2,needed))continue;
      let compatible=true;
      if(s.id>=26&&s.id<=29&&ix[4]>=0){
        const kinds=new Set(records.map(r=>keyOf(r[ix[4]])));
        const water=['swim','uinti','gym','ulkosali','link','yhteys'].some(k=>kinds.has(k));
        const sites=['site','kentta','sali'].some(k=>kinds.has(k));
        if((s.id===28&&sites)||(s.id!==28&&water))compatible=false;
      }
      result.push({id:s.id,key:s.key,name:s.name,matched,needed,missing,
        extra:seen.size-matched,complete:!missing.length&&compatible&&records.length<=s.limit,compatible,limit:s.limit});
    }
    return result.sort((a,b)=>Number(b.complete)-Number(a.complete)||Number(b.compatible)-Number(a.compatible)||
      b.matched/b.needed-a.matched/a.needed||b.matched-a.matched||b.extra-a.extra||a.id-b.id);
  }
  function fromParsed(id,parsed,map,lang='fi'){
    const spec=find(id);map=map??guess(id,parsed.headers,true);
    const fields=columns(id),selected=map.filter(i=>i>=0);
    if(![spec.fields.length,fields.length].includes(map.length)||map.some((i,j)=>!Number.isInteger(i)||i<(required(id,j)?0:-1)||i>=parsed.headers.length)||unique(selected).length!==selected.length)
      throw Error(label(lang,'Yhdistä pakolliset kentät eri sarakkeisiin.','Map required fields to distinct columns.'));
    const pairs=map.flatMap((i,j)=>i<0?[]:[[fields[j][0],i]]);
    return parsed.records.map(r=>Object.fromEntries(pairs.map(([k,i])=>[k,r[i]])));
  }
  function validate(id,input,lang='fi'){
    const spec=find(id),t=(a,b)=>label(lang,a,b);
    if(typeof input==='string') input=fromParsed(id,parse(input,lang),null,lang);
    if(!Array.isArray(input)||!input.length||input.length>spec.limit)throw Error(t('Sallittu rivimäärä on 1–','Allowed number of rows is 1–')+spec.limit+'.');
    const bounds={n:[0,1e8], 'n+':[1,1e8], bin:[0,1],int:[-1000,1000],hour:[0,23],minute:[0,1439],goal:[1,90],year:[1800,2300],pct:[0,100],km:[-30000,30000],temp:[-100,100],pos:[1e-8,1e11],u:[0,1e11]};
    const integers=['n','n+','bin','int','hour','minute','goal','year'];
    const defined=columns(id);
    return input.map((row,j)=>{
      const result={};
      defined.forEach(([key,kind,fi,en],ix)=>{
        if(ix>=spec.fields.length&&!Object.hasOwn(row??{},key))return;
        const type=kind.replace('?',''),val=Object.hasOwn(row??{},key)?row[key]:null;
        let s=String(val??'').trim();
        const bad=(a,b)=>{throw Error(t('Rivi ','Row ')+(j+2)+' · '+t(fi,en)+' — '+t(a,b))};
        if(type==='bin'&&typeof val==='boolean')s=val?'1':'0';
        if(!s&&kind.endsWith('?')){result[key]=type==='s'?'':null;return}
        if(!s)bad('arvo puuttuu','missing value');
        if(type==='s'){
          if(typeof val==='object'||s.length>110||/[\u0000-\u001f]/.test(s))bad('käytä lyhyttä tekstitunnusta','use a short text identifier');
          // Translate only reserved fields. Never change an organisation or person code.
          if(key==='kind')s=new Map([['koti','home'],['ruutu','home'],['home','home'],['kentta','site'],['sali','site'],['site','site'],['uinti','swim'],['swim','swim'],['ulkosali','gym'],['gym','gym'],['yhteys','link'],['link','link']]).get(keyOf(s))??s;
          if(key==='free')s=new Map([['kylla','yes'],['ei','no'],['yes','yes'],['no','no'],['unknown','unknown'],['tuntematon','unknown'],['eitietoa','unknown']]).get(keyOf(s))??s;
          if(key==='venue'){
            const code=new Map([['h','H'],['home','H'],['koti','H'],['a','A'],['away','A'],['vieras','A'],['n','N'],['neutral','N'],['neutraali','N']]).get(keyOf(s));
            if(!code)bad('käytä H, A tai N','use H, A or N');
            s=code;
          }
          result[key]=s;return;
        }
        if(type==='date'){
          const finnish=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
          if(finnish)s=finnish[3]+'-'+finnish[2].padStart(2,'0')+'-'+finnish[1].padStart(2,'0');
          if(!/^\d{4}-\d\d-\d\d$/.test(s)||!Number.isFinite(day(s))||new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s)bad('käytä muotoa VVVV-KK-PP','use YYYY-MM-DD');
          result[key]=s;return
        }
        if(type==='minute'&&/^([01]?\d|2[0-3]):[0-5]\d$/.test(s)){
          const [h,m]=s.split(':').map(Number);s=String(h*60+m);
        }
        if(type==='pct')s=s.replace(/\s*%$/,'');
        if(key==='amount')s=s.replace(/\s*€$/,'');
        s=s.replace(',','.').replace(/^(-?\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?=\.|$)/,x=>x.replace(/\s/g,''));
        if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s))bad('odotettiin lukua','expected a number');
        const x=Number(s),[lo,hi]=bounds[type],whole=integers.includes(type);
        if(!Number.isFinite(x)||x<lo||x>hi||(whole&&!Number.isSafeInteger(x)))bad((whole?'kokonaisluku ':'arvo ')+lo+'…'+hi,(whole?'integer ':'value ')+lo+'…'+hi);
        result[key]=x;
      });return result
    });
  }
  function run(id,rows,opts={},lang='fi'){
    const spec=find(id);
    const t=(a,b)=>label(lang,a,b),fmt=(x,p=1)=>Number(x).toLocaleString(lang==='fi'?'fi-FI':'en-GB',{maximumFractionDigits:p});
    const check=(v,a,b)=>{if(!v)throw Error(t(a,b))};
    const options={};
    for(const k of Object.keys(opts))check(spec.params.some(x=>x.key===k),'Tuntematon asetus.','Unknown parameter.');
    for(const p of spec.params){
      let x=opts[p.key]??p.default;
      if(p.unit==='bool'&&typeof x==='boolean')x=Number(x);
      check(typeof x==='number'&&Number.isFinite(x)&&x>=p.min&&x<=p.max&&Math.abs((x-p.min)/p.step-Math.round((x-p.min)/p.step))<1e-6,
        'Tarkista asetus '+p.label[0]+'.','Check '+p.label[1]+'.');options[p.key]=x
    }
    const a=validate(id,rows,lang);
    const distinct=(data,keys)=>{const set=new Set();for(const r of data){const k=JSON.stringify(keys.map(x=>r[x]));
      check(!set.has(k),'Päällekkäinen havainto kentissä '+keys.join(', ')+'.','Duplicate observation for '+keys.join(', ')+'.');set.add(k)}};
    const metric=(label,value,unit='',digits=1)=>({label,value,unit:unit==='pp'?t('pp','pp'):unit,digits});
    const chart=(type,title,labels,data,extra={})=>({type,title,labels,data,...extra});
    const pack=(metrics,summary,chart,headers,rows,audit={})=>({id:spec.id,key:spec.key,n:a.length,options,metrics,summary,chart,table:{headers,rows},audit});
    const spatial=(allowed,points=a)=>{
      distinct(points,['id']);
      const homes=points.filter(r=>r.kind==='home'),sites=points.filter(r=>r.kind!=='home');
      check(homes.length&&sites.length&&points.every(r=>allowed.includes(r.kind)&&((r.kind==='home')===(r.people>0))),
            'Tarkista kohdetyypit ja asukasmäärät. Vain home-riveillä on asukkaita.','Check location kinds and population. Only home rows may have residents.');
      check(homes.length*sites.length<=3000000,'Liian monta ruudun ja kohteen yhdistelmää.','Too many cell and venue combinations.');
      const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      return {homes,sites,distance,pop:sum(homes.map(x=>x.people))}
    };
    const H={t,check,lang,distinct,fmt,metric,pack,chart,group,avg,sum,median,unique,num,index,frac,ratio,day,rnd,clamp,spatial,model:models[spec.id]};
    const out=solvers[spec.id](a,options,H);
    for(const table of [out.outlook,...(out.reports||[])].filter(Boolean)){
      check(typeof table.title==='string'&&table.headers.length&&table.rows.every(r=>r.length===table.headers.length&&r.every(x=>typeof x==='string'||x===null||Number.isFinite(x))),'Lisätaulukon laskenta epäonnistui.','Cannot compute the additional table.');
    }
    check(out.metrics.every(m=>typeof m.value==='string'||Number.isFinite(m.value))&&out.table.rows.every(r=>r.length===out.table.headers.length&&r.every(x=>typeof x==='string'||x===null||Number.isFinite(x))), 'Tulos ei ole määritelty tälle aineistolle.','Undefined result for these data.');
    return out;
  }
  function example(id){return fromParsed(id,parse(examples[find(id).id]))}
  // Mapped, validated fields only. Excludes user filenames, ignored columns and computed values.
  const version='1.0.0',format='liikelabra/work-1',bytes=32*1024*1024;
  // A work file can claim a bundled case only if all mapped rows, in order, still agree.
  function origin(id,rows,requested,lang){
    if(requested===undefined||requested==='import')return 'import';
    if(typeof requested!=='string'||! /^(primary|case[0-9])$/.test(requested))throw Error(label(lang,'Tuntematon aineistotyyppi.','Unknown data source type.'));
    const ref=requested==='primary'?examples[id]:caseData(id,Number(requested.slice(4)));
    if(!ref||JSON.stringify(rows)!==JSON.stringify(validate(id,ref,lang)))return 'import';
    return requested;
  }
  function saveWork(id,data,options={},lang='fi',source='import'){
    const spec=find(id),rows=validate(spec.id,data,lang);
    const solved=run(spec.id,rows,options,lang);
    const keys=columns(spec.id).map(a=>a[0]).filter(k=>rows.some(r=>Object.hasOwn(r,k)));
    const document={format,version,source:origin(spec.id,rows,source,lang),id:spec.id,tool:spec.key,options:solved.options,columns:keys,records:rows.map(r=>keys.map(k=>r[k]??null))};
    const out=JSON.stringify(document)+'\n';
    if(new TextEncoder().encode(out).length>bytes)throw Error(label(lang,'Työ ylittää 32 Mt:n rajan.','Work file exceeds 32 MB.'));
    return out;
  }
  function loadWork(id,str,lang='fi'){
    const spec=find(id);
    const invalid=()=>{throw Error(label(lang,'Valitse Liikelabran tallentama työtiedosto.','Choose a work file saved by Liikelabra.'))};
    if(typeof str!=='string'||str.length>bytes||new TextEncoder().encode(str).length>bytes)invalid();
    let x;
    try{x=JSON.parse(str.replace(/^\uFEFF/,''))}catch{invalid()}
    if(!x||x.format!==format)invalid();
    if(x.version!==version)throw Error(label(lang,'Tarvitaan sama ohjelmaversio ','Use files saved with version ')+version+'.');
    if(x.id!==spec.id||x.tool!==spec.key)throw Error(label(lang,'Työ on tallennettu eri työkalulla. Avaa se alkuperäisessä työkalussa.','This work was saved with a different tool. Open it in the original tool.'));
    const {options,columns:keys,records}=x;
    // The first local 1.0 file format stored the two original clock options.
    if(spec.id===30&&options&&typeof options==='object'&&!Array.isArray(options)&&
       Object.keys(options).length===2&&Object.hasOwn(options,'window')&&Object.hasOwn(options,'wrap'))options.drift=0;
    if(!options||typeof options!=='object'||Array.isArray(options)||Object.keys(options).length!==spec.params.length||
        spec.params.some(p=>!Object.hasOwn(options,p.key)||!Number.isFinite(options[p.key])))invalid();
    const allowed=columns(spec.id).map(c=>c[0]);
    if(!Array.isArray(keys)||keys.length>allowed.length||keys.some(k=>!allowed.includes(k))||unique(keys).length!==keys.length||
       spec.fields.some(([k])=>!keys.includes(k))||!Array.isArray(records)||!records.length||records.length>spec.limit)invalid();
    const rows=records.map(r=>{
       if(!Array.isArray(r)||r.length!==keys.length||r.some(v=>v!==null&&typeof v!=='string'&&!Number.isFinite(v)))invalid();
       return Object.fromEntries(keys.map((k,i)=>[k,r[i]]));
    });
    const data=validate(spec.id,rows,lang);
    const result=run(spec.id,data,options,lang);
    return {rows:data,options:result.options,source:origin(spec.id,data,x.source,lang),version};
  }
  return {version,saveWork,loadWork,columns,required,tools:specs.tools,categories:specs.categories,describe:find,guess,suggest,parse,fromParsed,validate,run,csv,example,exampleCSV:id=>examples[find(id).id]};
}
module.exports=makeLab;
