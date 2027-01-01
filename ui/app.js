const head=document.getElementById('head'),root=document.getElementById('content'),foot=document.getElementById('foot');
const dialog=document.getElementById('dialog'),tip=document.getElementById('tip'),toast=document.getElementById('toast');
const {sources,notes,literature,cover,figures}=config,all=lab.tools.length>1;
const $=(s,node=document)=>node.querySelector(s), $$=(s,node=document)=>[...node.querySelectorAll(s)];
const escapeHtml=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const E=escapeHtml;
const t=(f,e)=>lang==='en'?e:f,L=a=>a[Number(lang==='en')];
const F=(x,p=1)=>typeof x==='number'?x.toLocaleString(lang==='fi'?'fi-FI':'en-GB',{maximumFractionDigits:p}):String(x??'–');
const clock=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
const icons={
 listRows:'<path d="M4 5h16M4 12h16M4 19h16M3 8h7M3 15h7"/>',
 arrow:'<path d="M4 12h16M14 5l7 7-7 7"/>',
 right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
 back:'<path d="M20 12H4m6-7-7 7 7 7"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
 file:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>',
 down:'<path d="M12 3v13m-5-5 5 5 5-5M4 20h16"/>',
 outside:'<path d="M6 18 18 6M6 6h12v12"/>',
 x:'<path d="m5 5 14 14m0-14L5 19"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
 reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 screen:'<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 17v4M8 21h8m-8-11 3 3 5-6"/>',
 grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 book:'<path d="M12 5v16M3 4q6-2 9 1 5-3 9-1v15q-4-1-9 2-4-3-9-2Z"/>',
 print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7v.5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 folder:'<path d="M2 5h8l2 3h10v12H2z"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>'
};
const I=(k,size=17)=>`<svg focusable="false" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
const external=(href,text)=>`<a href="${E(href)}" rel="noopener noreferrer" target="_blank">${E(text)} ${I('outside',14)}</a>`;
const btn=(a,html,cn='',arg='',title='')=>`<button type="button" class="${cn}" data-action="${a}" data-arg="${E(arg)}"${title?` aria-label="${E(title)}" title="${E(title)}"`:''}>${html}</button>`;
const link=(v,html,cn='')=>`<a class="${cn}" href="#${v}">${html}</a>`;
const sourceText=s=>s.sourceKind==='synthetic'?t('Simuloitu','Simulated'):s.sourceKind==='national'?t('Maajoukkueet','National teams'):t('Suomalainen aineisto','Finnish data');
const kind=k=>L(({ml:['Koneoppiminen','Machine learning'],opt:['Optimointi','Optimisation'],match:['Vertailu','Comparison'],space:['Paikkatieto','Spatial analysis'],bounds:['Epävarmuus','Uncertainty'],detect:['Poikkeamien tunnistus','Anomaly detection']})[k]);
const category=s=>L(lab.categories[s.category]);
const featured=[21,28,32,36],analytic=[22,23,24,26,27,29,30,33,35,37];
const level=s=>[21,22,23,24,26,27,28,29,30,33,35,36,37].includes(s.id)?t('Laskenta tarkistettu','Calculation checked'):[39,40].includes(s.id)?t('Simulaatiokoe','Simulation study'):t('Aineistovertailu','Data comparison');
const schema=(s)=>notes[s.id].schema[+(lang==='en')];
const optLabel=(p,x)=>p.choices?L(p.choices[x]):p.unit==='bool'?(x?t('Kyllä','Yes'):t('Ei','No')):p.unit==='clock'?clock(x):F(x,2)+(p.unit?' '+(p.unit==='d'?t('pv','d'):p.unit):'');
const quote=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const state=new Map(),previous=new Map();
// One local undo slot per tool. No filenames or user rows leave the tab.
function replaceData(next){
  previous.set(current.id,record);
  state.set(current.id,next);
}
function restoreData(){
  if(!previous.has(current.id))return;
  state.set(current.id,previous.get(current.id));
  previous.delete(current.id);tool(current);
  showToast(t('Edellinen aineisto ja asetukset palautettu.','Previous data and settings restored.'));
}
let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'fi',current,record,report,view='',subview='results',cat=-1,search='',parsed=null,xlsx=null,readerId=0,timer,toastTimer,screenWidth,lastAlert='';
let lastListY=0,lastVisited=null;
const infoLinks=[
 ['https://github.com/juhanimerilehto/liikelabra','Liikelabra · GitHub'],
 ['https://github.com/juhanimerilehto/sports-data-pilots','Sports Data Pilots'],
 ['https://github.com/juhanimerilehto/liikelabra/issues','GitHub Issues']
];
const fresh=()=>({options:{},rows:null,filename:'',page:0,sort:-1,down:false,outlook:false,caseNo:-1,detail:-1,filter:''});
function activeCase(){return config.cases[current?.id]?.[record?.caseNo]||null}
function dataName(s){return activeCase()?L(activeCase().name):record.rows?record.filename:sourceText(s)}
function caseButtons(s){
 return '<div class="caseList">'+config.cases[s.id].map((e,j)=>btn('alternative',I('arrow',15)+E(L(e.name)),'caseButton'+(record.caseNo===j?' chosen':''),j)).join('')+'</div>';
}
const summaryBox=(title,body,cn='')=>`<section class="paragraph ${cn}"><h3>${E(title)}</h3><p>${E(body)}</p></section>`;
function renderHead(){
 const landing=all?'home':lab.tools[0].key;
 const nav=(v,label)=>link(v,label,(view===v?'active':''));
 head.innerHTML=`<div class="wrap mast">${link(landing,`<span class="mastname">Liikelabra</span>`,'brand')}<nav aria-label="${t('Päävalikko','Main menu')}">${all?nav('home',t('Työkalut','Tools'))+nav('research',t('Tutkimus','Evidence')):nav(landing,t('Työkalu','Tool'))}${nav('help',t('Käyttöohje','Help'))}</nav><div class="utility"><span class="offline">${I('screen',18)} ${t('Paikallinen','Local')}</span><div class="lang" role="group" aria-label="${t('Kieli','Language')}">${['fi','en'].map(l=>`<button lang="${l}" aria-pressed="${lang===l}" data-action="lang" data-arg="${l}">${l.toUpperCase()}</button>`).join('')}</div></div></div>`;
 foot.innerHTML=`<div class="wrap foot"><div><strong>Liikelabra</strong> <span> · ${t('Versio','Version')} ${lab.version}</span></div><div class="footlinks">${external(...infoLinks[0])}${external(...infoLinks[1])}${link('help',t('Aineistot ja käyttöehdot','Data and terms'))}</div></div>`;
}
function card(s){
 const item=notes[s.id],fig=figures[s.id];
 return link(s.key,`<div class="eyebrow"><span class="number">${s.id}</span>${E(category(s))}<span class="move">${I('outside',19)}</span></div><h3>${E(s.name)}</h3><p>${E(L(s.question))}</p><div class="minigraph" aria-hidden="true">${drawFigure(fig,lang,300,true)}</div><div class="metadata"><span>${E(kind(item.kind))}</span><span>${E(sourceText(s))}</span></div>`,'toolcard');
}
function list(){
 const match=quote(search).split(/\s+/);
 const items=lab.tools.filter(s=>(cat<0||s.category===cat)&&match.every(word=>quote([s.id,s.name,category(s),kind(notes[s.id].kind),sourceText(s),...s.question,...notes[s.id].action,...notes[s.id].data,...config.cases[s.id].flatMap(c=>c.name)].join(' ')).includes(word)));
 $('#cardgrid').innerHTML=items.map(card).join('')||`<div class="empty"><p>${t('Näillä hakuehdoilla ei löytynyt työkaluja.','No tools match these filters.')}</p>${btn('clear',t('Tyhjennä haku','Clear filters'),'secondary')}</div>`;
 $('#total').textContent=items.length+' / '+lab.tools.length;
 $$('.cat').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.arg===cat)));
}
function home(){
 root.innerHTML=`<div class="wrap"><section class="hero"><div class="intro"><div class="kicker"><i></i>${t('Liikunta ja hyvinvointi','Sport and wellbeing')} · 21–40</div><h1>${t('Mitä haluat <br>selvittää?','What would you <br>like to find out?')}</h1><p>${t('Kokeile 20 analyysityökalua esimerkkiaineistolla tai tuo oma taulukkosi. Laskenta tehdään selaimessasi.','Try 20 analysis tools with example data or bring your own table. All calculations run in your browser.')}</p><div class="actions">${link('lajilenkki',t('Kokeile Lajilenkkiä','Try Lajilenkki')+I('arrow',19),'primary')}${btn('browse',t('Selaa kaikkia','Browse all')+I('down',16),'textbutton')}</div></div><img class="landscape" width="1080" height="540" src="${cover}" alt="${t('Kuvitettu urheilukenttä, pyörätie ja järvimaisema.','Illustrated sports field and lakeside cycle path.')}"></section>
 <section class="directory" id="directory"><div class="titles"><h2>${t('Työkalut','Tools')} <span id="total" aria-live="polite"></span></h2><div class="directoryTools">${btn('finder',I('upload',17)+t('Tuo oma tiedosto','Open your file'),'secondary findbutton')}<label class="search">${I('search',18)}<input type="search" id="filter" value="${E(search)}" aria-label="${t('Hae työkaluja','Search tools')}" placeholder="${t('Hae nimellä tai aiheella','Search by name or topic')}"></label></div></div>
 <div class="cats" role="group" aria-label="${t('Aihe','Topic')}">${[t('Kaikki','All'),...lab.categories.map(L)].map((s,i)=>`<button type="button" class="cat" data-action="cat" data-arg="${i-1}" aria-pressed="${i-1===cat}">${E(s)}</button>`).join('')}</div>
 <div class="cards" id="cardgrid"></div><p class="endnote">${t('Pienoiskuvat perustuvat esimerkkiajoihin. Avaa työkalu nähdäksesi luvut, oletukset ja lähteet.','Thumbnails use example results. Open a tool to see the figures, assumptions and sources.')}</p></section></div>`;
 list();
}
function research(){
 const line=s=>link(s.key,`<strong>${s.id} &nbsp; ${E(s.name)}</strong><span>${E(L(notes[s.id].pilot))}</span><span class="go">${I('arrow')}</span>`,'entry');
 root.innerHTML=`<article class="wrap reading"><div class="kicker"><i></i>${t("Menetelmät ja näyttö","Methods and evidence")} · ${lab.version}</div><h1>${t("Mitä kokeista opittiin?","What did the tests show?")}</h1>
 <p class="lead">${t("Nämä neljä esimerkkiä näyttävät, miten tulos riippuu laskennan ehdoista, aineistosta tai vertailutavasta. Kokeile molempia aineistoja ja avaa Menetelmä ja kokeet.","These four examples show how constraints, data and comparators affect a result. Try both datasets and open Method and tests.")}</p>
 <div class="priorities">${lab.tools.filter(s=>featured.includes(s.id)).map(s=>s.id).map(id=>{const s=lab.describe(id);return link(s.key,`<span class="eyebrow">${id} · ${E(category(s))}</span><h2>${s.name}</h2><p>${E(L(notes[id].action))}</p><span class="readmore">${t('Avaa työkalu','Open tool')}${I('arrow')}</span>`,'pick')}).join('')}</div>
 <div class="split">${summaryBox(t("Mitä on tarkistettu?","What has been checked?"),t("Riippumaton laskutapa, avoin vertailuaineisto tai simulaatio kertoo eri asioita. Oikea laskutulos ei yksin osoita hyötyä käytännössä. Ohjelmistot on nimetty tätä sarjaa varten. Kirjallisuusvertailu ei takaa maailmanlaajuista uutuutta.","Independent calculations, open comparisons and simulations test different things. Computational correctness alone cannot establish practical impact. Names were chosen for this series. The review does not establish worldwide priority."))}
 <section class="paragraph"><h3>${t('Kokeile omalla aineistolla','Try your own data')}</h3><p>${t('Vertaa ensin esimerkin tulosta lähtöriveihin. Vaihda sitten yksi oletus kerrallaan ja tarkista, muuttuuko johtopäätös. Kirjaa aineiston rajaus ja työkalun versio talteen.','Check the example result against its input rows. Then vary one assumption at a time and see if your conclusion changes. Record the data selection and tool version.')}</p></section></div>
 ${[true,false].map(group=>`<section class="queue"><h2>${group?t("Ratkaisut ja rajat","Solutions and bounds"):t("Aineistot ja simulaatiot","Data and simulations")}</h2>${lab.tools.filter(s=>!featured.includes(s.id)&&analytic.includes(s.id)===group).map(line).join("")}</section>`).join("")}</article>`;
}
function help(){
 root.innerHTML=`<article class="wrap reading"><div class="kicker"><i></i>Liikelabra</div><h1>${t('Näin pääset alkuun','Getting started')}</h1>
 <div class="split">
 ${summaryBox(t('1. Kokeile ensin','1. Try an example'),t('Avaa työkalu ja säädä yhtä oletusta kerrallaan. Tulos muuttuu heti. Menetelmä ja kokeet kertoo, miten laskenta toimii ja missä sen rajat kulkevat.','Open a tool and change one assumption at a time. Results update immediately. Method and tests explains the calculation and its limits.'))}
 ${summaryBox(t('2. Tuo taulukko','2. Bring your data'),t('Valitse Excel-tiedostosta (.xlsx) välilehti ja otsikkorivi. CSV- tai TSV-tiedostossa käytä UTF-8-merkistöä ja erota sarakkeet pilkulla, puolipisteellä tai sarkaimella. Päivämäärän muoto on VVVV-KK-PP.','For Excel (.xlsx), choose the sheet and header row. For CSV or TSV, save UTF-8 text with commas, semicolons or tabs. Use YYYY-MM-DD dates.'))}
 ${summaryBox(t('3. Tarkista sarakkeet','3. Match fields'),t('Pudota tiedosto tai liitä taulukko. Yhdistä sarakkeet ja tarkista yksiköt. Esimerkin voi palauttaa yhdellä painalluksella. Pääviennistä saat kaikki tulosrivit. Taulukon oma CSV-painike vie valitut rivit.','Drop a file or paste a table. Map columns and review units. Restore the example in one click. The main export includes all rows. The table export follows your filters.'))}
  ${summaryBox(t('4. Jatka myöhemmin','4. Pick up later'),t('Tallenna työ säilyttää valitut sarakkeet ja asetukset JSON-tiedostossa. Avaa se saman työkalun Tuo-painikkeesta. Tiedostoa ei salata. Suojaa se kuten alkuperäinen aineisto. Tulokset saat myös CSV-, PNG- ja SVG-muodoissa tai tulostamalla PDF-tiedostoon.','Save work stores mapped data and settings in a JSON file. Reopen it with Import in the same tool. Files are unencrypted. Protect them like your original data. Export CSV, PNG or SVG or print to PDF.'))}</div>
 <h2>${t('Aineistot ja käyttöehdot','Data and terms')}</h2>
 ${summaryBox(t('Paikallinen käsittely','Local processing'),t('Sovellus ei lähetä tiedostoja palvelimelle eikä käytä analytiikkaa. Vältä nimiä, tunnistavia rivejä ja arkaluonteisia tietoja. Käytä vain aineistoa, jonka käsittelyyn sinulla on oikeus. Tarkista vietyjen tiedostojen sisältö ennen jakamista. Lähdelinkit avaavat ulkoisen sivun.','No files are sent to a server and there is no analytics service. Avoid names, identifying records and sensitive data. Use only data you may process. Check exports before sharing them. Source links open external sites.'))}
 ${summaryBox(t('Ohjelmiston käyttö','Using the software'),t('Tulokset soveltuvat aineistojen ja skenaarioiden arviointiin. Tarkista päätökset muista lähteistä. Ohjelmakoodi on MIT-lisensoitu ja toimitetaan ilman takuuta. Kuvituksella ja ulkopuolisilla aineistoilla on omat käyttöehtonsa.','Results support exploration of data and scenarios. Check real decisions against other sources. Software is provided under the MIT licence without warranty. The illustration and third-party data have separate terms.'))}
 <details class="fold"><summary>${t('Ohjelmiston MIT-lisenssi','MIT licence for the software')}</summary><p style="white-space:pre-line" lang="en">${E(config.license)}</p></details>
 ${summaryBox(t('Kokoelman ylläpitäjä','Collection maintainer'),'Juhani Merilehto')}
 <h2>${t('Tutustu myös','Explore more')}</h2><div class="more">${infoLinks.map(a=>external(...a)).join('')}</div>
 ${link(all?'home':lab.tools[0].key,t('Takaisin työkaluihin','Back to tools')+I('arrow'),'primary')}</article>`;
}

const unitHints={
 s:['teksti','text'],n:['0, 1, 2…','0, 1, 2…'],'n+':['1, 2, 3…','1, 2, 3…'],int:['kokonaisluku','integer'],bin:['0 / 1','0 / 1'],date:['VVVV-KK-PP','YYYY-MM-DD'],goal:['1–90','1–90'],hour:['0–23','0–23'],minute:['0–1439','0–1439'],year:['vuosi','year'],pct:['0–100','0–100'],km:['km','km'],temp:['°C','°C'],pos:['> 0','> 0'],u:['≥ 0','≥ 0']
};
function fieldLabel(v){return v[lang==='fi'?2:3]}
function fieldType(v){return L(unitHints[v[1].replace('?','')])+(v[1].endsWith('?')?' · '+t('saa puuttua','optional'):'')}
function sourceList(s,withResearch=false){
 const n=notes[s.id];
 return `<div class="more">${n.sources.map(k=>sources[k]).map(r=>`<div>${r.url?external(r.url,r.name):E(r.name)} <span class="license">${E(r.license||'CC BY 4.0')}</span></div>`).join('')}</div>`+(withResearch?`<h3>${t('Aiempi työ ja vertailukohdat','Related work and comparators')}</h3><div class="more">${literature.filter(r=>r.id===s.id).map(r=>external(r.url,r.title)).join('')}</div>`:'');
}
function contract(s){
 return `<p>${E(schema(s))}</p><div class="datafields">${lab.columns(s.id).map((v,j)=>`<div><code>${E(v[0])}</code><span>${E(fieldLabel(v))}</span><small>${fieldType(v)}${!lab.required(s.id,j)?t(" · lisäsarake"," · extra field"):""}</small></div>`).join('')}</div><p class="note">${t('Enintään','Maximum')} ${F(s.limit)} ${t('riviä ja 12 Mt.','rows and 12 MB.')}</p>`;
}
function notebook(s){
 const item=notes[s.id];
 return `<div class="notebook"><div class="studyhead"><span class="tag">${level(s)}</span><span>${kind(item.kind)}</span></div>
 <div class="split">${summaryBox(t('Kuka hyötyy?','Who benefits?'),L(item.action))}${summaryBox(t('Miten se toimii?','How does it work?'),L(item.how))}
 ${summaryBox(t('Mitä tiedetään jo?','What is already known?'),L(item.known))}${summaryBox(t('Toteutuksen erityispiirre','What this tool adds'),L(item.proposal))}
 ${summaryBox(t('Mitä kokeista opittiin?','What did the tests show?'),L(item.pilot))}${summaryBox(t('Miten tulosta voi koetella?','How to stress-test it'),L(item.test))}</div>
 <div class="split">${summaryBox(t('Mihin näyttö riittää?','What the evidence supports'),L(item.verdict))}${summaryBox(t('Tulkinnan raja','Interpretation limit'),L(item.limit),'caution')}</div>
 <div class="split"><section class="paragraph"><h3>${t('Oma aineisto','Your own data')}</h3>${contract(s)}${btn('example',I('down')+t('Esimerkki CSV','Example CSV'),'secondary')}</section>
 <section class="paragraph"><h3>${t('Esimerkkiaineisto','Example data')}</h3><p>${E(L(item.data))}</p>${config.cases[s.id].map(c=>`<p><b>${E(L(c.name))}</b> · ${E(L(c.data))}</p>`).join("")}${sourceList(s,true)}</section></div>
 <p class="note">${t('Kirjallisuusvertailu kuvaa löydettyjä lähteitä. Vertailu auttaa arvioimaan menetelmän vahvuuksia ja rajoja.','The comparison covers the sources located. Use it to assess the strengths and limits of each method.')}</p></div>`;
}
function slider(p){
 const x=record.options[p.key]??p.default,k=E(p.key);
 return `<div class="control"><div class="controlname"><label for="slider-${k}">${E(L(p.label))}</label><output for="slider-${k}" id="out-${k}">${optLabel(p,x)}</output></div><input id="slider-${k}" type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${x}" data-key="${k}" aria-valuetext="${optLabel(p,x)}" style="--pct:${(x-p.min)/(p.max-p.min)*100}%"><div class="ends"><span>${optLabel(p,p.min)}</span><span>${optLabel(p,p.max)}</span></div></div>`;
}
function updateControls(){
  if(current.id===39){
    const value=$('#slider-reviewMin');
    if(value){value.disabled=!record.options.review;value.closest('.control').classList.toggle('inactive',value.disabled)}
  }
  if(current.id!==40)return;
  const episodes=!!record.options.episodes;
  for(const key of ['instrument','rho','smooth']){
    const el=$('#slider-'+key);
    if(el){el.disabled=key==='smooth'?episodes:!episodes;el.closest('.control').classList.toggle('inactive',el.disabled)}
  }
}
function panel(s){
 const n=notes[s.id],isUser=!!record.rows,filename=dataName(s),extra=activeCase();
 const nrows=isUser?record.rows.length:lab.exampleCSV(s.id).trim().split('\n').length-1;
 return `<aside class="panel"><div class="block">
 <div class="panelTop"><h2>${t('Aineisto','Data')}</h2>${isUser?btn('revert',I('reset',14)+t('Palaa esimerkkiin','Use example'),'quiet'):btn('example',I('down',15)+t('Esimerkki CSV','Example CSV'),'quiet')}</div>
 <div class="sourcetag">${I('file',16)}<strong>${E(filename)}</strong><span>${F(nrows)} ${t('riviä','rows')}</span></div>
  ${extra?`<p>${E(L(extra.data))}</p>${btn("caseCSV",I("down",15)+t("Aineisto CSV","Dataset CSV"),"quiet")}`:isUser?`<p class="note">${t("Tallenna työ ennen kuin vaihdat aineistoa tai suljet tämän välilehden.","Save your work before switching data or closing this tab.")}</p>`:`<p>${E(L(n.data))}</p>`}
  ${previous.has(s.id)?btn('undo',I('back',15)+t('Kumoa aineiston vaihto','Undo data change'),'quiet undoData'):''}
  <div class="otherCases"><span>${t("Kokeile myös","Also try")}</span>${caseButtons(s)}</div>
 <button class="drop" type="button" data-action="import" id="drop">${I('upload',19)}<span><b>${t('Tuo aineisto tai työ','Import data or work')}</b><small>${t('Excel, CSV, JSON tai leikepöytä','Excel, CSV, JSON or clipboard')}</small></span></button>
 <details><summary>${t('Sarakkeet ja yksiköt','Columns and units')}</summary>${contract(s)}</details><div class="save"><div>${btn("save",I("down",16)+t("Tallenna työ","Save work"),"quiet")}</div><small>${t("JSON sisältää valitut sarakkeet ja asetukset. Tiedostoa ei salata.","JSON contains mapped data and settings. File is unencrypted.")}</small></div></div>
 <div class="block"><div class="panelTop"><h2>${t('Asetukset','Settings')}</h2>${btn('reset',I('reset',14)+t('Oletukset','Defaults'),'quiet')}</div>${s.params.map(slider).join('')}</div>
 <div class="try"><b>${t('Kokeile vertailua','Try a comparison')}</b><p>${E(L(config.scenarios[s.id].text))}</p>${btn('scenario',t('Vertaa oletuksiin','Compare with defaults')+I('arrow',15),'quiet')}</div>
 <div class="localnote">${I('lock',15)}${t('Tiedostot käsitellään vain tässä selaimessa.','Files are processed only in this browser.')}</div></aside>`;
}
function toolHeader(s){
 const i=lab.tools.indexOf(s),next=lab.tools[(i+1)%lab.tools.length],prev=lab.tools[(i+lab.tools.length-1)%lab.tools.length];
 return `<div class="breadcrumbs">${all?link('home',I('back',16)+t('Kaikki työkalut','All tools'),'back'):''}<span>${category(s)} &nbsp; / &nbsp; ${s.id}</span>${all?`<div class="steps">${link(prev.key,I('left',15)+E(prev.name),'previous')}${link(next.key,E(next.name)+I('right',15),'next')}</div>`:''}</div>
 <div class="tooltitle"><div><h1>${E(s.name)}</h1><p>${E(L(s.question))}</p></div><div class="tabs" role="group" aria-label="${t('Näkymä','View')}">${[['results',I('grid',15)+t('Analyysi','Analysis')],['plan',I('book',16)+t('Menetelmä ja kokeet','Method and tests')]].map(([k,v])=>`<button data-action="view" aria-pressed="${subview===k}" data-arg="${k}">${v}</button>`).join('')}</div></div>`;
}
function tool(s){
 current=s;
 if(!state.has(s.id))state.set(s.id,fresh());
 record=state.get(s.id);
 root.innerHTML=`<div class="wrap workspace">${toolHeader(s)}${subview==='plan'?notebook(s):`<div class="analysis">${panel(s)}<div class="results" id="results" role="region" aria-label="${t('Tulokset','Results')}" tabindex="-1"></div></div>`}</div>`;
 if(subview==='results')compute();
}
function compute(){
 clearTimeout(timer);
 if(!$('#results'))return;
 const s=current,n=notes[s.id],node=$('#results');updateControls();
 node.removeAttribute('aria-busy');
 try{
   report=lab.run(s.id,record.rows||lab.exampleCSV(s.id),record.options,lang);
 }catch(e){
   report=null;
   node.innerHTML=`<div class="alert" role="alert">${I('info',22)}<div><h2>${t('Tarkista valinta','Review your selection')}</h2><p>${E(e.message)}</p><div class="actions">${btn('reset',t('Palauta oletukset','Restore defaults'),'secondary')}${record.rows?btn('import',t('Vaihda aineistoa','Change data'),'secondary'):''}</div></div></div>`;return
 }
 const r=report,c=r.chart;
 const changed=s.params.some(p=>r.options[p.key]!==p.default);
 let baseline=null;
 if(changed){
  try{
   if(!record.defaults||record.defaults.lang!==lang)record.defaults={lang,metrics:lab.run(s.id,record.rows||lab.exampleCSV(s.id),{},lang).metrics};
   baseline=record.defaults.metrics;
  }catch{baseline=null}
 }else record.defaults={lang,metrics:r.metrics};
 const metrics=r.metrics.map((m,i)=>{
   const b=baseline?.[i];
   const ref=b?`<small class="baseline">${t('Oletus','Default')}${b.label===m.label?'':' · '+E(b.label)} &nbsp;${E(F(b.value,b.digits))} ${E(b.unit)}</small>`:'';
   return `<div class="metric${F(m.value,m.digits).length>9?' long':''}"><div>${E(m.label)}</div><strong>${E(F(m.value,m.digits))}</strong> <span>${E(m.unit)}</span>${ref}</div>`;
 }).join('');
  const origin=record.rows?dataName(s):sourceText(s)+' · '+t('Esimerkki','Example');
 const tableOpen=$('#tabular')?.open;
  const shownSource=activeCase()?E(L(activeCase().data)):record.rows?E(origin):E(L(n.data));
 const details=c.type==='map'?t('Pisteet ovat asukasruutuja. Pisteen koko kasvaa asukasmäärän mukana.','Dots represent residential cells. Larger dots indicate more residents.')+(c.focus?.length?t(' Risti merkitsee kenttää.',' Crosses mark pitches.'):''):
 c.type==='heat'?t('Kehys merkitsee tarkistettavaa havaintoa ja vinoviiva puuttuvaa liikettä.','An outline marks a flagged event and a slash indicates a missing cue.'):
 c.type==='range'&&s.id===21?t('Kuvassa on enintään kahdeksan vaihtoehtoa suurimman menetyksen mukaan.','Up to eight scenarios ranked by maximum loss are shown.'):
 c.type==='range'&&s.id===37?t('Kuvassa näkyvät yleisimmät parit. Tumma vinoneliö merkitsee lähintä aikaparitusta.','The chart shows the most frequent pairings. A dark diamond marks the closest matching.'):
 c.type==='line'&&c.markerY!=null?t('Katkoviiva näyttää toiveajan.','Dashed line marks the preferred time.'):
 c.type==='line'&&c.marker!=null?t('Katkoviiva näyttää valitun kohdan.','Dashed line marks the selected point.'):'';
 node.innerHTML=`<div class="printMeta"><strong>${t('Aineisto','Data')}</strong> ${shownSource} <br><strong>${t('Asetukset','Settings')}</strong> ${s.params.map(p=>E(L(p.label))+' '+E(optLabel(p,r.options[p.key]))).join(' · ')}</div>
 <section class="resultbox"><div class="resulttop"><div class="overline"><i></i>${E(origin)}</div><div class="actions">${btn('export',I('down',15)+t('Tulokset CSV','Results CSV'),'quiet')}${btn('print',I('print',16)+t('Tulosta','Print'),'quiet')}</div></div>
 <div class="metrics" role="status">${metrics}</div>
 <p class="takeaway">${E(r.summary)}</p>
 <figure><div class="fighead"><h2>${E(c.title)}${c.unit?` <small>(${E(c.unit)})</small>`:''}</h2><div class="figsave">${btn('figure',I('down',15)+'SVG','quiet','',t('Lataa kuva SVG-muodossa','Download figure as SVG'))}${btn('png',I('down',15)+'PNG','quiet','',t('Lataa kuva PNG-muodossa','Download figure as PNG'))}</div></div><div id="plot" tabindex="0" aria-label="${E(c.title)}"></div>${details?`<figcaption>${E(details)}</figcaption>`:''}</figure></section>
 <div class="notice">${I('info',18)}<span>${E(L(n.limit))}</span></div>
 ${r.outlook?`<section class="outlook"><div><h2>${E(r.outlook.title)}</h2><p>${E(r.outlook.description)}</p></div><div class="actions">${btn('outlook',I('grid',15)+t('Näytä arvio','Show estimate'),'quiet')}${btn('forecast',I('down',15)+t('Arvio CSV','Estimate CSV'),'quiet')}</div></section>`:''}
 ${r.reports?.length?`<section class="extraReports"><h2>${t("Lisätulokset","Further results")}</h2><div class="reportList">${r.reports.map((d,i)=>btn("detail",I("grid",15)+E(d.title),"secondary",i)).join("")}</div></section>`:""}
 <details class="fold" id="tabular" ${tableOpen?"open":""}><summary>${t("Tulostaulukko","Result table")} <span id="rowCount" class="badge">${F(r.table.rows.length)}</span></summary>
 ${r.outlook||r.reports?.length?`<div class="modes">${btn("mainTable",r.outlook?t("Historiatesti","Backtest"):t("Päätulos","Main results"),"secondary")}${r.outlook?btn("outlook",t("Arvio","Estimate"),"secondary"):""}${(r.reports||[]).map((d,i)=>btn("detail",E(d.title),"secondary",i)).join("")}</div>`:""}
 <div id="tableNote"></div><div class="filterrow"><label class="tablefilter">${I("search",16)}<input type="search" id="rowFilter" placeholder="${t("Hae riveiltä","Find rows")}" aria-label="${t("Hae riveiltä","Find rows")}" value="${E(record.filter)}"></label>${btn("tableCSV",I("down",15)+t("Vie haun rivit CSV","Export matching CSV"),"quiet")}</div><div id="table"></div></details>
 <details class="fold"><summary>${t('Miten luku syntyy?','How is this calculated?')}</summary><p>${E(L(n.how))}</p><p>${E(L(n.proposal))}</p><p><strong>${t('Mihin näyttö riittää?','What the evidence supports')}</strong> ${E(L(n.verdict))}</p>${btn('view',t('Menetelmä ja kokeet','Method and tests')+I('arrow',16),'textbutton','plan')}</details>
 <details class="fold"><summary>${t('Esimerkin lähteet','Example sources')}</summary><p>${E(L(n.data))}</p>${config.cases[s.id].map(c=>`<p>${E(L(c.data))}</p>`).join("")}${sourceList(s)}</details>`;
 renderPlot();renderTable();
}
function renderPlot(){
 const plot=$('#plot');if(!plot||!report)return;
 const c=report.chart, width=plot.clientWidth||720;
 screenWidth=width;
 let w=c.type==='heat'?Math.max(width,c.cues.length*11+76):width;
 plot.innerHTML=drawFigure(c,lang,w);
 fitLabels(plot);
 if(plotObserver){plotObserver.disconnect();plotObserver.observe(plot)}
}
const plotObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
 if($('#plot')&&Math.abs($('#plot').clientWidth-screenWidth)>2)requestAnimationFrame(renderPlot)
});
function selectedTable(){
 if(record.outlook&&!report.outlook)record.outlook=false;
 if(record.detail>=0&&!report.reports?.[record.detail]){record.detail=-1;record.sort=-1}
 return record.outlook?report.outlook:record.detail>=0?report.reports[record.detail]:report.table;
}
function selectedRows(tab){
 const idx=record.sort,token=quote(record.filter);
 const list=token?tab.rows.filter(r=>r.some(z=>z!=null&&(quote(z).includes(token)||(typeof z==='number'&&String(z).replace('.',',').includes(token))))):tab.rows;


 const rows=idx<0||idx>=tab.headers.length?list:[...list].sort((a,b)=>{
   const x=a[idx],y=b[idx],z=x===y?0:x==null?1:y==null?-1:typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),lang,{numeric:true});
   return z*(record.down?-1:1);
 });
 return rows;
}
function renderTable(){
 if(!report||!$('#table'))return;
 const tab=selectedTable(),idx=record.sort,rows=selectedRows(tab),N=rows.length,pageSize=10,last=Math.max(0,Math.ceil(N/pageSize)-1);
 $('#tableNote').textContent=tab.description||'';
 $('[data-action="tableCSV"]').disabled=!N;
 const page=record.page=Math.max(0,Math.min(last,record.page));const from=page*pageSize,to=Math.min(N,from+pageSize);
 $('#rowCount').textContent=F(N);
 for(const b of $$('.modes button'))b.setAttribute('aria-pressed',String(b.dataset.action==='detail'?record.detail===+b.dataset.arg:b.dataset.action==='outlook'?record.outlook:!record.outlook&&record.detail<0));
 const data=rows.slice(from,to);
 const startMode=(!record.tableStyle&&(window.innerWidth<740||current.id===26&&record.detail===1||current.id===29&&record.detail===1))?'rows':'grid';
 const stack=record.tableStyle?record.tableStyle==='rows':startMode==='rows';
 const switcher=`<div class="tableView" role="group" aria-label="${t('Tulosten esitystapa','Result layout')}">${['grid','rows'].map((a,j)=>`<button type="button" class="viewChoice" data-action="tableStyle" data-arg="${a}" aria-pressed="${j===Number(stack)}">${I(j?'listRows':'grid',15)}${j?t('Riveittäin','By row'):t('Taulukko','Table')}</button>`).join('')}</div>`;
 const order=stack?`<div class="rowOrder"><select id="sortField" aria-label="${t('Järjestä sarakkeen mukaan','Sort by column')}">${['– '+t('Oletusjärjestys','Default order'),...tab.headers].map((h,i)=>`<option value="${i-1}"${idx===i-1?' selected':''}>${E(h)}</option>`).join('')}</select><button class="viewChoice" type="button" data-action="reverseRows" aria-label="${t('Vaihda järjestyssuunta','Reverse the order')}"${idx<0?' disabled':''}>${record.down?'↓':'↑'}</button></div>`:'';
 const toolbar=`<div class="viewBar">${switcher}${order}</div>`;
 const cards=()=>`<div class="resultRows" role="region" aria-label="${t('Tulokset riveittäin','Results by row')}" tabindex="0">${data.map((r,j)=>`<article class="resultEntry"><h3>${t('Rivi ','Row ')}${F(from+j+1)}<span>${E(tab.headers[0])} · ${E(F(r[0],5))}</span></h3><dl>${r.slice(1).map((v,k)=>`<div${String(v??'').length>38?' class="longPair"':''}><dt>${E(tab.headers[k+1])}</dt><dd>${v==null||v===''?'–':E(F(v,5))}</dd></div>`).join('')}</dl></article>`).join('')}</div>`;
 const tbody=()=>{
   const classes=tab.headers.map((v,j)=>{
     let max=0;
     for(const r of data)if(typeof r[j]==='string')max=Math.max(max,r[j].length);
     return max>=31?'wideCell':max>=15?'nameCell':max>6?'wordCell':'';
   });
   return `<div class="tablewrap" role="region" aria-label="${t('Tulosten vertailutaulukko','Result comparisons')}" tabindex="0"><table><thead><tr>${tab.headers.map((v,j)=>`<th scope="col" aria-sort="${idx===j?(record.down?'descending':'ascending'):'none'}">${btn('sort',E(v)+(idx===j?(record.down?' ↓':' ↑'):' ↕'),'sort',j)}</th>`).join('')}</tr></thead><tbody>${data.map(r=>`<tr>${r.map((v,j)=>`<td class="${typeof v==='number'?'numeric':classes[j]}">${E(F(v,5))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 };
 const pager=`<div class="pager">${btn('page',I('left',16)+t('Edelliset','Previous'),'quiet',-1)}<span aria-live="polite">${F(from+1)}–${F(to)} / ${F(N)}</span>${btn('page',t('Seuraavat','Next')+I('right',16),'quiet',1)}</div>`;
 $('#table').innerHTML=N?toolbar+(stack?cards():tbody())+pager:`<p>${t('Tällä valinnalla taulukko on tyhjä.','No table rows for this selection.')}</p>`;
 const buttons=$$('.pager button');if(buttons.length){buttons[0].disabled=page===0;buttons[1].disabled=page===last}
}

function showToast(message){
 clearTimeout(toastTimer);toast.textContent=message;toast.hidden=false;toastTimer=setTimeout(()=>toast.hidden=true,3200);
}
function inputError(text){
 const target=$('#inputError');if(!target)return;
 target.hidden=!text;target.textContent=text;
 if(text)target.scrollIntoView({block:'nearest'});
}
// Directory import only suggests tools. The user confirms fields in the regular dialog.
let finder=null,pendingFile=null;
function openFinder(f=null){
 if(!all||view!=='home')return;
 if(dialog.open)closeImport();
 readerId++;
 finder={file:null,book:null,index:-1,header:0};
 dialog.innerHTML=`<div class="modalTop"><h2 id="modalHeading">${t('Etsi työkalu aineistolle','Find a tool for your data')}</h2>${btn('close',I('x',20),'icon','',t('Sulje','Close'))}</div>
 <div class="modalBody"><p>${t('Sovellus vertaa sarakeotsikoita työkalujen kenttiin. Valitse ensin välilehti, jos tiedostossa on useita taulukoita.','The app compares your column headers with the tools. Choose a sheet if there is more than one.')}</p>
 <div class="filebox" id="filebox">${I('upload',25)}<div><b>${t('Pudota tiedosto tähän','Drop a file here')}</b><small>XLSX / CSV / TSV / JSON</small></div>
 <input id="findFile" type="file" accept=".json,.xlsx,.csv,.tsv,.txt" hidden>${btn('findChoose',t('Valitse tiedosto','Choose file'),'secondary')}</div>
 <div id="findBook"></div><div id="findStatus" class="fileinfo" role="status"></div>
 <div id="inputError" class="inputError" role="alert" hidden></div>
 <div id="findTools"></div>
 <div class="localnote">${I('lock',15)}${t('Käsittely tapahtuu selaimessasi. Suosi tunnisteettomia tietoja.','Processed in your browser. Use non-identifying data.')}</div></div>`;
 dialog.showModal();
 if(f)readFinder(f);else $('[data-action="findChoose"]').focus()
}
function finderHits(list,count,isWork=false){
 const name=finder.file.name;
 $('#findStatus').textContent=name+' · '+F(count)+' '+t('riviä','rows');
 const top=list.filter(r=>r.complete),use=top.length?top:list.filter(r=>r.compatible).slice(0,4);
 const intro=isWork?t('Tallennettu työ','Saved work'):top.length?t('Otsikot täsmäävät. Tarkista tiedot seuraavassa vaiheessa.','Matching headers. Check the data in the next step.'):t('Täydellistä osumaa ei löytynyt. Voit yhdistää sarakkeet itse.','No complete match. You can map the columns yourself.');
 const linkTool=(s,badge)=>btn('pickTool',`<span><b>${E(s.name)}${badge?' · '+E(badge):''}</b><small>${E(L(s.question))}</small></span>${I('arrow',18)}`,'candidate',s.id);
 const options=use.map(r=>linkTool(lab.describe(r.id),isWork?'':r.matched+' / '+r.needed)).join('');
 const others=lab.tools.filter(s=>!use.some(r=>r.id===s.id));
 $('#findTools').innerHTML=`<h3>${E(intro)}</h3>${options}${!isWork&&others.length?`<details class="fold" ${!use.length?'open':''}><summary>${t('Valitse toinen työkalu','Choose another tool')}</summary>${others.map(s=>linkTool(s,'')).join('')}</details>`:''}`;
}
async function finderSheet(){
 const index=Number($('#findSheet').value),header=$('#findHeader'),token=++readerId;
 inputError('');$('#findTools').innerHTML='';$('#findStatus').textContent='';
 if($('#findSheet').value==='')return;
 if(!header.checkValidity()){inputError(t('Anna otsikkorivin numero väliltä 1–10 000.','Use a header row between 1 and 10,000.'));return}
 finder.index=index;finder.header=Number(header.value)||0;
 $('#findStatus').textContent=t('Luetaan taulukkoa…','Reading sheet…');
 try{
   const sheet=await finder.book.read(index,finder.header);
   if(token!==readerId||!finder)return;
   header.placeholder=String(sheet.headRow);finderHits(lab.suggest(sheet,lang),sheet.records.length);
 }catch(e){if(token===readerId&&finder){$('#findStatus').textContent='';inputError(e.message)}}
}
async function readFinder(f){
 if(!finder||!f)return;
 const token=++readerId;
 finder={file:f,book:null,index:-1,header:0};
 inputError('');$('#findBook').innerHTML='';$('#findTools').innerHTML='';
 $('#findStatus').textContent=t('Luetaan aineistoa…','Reading data…');
 try{
  const job=/\.json$/i.test(f.name);
  if(f.size>(job?32:12)*1024*1024)throw Error(t('Tiedosto on liian suuri. Raja on ','File too large. Limit ')+(job?32:12)+t(' Mt.',' MB.'));
  if(/\.(?:xls|xlsb|xlsm|ods)$/i.test(f.name))throw Error(t('Tallenna taulukko XLSX- tai UTF-8 CSV -muodossa.','Save the sheet as XLSX or UTF-8 CSV.'));
  const buffer=await f.arrayBuffer();if(token!==readerId||!finder)return;
  if(/\.xlsx$/i.test(f.name)){
    const book=await openExcel(buffer,lang);if(token!==readerId||!finder)return;
    finder.book=book;
    $('#findBook').innerHTML=`<div class="bookFields"><label>${t('Välilehti','Worksheet')}<select id="findSheet"><option value="">${t('Valitse välilehti','Choose a sheet')}</option>${book.names.map((n,j)=>`<option value="${j}">${E(n)}</option>`).join('')}</select></label>
    <label>${t('Otsikkorivi','Header row')}<input id="findHeader" type="number" step="1" min="1" max="10000" placeholder="Auto"></label></div>`;
    $('#findStatus').textContent=f.name;
    if(book.names.length===1){$('#findSheet').value='0';return finderSheet()}
    $('#findSheet').focus();return
  }
  let text;
  try{text=new TextDecoder('utf-8',{fatal:true}).decode(buffer)}
  catch(e){throw Error(t('Tallenna taulukko UTF-8-muodossa.','Save the table in UTF-8.'))}
  if(job){
    let id;
    try{id=JSON.parse(text)?.id;if(!lab.tools.some(s=>s.id===id))throw Error()}
    catch(e){throw Error(t('Valitse Liikelabran työtiedosto.','Choose a Liikelabra work file.'))}
    const work=lab.loadWork(id,text,lang);
    return finderHits([{id,complete:true}],work.rows.length,true)
  }
  const input=lab.parse(text,lang);finderHits(lab.suggest(input,lang),input.records.length)
 }catch(e){if(token===readerId&&finder){$('#findStatus').textContent='';inputError(e.message)}}
}
function selectFoundTool(id){
 if(!finder?.file)return;
 const s=lab.describe(id);
 pendingFile={...finder,id:s.id};closeImport();location.hash=s.key
}
function closeImport(){
 finder=null;
 readerId++;parsed=null;xlsx=null;
 if(dialog.open)dialog.close();
 dialog.innerHTML='';
}
function openImport(){
 parsed=null;xlsx=null;readerId++;
 const s=current;
 dialog.innerHTML=`<div class="modalTop"><h2 id="modalHeading">${t('Tuo aineisto tai työ','Import data or work')}</h2>${btn('close',I('x',20),'icon','',t('Sulje','Close'))}</div>
 <div class="modalBody"><p>${E(schema(s))}</p>
 <div class="filebox" id="filebox">${I('upload',25)}<div><b>${t('Pudota tiedosto tähän','Drop a file here')}</b><small>XLSX / CSV / TSV / JSON · ${t('enintään','up to')} ${F(s.limit)} ${t('riviä','rows')}</small></div>
 <input id="fileinput" type="file" accept=".json,.xlsx,.csv,.tsv,.txt,text/csv,text/tab-separated-values,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>${btn('choose',t('Valitse tiedosto','Choose file'),'secondary')}</div>
 <div id="excelPanel" hidden></div><details class="paste"><summary>${t('Tai liitä taulukko leikepöydältä','Or paste a copied table')}</summary>
 <label for="pastearea">${t('Ota mukaan otsikkorivi.','Include the header row.')}</label>
 <textarea id="pastearea" rows="5" spellcheck="false" placeholder="${E(s.fields.map(v=>v[0]).join(';'))}"></textarea>${btn('paste',t('Lue sarakkeet','Read columns'),'secondary')}</details>
 ${s.fields.some(f=>f[1]==='km')?`<label class="units" for="units">${t('Tasokoordinaattien yksikkö','Projected coordinate unit')}<select id="units"><option value="1">${t('Kilometrit','Kilometres')} (km)</option><option value="1000">${t('Metrit','Metres')} (m)</option></select></label>`:''}
 <div id="inputError" class="inputError" role="alert" hidden></div><div id="mapping"></div> 
 <div class="localnote">${I('lock',15)}${t('Vain paikallinen laskenta. Käytä tunnisteettomia tietoja.','Local processing only. Use de-identified data.')}</div></div>
 <div class="modalFoot">${btn('example',I('down',15)+t('Esimerkki CSV','Example CSV'),'quiet')}${btn('apply',t('Laske tulos','Analyse data')+I('arrow',17),'primary')}</div>`;
 $('[data-action="apply"]',dialog).disabled=true;
 if(!dialog.open)dialog.showModal();
}
function loadText(text,filename){
 inputError('');parsed=null;$('#mapping').innerHTML='';$('[data-action="apply"]',dialog).disabled=true;
 try{
  const x=typeof text==='string'?lab.parse(text,lang):text;
  if(x.records.length>current.limit)throw Error(t('Liian monta riviä. Raja on ','Too many rows. The limit is ')+F(current.limit)+'.');
  parsed={...x,filename};
  const match=lab.guess(current.id,x.headers,true);
  $('.paste',dialog).open=false;
  $('#mapping').innerHTML=`<div class="fileinfo">${I('check',16)}<strong>${E(filename)}</strong><span>${F(x.records.length)} ${t('riviä','rows')}</span></div>
  <h3>${t('Yhdistä sarakkeet','Match columns')}</h3>
  <p>${t('Tarkista myös ensimmäisen rivin arvo ja yksikkö.','Check the first row and unit for each field.')}</p>
  <div class="mapRows">${lab.columns(current.id).map((v,j)=>`<div class="mapRow"><label for="map-${j}">${E(fieldLabel(v))}<small>${E(fieldType(v))}${!lab.required(current.id,j)?t(' · lisäsarake',' · extra field'):''}</small></label><div><select id="map-${j}" data-map="${j}"><option value="-1">${lab.required(current.id,j)?t('Valitse sarake','Select column'):t('Ei käytössä','Omit')}</option>${x.headers.map((h,k)=>`<option value="${k}" ${k===match[j]?'selected':''}>${E(h)}</option>`).join('')}</select><small id="sample-${j}"></small></div></div>`).join('')}</div>`;
  updateMatch();$('#mapping').scrollIntoView({block:'nearest'});
 }catch(e){inputError(e.message)}
}
function updateMatch(){
 if(!parsed||parsed.work)return;
 inputError('');
 const values=$$('select[data-map]',dialog).map(sel=>+sel.value);
 values.forEach((v,j)=>{
   const sample=$('#sample-'+j);
   sample.textContent=v<0?'':(parsed.records[0][v]||t('tyhjä','empty')).slice(0,100);
   const sel=$('#map-'+j);
   if(current.fields[j]?.[1]==='km'){
     const inMetres=$('#units')?.value==='1000',label=sel.parentNode.previousElementSibling;
     label.firstChild.nodeValue=fieldLabel(current.fields[j]).replace(/ km$/,inMetres?' m':' km');
     $('small',label).textContent=inMetres?'m':'km';
   }
   sel.setAttribute('aria-invalid',String(v<0?lab.required(current.id,j):values.filter(x=>x===v).length>1));
 });
 const mapped=values.filter(x=>x>=0);
 const valid=values.every((v,i)=>!lab.required(current.id,i)||v>=0)&&new Set(mapped).size===mapped.length;
 $('[data-action="apply"]',dialog).disabled=!valid;
 if(!valid)inputError(t('Valitse pakollisille kentille oma sarake. Kukin sarake voidaan valita vain kerran.','Map all required fields. Each column may be used only once.'));
}
function clearWorkbook(){
 xlsx=null;const panel=$('#excelPanel');
 if(panel){panel.hidden=true;panel.innerHTML=''}
}
function chooseWorksheet(book,filename,selected=-1,header=0){
 xlsx={book,filename};
 const choices=book.names.map((name,i)=>`<option value="${i}">${E(name)}</option>`).join('');
 const panel=$('#excelPanel');
 panel.hidden=false;
 panel.innerHTML=`<div class="bookFields"><label>${t('Välilehti','Worksheet')}<select id="sheetPick"><option value="">${t('Valitse välilehti','Choose sheet')}</option>${choices}</select></label>
 <label>${t('Otsikkorivi','Header row')}<input id="sheetHeader" type="number" step="1" min="1" max="10000" inputmode="numeric" placeholder="${t('Auto','Auto')}"></label></div>
 <p id="sheetMessage" role="status"></p>`;
 const key=quote(current.name);
 const matched=book.names.findIndex(n=>[key,current.id+' '+key,current.key,current.id+'-'+current.key,String(current.id)].includes(quote(n)));
 const select=$('#sheetPick');
 if(selected>=0){select.value=String(selected);if(header)$('#sheetHeader').value=String(header);return readSheet()}
 if(matched>=0||book.names.length===1){select.value=String(Math.max(matched,0));return readSheet()}
 select.focus();
}
async function readSheet(){
 if(!xlsx)return;
 const token=++readerId,sel=$('#sheetPick'),header=$('#sheetHeader'),info=$('#sheetMessage');
 parsed=null;inputError('');$('#mapping').innerHTML='';$('[data-action="apply"]',dialog).disabled=true;
 info.textContent='';
 if(sel.value==='')return;
 if(!header.checkValidity()){inputError(t('Anna otsikkorivin numero väliltä 1–10 000.','Use a header row between 1 and 10,000.'));return}
 const {book,filename}=xlsx,idx=Number(sel.value);
 info.textContent=t('Luetaan taulukkoa…','Reading sheet…');
 try{
  const sheet=await book.read(idx,Number(header.value)||0);
  if(token!==readerId||!dialog.open)return;
  header.placeholder=String(sheet.headRow);
  info.textContent=[t('Otsikot rivillä ','Headers on row ')+sheet.headRow+'.',
   sheet.cached?t('Kaavoista käytetään tiedostoon tallennettua tulosta.','Formula cells use their saved results.'):'',
   sheet.hidden?t('Piilotettuja rivejä mukana ','Includes hidden rows, total ')+sheet.hidden+'.':''].filter(Boolean).join(' ');
  loadText(sheet,filename+' · '+book.names[idx]);
 }catch(e){if(token===readerId&&dialog.open){info.textContent='';inputError(e.message)}}
}
async function loadFile(f){
 if(!f)return;
 if(!dialog.open)openImport();
 const token=++readerId;clearWorkbook();
 parsed=null;$('#mapping').innerHTML='';$('[data-action="apply"]',dialog).disabled=true;inputError('');
 try{
   const job=/\.json$/i.test(f.name);
   if(f.size>(job?32:12)*1024*1024)throw Error(t('Tiedosto on liian suuri. Raja on ','File too large. Limit ')+(job?32:12)+t(' Mt.',' MB.'));
   if(/\.(?:xls|xlsb|xlsm|ods)$/i.test(f.name))throw Error(t('Tallenna taulukko XLSX- tai UTF-8 CSV -muodossa.','Save the sheet as XLSX or UTF-8 CSV.'));
   const buffer=await f.arrayBuffer();if(token!==readerId||!dialog.open)return;
   if(/\.xlsx$/i.test(f.name)){
     const book=await openExcel(buffer,lang);
     if(token!==readerId||!dialog.open)return;
     return chooseWorksheet(book,f.name)
   }
   let text;
   try{text=new TextDecoder('utf-8',{fatal:true}).decode(buffer)}
   catch(e){throw Error(t('Tallenna tiedosto UTF-8-muodossa.','Save the file as UTF-8.'))}
   if(job){
     const work=lab.loadWork(current.id,text,lang);parsed={work,filename:f.name};
     $('.paste',dialog).open=false;
     $('#mapping').innerHTML=`<div class="fileinfo">${I('check',16)}<strong>${E(f.name)}</strong><span>${F(work.rows.length)} ${t('riviä','rows')}</span></div><h3>${t('Jatka työtä','Resume work')} · ${E(current.name)}</h3><p>${current.params.map(p=>E(L(p.label))+' '+E(optLabel(p,work.options[p.key]))).join(' · ')}</p><p>${t('Laskenta korvaa näkymän aineiston ja asetukset.','Analysis replaces the data and settings in this view.')}</p>`;
     $('[data-action="apply"]',dialog).disabled=false;$('#mapping').scrollIntoView({block:'nearest'});return;
   }
   loadText(text,f.name)
 }catch(e){if(token===readerId)inputError(e.message)}
}
function apply(){
 if(!parsed)return;
 try{
  if(parsed.work){
   const {rows,options,source}=parsed.work;
   const caseNo=source.startsWith('case')?Number(source.slice(4)):-1;
   replaceData({...fresh(),rows:source==='primary'?null:rows,options,caseNo,filename:source==='import'?parsed.filename:''});
   closeImport();tool(current);showToast(t('Tallennettu työ avattu.','Saved work opened.'));return;
  }
  const rows=lab.fromParsed(current.id,parsed,$$('select[data-map]',dialog).map(s=>+s.value),lang);
  if($('#units')?.value==='1000')for(const r of rows)for(const k of ['x','y']){
    const s=String(r[k]).trim().replace(/([0-9])[ \u00a0\u202f](?=\d{3}(?:\b|[,.]))/g,'$1').replace(',','.');
    if(!s||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))throw Error(t('Tarkista metrimääräiset koordinaatit.','Check the coordinates in metres.'));
    r[k]=Number(s)/1000;
  }
  // Preserve explicit settings. Missing calibration in clock mode is reported in the result.
  const settings={...record.options};
  lab.run(current.id,rows,settings,lang);
  replaceData({...fresh(),options:settings,rows:lab.validate(current.id,rows,lang),filename:parsed.filename});
  closeImport();tool(current);showToast(t('Oma aineisto on käytössä.','Using your data.'));
 }catch(e){inputError(e.message)}
}
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),12000);
}
function saveCSV(example,outlook=false){
 const id=current.id,key=current.key,fi=lang==='fi';
 const table=example?[current.fields.map(fieldLabel),...lab.validate(id,lab.example(id),lang).map(r=>current.fields.map(([k])=>r[k]))]:outlook?[report.outlook.headers,...report.outlook.rows]:[report.table.headers,...report.table.rows];
 download(key+'-'+(example?t('esimerkki','example'):outlook?t('arvio','estimate'):t('tulokset','results'))+'-'+lang+'.csv','\uFEFF'+lab.csv(table,fi?';':',',fi),'text/csv;charset=utf-8');
}
function saveSession(){
 try{
  const source=activeCase()?'case'+record.caseNo:record.rows?'import':'primary';
  const data=lab.saveWork(current.id,record.rows||lab.exampleCSV(current.id),record.options,lang,source);
  download(current.key+'-'+t('tyo','work')+'.json',data,'application/json;charset=utf-8');
 }catch(e){showToast(e.message)}
}
function saveSelection(){
 const table=selectedTable(),rows=selectedRows(table);
 const fi=lang==='fi',suffix=record.outlook?'estimate':record.detail>=0?'report'+(record.detail+1):'main';
 download(current.key+'-'+suffix+'-'+lang+'.csv','\uFEFF'+lab.csv([table.headers,...rows],fi?';':',',fi),'text/csv;charset=utf-8');
}
function useCase(i){
 const item=config.cases[current.id][i];if(!item)return;
 try{
  const rows=lab.validate(current.id,item.csv,lang);
  lab.run(current.id,rows,item.options,lang);
  replaceData({...fresh(),caseNo:i,rows,options:{...item.options}});
  tool(current);$('#results').scrollIntoView({block:'start'});showToast(L(item.name));
 }catch(e){showToast(e.message)}
}
function fitLabels(node){
 $$('text[data-width]',node).forEach(n=>{
   let chars=Array.from(n.textContent);const limit=+n.dataset.width;
   while(chars.length>1&&n.getComputedTextLength()>limit){chars.pop();n.textContent=chars.join('').trimEnd()+'…'}
 });
}
function makePlot(){
 const c=report.chart, width=c.type==='heat'?Math.max(920,c.cues.length*12+118):920;
 const scratch=document.createElement('div');
 scratch.style.cssText='position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden';
 scratch.setAttribute('aria-hidden','true');
 scratch.innerHTML=drawFigure(c,lang,width);
 document.body.appendChild(scratch);
 let svg,w,h;
 try{
   fitLabels(scratch);
   const inner=scratch.firstElementChild;
   h=+inner.getAttribute('height');w=+inner.getAttribute('width');
   svg=new XMLSerializer().serializeToString(inner);
 }finally{scratch.remove()}
 const W=w+72,ctx=document.createElement('canvas').getContext('2d');
 let y=12;
 function label(words,size,weight,fill){
   ctx.font=`${weight} ${size}px "Segoe UI", Arial, sans-serif`;
   const lines=[];
   let line='';
   for(const word of words.split(/\s+/)){
     const next=line?line+' '+word:word;
     if(line&&ctx.measureText(next).width>w-26){lines.push(line);line=''}
     line=line?line+' '+word:word;
   }
   if(line)lines.push(line);
   return lines.map(l=>`<text x="36" y="${y+=Math.ceil(size*1.45)}" fill="${fill}" font-weight="${weight}" font-size="${size}">${E(l)}</text>`).join('');
 }
 const intro=label(`Liikelabra · ${current.name} · ${activeCase()?dataName(current):record.rows?t('Oma aineisto','Imported data'):sourceText(current)}`,15,600,'#007b76');
 const title=label(c.title+(c.unit?' ('+c.unit+')':''),21,700,'#170d49');
 const top=y+18;y=Math.ceil(top+h+10);
 const info=label(current.params.filter(p=>!$(`input[data-key="${p.key}"]`)?.disabled).map(p=>L(p.label)+' '+optLabel(p,report.options[p.key])).join(' · '),13,400,'#504e68');
 const H=y+22;
 const full=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Segoe UI, Arial, sans-serif" role="img"><title>${E(c.title)}</title><rect width="100%" height="100%" fill="white"/>${intro}${title}<g transform="translate(36 ${top})">${svg}</g>${info}</svg>`;
 return {full,W,H}
}
async function savePlot(png=false){
 const name=current.key+'-'+lang, type='image/svg+xml;charset=utf-8';
 try{
   const {full,W,H}=makePlot();
   if(!png)return download(name+'.svg',full,type);
   const canvas=document.createElement('canvas'),img=new Image();
   const scale=Math.min(2,8192/W,8192/H,Math.sqrt(16e6/(W*H)));
   canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
   const url=URL.createObjectURL(new Blob([full],{type}));
   try{
     img.src=url;await img.decode();
     canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   }finally{URL.revokeObjectURL(url)}
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!blob)throw Error();
   download(name+'.png',blob,'image/png')
 }catch(e){showToast(t('Kuvan vienti epäonnistui. Kokeile tulostusta.','Image export failed. Try Print.'))}
}
function render(change=false){
 clearTimeout(timer);plotObserver?.disconnect();tip.hidden=true;clearTimeout(toastTimer);toast.hidden=true;toast.textContent='';
 if(dialog.open)closeImport();
 const key=location.hash.slice(1);
 if(key==='content'){root.focus();return}
 let next=lab.tools.find(s=>s.key===key||String(s.id)===key);
 if(!next&&!all&&key!=='help')next=lab.tools[0];
 const prev=view;
 if(prev==='home'&&next)lastListY=window.scrollY;
 view=next?'tool':key==='help'?'help':key==='research'&&all?'research':'home';
 document.documentElement.lang=lang;
 document.title=(next?next.name+' · ':'')+'Liikelabra'+(all?' 21–40':'');
 renderHead();
 if(next)tool(next);
 else{
   current=record=report=null;
   if(view==='home')home();else if(view==='research')research();else help();
 }
 if(change){
   window.scrollTo(0,view==='home'&&prev==='tool'?lastListY:0);
   root.focus({preventScroll:true})
 }
}
function dispatch(a,v,node){
 if($('#results[aria-busy="true"]')&&!['close','import','lang','view'].includes(a))compute();
 switch(a){
  case 'lang':if(lang!==v){lang=v;render()}break;
  case 'browse':$('#directory').scrollIntoView({block:'start'});$('#filter').focus({preventScroll:true});break;
  case 'cat':cat=+v;list();break;
  case 'clear':cat=-1;search='';$('#filter').value='';list();break;
  case 'view':subview=v;tool(current);window.scrollTo(0,0);break;
  case 'scenario':
   record.options={...config.scenarios[current.id].options};record.page=0;tool(current);
   $('#results').scrollIntoView({block:'start'});break;
  case 'reset':record.options={};record.page=0;tool(current);break;
  case 'revert':replaceData(fresh());tool(current);break;
  case 'undo':restoreData();break;
  case 'example':saveCSV(true);break;
  case 'save':saveSession();break;
  case 'alternative':useCase(+v);break;
  case 'caseCSV':if(activeCase())download(activeCase().file,'\uFEFF'+activeCase().csv,'text/csv;charset=utf-8');break;
  case 'tableCSV':if(report)saveSelection();break;
  case 'detail':
  case 'mainTable':
  case 'outlook':record.outlook=a==='outlook';record.detail=a==='detail'?+v:-1;record.page=0;record.sort=-1;record.filter='';$('#rowFilter').value='';$('#tabular').open=true;renderTable();$('#tabular').scrollIntoView({block:'nearest'});break;
  case 'forecast':if(report?.outlook)saveCSV(false,true);break;
  case 'export':if(report)saveCSV(false);break;
  case 'figure':case 'png':if(report)savePlot(a==='png');break;
  case 'print':window.print();break;
  case 'finder':openFinder();break;
  case 'findChoose':$('#findFile').value='';$('#findFile').click();break;
  case 'pickTool':selectFoundTool(+v);break;
  case 'import':openImport();break;
  case 'close':closeImport();break;
  case 'choose':$('#fileinput').value='';$('#fileinput').click();break;
  case 'paste':readerId++;clearWorkbook();loadText($('#pastearea').value,t('Liitetty taulukko','Pasted table'));break;
  case 'apply':apply();break;
  case 'page':record.page+=+v;renderTable();break;
  case 'tableStyle':record.tableStyle=v;renderTable();break;
  case 'reverseRows':record.down=!record.down;record.page=0;renderTable();break;
  case 'sort':{
    const x=$('.tablewrap').scrollLeft;record.down=record.sort===+v?!record.down:false;record.sort=+v;record.page=0;renderTable();$('.tablewrap').scrollLeft=x;break
  }
 }
 // Keep the keyboard in the part of the interface just operated after a rerender.
 if(['alternative','scenario','apply'].includes(a)&&!dialog.open){
   $('#results')?.focus({preventScroll:a!=='apply'});
 }else if(!node.isConnected&&['view','lang','cat','sort','tableStyle','reverseRows','reset','clear','revert','undo'].includes(a)){
   const same=$$(`button[data-action="${a}"]`).find(b=>b.dataset.arg===v);
   const target=same||(a==='clear'?$('#filter'):$('#drop'))||root;
   target.focus({preventScroll:true})
 }else if(a==='page'&&node.disabled){
   ($('.pager button:enabled')||$('#rowFilter'))?.focus({preventScroll:true})
 }
}
document.addEventListener('click',e=>{
 const action=e.target.closest('button[data-action]');if(!action||action.disabled)return;
 dispatch(action.dataset.action,action.dataset.arg,action)
});
document.addEventListener('input',e=>{
 const el=e.target;
  if(el.id==='filter'){search=el.value;list();return}
  if(el.id==='rowFilter'){record.filter=el.value;record.page=0;renderTable();return}
 if(el.matches('input[type="range"]')){
   const k=el.dataset.key,p=current.params.find(q=>q.key===k),x=+el.value;
   record.options[k]=x;record.page=0;
   el.style.setProperty('--pct',(x-p.min)/(p.max-p.min)*100+'%');
   el.setAttribute('aria-valuetext',optLabel(p,x));$('#out-'+k).value=optLabel(p,x);
   clearTimeout(timer);$('#results').setAttribute('aria-busy','true');timer=setTimeout(compute,125);
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='sortField'){record.sort=+el.value;record.down=false;record.page=0;renderTable();$('#sortField')?.focus({preventScroll:true});return}
 if(el.id==='findFile')readFinder(el.files[0]);
 if(el.id==='findSheet'){$('#findHeader').value='';$('#findHeader').placeholder='Auto';finderSheet()}
 if(el.id==='findHeader')finderSheet();
 if(el.id==='fileinput')loadFile(el.files[0]);
 if(el.id==='sheetPick'){$('#sheetHeader').value='';$('#sheetHeader').placeholder='Auto';readSheet()}
 if(el.id==='sheetHeader')readSheet();
 if(el.matches('select[data-map]')||el.id==='units')updateMatch();
 if(el.matches('input[type="range"]'))compute();
});
document.addEventListener('dragover',e=>{
 if(!e.dataTransfer.types.includes('Files'))return;
 e.preventDefault();e.dataTransfer.dropEffect=(view==='home'||view==='tool'&&subview==='results')?'copy':'none';
 const drop=dialog.open?$('#filebox'):view==='home'?$('.findbutton'):$('#drop');if(drop)drop.classList.add('hot');
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$$('.hot').forEach(el=>el.classList.remove('hot'))});
document.addEventListener('drop',e=>{
 if(!e.dataTransfer.files.length)return;
 e.preventDefault();$$('.hot').forEach(el=>el.classList.remove('hot'));
 if(view==='home')finder?readFinder(e.dataTransfer.files[0]):openFinder(e.dataTransfer.files[0]);
 else if(view==='tool'&&subview==='results')loadFile(e.dataTransfer.files[0]);
 else showToast(t('Avaa ensin työkalun analyysinäkymä.','Open the analysis view of a tool first.'))
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeImport()});
document.addEventListener('pointermove',e=>{
 const hint=e.target.closest('#plot [data-hint]');
 if(!hint||e.pointerType==='touch'){tip.hidden=true;return}
 tip.textContent=hint.dataset.hint;tip.hidden=false;
 tip.style.left=Math.max(8,Math.min(e.clientX+13,innerWidth-tip.offsetWidth-9))+'px';
 tip.style.top=Math.max(8,Math.min(e.clientY+18,innerHeight-tip.offsetHeight-9))+'px';
});
window.addEventListener('scroll',()=>{tip.hidden=true},{passive:true});
window.addEventListener('hashchange',()=>{
 const next=pendingFile;pendingFile=null;
 subview='results';render(true);
 if(next&&current?.id===next.id){
  openImport();
  if(next.book)chooseWorksheet(next.book,next.file.name,next.index,next.header);else loadFile(next.file)
 }
});
window.addEventListener('beforeprint',()=>{if(report&&$('#plot'))$('#plot').innerHTML=drawFigure(report.chart,lang,790)});
window.addEventListener('afterprint',()=>renderPlot());
if('scrollRestoration' in history)history.scrollRestoration='manual';
render();
