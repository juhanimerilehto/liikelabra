# Aineistot, rajaukset ja nimeäminen

[Alkuun](../README.md) · [Ensimmäinen lähdeluettelo](sources.json) · [Lisäaineistot](product-sources.json) · [Menetelmät](menetelmat.md)

Aineistot tarkistettiin 29.–30.12.2026. Kansioissa `examples`, `research/data` ja `tests/other` olevat tiedostot ovat tämän työn rajauksia. Alla luetellut tuottajat eivät ole arvioineet menetelmiä. Rajaukset, muunnokset, koodaus ja tulkinnat ovat Liikelabran työtä. Ulkopuoliseen aineistoon sovelletaan alkuperäistä lisenssiä. Ohjelmiston MIT-lisenssi kattaa koodin. Logo ja kansikuva jäävät sen ulkopuolelle.

Kun jaat esimerkin tai siitä lasketun tuloksen, säilytä tuottajan nimi, aineisto, ajankohta, lähdelinkki, kuvaus omista muutoksista ja lisenssi. Katso [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fi), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.fi) ja [Unlicense](https://unlicense.org/). Tarkista lähteen ajantasaiset ehdot ennen uutta julkaisua. Aineistot ovat koosteita tai koodattuja rivejä. Koodaaminen ei takaa anonymiteettiä. Käytä omassa kokeessa vain tarvittavia sarakkeita.

## 21 ja 22 • Helsinki

[Helsingin kaupunki, Helsingin kaupungin avustukset](https://avoindata.suomi.fi/data/fi/dataset/helsingin-kaupungin-avustukset), CC BY 4.0. Rekisteröityneiden yhteisöjen taulukon ensimmäinen välilehti. Mukana ovat avustukset, joissa avustustyypin teksti alkaa merkkijonolla `Liikunta:` eikä sisällä sanaa `Laitosavustus`. Rajaus ei kata kaikkia liikunnan rahoituskanavia. Nimet on korvattu satunnaisessa järjestyksessä annetuilla koodeilla. Summat ja lajit voivat silti yhdistyä julkiseen alkuperäisaineistoon.

- 21. Vuoden 2025 positiiviset myönnöt yhdistettiin täsmälleen samalla nimellä esiintyvän yhteisön ja avustuslajin mukaan, reunavälilyönnit poistettuina. 607 riviä, 337 saajakoodia, seitsemän lajia. Vuosien 2023 ja 2024 testit koodattiin erikseen.
- 22. Vuoden 2023 ja 2025 saman lajin kaikki hakemusrivit, myös nollat. Vähintään kymmenen riviä lajissa kummassakin vuodessa. Positiivinen summa tulkittiin myönnöksi. Rivi ja yksittäinen hakija eivät ole sama havaintoyksikkö.
- Vertailuaineisto `check22.csv` sisältää avustuslajeittain hakemusmäärät ja myönnöt. Vuosia 2023–2024 ja 2024–2025 verrattiin samoilla ehdoilla kuin pääesimerkissä. Kahden lisävuoden saajakoodeja ei voi seurata yli vuosien.

## 26–29 • Liikuntapaikat ja väestö

[Jyväskylän yliopisto, Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot), CC BY 4.0. Haku LIPAS v2 -rajapinnasta. Mukana aktiiviset kohteet, joiden ensimmäinen geometria on piste. Tunnus perustuu Lipas-tunnisteeseen ja nimeen. Pisteet muunnettiin maantieteellisistä koordinaateista ETRS-TM35FIN-tasolle ja kilometreiksi. Kohteiden tarkkuus pyöristettiin 0,1 metriin. Tyypit ovat pallokenttä 1340, liikuntasali 2150, uimaranta 3220, uimapaikka 3230 ja ulkokuntoilupaikka 1130. Ilmaisesta käytöstä poimittiin `free-use?` ja tulkittiin puuttuva tieto tuntemattomaksi.

[Tilastokeskus, väestöruutuaineisto 1 km × 1 km](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km), 2025, CC BY 4.0. WFS-taso `vaestoruutu:vaki2025_1km_kp`, EPSG 3067. Asutut ruudut valittiin kuntakoodin perusteella. Keskipisteet metreistä kilometreiksi. Pääalueen hakuikkuna oli 370000,6830000–510000,6990000. Kunnat ovat Jyväskylä 179, Laukaa 410 ja Muurame 500. Yhteensä 1 453 asuttua ruutua ja 177 486 asukasta.

- 26 ja 29. 119 pallokenttää. Etäisyys on linnuntietä. 29 käyttää ruutukeskipistettä ilman sijaintiepävarmuutta. Kenttä voi edellyttää varausta myös silloin, kun käyttö on maksutonta.
- 27. 84 liikuntasalia. Kuntakoodi on sekä ruudulla että salilla. Kuntarajan ylittävää salioikeutta ei päätellä aineistosta.
- 28. Yhteensä 113 uimarantaa, uimapaikkaa tai ulkokuntoilupaikkaa. Lajit ovat väljiä aineistoluokkia. Ulkokuntoilupaikka ei aina vastaa täyttä kuntosalia.
- 29. Erillisessä siirtokokeessa käytettiin samoja lähteitä kuntakoodeilla 091, 837, 853, 564 ja 297. Vain alkujaan ilmoitettuja maksutietoja peitettiin. Tiedot ovat `tests/other/city*.csv`. [Protokolla](../tests/holdout-design.md) ja [tulokset](../tests/results/holdout.json).
- 26. Lisäkokeessa käytettiin viiden edellä mainitun kaupungin kenttiä ja asuttuja ruutuja. Helsingin, Tampereen, Turun, Oulun ja Kuopion kenttien maksutietoja ei tarvita sulkulaskelmaan.
- 27 ja 28. Tiedostot `check27-28-837.csv` ja `check27-28-853.csv` sisältävät samoin ehdoin haetut asutut ruudut, liikuntasalit, uimarannat, uimapaikat ja ulkokuntoilupaikat Tampereelta (837), Pirkkalasta (604), Nokialta (536), Turusta (853), Kaarinasta (202) ja Raisiosta (680). Salit on merkitty koodilla `site`, vesikohteet koodilla `swim` ja ulkoliikuntapaikat koodilla `gym`. Testi erottaa aineistosta kummankin tehtävän tarvitsemat luokat.

## 30 ja 31 • Pyörälaskurit ja sää

[Helsingin kaupunki, Helsingin pyöräilijämäärät](https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat), CC BY 4.0. Lähtöaineisto on tuntitaulukko. Täydeltä päivältä vaadittiin 24 eri tuntia, ei puuttuvia tai negatiivisia arvoja ja positiivinen päiväsumma. Tämä rajaa pois myös osan kellonsiirtopäivistä ja mahdollisia todellisia nollapäiviä.

- 30. Auroransilta 1.5.–31.8.2025. Päivien keskiarvot tunneittain. Vertailu sisältää 52 tiistaita, keskiviikkoa tai torstaita ja toinen profiili 18 lauantaita. Määrät pyöristettiin kolmeen desimaaliin.
- Vertailuaineisto `check30.csv` sisältää Huopalahden aseman 30 vuorokautta 1.–30.1.2025. Tunteja ja määriä siirretään laskennallisesti. Kyseessä on tunnetun muutoksen palautustesti.
- 31. Auroransillan vuorokausisummat. Toiset laskurit järjestyksessä Huopalahti (asema), Kuusisaarentie, Kaivokatu ja Kaisaniemi/Eläintarhanlahti. Laskurin puuttuva vuorokausi jää tyhjäksi. [Ilmatieteen laitoksen avoin data](https://www.ilmatieteenlaitos.fi/avoin-data-lisenssi), CC BY 4.0. Helsinki Kaisaniemi 100971. Vuosilta 2019–2025 käytettiin päivälämpötilaa `tday`, sademäärää `rrday` ja lumensyvyyttä `snow`. Sateen ja lumen negatiiviset merkkiarvot rajattiin nollaan. Säähavaintojen puuttuessa päivä jätettiin pois. Täydellisiä säärivejä on 2 554.

## 32 ja 33 • Kaupunkipyörät

[Helsingin seudun liikenne HSL, Helsingin ja Espoon kaupunkipyörillä ajetut matkat](https://avoindata.suomi.fi/data/fi/dataset/helsingin-ja-espoon-kaupunkipyorilla-ajatut-matkat), huhti–kesäkuu 2021, CC BY 4.0. Vähintään 100 metriä ja 60 sekuntia. Molemmat asemat ja tunnukset vaadittiin, ja saapumisajan piti olla lähtöä myöhempi. Asemat yhdistettiin nimen perusteella. Asemanimen tai sijainnin muutos voi sekoittaa tulosta.

- 32. Reitit valittiin huhtikuun maanantai–perjantai-aamujen lähtömäärän perusteella. Aamun 6.00–9.59 ja illan 15.00–18.59 lähdöt kirjattiin touko–kesäkuun 43 arkipäivälle. Ilta on vastakkainen suunta. Reittejä on 24. Pyhäpäiviä ei poistettu.
- 33. Asemat valittiin huhtikuun maanantai–perjantai-lähtöjen ja palautusten yhteismäärän mukaan. 24 aseman 8.6.2021 tapahtumat ryhmiteltiin paikallisen kellon minuuttiin. Lähtö ja palautus käsiteltiin erillään. Käytössä ovat vain tapahtumia sisältävät minuutit.
- Lisäkoe `check32.csv` käyttää heinä–elokuun 2021 samoja 24 reittiä ja 44 arkipäivää. Tiedosto `check33.csv` sisältää 24 aseman tapahtumia 1.–20.7.2021, mukaan lukien kesäkuussa lähteneiden pyörien heinäkuun palautukset. Täydennykset perustuvat samaan matka-aineistoon ja samoihin matkapituuden ja keston rajoihin.

## 34–36 • Hyvinvointi

[THL, Sotkanet.fi](https://sotkanet.fi/) ja [THL:n avoin data](https://avoindata.suomi.fi/data/fi/dataset/thl-n-avoin-data), CC BY 4.0. Kaikissa hauissa sukupuolet yhteensä. Alueiden rajaukset ovat poimintahetken alueluokituksesta. Nämä ovat julkisia aggregaatteja.

- 34. [Opetushallitus, Move!](https://www.oph.fi/fi/move/move-mittaustulokset) Sotkanetin kautta. Indikaattorit [5477](https://sotkanet.fi/rest/1.1/indicators/5477) ja [5478](https://sotkanet.fi/rest/1.1/indicators/5478). Heikon fyysisen toimintakyvyn osuus 5. ja 8. luokalla. Vain 192 kuntaa, joilta molemmat mittarit ovat saatavilla 2018–2026. Kuntajoukko on valittu koko aineiston saatavuuden perusteella. Vuoden 2027 arviot ovat mallin tuottamia tutkimusarvioita.
- 35. THL:n Kouluterveyskysely, [4727](https://sotkanet.fi/rest/1.1/indicators/4727). Vähintään tunnin päivässä liikkuvat 8.- ja 9.-luokkalaiset. Mukana kaikki 266 kuntaa, joilta ainakin yksi viidestä kierroksesta vuosina 2017, 2019, 2021, 2023 ja 2025 on saatavilla. Kokonaan puuttuvat kunnat jäävät pois.
- Peittokokeen taustatieto `check35.csv` on [Sotkanetin indikaattori 127](https://sotkanet.fi/rest/1.1/indicators/127), väestömäärä vuonna 2025, Tilastokeskus THL:n kautta. Väkilukua käytettiin valitsemaan pienimpiä kuntia peitettäväksi. Tuloksen kuntapaino pysyi kaikilla samana.
- 36. Vuoden 2025 Kouluterveyskysely, 19 maakuntaa. Liikuntaindikaattorin 4727 osuus vähennettiin sadasta. Muut indikaattorit ovat [3725](https://sotkanet.fi/rest/1.1/indicators/3725) ja [4712](https://sotkanet.fi/rest/1.1/indicators/4712). Vastaajakohtainen päällekkäisyys jää tuntemattomaksi. Yhteinen vastaajajoukko on esimerkin oletus.

## 37 ja 38 • Maajoukkueet

- 37. [Mart Jürisoo, Women’s international results](https://github.com/martj42/womens-international-results), Unlicense. Suomi ja Ruotsi, vuodet 2000–2025. Keskinäiset ottelut jätettiin pois. Maaliero laskettiin oman joukkueen suunnasta ja kenttä luokiteltiin koti-, vieras- tai neutraaliksi kentäksi.
- 38. [Mart Jürisoo, International results](https://github.com/martj42/international_results), CC0 1.0. Suomen miesten vuosien 1990–2025 tulokset ja maalit yhdistettiin päivämäärän sekä joukkueiden perusteella. Tuloksia oli 392. Mukaan otettiin 188 ottelua, joissa oli maaleja, kaikki maalit löytyivät, maalintekijäjoukkueiden summat täsmäsivät, minuutit olivat yksilöllisiä ja välillä 1–90. Rajaus voi valikoida vähämaalisempia otteluita. Pelaajia ei ole taulukoissa.
- Lisäkoe `check37.csv` sisältää Suomen sekä Norjan, Tanskan, Islannin, Viron, Saksan, Alankomaiden, Englannin ja Ranskan naisten maajoukkueottelut samalta aikaväliltä. Keskinäiset pelit poistetaan parikohtaisesti. Lisäkoe `check38.csv` kattaa vuosien 1990–2022 miesten MM-lopputurnausten 552 ottelusta 476, joissa oli vähintään yksi maali ja kaikki maalit läpäisivät pääesimerkin rajaukset. Molempien joukkueiden tapahtumat pidetään samassa otteluryhmässä.

## 23–25, 39 ja 40 • Simuloidut perusesimerkit

Liikelabran alkuperäiset keinotekoiset esimerkit, CC0 1.0. Generaattori on [prepare_data.py](../src/prepare_data.py). Harjoitusvuoroissa, osallistumisessa, suunnistuksessa ja muodostelmaluistelussa siemen on 2179. Vapaaehtoisten pätevyysverkko on kiinteä rakennettu esimerkki.

- 23. Tunnukset V01–V12, seitsemän tehtäväluokkaa A–G ja kymmenen paikkaa. Tehtäväkoodeilla ei ole piileviä turvallisuus- tai pätevyysmerkityksiä.
- 24. Kaksitoista viikkoa, joilla kullakin on 3–5 aloitusaikaa puolen tunnin ruudukosta klo 16–20.
- 25. 45 jäsenen ryhmä, 440 päivää. Arkipäivä, edellinen käyntiosuus ja välipäivät vaikuttavat arvottuun osallistumiseen. Kontrollissa välipäivävaikutus poistetaan.
- 39. 30 suunnistajaa ja 18 rastiväliä. Joka kolmannelle siirrettiin yhtä leimausta ja joka kolmannelle lisättiin itsenäinen pysähdys. [Vertailutotuus](../tests/truth39.json).
- 40. 12 luistelijaa ja 32 liikettä. Yhteinen rytmi, henkilön aikasiirtymä, ennalta suunniteltu aalto sekä pieni määrä puuttuvia havaintoja. [Lisätyt viiveet](../tests/truth40.json).

## Version 1.0 vertailut ja lisäesimerkit

[Lisäesimerkkien kuvaus ja asetukset](../src/cases.json) · [Tiedostot ja tarkistussummat](product-sources.json) · [Kokoaminen](../tools/alternatives.py)

Kokeet on erotettava sovelluksen yksittäisistä esimerkeistä. Sisäänrakennetut 20 perusesimerkkiä ovat myös työkirjassa. Sovellus ja lähdepaketti sisältävät lisäksi 27 esimerkkiä. Niissä on osin lisäsarakkeita. Itse luotujen esimerkkirivien käyttölupa on CC0 1.0. Lisäesimerkin simuloidut muuttujat eivät muuta lähtöaineiston käyttöehtoja. Merkitse lähde myös jaettavaan kuvaan tai esitykseen.

### 21–25 · toiminta ja osallistuminen

- **21 ja 22.** Helsingin kaupungin avustusaineiston samoin rajatut vuosikerrat 2023–2025. Nimet on korvattu koodeilla. Myönnetty summa ja hakemusten määrä mittaavat eri asioita. Kahden vuoden vertailuun otetaan vain kummassakin vuodessa riittävästi hakemuksia sisältävät tukilajit.
- **22.** [Vuosien 2023 ja 2024 esimerkki](../examples/22-swaps.csv) sisältää viisi lajia. Raja on kummassakin vuodessa kymmenen hakemusriviä lajia kohti. Mukana on myös lähteen luokka Muu. Myönteiseksi luetaan positiivinen summa. Koetta varten vaihdetut päätökset säilyttävät kummankin vuoden myönteisten kokonaismäärän. Esimerkki ei yksilöi virheitä.
- **23.** Vapaaehtoiset ja pätevyydet ovat keinotekoisia. Lisäesimerkissä tarkastellaan kahta yhtäaikaista poissaoloa. Ulkopuolista työvuorolistaa ei ole käytetty.
- **24.** Espoon kaupungin [syyskuun](https://admin.espoo.fi/sites/default/files/2025-09/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf) ja [marraskuun](https://admin.espoo.fi/sites/default/files/2025-11/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf) Espoonlahden uimahallin Hydrohex-viikkokalenterit syksyltä 2025. [Poiminta](../research/case24.py) käyttää keskiviikon alkuaikoja klo 9 jälkeen. Kumpikin ohjelma toistetaan neljän viikon ajan kuvitteellisena kautena. Tiedossa ei ole vapaita varauksia, peruutuksia tai kävijöitä. Alkuperäisiä julkaisuja ei jaeta.
- **25.** District of Columbia, Department of Parks and Recreation, [Recreation Center Attendance](https://catalog.data.gov/dataset/recreation-center-attendance), [rajapinta](https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Recreation_WebMercator/MapServer/16), CC BY 4.0. [Poiminta](../research/washington.py) kattoi 10 012 lähderiviä. Päivittäisessä vertailussa oli 6 256 riviä loka–joulukuulta 2019 ja 68 kohdenimeä. Kuusi ristiriitaisia päiväkirjauksia sisältänyttä ja kymmenen liian vähän havaintoja sisältänyttä kohdetta jäivät ulkopuolelle. Sovelluksen CSV näyttää yhden kohteen. 52 kohteen vertailussa painotetaan kutakin kohdetta yhtä paljon. Päivää ilman kirjausta ei tulkita sulkupäiväksi. Myöskään havaittu nolla ei yksin kerro syytä. Aineisto ei vastaa alkuperäistä vaatimusta tunnetuista sulkupäivistä. Siksi sillä voidaan vertailla käyntimääriä, mutta tauon vaikutusta koskeva testi tehtiin simulaatioissa.

### 26–29 · kentät, salit ja tieverkko

- [Laajennettu paikkatietopoiminta](../research/prepare.py) käyttää samoja LIPAS- ja Tilastokeskuksen aineistoja kuin yllä. Lisäkuntia ovat Espoo, Vantaa, Lahti, Pori, Kouvola, Joensuu, Lappeenranta, Hämeenlinna, Vaasa, Kotka, Mikkeli, Tuusula, Järvenpää, Kerava, Sipoo ja Ylöjärvi. Kuntakohtaisessa tarkastelussa naapurikunnan kenttä voi jäädä haun ulkopuolelle. Maksuaukon peittokokeeseen vaadittiin vähintään kahdeksan ilmoitettua maksutietoa.
- **28.** Väylävirasto, [Digiroad K 3/2025, Keski-Suomi, osat 1 ja 2](https://www.nic.funet.fi/index/geodata/vayla/digiroad/2025/), [CC BY 4.0](https://www.nic.funet.fi/index/geodata/vayla/digiroad/2025/LICENCE.TXT), [tietolajien kuvaus](https://www.nic.funet.fi/index/geodata/vayla/digiroad/2025/FI_Tietolajien_kuvaus_3_2025.pdf). [Muunnos](../research/roads.py) valitsee linkkien tilan 3 ja tyypit 3, 5, 8, 9, 10, 11 ja 22. Rekisterin rajoituslaji 12 suljetaan pois. Verkkoa käsitellään kaksisuuntaisena. Yksityistiet ovat pääversiossa mukana ja poistuvat yhdessä herkkyyskokeessa. Liityntä lähimmälle hyväksytylle linkille huomioidaan matkassa. Pääraja on 200 metriä, vertailut 100 ja 400 metriä.
- [Verkkoesimerkki](../examples/28-network.csv) kattaa 1 453 asuttua ruutua sekä 70 uimakohdetta ja 43 ulkokuntoilukohdetta. Mukana on 19 875 valmiiksi laskettua yhteyspituutta enintään 15 kilometriin. Pituudet ovat kilometrejä myös silloin, kun lähtökoordinaatit tuodaan metreinä. Syötä jokainen tarvittava pari vain kerran. Selain käyttää kolmea valmiiksi laskettua yhteyttä. Se ei päättele puuttuvaa yhteyttä muiden pisteiden kautta. Verkkokokeessa lähtöpiste on ruudun keskellä. Kohteiden todelliset sisäänkäynnit, turvallinen kulku ja tieverkon kaikki kiellot eivät ole tiedossa. [Neljä herkkyysasetusta](../tests/results/digiroad.json).

### 30–33 · laskurit ja kaupunkipyörät

- **30.** [Eteläesplanadin](../research/data/profile1.csv) ja [Kulosaaren sillan eteläpuolen](../research/data/profile2.csv) vuoden 2025 tuntitiedoista verrataan kahta peräkkäistä päivää, kun molemmilta ovat käytössä kaikki 24 tuntia. Samojen päivien käyttö useassa parissa rajoittaa riippumattomuutta. Lisäesimerkissä verrataan Eteläesplanadin tiistaita ja lauantaita keskimäärin. Tunnin mahdollinen kirjaussiirtymä on käyttäjän oletus.
- Helsingin tuntiaineistosta valittiin toiset laskurit edellä kuvatuin perustein. Ilmatieteen laitoksen sääasema on sama. Saman kaupungin laskurit jakavat monta sääpäivää, mikä rajoittaa riippumattomuutta.
- HSL:n huhti–elokuu 2022, CC BY 4.0. Mukana ovat matkat, joilla ovat tiedossa molempien asemien nimet ja tunnukset, kesto vähintään 60 sekuntia, pituus vähintään 100 metriä ja saapuminen lähdön jälkeen. Paluukaiun 24 eri asemien välistä reittiä valittiin huhtikuun arkipäivien klo 6–10 lähtöjen perusteella. Touko–elokuussa laskettiin aamun ja klo 15–19 vastasuunnan lähdöt. Aikarajojen loppuhetki jää ulkopuolelle. Arkipäiviin luetaan maanantaista perjantaihin osuvat pyhäpäivätkin. Henkilöitä ei yhdistetä.
- Kiertovaran 24 asemaa valittiin kaikista huhtikuun hyväksytyistä lähdöistä. Kokeessa käytettiin 1.–14.5.2022 tapahtumatietoja minuutin tarkkuudella. Toisessa käyttöesimerkissä 26 telakkapaikkaa ja neljän pyörän siirto asemaa kohti ovat keinotekoisia.

### 34–36 · kyselyt ja kuntakoosteet

- THL:n ja Opetushallituksen tiedot kuten yllä. Ikäviiveen toinen esimerkki sallii puuttuvat vuodet. Pisteytyksen kuntajoukko rajataan jokaisen lähtövuoden tilanteen mukaan. Peittorajan lisäesimerkissä eri puuttumisoletukset ovat skenaarioita.
- [CDC, National Youth Risk Behavior Survey 2023](https://www.cdc.gov/yrbs/data/national-yrbs-datasets-documentation.html). [Poiminta](../research/survey.py) lukee vuosiluokan ja kolme vastausta. A tarkoittaa, ettei tunti liikuntaa täyty jokaisena päivänä. B on alle kahdeksan tuntia unta koulupäivää edeltävänä yönä ja C ei mukana urheilujoukkueessa. Ehtojen pohjana ovat QNPA7DAY, QN85 ja QN78. Q3 rajaa luokat 9–12. Mukana oli 12 112 täydellistä vastausta 20 103 rivistä. [Kooste](../research/data/joint36.csv) sisältää 32 lukumäärää, ei yksittäisiä vastausrivejä. Aineistoa ei painotettu. Luvut ovat laskennallinen harjoitus, eivät väestöestimaatteja.
- [CDC:n kansalliset kyselyt 2015–2021](https://www.cdc.gov/yrbs/data/national-yrbs-datasets-documentation.html) täydentävät vertailua. [Poiminta](../research/cohorts36.py) tarkistaa joka kierroksella SPSS-tiedoston sarakkeet ja koodikirjan painottamattomat vastausmäärät. Vuoden 2019 koodikirjassa ilmoitetut sijainnit poikkeavat SPSS-kuvauksesta yhdellä merkillä. SPSS-sarakkeet 19, 375, 265 ja 259 vastaavat neljää koodikirjan frekvenssiä. Kaikkien vuosien [lähdeosoitteet, muuttujat ja tarkistussummat](../research/data/cohorts36.json) ja [128 solun taulukko](../research/data/cohorts36.csv) sisältyvät pakettiin. Luokilla 9–12 saatiin 43 357 täydellistä vastausta 61 298 rivistä. Kaikissa soluissa on yli kymmenen vastausta. Käyttöliittymä näyttää aineiston [16 koontiriviä](../examples/36-cohorts.csv) kolmelle aiheelle. Kyseessä ovat painottamattomat laskentakokeet.
- Sovelluksessa vanha sarake `lonely` tarkoittaa yleisesti kolmatta ehtoa. Yhdysvaltain esimerkissä `label_c=no_team` täsmentää merkityksen, ja `ca` on kokonaisprosenttiin pyöristetty A:n ja C:n yhteisosuus. Suomen kolmas ehto on yksinäisyys. Aineistojen tasoja ei pidä vertailla. Kahden alueen vastaesimerkki on keinotekoinen.

### 37–40 · ottelut ja ajoitus

- **37.** [OpenFootball, Finland](https://github.com/openfootball/europe/tree/ad0889ecbffdeee33bb2681cb9c7c4e72f1b76ab/finland), public domain. [Versiot](../research/football/origin.json). Pisteytys kattaa 2023 ja 2024 Veikkausliigan runkosarjat. Vuoden 2025 tiedostossa oli tulos vain 32 ottelulle, joten se jätettiin vertailusta. Käyttöesimerkki koskee HJK:n ja Ilveksen pelejä 2024 muita joukkueita vastaan.
- **38.** Mart Jürisoon miesten maajoukkueaineisto, CC0 1.0. Miesten EM-lopputurnauksissa vuosina 1990–2025 lähteessä oli 323 ottelua. Näistä 31 oli maalittomia, 15:stä puuttui yksiselitteinen minuuttirajaus 1–90 ja neljässä oli useita maaleja samalla minuutilla. Hyväksyttyjen 273 ottelun molemmat joukkueet säilytetään saman `fixture`-tunnuksen alla.
- **39.** [O-Splits, Kuopion suunnistuksen MM-kilpailut 2025](https://github.com/Mariana2000/O-Splits). Miesten ja naisten keski- ja pitkä matka. 243 täydellistä suoritusta 265:stä. [Profiilit](../research/data/profiles39.json) sisältävät rastiväleittäin mediaanit ja mediaaniabsoluuttipoikkeamat sekä lähdeversiot. [Muunnosohje](../research/profile39.py). Esimerkkiajat, pysähdykset ja siirretyt leimat on simuloitu. Opetukseen käytettiin vain keinotekoisia ratoja. Yksilöiden aikarivejä tai nimiä ei ole mukana.
- Uusien asetusten esimerkit [39-clean.csv](../examples/39-clean.csv) ja [40-pulses.csv](../examples/40-pulses.csv) on rakennettu keinotekoisesti [tällä ohjelmalla](../tools/alternatives.py). Ensimmäisellä radalla on pysähdyksiä ilman siirrettyjä leimoja. Toisessa on +180 ms:n kellovirhe liikkeissä 20–24, erillään kahdeksan henkilön viiveestä liikkeissä 12–16.
- **40.** Bååth, R. & Madison, G. (2012). *The subjective difficulty of tapping to a slow beat*. ICMPC, 82–85. [Aineisto](https://github.com/rasmusab/bayes_timing), [MIT](../research/LICENSE-tapping.txt). [Muunnos](../research/taps.py) tuottaa empiirisiä kvantiileja 17 356 ajoituspoikkeamasta, 30 osallistujalta ja 600 koesarjasta. Ne kuvaavat naputusta. Luistelijoihin ei liitetä tutkimuksen henkilöitä tai mitattuja virheitä. Sovelluksen kaikki luisteluesimerkit ovat keinotekoisia.

## Toistaminen

Katso [toisto-ohje](toistaminen.md). Ensimmäisen lähdeluettelon 75 lähtötiedostoa ja toisen 89 tiedostoa ovat tiedostomääriä. Ne eivät tarkoita samaa määrää toisistaan riippumattomia aineistoja. Alkuperäisiä laajoja lähdetiedostoja ei jaeta yleispaketissa. Tarkistussummat yksilöivät poiminnat, ja aggregaatteina saadut lähteet on kuvattu yllä.
