# Liikelabra 1.0 – lisäkoesuunnitelma ennen uusia aineistoajoja

Laadittu 29.12.2026. Aiemman 0.2-version tulokset tunnetaan. Tämä paikallinen asiakirja ei ole ulkoisesti ennakkorekisteröity tutkimus. Mahdollisista poikkeamista raportoidaan tulosten yhteydessä. Ennen jokaista uutta aineistohakua tarkistetaan soveltuvuus, julkisuus ja jakamisen ehdot. Tarvittaessa säilytetään vain yhteenvedot. Osallistujia ja ulkopuolisia tilaajia ei ole hankittu.

## Kaksi eri päätöstä

Tuote voidaan luovuttaa dokumentoituna laskentatyökaluna, kun oikeellisuus, rajatapaukset, versiointi, esimerkit ja käyttöliittymä on tarkistettu. Menetelmän väitetty etu arvioidaan erikseen. Jos vahvin yksinkertainen verrokki pärjää yhtä hyvin, käyttäjä saa myös sen tuloksen ja suosituksen. Hylätty etu ei saa muuttua markkinointiväitteeksi. Jos oma päätelmä ei ole tunnistettavissa, ohjelman on kerrottava se. Tutkimusnäyttöä ei voi korvata suurella testimäärällä.

Koeaineistoilla tehdään toistettava testi. Tulosluokat ovat laskennallinen tarkistus, ulkoinen aineisto, simulaatio ja todellinen käyttökokeilu. Ulkopuolista käyttökokeilua ei merkitä tehdyksi pelkän avoimen aineiston perusteella. Raportoi tilastolliset erot kuvailevina ilman vahvistavia monen testin päätelmiä.

## 21–25 · järjestöt ja seurat

1. **21 Tukilovi.** Vertaa jatkuvan ja päätöksen edellyttämän pyöristetyn leikkauksen tarkkoja ääriarvoja kokonaislukuhakuun pienissä tapauksissa. Vaadi samat saajamäärät sekä toteuttamiskelpoinen euromäärä. Pyri toistamaan todellisilla uusilla kuntakoosteilla. Erottele haetut ja myönnetyt summat ja erottamattomat tukilajit. Älä rakenna keinotekoista kahden lajin esimerkkiä pelkistä myönnöistä.
2. **22 Hakukäänne.** Testaa vähintään 100 uutta epätasaista jakaumaa, myös nollaosuudet, suojakerroin ja rajan saavuttava painotus. Tarkista käännepiste sekä ratkaiseva painojakauma yleisellä lineaarisella optimoinnilla. Tavoite on alle 0,001 prosenttiyksikön ero. Erota havaintoyksiköt.
3. **23 Roolivara.** Tarkista yksi ja kaksi puuttuvaa henkilöä, todistava työnjako ja vajaat tehtävät uudelleenparituksella vähintään 50 pienellä listalla. Jokaista henkilöä voi käyttää vain kerran. Koulutus on valinnainen, jos uusia tehtäviä ei täyty. Todellisten henkilöiden soveltuvuutta ei päätellä.
4. **24 Vuorojousto.** Tarkista täysi haku pienissä tapauksissa. Vertaa vähintään 200 uudella kaudella perusohjelmaa ja korjausta loppukauden haitan mukaan. Vaadi pahimman kustannuksen yhtäpitävyys. Raportoi osuus, jolla vähennys on vähintään 5 %, sekä tavallisen kauden lisäkustannus. Kokeile erikseen myös julkisia aikatauluja, jos soveltuvia löytyy.
5. **25 Taukakaiku.** Testaa ainakin taukovasteen poistaminen, päinvastainen vaikutus, jäsenmäärien muutos ja kausivaihtelu. Vertaa ensimmäisessä osassa valittua täyttä ja tauotonta mallia sekä viikonpäiväkeskiarvoa viimeisessä aikajaksossa. Oletusarvo saa painottaa taukoa vain aikaisemman vertailun tukemana. Raportoi virhe ja karkean virhevälin kattavuus. Aineistossa pitää voida erottaa suljettu päivä ja nolla käyntiä.

## 26–29 · liikuntapaikat

6. **26 Kenttäkato.** Kerää muista kunnista kentät ja väestö. Tarkista yksittäiset ja parisulut suoralla haulla sekä epävarman sijainnin alarajat pistetarkistuksin. Testaa erityisesti tapaukset, joissa jäljellä on vain yhden kentän menetyksiä. Kunnat eivät välttämättä vastaa toistensa kenttäluetteloita.
7. **27 Rajavuoro.** Laske erikseen yhden suunnan hyöty ja molemminpuolisen vaihdon alaraja. Palauta myös kriittinen sijaintivirhe, jonka jälkeen vastavuoroisuus ei enää ole varmennettavissa. Tarkista laskenta aiemmissa kuntapareissa ja mahdollisuuksien mukaan uusissa. Älä oleta pienempää virhettä todeksi, jos ruutukoko ei sitä salli.
8. **28 Lajilenkki.** Rakenna riippumaton kulkuverkkotesti vähintään yhdelle seudulle. Käytä 6 km rajaa, 0,71 km paikkaepävarmuutta ja aiempia kohdeluokkia. Vertaa samaa lähtöpistettä ja kaikkia kelvollisia kohdepareja. Käytä yhteyspituuksia myös liityntämatkoille, raportoi etäisyysrajat, valikoituminen ja yhdistämättä jääneet. Pidä geometrinen tulos omana suureenaan. Aiempi tutkimusraja on vähintään 90 % geometriassa varmaksi luokitellun asukasmäärän kattavuus myös verkon kokeessa. Väitettä todellisesta kotipisteestä ei voi tehdä keskipisteiden perusteella.
9. **29 Maksuaukko.** Vertaa pahimman tapauksen ratkaisua, kiinteää peittosääntöä ja käyttäjän määrittämää todennäköisyysmallia. Pienissä aineistoissa tarkista vastauspuut suoralla haulla. Tee riippumaton testi muissa kaupungeissa ilman tiedon vuotoa piilossa olevista kohteista. Arvioi takuun pitävyys ja tarkistuksella ratkaistut asukkaat. Jos uusi etu jää alle 10 % kolmessa uudessa kunnassa, älä suosittele mukautuvuutta yleisesti.

## 30–33 · arkiliikunta

10. **30 Tuntisiirto.** Lisää vuorokauden rajan ylittävä vertailu. Tarkista määrä ja osuus virtausratkaisijaan vähintään 100 satunnaisessa tapauksessa. Sovita myös kahden aiemmin käyttämättömän laskurin päiviä. Vaadi skaalauksen säilyminen ja työkalun tuottaman kohdistuksen toteutuvuus.
11. **31 Sohjojälki.** Käytä viittä aiemmin käyttämätöntä laskuria, jos kattavuus riittää. Pidä vuosi 2025 koskemattomana tulosvuotena. Valinta tehdään edeltävän vuoden perusteella. Vaadi lumimuistilta 3 % pienempi virhe kuin tavalliselta viiveeltä vähintään kolmessa viidestä. Muuten pidä tavoite säämallien vertailuna. Saman kaupungin laskurit eivät testaa yleistymistä uuteen kaupunkiin.
12. **32 Paluukaiku.** Etsi uusi kausi, pidä edeltävällä huhtikuulla valitut reitit tai rajaa vastaavasti ennen kohdekuukausia, 24 reittiä. Vertailu saman kuukauden ja viikonpäivän sisällä, vähintään 1 999 arvontaa. Tarkista vähintään kaksi uutta kuukautta. Vaadi yli 1 pp ja yksisuuntainen p alle 0,05 kummassakin. Päivästä ei saa päätellä henkilön meno- ja paluumatkaa.
13. **33 Kiertovara.** Lisää telakkarajoite ja siirretyt pyörät. Varsinainen palautus vie telakkatilaa heti, vaikka käyttö viivästyisi. Testaa pienillä syötteillä täysi tapahtumaluettelointi. Tarkista riippumattomilla asemapäivillä, etteivät laskennalliset varasto- tai tilarajat petä täsmällisesti annetuissa häiriöissä. Erota tunnetut kapasiteetit ja oletetut rajat.

## 34–36 · hyvinvointi

14. **34 Ikäviive.** Pidä 2027 arviot, vertailusarjat ja ensisijainen päätössääntö muuttamattomina. Arvioi aiemmat kolme kohdevuotta uudelleen, kun kuntajoukko määräytyy vain lähtövuoteen asti käytettävistä tiedoista. Testaa, säilyykö ero kiinteisiin painoihin. Raportoi tuloksia vaille jääneet kunnat ja puuttuminen. Toimita vertailusarja kiinteille painoille erillisenä. Vuoden 2027 toteumia ei simuloida tuloksiksi.
15. **35 Peittoraja.** Lisää valinnainen poikkeusbudjetti. Tarkista täsmälliset rajat käymällä kaikki poikkeusjoukot läpi pienillä aineistoilla. Testaa mittarin useita aaltoja peittämällä myös äärimuutokset. Seuraa, montako havaittua ylitystä ja vaihtoehtoista oletusta tarvitaan päätelmän suunnan vaihtumiseen.
16. **36 Kyselykolmio.** Laske toteutuneen lisätiedon jälkeinen rajaus ja tarvittaessa hylkää mahdoton yhdistelmä. Tarkista 8 solun lineaarisella optimoinnilla ja täysillä yhteistaulukoilla. Kokeile todellisia yhteisotoksen mittareita, jos sellaisia on avoimesti saatavilla. Pidä erillisten THL-prosenttien käyttö ajatuskokeena. Vertaile vahvinta helppoa sääntöä sekä satunnaisparia.

## 37–40 · urheilu

17. **37 Vastapari.** Testaa uutta säännöllisesti toistuvaa sarjaympäristöä alkuperäisillä oletuksilla. Raportoi kattavuus kaikista valituista pareista, ei vain hyväksytyistä. Jos alle 30 % peleistä parittuu, älä tee yleistä paremmuuspäätelmää. Jos sallituissa parituksissa ero vaihtaa suuntaa, kerro se.
18. **38 Tasoitusikkuna.** Käytä kokonaan toista sarjaa tai turnausjoukkoa ja 15 minuutin ikkunaa. Tarkista vähintään 200 tilannetta, mikäli tarjolla. Raportoi odotusarvo sekä vähintään 2 000 ottelukohtaista uusintaotosta. Erottele puutteellisten otteluiden poissulku ja valikoituminen.
19. **39 Leimavarjo.** Valitse ilman henkilötunnisteita ainakin kolme uutta rataprofiilia, jos sopivia on. Lisää tunnettuja aikasiirtoja, yksittäisiä pysähdyksiä ja kovan kohinan vertailu. Mittaa vääriä hälytyksiä ja herkkyyttä. Tavoite on vähintään 20 % vähemmän vääriä hälytyksiä ja herkkyyden menetys enintään 2 pp vastamerkkisääntöön nähden. Todellista leimausvirhettä ei voi todeta istutetusta virheestä.
20. **40 Tahtipoimu.** Erota ulkoiseen aikaan ja ryhmään suhteutettu poikkeama. Käytä enemmistön viivettä, koko ryhmän myöhästymistä, pysyvää henkilöeroa, puuttuvia liikkeitä ja kohinaa. Vaadi ulkoisella kellolla F1 ≥ 0,80 sekä enintään yksi ylimääräinen jakso ohjelmaa kohden testatulla alueella. Näytä varoitukset, kun tehtävä ei ole tunnistettavissa.

## Tuotekoe

Testaa kaikki 20 erillistä tuotetta ja yhteinen valikko. Tavoitteina ovat yhden tiedoston paikallinen käyttö, molemmat kielet, tiedostotuonti, tallennus ja uudelleenavaus, lähteen ja asetusten säilyminen, tulosvienti, toimiva näppäimistökäyttö ja verkoton laskenta. Tarkista jokainen jakelupaketti puhtaassa hakemistossa. Lähdeaineistojen oikeudet eivät siirry automaattisesti ohjelmakoodin lisenssillä.

### Tarkennukset aineistorakenteiden tarkistuksen jälkeen, ennen pisteytystä

- 28. Digiroad K 3/2025, Keski-Suomen osat 1 ja 2. Pääkokeen suurin sallittu liityntä on 200 m. Herkkyyskokeissa 100 m ja 400 m, lisäkokeessa yksityisteiden poisto. Sijainti projisoidaan lähimmälle hyväksytylle murtoviivalle. Etäisyyteen lisätään suora liityntä molemmissa päissä. Yhdistetään vain samat päätepisteet. Käytössä olevat linkit 3, 5, 8, 9, 10, 11 ja 22, pois jalankulkijalta suljetut segmentit. Luokat ja liitynnät ovat mallioletuksia. Verkko ei todista kulkulupaa eikä turvallisuutta. Käytä 24 lohkon geometriatarkistusta. Raportoi osuus myös ilman lohkoja.
- 32–33. Uusi kausi on 2022. Valinta huhtikuussa. Touko–elokuu tarkastellaan kuukausittain. Kiertovaralle 24 vilkkainta lähtöasemaa huhtikuulta, kokeeseen toukokuun ensimmäiset 14 vuorokautta.
- 37. Openfootballin Veikkausliiga. Runkosarjat 2023 ja 2024 erikseen, kaikki 66 paria per kausi. Vuoden 2025 keskeneräisessä tiedostossa on tulos vain 32 ottelulle. Älä käytä vuotena. Kaksinkertainen sarja on tasapainoinen positiivinen kontrolli. Kokeile lisäksi aikarajan 30, 60, 90 ja 180 päivän vaikutusta.
- 38. Testaa miesten EM-lopputurnaukset vuosilta 1990–2025. Aidosti tasapeliin palauttavan maalin on oltava seuraava maali. Pidä vain varsinainen peliaika ja erota ottelut, joissa rajaus ei onnistu.

### Jatkokoe tulosten tarkistamisen jälkeen

Nämä kysymykset lisättiin, kun ensimmäiset tulokset olivat jo tiedossa. Ne ovat tutkivia kokeita. Niillä ei muuteta alkuperäisten kokeiden tuloksia.

- 36. Kun tarkastellaan vain yhtä aluetta, jääkö 50 prosentista kauimpana oleva mittari aina minimax-parin ulkopuolelle ainakin yhdessä optimaalisessa ratkaisussa? Tarkista analyyttinen ehto kaikilla viiden prosenttiyksikön yhdistelmillä ja vertaa usean alueen yhteiseen valintaan.
- 39. Ensikokeessa herkkyys putosi liian usein. Testaa vaihtoehtoa, jossa kellovirheen pitää olla muita yhteisiä väliaikapoikkeamia epätodennäköisempi selitys vierekkäisen parin erisuuntaisuudelle. Käytä muista havainnoista arvioitua väliaikojen hajontaa ja kahden virheen summan hajontaa. Valitse vakio kehityssarjoilla. Tee uusi testi eri siemenillä, molemmat siirtosuunnat, neljä rataprofiilia ja kaksi kohinatasoa. Oletusarvo saa vaihtua vain, jos alkuperäinen herkkyys- ja väärien hälytysten ehto toteutuu jokaisessa yhdistelmässä. Muussa tapauksessa näytä rajauksen vuoksi hylätyt ehdokkaatkin tarkistuslistana.
- 40. Raportoi vertailun rinnalla mittausepävarmuus ja tukirajan vaikutus erikseen. Tunnista pitkäkestoiset ulkoisen kellon poikkeamat kolmen peräkkäisen liikkeen mediaanilla ja arvioi hyöty erillisillä siemenillä. Puuttuvat liikkeet katkaisevat edelleen jaksot. Käytä 180 ms viivettä ja 70 ms kohinaa sekä lyhyen, 100 ms viiveen stressitestiä. Älä korvaa alkuperäistä vertailua uuden kokeen luvuilla.
