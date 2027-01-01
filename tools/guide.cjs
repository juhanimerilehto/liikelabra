'use strict';
// Numbers in the guide are recomputed by the product or read from a named test, never inferred from a screenshot.
const lab=require('../index.js');
const {sources,notes}=require('../src/notes.json');
const experiments={
 32: ['product-travel','hsl'],37:['product-sports','league'],39:['queue39','syn']
};
function example(id,options={}){
  return [28,34,38,40].includes(id)?lab.runCase(id,1,options):lab.run(id,lab.exampleCSV(id),options);
}
function get(id){
 const a=example(id).audit;
 switch(id){
 case 21:return [5,10,15].map(cut=>example(21,{cut,grid:1}).audit.worst);
 case 22:return [a.low,a.central,a.high];
 case 23:{const b=example(23,{absent:2}).audit;return [b.before,b.before-b.fix]}
 case 24:return [a.regular,a.worst,example(24,{nextWeek:1}).audit.worst];
 case 25:return [a.baseline,a.noGap,a.mae];
 case 26:return [a.lower,a.pairLoss,a.upper];
 case 27:return [a.left,a.right];
 case 28:return [a.mid,a.networkWithin];
 case 29:return [a.oneAudit,a.guarantee];
 case 30:return a.frontier.slice(0,3);
 case 31:return [a.plain,a.mae,a.lag.mae];
 case 32:return require('../tests/results/product-travel.json')[32].months.map(e=>e.gain);
 case 33:return [a.typical,a.clockOnly,a.max];
 case 34:return [a.base,a.mae,a.fixed];
 case 35:return [a.n,a.areas-a.n];
 case 36:return [a.avgWidth,a.widths[0],a.widths[2]];
 case 37:return [30,60,90].map(days=>require('../tests/results/product-sports.json')[37].observed.filter(e=>e.days===days).reduce((s,e)=>s+e.usable,0));
 case 38:return [a.rate/100,a.control/100];
 case 39:{const s=require('../tests/results/queue39.json').aggregate[8].scores;return [s.z_cancel.tp,s.model.tp,s.greedy.tp]}
 case 40:{const rows=example(40).reports.at(-1).rows;return Array.from({length:9},(_,j)=>rows.filter(r=>r[2]===10+j).length)}
 }
}
const cards=[
[21,'0',
['Kuinka moni voi menettää viidenneksen tuestaan?','How many recipients could lose a fifth of their grant?'],
['Suurin saajamäärä eri säästötavoitteilla','Maximum number of recipients affected by each cut'],
['5 %|10 %|15 %','5%|10%|15%'],
['Kun 10 %:n säästö jaetaan kahdelle avustuslajille, jopa 122 saajaa 337:stä voi menettää vähintään viidenneksen tuestaan.','If Helsinki cut its budget by 10% across two grant types, up to 122 of 337 recipients could lose at least a fifth of their total.'],
['Sama säästö onnistuu myös ilman näin suuria menetyksiä. Kokeile, miten leikkauksen jako vaikuttaa tulokseen.','Another split meets the same savings target without anyone losing a fifth. Try changing how the cuts are shared.'],
['Helsingin kaupunki, liikunta-avustukset 2025. Laskelma käyttää sentin tarkkuutta.','City of Helsinki sports grants, 2025. Cuts are allocated to the nearest cent.']],
[22,'0.00',
['Selittääkö hakemusten jakauma muutoksen?','Could the mix of applications explain the change?'],
['Hyväksymisasteen muutos, prosenttiyksikköä','Change in approval rate, percentage points'],
['Pienin|Keskijakauma|Suurin','Lowest|Average mix|Highest'],
['Helsingissä hyväksyttyjen hakemusten osuus kasvoi kaikilla neljän avustuslajin sallituilla painotuksilla.','Helsinki approved a larger share of applications under every mix of the four grant types tested.'],
['Painoa sai siirtää 15 prosenttiyksikköä. Tarkista tulos myös oman organisaatiosi hakemusjakaumalla.','We allowed a shift of 15 percentage points between grant types. Try the mix of applications your organisation receives.'],
['Helsingin kaupunki, liikunta-avustukset 2023 ja 2025. Kummallekin vuodelle annetaan sama jakauma.','City of Helsinki sports grants in 2023 and 2025. Each comparison uses the same mix for both years.']],
[23,'0',
['Mihin tehtävään tarvitaan varahenkilö?','Which role needs another trained volunteer?'],
['Tilanteet, joissa tehtäviä jää täyttämättä','Scenarios with at least one unfilled role'],
['Ennen koulutusta|Koulutuksen jälkeen','Before training|After training'],
['Kun kaksi ihmistä jää pois, mahdollisia pareja on 66. Yhden vapaaehtoisen lisäkoulutus ratkaisee niistä 31.','Two people can be absent in 66 different combinations. Training one volunteer for an extra role resolves 31 cases.'],
['Tarkista myös jäljelle jäävät 16 tilannetta. Työkalu olettaa, että muut vapaaehtoiset pääsevät paikalle.','Check the 16 remaining cases. The calculation assumes that all other volunteers can attend.'],
['Liikelabran simulaatio. Tapahtumassa on 12 vapaaehtoista ja 10 samanaikaista tehtävää.','Liikelabra simulation with 12 volunteers and 10 positions to fill at the same time.']],
[24,'0',
['Kannattaako siirtää myös seuraavan viikon vuoroa?','Should you move next week’s training session too?'],
['Koko kauden aikahaitta, painotettua minuuttia','Scheduling cost for the season, weighted minutes'],
['Normaali kausi|Yksi viikko|Kaksi viikkoa','No cancellation|One week|Two weeks'],
['Kun yksi vuoro peruuntuu, lupa siirtää myös seuraavan viikon harjoitusta pienentää pahinta haittaa 30 painotetulla minuutilla.','Rescheduling the following week too saves 30 weighted minutes in the worst cancellation scenario.'],
['Haittaa kertyy, kun aloitusaika poikkeaa toiveesta tai vaihtelee viikosta toiseen. Sovi painot ryhmän kanssa.','The score penalises changes between weeks and deviations from the preferred time. Agree on the weights with your group.'],
['Liikelabran simulaatio. Kaudella on 12 viikkoa ja toiveaika on klo 18.','Liikelabra simulation over 12 weeks with a preferred start time of 6 pm.']],
[25,'0.00',
['Auttaako tauon pituus arvioimaan osallistumista?','Does a break help predict attendance?'],
['Keskimääräinen virhe, prosenttiyksikköä','Mean absolute error, percentage points'],
['Viikonpäivä|Ilman taukoa|Tauko mukana','Weekday|Without gap|With gap'],
['Harjoitusten välinen aika paransi arviota tässä simulaatiossa. Pienempi pylväs tarkoittaa tarkempaa arviota.','Time since the previous session improved estimates in this simulation. A shorter bar means a more accurate estimate.'],
['Simulaatiossa tauko vaikutti osallistumiseen jo lähtökohtaisesti. Testaa yhteys omalla ryhmälläsi ennen käyttöä.','The simulation deliberately included a break effect. Check whether it holds for your own group before using it.'],
['Liikelabran simulaatio. Ryhmässä on 45 henkilöä ja vertailussa 69 harjoituskertaa.','Liikelabra simulation of 45 participants. The test covers 69 sessions.']],
[26,'0',
['Mitkä kentät kannattaa korjata eri aikaan?','Which pitches should close at different times?'],
['Molemmista kentistä riippuvia asukkaita','Residents who depend on this pair of pitches'],
['Alaraja|Ruudun keskipiste|Yläraja','Lower bound|Cell centre|Upper bound'],
['Jos Korpilahden molemmat kentät suljetaan, vähintään 1 541 asukasta jää ilman kenttää kahden kilometrin säteellä.','Closing both Korpilahti pitches together would leave at least 1,541 residents without a pitch within two kilometres.'],
['Asukkaiden sijainti tunnetaan ruudun tarkkuudella. Tarkista kävelymatkat ja aluerajan ulkopuoliset kentät erikseen.','Residents are located within grid cells. Check walking routes and pitches beyond the study boundary separately.'],
['LIPAS 2026 ja Tilastokeskuksen väestöruudut 2025. Etäisyydet on mitattu linnuntietä.','LIPAS, 2026, and Statistics Finland population grid, 2025. Distances are straight lines.']],
[27,'0',
['Hyötyvätkö molemmat kunnat salien jakamisesta?','Would both towns gain by sharing sports halls?'],
['Matkasäästön alaraja kotikunnittain, km yhteensä','Minimum total distance saved by home town, km'],
['Jyväskylä|Laukaa','Jyväskylä|Laukaa'],
['Naapurikunnan sali olisi lähempänä ainakin 145 asukkaalle kummassakin kunnassa. Matkasäästö on suurempi Jyväskylän puolella.','A hall across the border would be closer for at least 145 residents in each town. Jyväskylä residents would save more distance.'],
['Laskelma olettaa yhtä monta paikkaa kumpaankin suuntaan. Tarkista salien vapaat vuorot ja todellinen kysyntä.','The calculation assumes equal quotas in each direction. First check demand and whether both halls have space.'],
['LIPAS 2026 ja Tilastokeskuksen väestöruudut 2025. Kummastakin kunnasta valittiin 145 asukasta.','LIPAS, 2026, and Statistics Finland population grid, 2025. Each direction covers 145 residents.']],
[28,'0',
['Mahtuuko uinti ja ulkosali kuuden kilometrin lenkille?','Can one six-kilometre loop include a swim and a gym?'],
['Asukkaat, joiden kotiruudusta lenkki onnistuu','Residents in cells with a qualifying loop'],
['Linnuntietä|Tieverkkoa pitkin','Straight lines|Road network'],
['Kun lenkki seuraa teitä, sen piiriin jää Jyväskylän seudulla noin 34 000 asukasta vähemmän kuin linnuntietä laskettuna.','Around Jyväskylä, roughly 34,000 fewer residents qualify when the loop follows roads instead of straight lines.'],
['Reitti alkaa kotiruudun keskeltä ja päättyy sinne. Tarkista maastossa, sopiiko reitti kävelyyn.','The loop starts and ends at the centre of a home cell. Check the route in person before recommending it for walking.'],
['LIPAS, Tilastokeskus ja Väyläviraston Digiroad 3/2025. Mukana ovat Jyväskylä, Laukaa ja Muurame.','LIPAS, Statistics Finland and Digiroad 3/2025. The area covers Jyväskylä, Laukaa and Muurame.']],
[29,'0',
['Minkä kentän maksutieto kannattaa tarkistaa ensin?','Which pitch fee should you check first?'],
['Asukkaat, joiden tilanne selviää vähintään','Minimum number of residents with a clear answer'],
['Yksi tarkistus|Kaksi tarkistusta','One check|Two checks'],
['Aloita Tiituspohjan koulun pallokentästä. Sen vastaus ratkaisee, kannattaako seuraavaksi kysyä Melakujan vai Leppäveden kentästä.','Start with the pitch at Tiituspohja school. The answer tells you whether to check Melakuja or Leppävesi next.'],
['Tavoitteena on selvittää, onko lähellä maksuton kenttä. Vapaista vuoroista tarvitaan erillinen tieto.','The aim is to find out if residents have a free pitch nearby. You still need booking records to check availability.'],
['LIPAS ja Tilastokeskus. Maksutieto puuttui 68 kentältä 119:stä. Tarkastelusäde on 2 km.','LIPAS and Statistics Finland. Fee status was missing for 68 of 119 pitches. The search radius is 2 km.']],
[30,'0',
['Selittääkö kellonaika eroa pyöräilyssä?','How much of the cycling gap comes down to timing?'],
['Yhteen sopivat ohitukset päivässä keskimäärin','Average crossings per day matched across profiles'],
['Sama tunti|Enintään 1 h|Enintään 2 h','Same hour|Up to 1 h|Up to 2 h'],
['Tunnin jousto sovittaa lähes kaikki lauantain ohitukset arkipäivän määriin. Arkena sillalla kulkee silti paljon enemmän pyöräilijöitä.','A one-hour shift matches nearly all Saturday crossings to the weekday profile. Weekdays still have far more crossings.'],
['Laskuri rekisteröi ohituksia. Näistä määristä ei voi päätellä, ketkä pyöräilivät kumpanakin päivänä.','The counter records crossings. The totals cannot tell us whether the same people cycled on both days.'],
['Helsingin Auroransilta, touko–elokuu 2025. Vertailussa on 52 arkipäivää tiistaista torstaihin ja 18 lauantaita.','Auroransilta, Helsinki, May–August 2025. The comparison covers 52 Tuesdays to Thursdays and 18 Saturdays.']],
];
const more=[
[31,'0.0',
['Auttaako aiempien päivien lumitieto?','Does earlier snow depth help estimate cycling?'],
['Keskimääräinen virhe, ohitusta päivässä','Mean absolute error, crossings per day'],
['Päivän sää|Hitaasti sulava lumi|Lumi 5 päivää sitten','Today’s weather|Gradual melt|Snow 5 days ago'],
['Auroransillalla viiden päivän takainen lumitieto pienensi virhettä enemmän kuin laskennallinen sulaminen.','At Auroransilta, snow depth five days earlier reduced the error more than a gradual snowmelt model.'],
['Laskenta käytti jo mitattua säätä. Huomisen liikennemäärän arviointi vaatisi myös sääennusteen.','The calculation used observed weather. To estimate tomorrow’s crossings, you would also need a weather forecast.'],
['Helsingin kaupunki ja Ilmatieteen laitos. Vuoden 2025 testissä oli 338 päivää.','City of Helsinki and Finnish Meteorological Institute. The test covered 338 days in 2025.']],
[32,'0.00',
['Näkyvätkö aamun pyörämatkat illan paluureiteissä?','Do evening bike trips mirror the morning routes?'],
['Lisä vastaavuuteen, prosenttiyksikköä','Extra overlap on the same day, percentage points'],
['Toukokuu|Kesäkuu|Heinäkuu|Elokuu','May|June|July|August'],
['Aamun reitit vastasivat paremmin saman illan vastakkaisia matkoja kuin muiden vastaavien viikonpäivien iltamatkoja.','Morning routes overlapped more with return trips that evening than with trips on other evenings of the same weekday.'],
['Vertailu koskee reittien osuuksia. Se ei kerro, ketkä pyöräilivät molempiin suuntiin.','The comparison uses the share of trips on each route. It cannot identify who rode in both directions.'],
['HSL:n kaupunkipyörät 2022. Huhtikuussa valittuja 24 reittiä seurattiin neljä kuukautta.','HSL city bikes, 2022. The test followed 24 routes selected in April for the next four months.']],
[33,'0',
['Montako pyörää asemilla tarvitaan aamulla?','How many bikes should stations start with?'],
['Aloitusvarasto yhteensä, pyörää','Opening stock across all stations, bikes'],
['Perustilanne|Kellovirhe|Myös lisäviive','Typical timing|Clock error|Plus delays'],
['Kun pyörä on käytettävissä kymmenen minuutin kuluttua palautuksesta, asemat tarvitsevat yhteensä 728 pyörää.','If each bike becomes available ten minutes after return, the stations need a total of 728 bikes at the start.'],
['Kellovirhe ja ylimääräiset viiveet nostavat tarvetta. Tarkista erikseen, mahtuvatko pyörät asemille.','Clock errors and late returns raise the requirement. Check whether each station has enough docks.'],
['HSL, 24 kaupunkipyöräasemaa 8.6.2021. Oletuksena enintään yksi ylimääräinen puolen tunnin viive asemaa kohti.','HSL, 24 stations on 8 June 2021. The test allows one extra 30-minute delay per station.']],
[34,'0.00',
['Mitä viidennen luokan Move!-tulos kertoo?','What does the grade 5 Move! result tell us?'],
['8. luokan arvion virhe, prosenttiyksikköä','Mean absolute error for grade 8, percentage points'],
['Vain 8. luokka|Opitut painot|Kiinteät painot','Grade 8 only|Learned weights|Fixed weights'],
['Viidennen luokan tulos auttoi arvioimaan heikon toimintakyvyn osuutta kolme vuotta myöhemmin. Kiinteät painot toimivat parhaiten.','Grade 5 results helped estimate the share with low physical capacity three years later. Fixed weights gave the smallest error.'],
['Vertailu seuraa kuntia. Kuntaan muuttaneet tai sieltä pois lähteneet oppilaat voivat vaikuttaa tulokseen.','The comparison follows municipalities. Pupils moving in or out can change a municipality’s result.'],
['Move! ja THL:n Sotkanet. Mukana on 580 kuntakohtaista vuositulosta vuosilta 2024–2026.','Move! and THL Sotkanet. The test covers 580 municipal results for 2024–2026.']],
[35,'0',
['Voiko puuttuva tieto kääntää liikuntatrendin?','Could missing data reverse the activity trend?'],
['Kuntien määrä vuosien 2023 ja 2025 vertailussa','Municipalities in the 2023 and 2025 comparison'],
['Molemmat vuodet|Tietoja puuttuu','Both years|Data missing'],
['Täydet tiedot antaneissa kunnissa vähintään tunnin päivässä liikkuvien osuus nousi keskimäärin 2,92 prosenttiyksikköä.','Where both years were available, the share active for an hour a day rose by an average of 2.92 percentage points.'],
['Kun kaikki 266 kuntaa lasketaan mukaan, muutos voi olla −4,67 tai jopa +8,48 prosenttiyksikköä. Suunta jää auki.','Across all 266 municipalities, the mean change could range from −4.67 to +8.48 percentage points. The direction is uncertain.'],
['THL:n Kouluterveyskysely, 8. ja 9. luokka. Jokaisen kunnan paino on sama.','THL School Health Promotion Study, grades 8 and 9. Each municipality has equal weight.']],
[36,'0.0',
['Mikä lisätieto auttaisi kyselyn tulkinnassa?','Which extra figures would help interpret the survey?'],
['Epävarmuusvälin keskileveys, prosenttiyksikköä','Mean width of the range, percentage points'],
['Lähtötilanne|Uni ja yksinäisyys|Liikunta ja uni','Initial range|Sleep and loneliness|Activity and sleep'],
['Kuinka monella nuorella on vähintään kaksi huolta? Arvio tarkentuisi eniten, jos tietäisimme, kuinka moni liikkuu ja nukkuu liian vähän.','Knowing how many pupils report both low activity and short sleep would narrow the estimate most for those with at least two concerns.'],
['Kolmas huoli on yksinäisyys. Laskelma edellyttää, että kaikki kolme osuutta kuvaavat samaa vastaajajoukkoa.','The third concern is loneliness. All three shares must describe the same respondents for this scenario to apply.'],
['THL:n Kouluterveyskysely 2025. Laskelmassa on 19 maakuntaa. Lisätiedon virheraja on yksi prosenttiyksikkö.','THL School Health Promotion Study, 2025. The scenario covers 19 regions and allows a one-point error in the extra figure.']],
[37,'0',
['Kuinka lähellä toisiaan otteluiden pitää olla?','How close in time should comparable matches be?'],
['Riittävästi ottelupareja saaneet vertailut, kpl','Team comparisons with enough matched games'],
['30 päivää|60 päivää|90 päivää','30 days|60 days|90 days'],
['Kun pelien välillä sai olla 90 päivää, kaikki 132 joukkuevertailua ylittivät sovitun rajan. 30 päivän rajalla tulos jäi usein vajaaksi.','With a 90-day window all 132 team comparisons met the coverage target. Just 81 met it within 30 days.'],
['Parita ottelut saman vastustajan ja kotiedun mukaan. Pidempi aikaväli voi tuoda mukaan erilaisia kokoonpanoja.','Match games by opponent and home advantage. A longer window can bring in games with different line-ups.'],
['OpenFootball, Veikkausliigan runkosarjat 2023 ja 2024. Vähimmäispeitto on 30 %.','OpenFootball, Finnish league regular seasons in 2023 and 2024. The minimum coverage is 30%.']],
[38,'0.0%',
['Kuinka usein joukkue tasoittaa vartissa?','How often do teams equalise within 15 minutes?'],
['Nopeiden tasoitusten osuus tilanteista','Share of chances ending in a quick equaliser'],
['Otteluissa|Vertailussa','Observed|Reference'],
['Miesten EM-otteluissa joukkue tasoitti 40 kertaa 299 tilanteessa, joissa vastustaja siirtyi tasatilanteesta johtoon.','In men’s EURO matches, teams equalised quickly in 40 of 299 cases where an opponent broke a tie.'],
['Vertailussa maalien ajat ja lopputulos säilyvät. Joukkueiden maalijärjestys vaihtelee. Pieni ero ei osoita henkistä vahvuutta.','The reference keeps goal times and final scores but varies which team scores when. The small gap cannot establish mental resilience.'],
['Mart Jürisoo, International Results. Miesten EM-lopputurnausten 273 ehdot täyttävää ottelua vuosilta 1990–2025.','Mart Jürisoo, International Results. The sample covers 273 eligible men’s EURO matches in 1990–2025.']],
[39,'0',
['Mitkä rastileimaukset kannattaa tarkistaa?','Which control times should an organiser check?'],
['Löydetyt aikasiirrot yhteensä, enintään 3 200','Planted time shifts found out of 3,200'],
['Vertailusääntö|Mallin jono|Parhaat pisteet','Simple rule|Model queue|Top scores'],
['Kun radalta tarkistettiin kahdeksan leimausta, opittu malli löysi enemmän siirtoja kuin vertailusääntö. Pelkkä pistejärjestys oli yhtä hyvä.','With eight checks per course, the learned model found more shifts than a simple rule. Selecting the top scores worked just as well.'],
['Siirrot lisättiin kokeessa. Käytä listaa tarkistusten kohdistamiseen ja varmista havainto alkuperäisestä ajanotosta.','The test used artificial time shifts. Use the list to prioritise checks and verify any finding against the timing record.'],
['Liikelabran simulaatio. Kuopion MM-kilpailujen rastiväliprofiileista muodostettiin 400 testirataa.','Liikelabra simulation of 400 courses based on leg profiles from the Kuopio World Championships.']],
[40,'0',
['Missä kohdassa luisteluryhmä myöhästyy?','Where does the skating group fall behind?'],
['Tarkistettavat luistelijat liikkeittäin, kpl','Skaters flagged for review at each movement'],
['L10|L11|L12|L13|L14|L15|L16|L17|L18','M10|M11|M12|M13|M14|M15|M16|M17|M18'],
['Kahdeksan luistelijaa myöhästyi liikkeissä 12–16. Työkalu arvioi viiveeksi 175 millisekuntia. Simulaatiossa viive oli 180 millisekuntia.','The tool flagged eight skaters on movements 12 to 16. It estimated a delay of 175 milliseconds. The simulated delay was 180 milliseconds.'],
['Koko ryhmän kellovirhe voi näyttää samanlaiselta. Tarkista kellot ja katso kyseiset liikkeet videolta musiikin kanssa.','A shared clock error can look the same. Check the clocks and replay those movements on video with the music.'],
['Liikelabran simulaatio. Ohjelmassa on 12 luistelijaa, 32 liikettä ja erikseen tarkistettu kello.','Liikelabra simulation with 12 skaters, 32 movements and an independently calibrated clock.']]
];
// Speaker notes describe the centre/guarantee figures in the slide guide.
const figureNotes={
 "26": [
  "Etsi ruudut, joista saavutetaan täsmälleen kaksi kenttää. Laske asukkaat kenttäparille ja rajaa sijaintivirheellä ne ruudut, joilla vaihtoehdot voivat vaihtua.",
  "Find cells served by exactly two pitches. Assign residents to that pair and bound which cells could change under position error."
 ],
 "29": [
  "Etsi asukkaat, joiden lähikentistä yksikään ei ole varmasti maksuton. Laske, minkä kohteiden tarkistus ratkaisisi asian myös silloin, kun molemmat vastaukset ovat kielteisiä.",
  "Identify residents whose nearby options include no confirmed free pitch. Count which checks would resolve access even if both answers were negative."
 ]
};
function guide(lang='fi'){
 const k=lang==='fi'?0:1;
 return [...cards,...more].map(([id,fmt,...words])=>{
  const [title,measure,cats,finding,limit,credit]=words.map(w=>w[k]),labels=cats.split('|'),values=get(id);
  const primary=experiments[id]?[experiments[id][1]]:notes[id].primarySources;
  let refs=[...primary,...(id===28?['roads']:id===39?['wc']:[])].map(key=>sources[key]);
  let input=experiments[id]?'tests/results/'+experiments[id][0]+'.json':'examples/'+([28,34,38,40].includes(id)?lab.cases(id)[0].file:id+'.csv');
  if(labels.length!==values.length||values.some(v=>!Number.isFinite(v)))throw Error('guide '+id);
  return {id,name:lab.describe(id).name,fmt,title,measure,labels,values,finding,limit,credit,cues:[notes[id].action[k],(figureNotes[id]||notes[id].how)[k]],sources:[input,...refs.map(e=>e.name+(e.url?' '+e.url:''))]};
 })
}
module.exports=guide;
if(require.main===module)console.log(JSON.stringify(guide(process.argv[2]||'fi'),null,2));
