# Alkuperäisyys ja vertailukohteet

[Liikelabra](../README.md) · [Kokeet ja havainnot](kokeet.md) · [Perustelut](proofs.md) · [Tekninen liite](menetelmat.md) · [Hakupäiväkirja](../research/searches.json)

**Vahvimmat rajatut tutkimuskysymykset löytyvät Kyselykolmiosta, Hakukäänteestä, Maksuaukosta ja Kenttäkadosta.** Niissä jokaisessa on erillinen matemaattinen tulos, johdettu raja tai vastaesimerkki, laskennallinen tarkistus ja kokeita avoimella aineistolla. Leimavarjo ja Tahtipoimu soveltuvat jatkotutkimukseen, jos kilpailujen virheet tai ryhmäsuoritukset saadaan varmennettua riippumattomasti. Lajilenkin kohdalla tieverkko muutti tulkintaa niin paljon, että kahdelle etäisyysmallille on omat tulokset.

Kaikkien 20 ohjelman lähdekoodi toteuttaa oman rajatun tehtävänsä. Toteutuksen, tutkimusasetelman ja maailmanlaajuisesti uuden menetelmän väitteet tarvitsevat erilaista näyttöä. Nimeäminen, suomenkielinen käyttöliittymä, julkinen lähdeaineisto tai yhden kokeen voitto ei yksin osoita uuden menetelmän syntyneen.

## Mitä haettiin?

29.–30.12.2026 koottu kohdennettu kartoitus sisältää 80 perushakua, 20 työnimihakua, 20 GitHub-hakua ja 182 täydentävää verkkohakulauseketta. Lisäksi aiemmista aineistohauista on 42 hakulauseketta. Yksi erillinen alphaXiv-haku palautti seitsemän ehdokasta. Kolmesta saatiin myös artikkelitekstiä. Haku ja tunnisteet kirjattiin hakupäiväkirjaan. [Päiväkirjasta](../research/searches.json) löytyvät lausekkeet, valitut hakutulokset ja lisävertailun perusteet. Hakumäärät eivät ole riippumattomien tutkimusten määriä. Jokaisesta lisävertailusta kirjattiin, oliko käytössä artikkeli tai tiivistelmä, suppeampi tietue vai ohjelmiston kuvaus. GitHub-otoksessa on yhteensä 58 nimiosumaa. Ohjelmistotietueen osuma ei vielä osoita samaa toteutusta. Nolla osumaa ei todista uutuusarvoa.

[85 lähdeviitettä](../src/literature.json) kattavat tutkimusjulkaisuja, indeksoituja tiivistelmiä, menetelmäoppaita, ohjelmistoja ja dokumentaatiota. Näistä 46 lisättiin tämän kehityskierroksen aikana. Menetelmäkohtaiset lähteet on avattu myös [suomeksi](suunnitelmat.md) ja [englanniksi](plans.md) laadittujen korttien yhteydessä. Tarkastelu ei ole systemaattinen katsaus, kattava patenttihaku, tavaramerkkiselvitys eikä riippumaton vertaisarvio.

## Miten sarja eroaa aiemmasta työstä?

Vertailussa käytettiin alkuperäisten pilottien version 0.1.0 käyttöohjeita. Linkit vievät [Sports Data Pilots -kokoelman](https://github.com/juhanimerilehto/sports-data-pilots) vastaaviin toteutuksiin. Laskentamenetelmät ovat samat kuin vertailuhetkellä. Sama aineistolähde ei yksin ratkaise itsenäisyyttä. Käytännöllinen tarkistus on, korvaako vanha ohjelma uuden päätöksen samoilla lähtötiedoilla.

| Aiempi ratkaisu | Uusi tehtävä | Mikä muuttuu |
|---|---|---|
| [KenttaPari](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/kenttapari) ja [LajiLuokka](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/lajiluokka) | 26–29 | Aiemmin tarkistettiin rekisterin kaksoiskirjauksia ja luokittelua. Tässä ratkaistaan kenttäsulku, salipaikkojen vaihto, kahden kohteen lenkki tai puuttuvan maksutiedon tarkistusjärjestys. |
| [CycleGap](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/cyclegap) | 30 ja 31 | Laskurin puuttuvien tuntien täydentämisestä siirrytään havaittujen tuntiprofiilien kohdistukseen ja lumitiedon ennustearvon testaamiseen. |
| [BikeBalance](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/bikebalance) | 32 ja 33 | Nettovirran rinnalle tulevat kokonaisia iltoja vaihtava reittivertailu ja minuuttitapahtumien ehdollinen varasto- sekä telakkalaskelma. |
| [RegainClock](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/regainclock) ja [BracketLab](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/bracketlab) | 37 ja 38 | Pallon takaisinvaltaus tai turnausparien rakentaminen ei ratkaise toteutuneiden otteluiden vertailukelpoisuutta eikä tasoitustilanteiden ehdollista odotusarvoa. |
| [HoldTrace](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/holdtrace) ja [VolleyRepair](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/volleyrepair) | 39 | Leimaehdokkaan valinta perustuu kahteen vastakkaiseen aikapoikkeamaan, muiden kilpailijoiden väliaikoihin ja tarkistusmäärään. Työkalu ei täydennä puuttuvaa tapahtumaa. |
| [SetBoundary](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/setboundary) ja [SensorSwap](https://github.com/juhanimerilehto/sports-data-pilots/tree/main/pilots/sensorswap) | 40 | Valmiiksi aikaleimattujen liikkeiden poikkeamaa verrataan yhteiseen kelloon. Aiemmat tehtävät koskivat jaksojen rajojen tunnistamista ja anturien järjestystä. |

Tarkastelussa ei löytynyt aiemman sarjan vastaavaa päätöstehtävää avustuksille, varahenkilöille, harjoituskalenterille, taukovasteen vertailulle tai työkaluille 34–36. Samankaltainen tutkimuskysymys voi silti esiintyä muussa kirjallisuudessa.

## Mitä voidaan sanoa kustakin työkalusta?

Arviossa on **kahdeksan menetelmäehdokasta**, **kahdeksan tarkkaa erityistapausta** ja **neljä empiiristä vertailua**. Luokat kuvaavat tässä hankkeessa saadun näytön luonnetta. Menetelmäehdokkaassa on perusteltu kysymys erillistä tutkimusta varten. Tarkassa erityistapauksessa rajatun tehtävän ratkaisu voidaan tarkistaa annetuilla oletuksilla. Empiirinen vertailu kertoo, miten jokin lähestymistapa toimi valituissa aineistoissa.

### 21 · Tukilovi

**Tarkka erityistapaus.** Kahden lajin senttijako on yksiulotteinen. Toteuttava jako ja sen liikkumavara erottavat työkalun pelkän riskin laskennasta. Yleinen rajoitusten samanaikaisen toteutumisen periaate on tunnettu.

Täsmällinen erikoisratkaisu kahden tukilajin päätökseen. Porras koskee lajien jakoa. Saajakohtaista senttipyöristystä ei mallinneta.

**Ratkaiseva seuraava koe.** Kokeile toisen kunnan aineistossa myönnöt ja hylkäykset eriteltyinä. Ratkaise ensin kokojaon pyöristys ja vertaa erikseen saajittain pyöristettyyn päätökseen.

[Ohjelma](../tyokalut/21-tukilovi.html) · [Laskenta](../src/methods/21.js) · [On the Maximum Feasible Subsystem Problem, IISs and IIS-hypergraphs](https://www2.mathematik.tu-darmstadt.de/~pfetsch/Publications/maxfs.pdf)

### 22 · Hakukäänne

**Menetelmäehdokas.** Jos sekä vuosittaiset hakemusmäärät lajeittain että kummankin vuoden myönteisten kokonaismäärä pysyvät samoina, kuinka monta vastakkaisen päätöksen vaihtoa tarvitaan kääntämään vakioidun muutoksen suunta? Jos painotuksen saa tietää ensin, tarvittava budjetti pienenee enintään yhdellä vaihdolla. Raja voi toteutua jopa kahdessa lajissa.

[Teuscherin tarkastelu](https://doi.org/10.1371/journal.pone.0262502) käsittelee Simpsonin paradoksin voimakkuutta. [Heng ja Shaw](https://arxiv.org/abs/2201.03111) tutkivat, monenko binäärisen tuloksen virhe voi muuttaa satunnaistamistestin johtopäätöstä. Tässä kysytään vakioidun erotuksen etumerkkiä. [Suhdelukuun perustuva järjestys](https://stat210a.berkeley.edu/fall-2025/reader/hypothesis-testing.html) sekä [etukäteistiedon arvon tutkimus optimoinnissa](https://doi.org/10.1007/s10107-023-02049-w) tunnetaan entuudestaan.

Tutkimusväite koskee [samanaikaisesti saavutettavia ääriarvoja ja yhden vaihdon rajaa](proofs.md) kahden vuoden painosekoituksissa. Helsingin vuosien 2023–2024 aineistossa yksi korjaustapa riittää kaikille vuosipainoille 36 vaihdolla. Painon paljastuttua valittava tapa tarvitsee pahimmillaan 35. Luvut ovat herkkyysrajoja. Päätösten oikeellisuutta ei ole arvioitu.

**Ratkaiseva seuraava koe.** Tarkista, toistuuko ero muualla yhdenmukaisesti luokitelluissa hakemuksissa. Johda erillinen raja, jos osa lajien välisistä vaihdoista on kielletty tai vuosia on kolme.

[Ohjelma](../tyokalut/22-hakukaanne.html) · [Laskenta](../src/methods/22.js) · [Riippumaton vertailu](../tests/results/annual22.json) · [Aiempi työ painojen vaihtelusta](https://arxiv.org/abs/1301.4763)

### 23 · Roolivara

**Tarkka erityistapaus.** Tassa etsii jo olemassa olevia sallittuja kaaria. Tässä etsitään lisättävien pätevyyksien vaikutus useissa vajauksissa ja palautetaan työnjako. Augmentoivien polkujen teoria kattaa ytimen.

Oma osaamistarpeen pisteytys ja tarkistettava työnjako. Taustalla oleva paritusperiaate on tunnettu.

**Ratkaiseva seuraava koe.** Sovi vapaaehtoisten kanssa pätevyysraja. Kokeile vasta seuraavassa tapahtumassa, toteutuuko ehdotettu työnjako ilman kohtuutonta lisätyötä.

[Ohjelma](../tyokalut/23-roolivara.html) · [Laskenta](../src/methods/23.js) · [Finding All Allowed Edges in a Bipartite Graph](https://arxiv.org/abs/1107.4711)

### 24 · Vuorojousto

**Tarkka erityistapaus.** Kahden viikon korjaus rajaa muistettavan historian. Samalla loppuosalla tavallista ja pahinta kustannusta voi vertailla suoraan. Yleinen palautuvan optimoinnin ajatus on vanhempi.

Kahden viikon rajattu korjaus on tarkka tämän kustannusfunktion puitteissa. Lisäjouston arvo riippuu kalenterista.

**Ratkaiseva seuraava koe.** Kerää todellisen harjoituskauden korvaavat vuorot. Jos paikkoja ei voi vaihtaa vapaasti, rajaa valinnat aidosti varattavissa oleviin aikoihin.

[Ohjelma](../tyokalut/24-vuorojousto.html) · [Laskenta](../src/methods/24.js) · [Recoverable Robust Timetable Information](https://drops.dagstuhl.de/entities/document/10.4230/OASIcs.ATMOS.2013.1)

### 25 · Taukakaiku

**Empiirinen vertailu.** Tauon arvo riippuu aineistosta. Aikajärjestyksessä lukittu valinta, vaihteluväli ja harjoituskertojen sovitus ovat käytännön lisä. Lähinaapurien perhe tunnetaan.

Käytä mallivertailuun ja seuraavan kerran suunnitteluun. Taukomuuttuja ei osoittanut yleistä ennuste-etua.

**Ratkaiseva seuraava koe.** Erottele sulku, harjoituksen puuttuminen ja osallistujien nolla. Tarvitaan kokoontumislista, johon sisältyvät myös pitkiä taukoja seuraavat kerrat.

[Ohjelma](../tyokalut/25-taukakaiku.html) · [Laskenta](../src/methods/25.js) · [Time Series Forecasting with KNN in R: the tsfknn Package](https://journal.r-project.org/articles/RJ-2019-004/) · [Exchangeability in the case-crossover design](https://pmc.ncbi.nlm.nih.gov/articles/PMC4190513/)

### 26 · Kenttäkato

**Menetelmäehdokas.** Kahden poistettavan kentän puhdas yhteisvaikutus saadaan kahden vaihtoehdon ruuduista. Suurin kokonaismenetys voi syntyä ilman yhteisvaikutusta. Lisäkokeessa jokaiselle ruudulle lasketaan, mitä pareja sama sijainti voi tukea. Useiden laitosten poistamisen, [kiekkojen peiton](https://www1.se.cuhk.edu.hk/~manchoso/papers/cover-wine05.pdf) ja [suosituslistojen suurimman tappion minimoinnin](https://www.cs.toronto.edu/~cebly/Papers/Viappiani_Boutilier_recsys09.pdf) ongelmilla on oma kirjallisuutensa.

Tutkimusväite kannattaa rajata siihen, miksi yhden parin korkein arvo ja kilpailevien parien matalimmat arvot ovat samassa kartassa mahdollisia. Yhtenäisellä sijaintialueella parin vaihtuminen sallii myös kohdan, jossa vaihtoehtoja on muu määrä kuin kaksi. Tämän ansiosta valintatappio ratkeaa vain kahdella ehdokaslistalla. Kohteiden ryhmittely säilyttää väitteen. [Perustelu](proofs.md) · [Koe](../tests/results/geometry26.json)

**Ratkaiseva seuraava koe.** Yhdistä myös kuntarajan takaiset paikat ja tarkista rakennusten sijainnit. Jos sallittu asuntoalue on useassa osassa, tarkista erikseen mahdollisuus, ettei mikään pari toteudu. Mittaa myös kuinka usein laskennallinen pari tarkoittaa kahta erillistä huoltopäätöstä.

[Ohjelma](../tyokalut/26-kenttakato.html) · [Laskenta](../src/methods/26.js) · [Identifying Critical Infrastructure: The Median and Covering Facility Interdiction Problems](https://doi.org/10.1111/j.1467-8306.2004.00410.x)

### 27 · Rajavuoro

**Tarkka erityistapaus.** Yhden kiinteän naapurihallin etua verrataan kaikkien oman kunnan salien etäisyyksiin samasta kodista. Kriittinen säde saadaan suljetusti. Saman kiintiön vaatimus muuttaa valintaa.

Geometrinen raja on perusteltu. Vastavuoroisuuden käytännön hyöty riippuu alueesta ja vapaista vuoroista.

**Ratkaiseva seuraava koe.** Vertaa samassa tapauksessa toteuttamiskelpoista salikapasiteettia ja tieverkkoa. Säde koskee geometriaa.

[Ohjelma](../tyokalut/27-rajavuoro.html) · [Laskenta](../src/methods/27.js) · [Guaranteed Voronoi Diagrams of Uncertain Sites](https://www.cs.ubc.ca/tr/2008/tr-2008-17)

### 28 · Lajilenkki

**Menetelmäehdokas.** Kiinnostavin kysymys koskee kaikkia mahdollisia lähtöpisteitä. Sama kohdepari voi olla liian tiukka ehto. Sektoreihin jako sallii parin vaihtumisen lähtöpisteen mukaan. Verkkolaskenta on erillinen tarkistus.

Suora etäisyys soveltuu ensimmäiseen seulontaan. Reittipäätös vaatii verkkotiedon ja paikallistarkistuksen.

**Ratkaiseva seuraava koe.** Tee uusi aluetesti, jossa kulkurajoitukset, todelliset sisäänkäynnit ja kausittaiset sulut tunnetaan. Kuuden kilometrin tieverkko ei vielä todenna käveltävyyttä.

[Ohjelma](../tyokalut/28-lajilenkki.html) · [Laskenta](../src/methods/28.js) · [On Trip Planning Queries in Spatial Databases](https://users.cs.utah.edu/~lifeifei/tpq.html)

### 29 · Maksuaukko

**Menetelmäehdokas.** Kun kaikki vastaukset voivat olla kielteisiä, kiinteä kysymysjoukko saavuttaa saman parhaan pahimman tuloksen kuin haarautuva kysely. Uusi tutkimuskysymys koskee kahden tarkistuksen odotusarvoa. Kun tiedoille oletetaan sama maksuttomuustodennäköisyys p, suhde parhaaseen kiinteään pariin voi olla enintään 1 + p(1−p) sekä riippumattomilla tiedoilla että erikseen pahimmalla sallituista riippuvuuksista. Tunnetulla riippuvuudella kerroin voi kasvaa lukuun 2−p, kun p on positiivinen. Kaikissa vertailuissa maksimoidaan keskiarvoa ilman ensin vaadittavaa takuuta. [Todistus ja sen rajat](proofs.md)

Alimpaan keskiarvoon tähtäävä haku muuttuu kuutiollisesta puiden luetteloinnista neliölliseksi vertailuksi. Rakenne perustuu siihen, saako kahdessa vaihtoehtoisessa haarassa olla sama toinen puhelu. [Yhteisjakauman epävarmuus](https://arxiv.org/abs/0902.1792), [päätöspuun kustannustavoitteiden vertailu](https://arxiv.org/abs/1406.3655) ja [mukautuva totuusarvon ratkaisu](https://arxiv.org/abs/2208.03810) tunnetaan. Oma rajattu kohde on kahdella tarkistuksella varmasti ratkaistujen, osittain päällekkäisten vaihtoehtojoukkojen asukaspainotettu määrä. Yhden sovelluksen päätösongelman nimeäminen ei todista etusijaa.

Alimman odotusarvon suojaaminen ei auttanut peitetyillä kuntatiedoilla keskimäärin. Työkalu näyttää valintatavat rinnakkain. [Koe](../tests/results/dependence29.json)

**Ratkaiseva seuraava koe.** Kokoa tarkistettu samanhintaisten kenttien rekisteri ja etukäteen perusteltu vaihteluväli eri ylläpitäjien maksuosuuksille. Vahvista erikseen, ratkaiseeko yksi soitto vain yhden asian vai koko ylläpitäjän hinnaston. Jälkimmäinen muuttaa tehtävän.

[Ohjelma](../tyokalut/29-maksuaukko.html) · [Laskenta](../src/methods/29.js) · [Worst-Case Adaptive Submodular Cover](https://arxiv.org/abs/2210.13694)

### 30 · Tuntisiirto

**Menetelmäehdokas.** Kuinka suuri osa kahdesta tuntiprofiilista voidaan kohdistaa, jos kummankin mittarin jokaisesta tunnista korkeintaan tietty osuus voi kuulua viereiseen tuntiin? Ohjelma palauttaa sekä pahimman että parhaan mahdollisen tuloksen, molempien tuntijakaumat ja 95 prosentin kohdistuksen sietorajan.

[Kamihigashin ja Stachurskin kohdan 7.1](https://faculty-research.ipag.edu/wp-content/uploads/recherche/WP/IPAG_WP_2014_403.pdf) kytkentätulos liittää osittaisen kohdistuksen joukkojen väliseen erotukseen. Kysynnän vaihtelun ja verkkoleikkausten yhteyttä on käytetty [prosessien joustavuuden tutkimuksessa](https://doi.org/10.1287/opre.2014.1334). Myös [paikallisten häiriöiden mallintaminen kuljetusteorialla](https://arxiv.org/abs/1909.12272) tunnetaan luokittelijoiden tutkimuksesta.

Tässä tutkittava yhdistelmä on kahden tuntijakauman toisistaan riippumaton, alkuperäiseen tuntiin rajattu siirto sekä vasta siirron jälkeen optimoitava osittainen kohdistus. [Välien summiin perustuva laskenta](proofs.md) välttää kaikkien tuntijoukkojen kokeilun. Kun mittausvirhettä sallittiin 10 %, 95 prosentin tulkinta riippui siirrosta 4,1 ja 6,9 prosentissa kahden helsinkiläisen laskurin vertailupareista. Ennalta valittu viiden prosentin ehto täyttyi vain toisessa paikassa.

**Ratkaiseva seuraava koe.** Toista koe ennalta valituilla laskureilla, joista saa rinnakkaisella aikaleimalla mitatun tuntivirheen. Tarkista erikseen koko päivän yhteinen kellonsiirto, jota tuntikohtainen vapaa liike ei kuvaa.

[Ohjelma](../tyokalut/30-tuntisiirto.html) · [Laskenta](../src/methods/30.js) · [Optimointivertailu](../tests/results/drift30.json) · [Kuljetusetäisyydet ympyrällä](https://arxiv.org/abs/0906.5499)

### 31 · Sohjojälki

**Empiirinen vertailu.** Aiemman lumihuipun ylimäärä ja kaksi lämpötilariippuvaista vaimenemisaikaa ovat oma laskennallinen oletus. Viiden laskurin tulos heikentää väitettä muistimallin käytännön paremmuudesta.

Käytä neljän säämallin paikalliseen vertailuun. Lisämuistin yleinen etu jäi osoittamatta.

**Ratkaiseva seuraava koe.** Käytä useita kaupunkeja ja kunnostusaikoja. Pidä tuleva kevät erossa mallin valinnasta.

[Ohjelma](../tyokalut/31-sohjojalki.html) · [Laskenta](../src/methods/31.js) · [Weather or Not to Cycle: Temporal Trends and Impact of Weather on Cycling in an Urban Environment](https://journals.sagepub.com/doi/10.3141/2247-06)

### 32 · Paluukaiku

**Empiirinen vertailu.** Kokonaisia iltoja vaihtava testi säilyttää niiden reittirakenteen. Vertailu muihin saman viikonpäivän iltoihin on toistettavissa ilman henkilötunnisteita. Havaittu yhteys on kiinnostava omassa ympäristössään.

Uusi kausi tuki saman päivän reittijakaumien yhteyttä. Se koskee valittuja reittejä ja päiviä. Henkilöiden paluumatkoja ei tunnisteta.

**Ratkaiseva seuraava koe.** Toista eri kaupungissa samalla reittivalinnalla ja testaa, ovatko illat aidosti vaihdettavissa tapahtuma- ja sääpäivinä.

[Ohjelma](../tyokalut/32-paluukaiku.html) · [Laskenta](../src/methods/32.js) · [Permutation inference for the general linear model](https://doi.org/10.1016/j.neuroimage.2014.01.060)

### 33 · Kiertovara

**Tarkka erityistapaus.** Käyttövalmis pyörä ja varattu telakka ovat eri tiloja. Rajallinen lisäviiveiden määrä käsitellään aikapisteittäin. Tulos koskee annettua tapahtumavirtaa.

Varasto- ja tilarajat koskevat annettua tapahtumavirtaa ja viiveoletuksia. Tuleva kysyntä on arvioitava erikseen.

**Ratkaiseva seuraava koe.** Vertaa oikeaan aloitusvarastoon, kapasiteetteihin ja siirtoautojen käynteihin. Tiedot toteutumattomista lainoista ovat erillinen tutkimuskysymys.

[Ohjelma](../tyokalut/33-kiertovara.html) · [Laskenta](../src/methods/33.js) · [Inventory rebalancing and vehicle routing in bike sharing systems](https://www.sciencedirect.com/science/article/pii/S0377221716306658)

### 34 · Ikäviive

**Empiirinen vertailu.** Peräkkäiset kuntatason mittausvuodet eivät muodosta henkilöpaneelia. Kiinteät painot voittivat opitut niukasti. Merkittävin tutkimushyöty on ennalta talletettu tulevan vuoden vertailu.

Kahden luokan yhdistelmä tuotti pienemmän virheen kuin yhden luokan vertailu. Kiinteät painot riittivät tässä kokeessa.

**Ratkaiseva seuraava koe.** Pisteytä saman määritelmän vuoden 2027 tulokset lukittuihin tiedostoihin, kun ne ovat saatavilla. Pidä vertailut ja kuntajoukko erillään.

[Ohjelma](../tyokalut/34-ikaviive.html) · [Laskenta](../src/methods/34.js) · [Estimating dynamic models from repeated cross-sections](https://www.sciencedirect.com/science/article/pii/S0304407604001393)

### 35 · Peittoraja

**Tarkka erityistapaus.** Poikkeavien kuntien enimmäismäärä on helposti tulkittava herkkyysparametri. Raja syntyy järjestämällä puuttuvien kuntien suurimmat mahdolliset vaikutukset. Yleinen osittaisen tunnistamisen teoria tunnetaan.

Täsmällinen herkkyyslaskelma valitulle poikkeusmäärälle. Johtopäätöksen suunta voi riippua oletuksesta.

**Ratkaiseva seuraava koe.** Arvioi poikkeusmäärän uskottavuutta peittämällä havaittuja ääritapauksia. Kuntien yhtäläinen paino ja asukaslukuun perustuva paino vastaavat eri kysymyksiin.

[Ohjelma](../tyokalut/35-peittoraja.html) · [Laskenta](../src/methods/35.js) · [A More Credible Approach to Parallel Trends](https://www.jonathandroth.com/assets/files/HonestParallelTrends_Main.pdf)

### 36 · Kyselykolmio

**Menetelmäehdokas.** Vahvin matemaattinen kohde on yhden yhteisen ristiintaulukoinnin valinta useille alueille, kun sekä lähtöosuudet että vastaus voivat olla pyöristetty. Tarkkojen lähtöosuuksien tapauksessa johdimme lisäksi ryhmämäärästä ja vastaustarkkuudesta riippuvan pienimmän ylärajan yksinkertaisen säännön menetykselle. Tasatilanteen salliminen muuttaa rajaa.

Aluekohtaiselle säännölle on matemaattinen perustelu. Eri alueiden yhteisen valinnan etu riippuu osuuksista ja tarkkuudesta.

Lisähaussa tarkasteltiin tiedon valintaa ennen seuraavaa päätöstä. [Paradiso ym.](https://optimization-online.org/wp-content/uploads/2021/07/8515.pdf) käsittelevät kahden vaiheen optimointia, jossa ensimmäinen päätös määrää osan myöhemmin saatavasta tiedosta. [Dominitzin ja Manskin tutkimuksen tiivistelmä](https://www.sciencedirect.com/science/article/pii/S0304407620304000) käsittelee puuttuvaa tietoa ja otanta-asetelman valintaa. [Perezin ym. työpaperin tiivistelmä](https://optimization-online.org/2026/11/optimal-information-discovery-in-correlated-environments-measuring-the-value-of-information/) tarkastelee tiedonkeruuta riippuvuuksien ja odotetun hyödyn kautta. Kyselykolmiossa valinta koskee yhtä kaikille yhteistä muuttujaparia ja tavoite on lyhentää pahimman tapauksen väliä, kun marginaalit ja saatu vastaus saattavat olla pyöristettyjä. Yleinen tiedon valinta epävarmuudessa tunnetaan aiemmasta tutkimuksesta.

[Ben Abdallah, Destercke ja Sallak (2017)](https://doi.org/10.1016/j.ejor.2016.06.038) tutkivat, miten yhdelle asiantuntijalle esitettävät kysymykset kaventavat tuloksen epävarmuutta. [Tiivistelmän](https://ideas.repec.org/a/eee/ejores/v256y2017i2p592-604.html) perusteella mukana on myös pahimman tapauksen valinta. Näin tavoite tunnetaan. Nyt johdetussa erityistapauksessa vastaus on ristiinosuus ja sama pari pitää valita usealle ryhmälle. [Todistus](proofs.md) antaa tarkkojen lähtöosuuksien tapauksessa täsmällisen menetyksen ylärajan n ryhmälle ja määrittää, miten sitä voi lähestyä. [Tarkistusohjelma](../tests/regret36.py) koettelee sekä rajan välttämättömyyttä että sen saavutettavuutta. Tämän rajatun päätuloksen itsenäinen alkuperä vaatii edelleen asiantuntija-arvion.

[Neljän aiemman kyselyvuoden kokeessa](../tests/results/cohorts36.json) lasketut rajat pitivät. Yksinkertainen sääntö valitsi kaikissa neljässä vuodessa saman parin kuin tarkka optimointi. Kohdennetun haun perusteella ei voi osoittaa, että tässä johdettu erikoistapaus olisi ensimmäinen laatuaan.

**Ratkaiseva seuraava koe.** Pyydä riippumatonta tarkistusta johdolle. Kokeile toisen kyselyohjelman valmiita yhteistaulukoita, joissa yleisin ja harvinaisin ehto vaihtelevat selvästi alueittain. Määrittele mukaanottoperusteet ennen tulosvertailua.

[Ohjelma](../tyokalut/36-kyselykolmio.html) · [Laskenta](../src/methods/36.js) · [Best Possible Inequalities for the Probability of a Logical Function of Events](https://doi.org/10.1080/00029890.1965.11970533) · [Cell Bounds in k-way Tables Given Conditional Frequencies](https://www.scb.se/contentassets/ca21efb41fee47d293bbee5bf7be7fb3/cell-bounds-in-iki-way-tables-given-conditional-frequencies.pdf)

### 37 · Vastapari

**Tarkka erityistapaus.** Sallittujen paritusten tulosväli on tuttu. Tässä suurin parimäärä, aikajärjestys, vastustaja, kotietu ja kauden pituus muodostavat rajatun jalkapallotehtävän.

Toimii varsinkin tasapainoisissa sarjoissa. Tarkista otteluohjelman peitto ennen joukkueiden vertailua.

**Ratkaiseva seuraava koe.** Etsi kausia, joissa joukkueet pelaavat keskenään epätasaisesti. Tarkasta ennen tulosväliä, jääkö riittävästi otteluita mukaan.

[Ohjelma](../tyokalut/37-vastapari.html) · [Laskenta](../src/methods/37.js) · [Matching Bounds: How Choice of Matching Algorithm Impacts Treatment Effects Estimates and What to Do about It](https://arxiv.org/abs/2009.02776)

### 38 · Tasoitusikkuna

**Tarkka erityistapaus.** Tarkastelu ehdollistetaan tehtyihin maaleihin ja minuutteihin. Odotettujen onnistumisten ja tilanteiden suhde voi poiketa ottelukohtaisten prosenttien keskiarvosta. Tulos ei osoita tiettyä psykologista mekanismia.

Esimerkissä eron suunta jäi avoimeksi. Käytä tapahtumajärjestysten vertailuun, vältä tulkintoja joukkueen henkisistä ominaisuuksista.

**Ratkaiseva seuraava koe.** Tee erillinen tarkistus, jossa lisäajan maaleilla on tarkka tapahtumajärjestys. Ryhmittele yhden ottelun näkökulmat aina yhteen.

[Ohjelma](../tyokalut/38-tasoitusikkuna.html) · [Laskenta](../src/methods/38.js) · [Soccer: is scoring goals a predictable Poissonian process?](https://arxiv.org/abs/1002.0797)

### 39 · Leimavarjo

**Menetelmäehdokas.** Kahden peräkkäisen välin poisjättö, pysähdyksen ja leimasiirron vertailu ja rajattu tarkistuslista on oma käyttötapaus. Testissä pisteytys oli tärkeämpi kuin täsmällinen listan optimointi.

Kokeellinen tarkistuslista ajanottajalle. Kahdeksasta profiilin ja kohinan yhdistelmästä neljä saavutti molemmat alkuperäiset tavoitteet. Todellisista virheistä tarvitaan varmennettu loki.

[Lisäkokeessa](../tests/results/review39.json) ennalta asetettu 30 pisteen vähimmäisvaatimus jonoon pääsylle vähensi turhia tarkistuksia. Myös oikeita simuloituja siirtoja jäi aiempaa enemmän löytämättä. Tämä on valinnan seuraus. Uutta koneoppimismallia ei koulutettu kynnystä varten.

**Ratkaiseva seuraava koe.** Varmista oikeat virheet sokkoutetusti kahdesta riippumattomasta ajanottolähteestä. Raportoi myös tyhjät radat ja perinteisen säännön löytämät, mallilta puuttuvat tapaukset.

[Ohjelma](../tyokalut/39-leimavarjo.html) · [Laskenta](../src/methods/39.js) · [SplitsBrowser · Orienteering results analysis](https://github.com/LukeWoodward/SplitsBrowser) · [scikit-learn · GradientBoostingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html)

### 40 · Tahtipoimu

**Menetelmäehdokas.** Yhteisen muutosjakson ja osallistujajoukon etsiminen tunnetaan. Oma tarkennus kohdistuu aikatauluun sidottuihin liikkeisiin, mittausvirheen riippuvuuteen, puuttuviin arvoihin ja ennalta kalibroituun nollaan.

Kokeellinen työkalu harjoitusvideon ajoituksen tarkistamiseen. Varmenna kello ja katso liike videolta.

[Vertailupulssin koe](../tests/results/reference40.json) tukee ulkoisen ajoituksen merkitystä. Mittausvirheen aritmeettinen vähennys on vakiintunutta. Menetelmän tutkimuskysymys koskee yhteisen jakson tunnistamista eritasoisilla mittausvirheillä ja tuntemattomalla osallistujajoukolla.

**Ratkaiseva seuraava koe.** Vertaile kahdella riippumattomalla kellolla ja valmentajien merkitsemällä videolla. Viiveitä ei voi tunnistaa luotettavasti ajoitusjärjestelmän yhteisestä siirtymästä ilman ulkoista tarkistusta.

[Ohjelma](../tyokalut/40-tahtipoimu.html) · [Laskenta](../src/methods/40.js) · [Accuracy of Marker Actions for the Offline Synchronization of Wearable Devices](https://repositum.tuwien.at/bitstream/20.500.12708/226907/1/Kuegler%20Christoff%20-%202026%20-%20Accuracy%20of%20Marker%20Actions%20for%20the%20Offline...pdf) · [Subset Multivariate Collective and Point Anomaly Detection](https://arxiv.org/abs/1909.01691)
