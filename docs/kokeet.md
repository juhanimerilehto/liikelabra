# Minkä verran työkaluista on näyttöä?

[Alkuun](../README.md) · [Menetelmäkohtaiset ohjeet](suunnitelmat.md) · [Tekninen liite](menetelmat.md) · [Aineistot](aineistot.md) · [Toisto-ohje](toistaminen.md) · [Uutuusarvio](uutuus.md)

**Liikelabra 1.0.0, työkalut 21–40.** Laskennan tarkistuksessa kysyttiin, ratkaiseeko ohjelma täsmälleen sovitun tehtävän. Käyttökokeessa kysyttiin, parantaako se lopputulosta suhteessa yksinkertaisempaan tapaan. Simulaatiossa tiedetään lisätyt häiriöt. Kenttäaineistosta niitä ei yleensä tiedetä. Tästä syystä esimerkiksi ajanoton havaintoa ei saa muuttaa mallin ehdotuksen perusteella.

| Käyttötilanne | Suositus kokeiden perusteella |
|---|---|
| Julkisen tilaston tulkinta | Aloita Peittorajasta tai Kyselykolmiosta. Kirjaa perusjoukko ja tiedon puuttumista koskeva oletus. |
| Liikuntapaikkojen suunnittelu | Kenttäkato tunnistaa yhteissulun. Lajilenkissä tarkista tieverkko erikseen. Geometrian 90 %:n vastaavuustavoite jäi saavuttamatta. |
| Reittien vertailu | Paluukaiku täytti kriteerinsä kaikissa neljässä uudessa kuukaudessa. Tulos koskee reittiosuuksia. Yksittäistä pyöräilijää ei voi seurata. |
| Ennuste | Vertaa aina myös yksinkertaista mallia. Sen etu säilyi tauko-, lumi- ja kuntakokeissa ainakin osalla aineistoista. |
| Ajanoton tai videon tarkistus | Leimavarjo ja Tahtipoimu tarjoavat tarkistuslistan. Todellisia leimavirheitä tai luistelusuorituksia ei ole varmennettu. |

## Miten näyttö kertyi?

- [Alkuperäinen suunnitelma](../tests/product-design.md) määritteli 20 tehtävän ensimmäiset kokeet. Suunnitelma on paikallinen asiakirja. Aiemman version tulokset olivat käytettävissä. Osan tavoitteista ja aineistojen valinnoista tarkensimme tiedostomuotojen selvittyä.
- [Kolmas sarja](../tests/product-round3.md), [uudet sovellusaineistot](../tests/transfer-design.md), [tarkistusmäärä](../tests/queue-design.md), [pyöristys](../tests/rounding-design.md), [vertaistilanteet ja kello](../tests/pairs-clock-design.md) sekä [ryhmän ajoitus](../tests/group40-design.md) erottavat jatkokokeet ensimmäisistä tuloksista. Aiemmin epäedulliset vertailut säilyvät. Nämä eivät ole ulkopuolisessa palvelussa ennakkorekisteröityjä kokeita.
- [Yleinen tarkistus](../tests/results/reference.json) sisältää 1 359 pientä laskentavertailua, synteettistä esimerkkiä tai muunnostestiä. Osassa vertailuna käytetään kaikkien vaihtoehtojen läpikäyntiä ja osassa erikseen toteutettua optimointia. Kokeita ei ole arvioinut projektista riippumaton tutkimusryhmä.
- Virheenä käytetään keskimääräistä itseisarvovirhettä, ellei kohdassa sanota muuta. Prosenttiyksikkö on kahden prosenttiluvun erotus. F1 on tarkkuuden ja herkkyyden harmoninen keskiarvo. Laskentatarkistuksen määrä, havaintorivien määrä ja toisistaan riippumattomien koetapausten määrä ovat eri lukuja.

## 21–25 · Järjestöt ja seurat

| Työkalu | Miten testattiin | Tulos ja käyttöraja |
|---|---|---|
| 21 Tukilovi | 159 pientä tapausta, 10 034 numeerista leikkausvaihtoehtoa. Vertailu Helsingin vuosien 2023–2025 avustuksiin. | Vuonna 2025 kymmenen prosentin kokonaissäästöllä viidenneksen menettäviä voi olla 0–122. Tuhannen euron porras laskee enimmäismäärän 121:een, mutta samalla tavoitesumma pyöristyy. Saajakohtaista loppupyöristystä ei lasketa. |
| 22 Hakukäänne | 160 vertailua yleiseen lineaariseen optimointiin. Näistä 54 sisälsi nolla hyväksyttyä ainakin jossakin luokassa. | 140 tapauksessa muutos voitiin tasata. Suurin poikkeama jäi alle 0,001 prosenttiyksikön. Perusesimerkki vertaa vuosia 2023 ja 2025 neljässä avustuslajissa. Lisäesimerkissä 2024–2025 myönteisten osuus nousi neljässä lajissa viidestä. Toiminta-avustuksissa osuus laski 0,09 prosenttiyksikköä. Oletusasetuksilla vakioitu muutos pysyi positiivisena välillä 0,85–4,43 prosenttiyksikköä. |
| 23 Roolivara | Paritus laskettiin uudelleen 170 kokeessa ja 3 464 sijoitusriviä tarkistettiin. | 146 kokeessa löytyi parantava pätevyys. 12 vapaaehtoisen simulaatiossa vajaiden tilanteiden määrä laskee kahden poissaolon kokeessa 47:stä 16:een. Ihmisten suostumus ja pätevyys täytyy tarkistaa erikseen. |
| 24 Vuorojousto | Täysi haku 200 tapauksessa ja 8 006 ohjelmassa. Lisäksi 260 simuloitua kautta. | Mahdollisuus muuttaa myös seuraavaa viikkoa pienensi pahinta haittaa vähintään 5 % yhteensä 47 kaudella. Espoonlahden kahdesta viikkokalenterista muodostetuissa 69 asetuksessa lisäviikko ei auttanut yhdessäkään. Varautuminen paransi perusohjelmaa yhdeksässä asetuksessa. |
| 25 Taukakaiku | 52 Washingtonin liikuntakeskusta ja 1 259 kirjattua testipäivää. Mitattiin käyntejä. | Taukomallin virhe oli 28,90 käyntiä, saman mallin ilman taukoa 28,70 ja viikonpäivävertailun 31,77. 16 keskuksessa taukomalli voitti molemmat. Automaattisen varovaisen valinnan virhe oli 30,02 käyntiä. |

[Tukien, tehtävien ja osallistumisen vertailut](../tests/results/product-clubs.json) · [Julkiset aikataulut ja käyntiluvut](../tests/results/applications.json) · [Roolien suoritusajat](../tests/results/roles.json)

**Milloin tauosta on näyttöä?** Aiemman jakson valintaraja 0,5 puolitti taukomallin valinnat 50:stä 25:een niissä 120 simulaatiossa, joissa tauolle ei annettu suoraa vaikutusta. Suoran vaikutuksen simulaatiossa valintoja jäi 103 aiemman 114 sijasta. Lisätoiminto parittaa saman viikonpäivän kertoja enintään 56 päivän päästä toisistaan. 120 testikalenterin 495 paria tarkistettiin. Washingtonin 52 keskuksessa ei ollut käyttökelpoisia varmennettuja taukopareja. Puuttuva päivä ei automaattisesti tarkoita sulkua tai nollaa käyntiä. [Mallin valinta](../tests/results/selection25.json) ja [paritarkistus](../tests/results/pairs-clock.json) kuvaavat eri päätöksiä.

### 22 · kun hakemusmäärät ja myönteisten kokonaismäärät pysyvät samoina

[Vaihtokokeessa](../tests/robust-design.md) yhden myönteisen ja yhden kielteisen päätöksen paikkaa vaihdettiin saman vuoden sisällä eri lajien välillä. Lajikohtaiset hakemusmäärät eivät muuttuneet. Vertailupainot saivat olla vuosijakaumien sekoituksia. Tämä on rajatumpi tehtävä kuin pelkän painon siirto pääanalyysissä.

| Helsinki 2023–2024, vähintään 10 hakemusta kumpanakin vuonna | Pienin vaihtomäärä aidosti vastakkaiseen tulokseen |
|---|---:|
| Jokin sallittu vuosipaino | 17 |
| Kummankin vuoden paino 50 % | 29 |
| Jokaista painoa varten saa valita oman suunnitelman | 35 |
| Sama suunnitelma kaikille painoille | 36 |

Lähtötilanteessa vakioitu osuus nousi keskellä 2,02 prosenttiyksikköä. Viiden lajin vertailussa 15 prosentin siirtobudjetti kattoi koko vuosipainovälin. Jos paino tiedetään ensin, vaihtoehdot 16 vaihtoa aiemmin ja 19 myöhemmin sekä 17 aiemmin ja 18 myöhemmin kattavat yhdessä kaikki painot. Jos molemmat vuodet saavat aina painon 50 %, jokaisessa tehtävässä riittää 29. Kun mukaan otetaan myös pienimmät molempina vuosina havaitut lajit, jonkin painon, keskipainon ja yhteisen suunnitelman luvut ovat 16, 28 ja 34. Vuosina 2023–2025 ja 2024–2025 suuntaa ei voitu vaihtaa perusrajauksella. Yksi vaihto koskee kahta riviä. Kokeessa ei arvioitu yksittäisten päätösten oikeellisuutta.

[Ensimmäisessä tarkistuksessa](../tests/results/swaps22.json) oli 550 pientä tilannetta, joista 61 alkoi tasan. Muiden 489 tapauksen vertailu kattoi 53 783 taulukkoparia. Aito käännös onnistui 118 tapauksessa. Vaatimus samasta ratkaisusta kaikille painoille muutti vähimmäismäärää 78 tapauksessa ja tasatuloksen salliminen muutti tulosta 85 tapauksessa. Tarkistimme lisäksi suuret rivimäärät ja 300 lajin esimerkin laskennan. Suurten tapausten kaikkia taulukoita ei lueteltu.

[Jatkokokeen](../tests/annual22-design.md) 6 561 kahden lajin ja 180 kolmen lajin tilannetta tutkittiin kahdella siirtobudjetilla. Kaikkiaan 13 482 vertailusta 1 230 alkoi tasan. Muissa 12 252 vertailussa tutkittiin erikseen tasatuloksen salliva ja aidon käännöksen vaativa tavoite. [Riippumaton läpikäynti](../tests/results/annual22.json) sisälsi 74 922 taulukkoparia. Yhteensä 24 504 tavoitteesta 20 174 oli mahdottomia. Vuosipainon ennakkotieto ei muuttanut budjettia 3 942 tavoitteessa ja säästi yhden vaihdon 388 tavoitteessa. Säästö ei ylittänyt [johdettua yhden vaihdon rajaa](proofs.md).

## 26–29 · Liikuntapaikat

**26 Kenttäkato.** 16 uudessa suomalaiskaupungissa tarkistettiin 54 645 paria. Sijaintivirhettä koeteltiin 24 suunnassa. Joensuussa suurin pelkästä yhteissulusta syntyvä menetys oli 1 388 asukasta. Suurin kokonaismenetys oli 8 816 asukasta. Samanaikaisen remontin välttämisessä ratkaisee ensin mainittu luku. Pistetarkistus ei todista kaikkien tuntemattomien asuntojen sijainteja.

**27 Rajavuoro.** Kuudesta aluekokeesta kaksi antoi oletuksilla molemminpuolisen hyödyn. Jyväskylässä ja Laukaassa alaraja oli 145 asukaspaikkaa suuntaansa. Toisessa ryhmässä alaraja oli yhdeksän. Kriittinen säde kuvaa kiinteän kohteen etua edes yhdelle asukkaalle. Vapaa aika tai todellinen matka edellyttää lisätietoja. [Todistus](proofs.md)

**28 Lajilenkki.** Kuuden kilometrin testissä 157 141 asukasta täytti ehdon kotiruudun keskipisteestä suorilla etäisyyksillä. Paikkaepävarmuuden 0,71 km huomioiva sektoritesti antoi riittävän ehdon 145 212 asukkaalle. Tieverkkoa pitkin laskettu keskipisteiden tulos oli 122 851. Näiden kahden viimeisen ryhmän leikkaus oli 122 763, joka on 84,54 % geometrisesta alarajaryhmästä. Lukua ei pidä laskea jakamalla kahta eri kokonaismäärää keskenään.

| Suurin liityntämatka tiehen | Yksityistiet | Verkkoon yhdistämättä jääneitä asukkaita | Sektoriryhmästä myös verkossa |
|---|---|---:|---:|
| 100 m | mukana | 34 501 | 78,67 % |
| 200 m, pääkoe | mukana | 11 139 | 84,54 % |
| 400 m | mukana | 702 | 87,59 % |
| 200 m | rajattu pois | 26 629 | 78,33 % |

Yksikään vaihtoehto ei ylittänyt 90 %:n tavoitetta. Jos yhteyttä ei löydy laskentaverkosta, todellinen kulkuyhteys jää avoimeksi. Laskennassa ei ole kaikkia polkuja tai kausirajoitteita. [Verkkokoe ja neljä asetusta](../tests/results/digiroad.json)

**29 Maksuaukko.** 450 pientä päätöspuuta tarkistettiin täydellä haulla. Kymmenessä kunnassa peitettiin tunnettuja vastauksia 200 kertaa kussakin. Vain Tuusulassa takuuta painottavan ratkaisun hyöty peittosääntöön nähden ylitti 10 % (15,2 %). Kuntien määrä jäi alle kolmen. Haarautuminen ei pysty parantamaan parasta pahimman tapauksen takuuta, kun kaikki vastaukset voivat olla kielteisiä. Se voi nostaa odotusarvoa. [Matemaattinen perustelu](proofs.md) ja [kaikki paikkakokeet](../tests/results/product-places.json)

### 26 · kun kotipaikka on sama kaikissa vertailuissa

[Suunnitelmassa](../tests/geometry26-design.md) määriteltiin 16 kaupungin kokeen ennen uutta laskentaa lukittavat vertailut. Aiemman 54 645 parin kokeen tulokset tunnettiin. Tutkimuskysymys koskee yhtä nimenomaista päätöstä. Jos kartoittaja ehtii selvittää vain k kenttäparia ja saa myöhemmin tiedon väestön sijainneista, kuinka paljon pahin yhteissulku voi vaikuttaa enemmän kuin listan pahin pari? Taulukon jokaisessa sarakkeessa pienempi luku on parempi. Luvut ovat asukkaita. Mittari koskee kahden sulun lisämenetystä erillisten sulkujen päälle.

Kaksi kilometriä, 710 metrin sijaintiepävarmuus, erilliset kentät. Ensimmäinen luku kuvaa ruutukeskipisteiden mukaan valittua listaa ja toinen [perustellun menetelmän](proofs.md) listaa. Jos viimeinen pari vaihtuu yhtenäisen kotikiekon sisällä, jossakin kohdassa vaihtoehtoja on muu määrä kuin kaksi. Siksi yhden kilpailevan parin paras ja kaikkien listan parien huonoin tulos voivat toteutua samassa kartassa.

| Kaupunki | Yksi pari | Kaksi paria | Kolme paria | Ainakin 10 % parannus yhdellä parilla |
|---|---:|---:|---:|---|
| Hämeenlinna | 1 262 → 1 252 | 1 262 → 1 011 | 1 262 → 905 | Ei |
| Joensuu | 8 224 → 5 889 | 8 224 → 5 008 | 8 224 → 4 600 | Kyllä |
| Järvenpää | 1 918 → 1 918 | 1 918 → 1 916 | 1 918 → 1 757 | Ei |
| Kerava | 899 → 899 | 899 → 524 | 899 → 239 | Ei |
| Kotka | 1 111 → 1 111 | 1 111 → 868 | 1 111 → 7 | Ei |
| Kouvola | 4 661 → 3 632 | 3 355 → 2 726 | 2 726 → 1 919 | Kyllä |
| Lahti | 4 153 → 3 225 | 4 153 → 2 814 | 3 225 → 2 705 | Kyllä |
| Lappeenranta | 0 → 0 | 0 → 0 | 0 → 0 | Ei |
| Espoo | 3 166 → 2 663 | 3 166 → 2 440 | 3 124 → 1 971 | Kyllä |
| Mikkeli | 1 955 → 1 955 | 1 955 → 1 631 | 1 951 → 1 382 | Ei |
| Pori | 1 519 → 1 519 | 1 271 → 1 271 | 1 271 → 1 268 | Ei |
| Sipoo | 916 → 871 | 916 → 662 | 916 → 659 | Ei |
| Tuusula | 1 758 → 1 758 | 1 758 → 1 362 | 1 758 → 964 | Ei |
| Vaasa | 1 278 → 1 127 | 1 278 → 1 014 | 1 278 → 897 | Kyllä |
| Vantaa | 2 525 → 1 588 | 2 525 → 1 532 | 2 525 → 1 521 | Kyllä |
| Ylöjärvi | 2 012 → 2 012 | 468 → 468 | 468 → 286 | Ei |

Tavoite oli kolme kaupunkia 16:sta. Onnistumisia oli kuusi. Nollaero ei tarkoita, ettei kentän sulkeminen haittaisi ketään. Silloin listalla on aina vähintään yksi yhtä merkittävä pari kuin muualla. Esimerkin Jyväskylässä, Laukaassa ja Muuramessa suurin ero yhden parin listalla pieneni 4 563 asukkaasta 4 413:een. Kolmen parin listalla se pieneni 4 563:sta 2 040:een.

| Etäisyys, ryhmittely | Alustavat ruudun ja parin yhdistelmät | Näistä poistui | Ylärajojen summa ennen | Summa tarkastuksen jälkeen | Tavoitteen saavuttaneet kaupungit |
|---|---:|---:|---:|---:|---:|
| 2 km, erilliset | 9 190 | 6 862 | 2 265 583 | 412 106 | 6 |
| 1 km, erilliset | 25 043 | 21 801 | 50 085 983 | 3 333 768 | 5 |
| 3 km, erilliset | 6 921 | 4 734 | 350 442 | 130 388 | 5 |
| 2 km, 100 m | 7 436 | 5 134 | 1 882 474 | 449 387 | 4 |

Summissa sama asukas voi esiintyä useita kertoja. Niitä ei tulkita ihmismääriksi. Työmääräraja ei ylittynyt missään 64 ajosta. Kotiruudut oletettiin toisistaan riippumattomiksi, kävelyesteitä ei tunneta ja kartta on rajattu kunnan aineistoon. Laskentaa ei voi käyttää toteutuneiden sulkujen vaikutusarviona.

[Erillinen pystysuoriin leikkauksiin pohjautuva laskenta](../tests/geometry26.py) tarkisti 251 karttaa, 600 kotiruutua ja 6 527 mahdollista sijaintiyhdistelmää. Listoja käytiin läpi 1 691. Mukana olivat pisteen sivuaminen, samaa keskusta käyttävät ympyrät, nollavirhe ja usean kentän ryhmät. Tiheässä erillisessä 90 kentän testissä ohjelma palautti aiemman ulkorajan ja ilmoitti työmäärärajan ylittymisestä. [Tulosluvut](../tests/results/geometry26.json)

### 29 · kaksi puhelua kun saman ylläpitäjän hinnat voivat liittyä toisiinsa

[Riippuvuuskokeen suunnitelma](../tests/dependence29-design.md) ja [erillinen kysymys tunnetusta jakaumasta](../tests/known29-design.md) kuvaavat, mitkä esimerkit ja aiemmat havainnot tunnettiin ennen tarkistusta. [Ohjelma](../tests/dependence29.py) muodosti kokonaisia hinnastoja ja määritti niille todennäköisyydet yleisellä optimointiohjelmalla. Yhteensä 9 296 puuta, 18 592 optimointia, 448 asetusta ja 1 792 palautettua suunnitelmaa täsmäsivät. Tarkastelussa oli sekä kiinteä että vastauksesta riippuva toinen kohde ja maksuttomuustodennäköisyyden molemmat ääripäät.

Kun haetaan parasta keskiarvoa ilman vaatimusta parhaasta takuusta, toisen soiton mukauttaminen voi parantaa tulosta enintään neljänneksen. Se pätee erikseen riippumattomassa tilanteessa ja suojattaessa alinta mahdollista odotusarvoa kaikkien riippuvuuksien yli, kun jokaiselle kentälle oletetaan sama maksuttomuuden todennäköisyys. [Rajan esimerkki](proofs.md) toteutui kaikilla 101 kokonaisprosentilla kummassakin tarkastelussa. Tunnetulla, etukäteen hyödynnettävällä yhteisjakaumalla erillisen viiden kentän esimerkin suhde oli 1,50 todennäköisyydellä 50 % ja 1,99 todennäköisyydellä 1 %. Ohjelman syöte ei sisällä tunnettua yhteisjakaumaa.

Kymmenessä kunnassa peitettiin tunnettuja vastauksia 100 kertaa satunnaisesti ja 100 kertaa aloittavan kentän ympäriltä. Tilanne ratkeaa vain, jos ainakin yhden lähikentän maksuttomuus vahvistuu tai kaikki vaihtoehdot tarkistetaan. Vertailu käyttää päätaulukon riippumattomuusoletuksen ja alimman keskiarvon suojaamisen mukaisia puhelupuita. Molemmissa maksuttomuusoletus oli 50 % ja keskiarvo etusijalla. Luku kertoo montako kertaa alaraja parani sadasta. Muutosprosentti laskettiin peitetyillä rekisteritiedoilla ratkaistuista asukastapauksista verrattuna alkuperäiseen valintaan.

| Kunta | Maksuttomia / tiedossa | Satunnaisesti, luku | Toteuman muutos | Lähekkäin, luku | Toteuman muutos |
|---|---:|---:|---:|---:|---:|
| Hämeenlinna | 34/35 | 11 | 0,28 % | 87 | -0,92 % |
| Järvenpää | 13/13 | 4 | -1,00 % | 19 | 0,00 % |
| Kerava | 14/15 | 0 | 0,00 % | 0 | 0,00 % |
| Kotka | 23/23 | 14 | -0,84 % | 87 | -3,55 % |
| Kouvola | 20/21 | 6 | -0,61 % | 8 | 0,00 % |
| Espoo | 98/103 | 36 | -2,57 % | 97 | 0,10 % |
| Pori | 31/36 | 12 | -0,53 % | 100 | -2,07 % |
| Tuusula | 7/8 | 17 | -5,56 % | 68 | -6,79 % |
| Vaasa | 37/42 | 16 | -5,22 % | 93 | 1,58 % |
| Vantaa | 155/159 | 19 | -0,42 % | 99 | 0,59 % |

Yhteensä 793 kokeessa alaraja kasvoi. Havaituilla vastauksilla 86 kokeessa tulos parani, 143:ssa heikkeni ja 1 771:ssä pysyi samana. Mukana oli 141 tapausta, joissa peittäminen ei avannut yhtään kysymystä. Tapaukset on säilytetty. Ratkaistujen asukastapausten summa väheni 22 135 500:sta 21 935 266:een eli 0,90 %. Sama asukas voi olla mukana toistuvasti. Yksikään kunta ei saavuttanut viiden prosentin paranemista kummassakin peittotavassa. Tavoite oli kolme. Aineiston 455 tunnetusta vastauksesta 432 oli myönteisiä. Kiinnitetty 50 % ei vastaa tätä osuutta. Rekisterin puuttuvat maksutiedot, todellinen hinta ja ylläpitäjien säännöt jäävät avoimiksi. Käytä riippuvuusvertailua herkkyystarkasteluna. [Kaikki luvut](../tests/results/dependence29.json)

## 30–33 · Pyöräily

- **30 Tuntisiirto.** Havaintomäärän ja jakauman sovitus tarkistettiin 125 lineaarisella vertailulla. Suurin poikkeama oli alle 0,000001. Kiertävä kellonaika paransi sovitusta ensimmäisellä uudella laskurilla 256:ssa 362 siirtymästä ja toisella 185:ssä 360 siirtymästä. Keskimääräinen parannus oli 0,76 ja 0,60 prosenttiyksikköä. Kellon kierto on käyttäjän valinta.
- **31 Sohjojälki.** Lumimuisti pienensi vuoden 2025 virhettä vähintään 3 % tavalliseen viiveeseen nähden yhdellä viidestä uudesta laskurista. Tavoite oli kolme. Auroransillalla päivän sää antoi virheen 361,56, viiden päivän lumiviive 347,25 ja lumimuistihaku 350,36 ohitusta päivässä. Valinta tehtiin 2024 ja viimeinen vuosi säilyi testinä. Kaikissa vertailuissa oli käytössä toteutunut sää.
- **32 Paluukaiku.** Huhtikuussa 2022 valittiin 24 reittiä. Saman päivän vastaavuus ylitti muiden saman viikonpäivän iltojen tason toukokuussa 3,98, kesäkuussa 2,88, heinäkuussa 1,74 ja elokuussa 2,03 prosenttiyksiköllä. 1 999 vaihdon yksisuuntaiset p-arvot olivat 0,0005, 0,0005, 0,017 ja 0,0015. Jokainen kuukausi ylitti yhden pisteen ja alitti kuukausikohtaisen 0,05:n rajan. Luvut ovat kuukausikohtaisia ilman monivertailukorjausta. Vaihdettavuus on oletus.
- **33 Kiertovara.** 100 pientä koetta ja 17 792 mahdollista tapahtumapolkua. 336 asemapäivällä kokeiltiin 10 080 keinotekoista häiriötä. Yksikään ei rikkonut varastorajoja. Käyttövalmius ja telakan vapautuminen ovat kaksi eri laskentaa. Raja koskee toteutuneita tapahtumia. Tuntemattomalla kapasiteetilla laskelma ei osoita, että varasto mahtuu asemalle.

[Pyöräilykokeiden tulokset](../tests/results/product-travel.json) · [Testin lähdekoodi](../tests/product_travel.py)

### 30 · kun osa havainnoista saattoi kuulua viereiseen tuntiin

[Etukäteen kirjatussa kokeessa](../tests/robust-design.md) saman laskurin kahta peräkkäistä päivää verrattiin kahden tunnin aikaikkunalla. Päivien määrät skaalattiin erikseen sataan. Kummankin päivän jokaisesta tunnista sai siirtää enintään 10 % tunnin määrästä viereiseen tuntiin. Tulokseksi laskettiin paras mahdollinen kohdistus kunkin kirjaustavan jälkeen. Tavoitteena oli kohdistaa vähintään 95 %.

| Helsinki 2025 | Päiväpareja | Aina vähintään 95 % | Riippuu kirjauksesta | Aina alle 95 % |
|---|---:|---:|---:|---:|
| Eteläesplanadi | 362 | 281 | 15 | 66 |
| Kulosaaren silta et. | 360 | 214 | 25 | 121 |
| Eteläesplanadi, myös keskiyön yli | 362 | 293 | 22 | 47 |
| Kulosaaren silta et., myös keskiyön yli | 360 | 228 | 25 | 107 |

Ilman keskiyön ylitystä kirjaustapa ratkaisi tulkinnan 4,14 ja 6,94 prosentissa pareista. **Odotus vähintään 5 prosentista molemmilla laskureilla ei täyttynyt.** Aluksi tavoitteen saavuttaneista pareista kuusi ja kaksitoista menetti varmuuden. Kun sallittu osuus oli 5 %, tulkinnanvaraisia päiväpareja oli 8 ja 15. Osuudella 25 % niitä oli 52 ja 63. Jos kaikkien tuntien koko määrä olisi saanut siirtyä, vaihteluvälin keskileveys olisi ollut 11,61 ja 19,27 prosenttiyksikköä. Kymmenyksen siirtorajalla vastaavat leveydet olivat 0,63 ja 1,30. Vierekkäiset päiväparit jakavat saman päivän. Havainnot eivät ole riippumattomia.

Auroransillan esimerkissä ilman siirtoja kohdistuu 95,65 %. Viiden prosentin siirroilla vaihteluväli on 95,03–96,57 % ja kymmenen prosentin siirroilla 94,41–97,50 %. Suurin varmasti 95 prosentin tavoitteeseen riittävä siirtoraja on 5,24 % sadannesprosenttiyksikön tarkkuudella. Se kuvaa oletettua häiriötä. Laskurin teknisen virheen suuruutta ei tunneta.

[Vertailu](../tests/results/drift30.json) sisälsi 216 lyhyttä ja 114 täyden vuorokauden tapausta. Mukana oli 72 nollan tunnin aikaikkunaa. Alarajaa tarkistettiin 49 056 tuntijoukolla ja 142 kokonaislukuoptimoinnilla. Yhteensä 990 lineaarista optimointia kattoi myös palautettujen jakaumien tarkistuksia. Kaikki 660 ääritapausta tarkistettiin, 238 tapauksessa tarkistettiin 95 prosentin sietoraja tai sen puuttuminen ja 48 muunnoksella kokeiltiin asteikon tai suunnan vaihtoa. Suurin poikkeama oli alle 0,000000001 prosenttiyksikköä. [Laskentaperiaate](proofs.md) kertoo, miksi vaihteluväli on täsmällinen valituilla oletuksilla.

## 34–36 · Hyvinvointi

**34 Ikäviive.** Vuosina 2024–2026 pisteytettiin 580 kunnan ja vuoden yhdistelmää. Mukaan otettiin myös kuntia, joilta jokin aiempi tulos puuttui. Kahden luokan opituilla painoilla keskimääräinen virhe oli 6,59 prosenttiyksikköä ja kahdella kiinteällä kolmasosalla 6,54. Pelkän kahdeksannen luokan vertailu antoi 7,11. Kiinteä sääntö on tässä yhtä varteenotettava kuin sovitettu. Samojen henkilöiden kehitystä ei ole mitattu.

Vuoden 2027 [ennusteet ja neljä vertailua](../tests/results/ikaviive-2027.csv) sekä [erillinen kiinteä sääntö](../tests/results/ikaviive-2027-fixed.csv) on talletettu. Vuoden 2027 toteumia ei ole arvioitu. Kokeen ensisijainen tavoite on vähintään 5 % pienempi virhe kuin parhaalla neljästä alkuperäisestä vertailusta. [Pisteytysohjelma](../tools/score2027.py) edellyttää toteumat kaikille 192 kunnalle ja pitää lisävertailun erillään.

**35 Peittoraja.** 140 pienessä kokeessa tarkistettiin 1 120 asetusta ja 17 920 poikkeusjoukkoa. Kouluterveyskyselyssä 2023–2025 molemmat havainnot löytyivät 241 kunnasta. Näistä 30 muutti osuuttaan yli kymmenen prosenttiyksikköä. Kaikkien 266 kunnan yhtä suurilla painoilla laskettu keskiarvo voi muuttua −4,67…+8,48 prosenttiyksikköä ilman lisärajoitetta. Katso [hyvinvointikokeet](../tests/results/product-health.json) ja neljän vuosiparin ääritapausten peittokoe. Oikeaa poikkeusbudjettia ei tunneta.

**36 Kyselykolmio.** Tarvitaan kolme saman perusjoukon osuutta. Yhden alueen valintasäännölle on [suljettu ratkaisu ja kahden alueen vastaesimerkki](proofs.md). Laskenta testattiin muun muassa 27 783 marginaalikolmikolla. Erillinen pyöristystesti erotti 700 taulukosta 522 mahdollista ja 178 mahdotonta. Ennakkovalintaa verrattiin 1 050 optimointiratkaisuun. Suurin poikkeama jäi alle 0,000001 prosenttiyksikön.

| Kysymys | Tulos |
|---|---|
| Mitä yksi lisätaulukko antaisi Suomessa? | 19 maakunnan osuusluvuista muodostetussa skenaariossa lähtöleveys oli 39,24 ja liikunta–uni-parilla pahimmillaan 14,89 prosenttiyksikköä. Lähtöosuuksien ±0,5 pisteen toleranssilla luvut olivat 41,03 ja 15,39. Yhteisosuuden toleranssi oli yksi piste. |
| Toimiiko sääntö todellisessa yhteistaulukossa? | Yhdysvaltain YRBS-kyselyn 12 112 täydellisen vastauksen neljässä luokkatasossa saman A–C-parin käyttö pienensi keskileveyden 46,39:stä 23,18 pisteeseen. Luokittain valittu pari ja luokittain sovellettu yksinkertainen sääntö antoivat 23,09. Kolmas ehto oli eri kuin Suomessa. Kyseessä on painottamaton laskentakoe. |
| Milloin tarkka valinta voitti? | Tuhannessa viiden alueen simulaatiossa yhteisen päätöksen tarkka laskenta voitti leveimmän yhteisosuuden säännön 119 kertaa, kun marginaalivirhe oli 0,5 pistettä. Kahden pisteen virheellä voittoja oli 135. Käytössä olivat samat 1 000 pohja-aineistoa. Mediaanietu oli kummallakin nolla ja suurin etu 5,7 ja 7,2 pistettä. |
| Voiko ero joskus olla suuri? | Etsityssä vastaesimerkissä kahden alueen yhteisellä kysymyksellä jäi 19,5 pistettä ja vertailulla 28,5. Yhdeksän pisteen etu osoittaa mahdollisuuden. Sitä ei pidä yleistää kaikkiin kyselyihin. |

[Algebrallinen tarkistus](../tests/results/product-identity.json) · [Virhemarginaalit ja todelliset yhteistaulukot](../tests/results/rounding36.json) · [Erillinen optimointikoodi](../tests/rounding36.py)

### 36 · kuinka paljon väärä parivalinta voi maksaa?

Helpon säännön valinta voi erota tarkasta, vaikka molemmat saavat samat lähtöluvut. Täsmällisillä lähtöosuuksilla, yhdelle ryhmälle ja yhden prosenttiyksikön ilmoitusvirheellä huono tasatilanteen ratkaisu voi jättää välin 23 prosenttiyksikköä leveämmäksi. Esimerkissä osuudet ovat 50, 75 ja 75. Parien yhteisosuuksien mahdolliset vaihteluvälit ovat yhtä leveitä, mutta tavoitteen pahimmat leveydet ovat 50, 27 ja 27. Yksikäsitteisellä yhden ryhmän valinnalla ero on aina nolla. Kun ryhmiä on kaksi ja valinta on yksikäsitteinen, ero voi lähestyä 12 pistettä. Aineistoon erikseen etsitty yhdeksän pisteen esimerkki on yksi mahdollinen tapaus.

Uuden [matemaattisen tuloksen](proofs.md) rajat tarkistettiin 9 261 osuuskolmikolla ja 51 virhetasolla. Mukana oli 2 833 866 järjestettyä rivivertailua, 1 224 taulukoitua yhdistelytehtävää, 1 020 muodostettua ääritapausta sekä 80 lisätarkistusta. Erillinen optimointi teki 2 145 kahden taulukon vertailua 180 aineistossa. Suurin poikkeama oli alle 0,000001 pistettä. Nämä ovat laskennan tarkistuksia. Testeistä ei voi päätellä, kuinka yleinen menetys on kyselykäytössä. Pyöristetyille lähtöosuuksille yleistä rajaa ei näytetä.

[Suunnitelma](../tests/regret36-design.md) · [Tarkistus](../tests/regret36.py) · [Luvut](../tests/results/regret36.json)

### 36 · ristiintaulukon ennakkovalinta eri vuosina

[Etukäteen kirjoitettu asetelma](../tests/cohorts36-design.md) koetteli vuoden 2023 kyselyyn perustuvaa havaintoa neljässä aiemmassa kansallisessa kyselyssä. Yhdysvaltain CDC:n [yhteistaulukoissa](../research/data/cohorts36.csv) oli yhteensä 43 357 käyttökelpoista vastausta 61 298 vastausrivistä. Vertailu koskee painottamattomia ryhmätaulukoita. Taulukot eivät arvioi suomalaisia nuoria eivätkä muutosta Yhdysvaltain väestössä.

| Vuosi | Vastauksia | Molempien sääntöjen pari | Ennen, pp | Havaitun lisätaulukon jälkeen, pp |
|---|---:|---|---:|---:|
| 2015 | 12 786 | uni ja joukkue | 48,41 | 26,86 |
| 2017 | 11 398 | joukkue ja liikunta | 45,83 | 25,61 |
| 2019 | 9 518 | joukkue ja liikunta | 41,16 | 21,70 |
| 2021 | 9 655 | joukkue ja liikunta | 43,84 | 22,75 |
| Keskiarvo |  | yksi pari vuodessa | 44,81 | 24,23 |

Yhtä luokkatasoa kohti pyydettiin yksi kokonaisprosenteiksi pyöristetty osuus. Kukin luokkataso sai saman painon. Jälkikäteen olisi valittu sama pari. Alussa valittu täsmällinen ratkaisu ja leveimmän ristiosuuden sääntö olivat tasoissa kaikkina neljänä vuonna. Ennalta määritelty puolen pisteen etu vähintään kolmena vuonna ei toteutunut. Vaihtamalla paria luokan mukaan päästiin keskiarvoon 23,55. Pyytämällä sama pari kaikille 16 riville kerralla päästiin arvoon 24,65. Jälkimmäinen laskenta on sovelluksessa esimerkkinä Neljä kyselyvuotta.

Kun myös alkuosuudet pyöristettiin kokonaisprosentteihin, leveys muuttui 46,17:stä 26,94 pisteeseen. Sekä varsinaisessa että herkkyyskokeessa laskettiin kolme paria jokaiselle luokkatasolle ja vuodelle. Kaikki 96 väliä sisälsivät havaitun osuuden. Välejä ja ennakkorajoja tarkistettaessa suurin ero erilliseen lineaariseen optimointiin jäi alle 0,000001 prosenttiyksikköön. [Koekoodi](../tests/cohorts36.py) · [Tulokset](../tests/results/cohorts36.json)

## 37–40 · Ottelut, ajanotto ja yhteinen liike

**37 Vastapari.** Veikkausliigan kahdessa runkosarjassa oli 66 joukkueparia kaudessa. Havaituista 132 vertailusta vähintään 30 %:n peittoon ylsi 30 päivän rajalla 81, 60 päivän rajalla 131 ja 90 päivän rajalla 132. Täysi peitto saatiin pitkällä 360 päivän rajalla. 120 keinotekoisesta kokeesta 41:ssä ero saattoi vaihtaa merkkiä sallittua paritusta vaihtamalla. Peitto ja tuloksen vakaus ovat eri kysymyksiä.

**38 Tasoitusikkuna.** Miesten EM-lopputurnausten 323 ottelusta mukana oli 273. Pois jäivät maalittomat pelit (31), puuttuvat tai 90 minuutin ulkopuoliset ajat (15) ja päällekkäiset maaliminuutit (4). Ottelua tarkastellaan kummankin joukkueen näkökulmasta. Vastustajan siirtyessä tasatilanteesta johtoon syntyi 299 täyden 15 minuutin seuranta-ajan tilannetta. Tasoituksia oli 40 (13,38 %). Vertailuarvo oli 13,87 %. Otteluittain tehdyn 2 000 uusintaotoksen eroväli ulottui −2,87:stä +1,80 prosenttiyksikköön. Erillisen 10 000 otoksen vastaava väli oli −2,84…+1,74. Nolla sisältyy kumpaankin. [Ottelukokeet ja poissulut](../tests/results/product-sports.json)

### 39 Leimavarjo

Mallin 70 puuta koulutettiin 360 keinotekoisella radalla, joilla oli 63 920 pisteytettävää ehdokasta ja 2 106 positiivista. 30 pisteen havaintoraja valittiin 90 muulla keinotekoisella radalla. Testi käytti Kuopion MM-kilpailun neljästä rataprofiilista muodostettuja uusia suorituksia ja kahta kohinatasoa. Kilpailijat tai oikeat leimavirheet eivät olleet opetusmerkintöjä. Laskenta käyttää simuloitujen siirtojen sijainteja totuutena.

| Menetelmä 320 testiradalla | Oikeat löydöt 2 560 siirrosta | Väärät löydöt | Herkkyys | F1 |
|---|---:|---:|---:|---:|
| Vastakkaiset merkit | 1 893 | 3 814 | 73,95 % | 0,458 |
| Paikallinen sääntö | 1 665 | 2 300 | 65,04 % | 0,510 |
| Opittu pisteytys | 1 792 | 451 | 70,00 % | 0,746 |

Tavoite oli vähentää vääriä löytöjä vähintään 20 % niin, että herkkyys putoaa enintään kaksi prosenttiyksikköä vastamerkkisäännöstä. Neljä kahdeksasta profiilin ja kohinan yhdistelmästä täytti molemmat ehdot. Pelkkiä pysähdyksiä sisältäneillä 60 lisäradalla opittu malli tuotti 119 väärää löydöstä. Piste ei ole oikean leimavirheen todennäköisyys. [Koulutus](../tests/results/train39.json) ja [erillinen testi](../tests/results/transfer39.json)

**Jos aikaa on kahdeksaan tarkistukseen**, tehtävä on toinen. Polkuoptimointi laskee suurimman kokonaispistemäärän käyttämättä samaa väliä kahdesti. 90 pienessä testissä vertailtiin 36 525 valintaa. 400 uudella radalla 3 200 lisätystä siirrosta löytyi 2 367. Paras neljästä käsin laaditusta säännöstä löysi 2 052. Ero oli 0,79 löytöä rataa kohti. Kuvaileva 95 %:n uusintaotantaväli oli 0,70–0,88. Samojen pisteiden valinta suuruusjärjestyksessä löysi 2 372. Etu liittyy pisteytykseen. Täsmällinen jonon optimointi ei parantanut oikeiden löydösten määrää tähän vertailuun nähden. Virheettömässä 80 radan vertailussa kaikki 640 tarkistusta olivat turhia. Pidä kiinteä tarkistuslista vapaaehtoisena. [Kokeen rakenne](../tests/queue-design.md) ja [tulokset](../tests/results/queue39.json)

**Saako paikkoja jättää tyhjiksi?** [Lisäkoe](../tests/review39-design.md) käytti uusia siemeniä ja jo aiemmin valittua 30 pisteen rajaa. Jokaisella radalla sai tarkistaa enintään kahdeksan kohtaa. Rajaa sovellettiin ennen parien valintaa. Laskenta täsmäsi 375 pienessä tehtävässä 15 322 vaihtoehdon läpikäyntiin.

| Erillinen simulaatio | Ilman pisterajaa | Vähintään 30 pistettä |
|---|---:|---:|
| Oikeita siirtoja 3 200:sta, kahdeksan siirtoa radalla | 2 372 | 2 228 |
| Vääriä tarkistuksia samoilla 400 radalla | 828 | 430 |
| Oikeita siirtoja 400:sta, yksi siirto radalla | 326 | 280 |
| Vääriä tarkistuksia näillä 400 radalla | 2 874 | 544 |
| Turhia tarkistuksia 160 radalla ilman siirrettyjä leimoja | 1 280 | 292 |

Kontrollissa turhien tarkistusten määrä putosi 77,2 %. Herkkyys kahdeksan siirron asetelmassa laski 74,1 prosentista 69,6 prosenttiin. Molemmat asetetut tavoitteet täyttyivät. Yhden siirron asetelmassa löydöksistä silti vain 280 / 824 eli noin 34 % osui oikeaan. Testiratojen määrä ei vastaa erillisten kilpailujen määrää. Tarkistuksen piste ei ole virhetodennäköisyys. [Täydet tulokset viidellä rajalla](../tests/results/review39.json)

### 40 Tahtipoimu

Yksittäisen jakson tunnistin sai F1-arvon 0,826 tunnetulla 70 ms:n riippumattomalla mittauskohinalla. Peräkkäisten virheiden riippuvuus heikensi tulosta. Korjauksella menetettiin myös oikeita havaintoja. Erilliset aiemmat kokeet ovat [jaksot](../tests/results/interval40.json), [kellohäiriöt](../tests/results/clock40.json), [riippuvuuskorjaus](../tests/results/pairs-clock.json) ja [uudelleenarvotut naputuspoikkeamat](../tests/results/applications.json). Mitattu naputusaineisto antoi ainoastaan synteettisten poikkeamien jakauman.

Ryhmämenetelmä testattiin 64 pienessä tapauksessa ja 31 710 ehdokasjoukossa. Pääkokeessa oli 1 920 ohjelmaa ja lisäkokeissa 960. Tärkeässä asetuksessa kahdeksan kahdestatoista myöhästyi 180 ms viiden liikkeen ajan. Mittauskohina oli 70 ms, peräkkäisten virheiden riippuvuus 0,7 ja havaintoja puuttui noin 5 %. Tässä asetuksessa oli 120 ohjelmaa.

| Laskentatapa samalla asetuksella | F1 |
|---|---:|
| Yhteisen ryhmäjakson sovitus | 0,988 |
| Yksinkertainen vertailu | 0,636 |
| Riippumattomat henkilökohtaiset sovitukset | 0,586 |
| Henkilökohtaiset sovitukset riippuvuuskorjauksella | 0,100 |

Ryhmämenetelmä löysi oikean alkukohdan 120 kertaa ja oikean osallistujajoukon täsmälleen 99 kertaa. Ilman lisättyjä jaksoja pääkokeen kontrollissa ei tullut vääriä merkintöjä. Kokonaisen ryhmän kellovirhe synnytti kuitenkin väärän jakson jokaisessa tällaisessa lisäkokeessa. Eri suuntiin viivästyneissä ryhmissä F1 jäi noin 0,66:een. Tulos on herkkä ulkoisen ajan kalibroinnille. [Ryhmäkokeen toteutus](../tests/group40.py) ja [kaikki tulokset](../tests/results/group40.json)

**Auttaako riippumaton vertailupulssi?** [Lisäkokeessa](../tests/reference40-design.md) yhteinen mittauskello edisti viiden liikkeen ajan 180 ms. Jokaista kohina-asetusta kohti oli samat 120 simuloitua ohjelmaa kussakin kolmessa ryhmässä. Aidoiksi määritellyt viiveet olivat samaan aikaan kellohäiriön kanssa. Korjaus annettiin ohjelmalle erillisenä tietona.

| Vertailupulssi | Väärä ryhmäjakso ilman viivettä, ohjelmaa 120:stä | F1, kun 8 viivästyi | F1, kun kaikki 12 viivästyivät |
|---|---:|---:|---:|
| Ei korjausta | 120 | 0,863 | 1,000 |
| Tarkka korjaus | 0 | 0,988 | 0,986 |
| Kohina 10 ms | 0 | 0,984 | 0,982 |
| Kohina 25 ms | 11 | 0,959 | 0,966 |
| Kohina 50 ms | 116 | 0,494 | 0,592 |
| Korjaus väärään suuntaan | 120 | 0,798 | 0,995 |

Tarkka korjaus palautti kellohäiriöttömän laskennan kaikissa 360 ohjelmassa. Kymmenen millisekunnin testi täytti molemmat tavoitteet. Korjauksen hyöty riippuu tarkkuudesta. Kaikkien myöhästyessä iso kellovirhe voi kasvattaa osumien määrää, vaikka arvioitu viive on virheellinen. F1 mittaa henkilöiden ja liikkeiden osumista, ei viiveen suuruutta. Yhteinen häiriö on syytä mitata ryhmästä riippumatta. [Koekoodi](../tests/reference40.py) · [Tulokset](../tests/results/reference40.json)

## Tuotteen tarkistukset

[Ohjelmointirajapinnat](../tests/results/libraries.json) toistivat 47 esimerkin laskennan sekä Node.js- että Python-paketista. [Ohjelmistopaketti](../tools/package.py) kokoaa kaikki 20 erikseen avattavaa HTML-tiedostoa ja yhteisen selainohjelman samaan ZIP-tiedostoon. [Tiedostotarkistus](../tools/verify_release.py) vertaa paketin sisältöä sen lähteisiin.

[Selaintesti](../tests/results/browser.json) kattoi 120 näkymää, 20 erillissovellusta ja 20 tulostusta. [Lisäesimerkeissä](../tests/results/product-ui.json) avattiin ja palautettiin 54 työtä kahdella kielellä sekä hylättiin 54 rikkinäistä syötettä. [Excel-kokeessa](../tests/results/excel.json) tarkistettiin 40 siirtoa. [Etusivu](../tests/results/finder.json) tunnisti 20 CSV-tiedostoa, 20 taulukkovälilehteä ja 27 työtä. [Näppäimistön ja kuvaviennin testeihin](../tests/results/accessibility.json) sisältyi 483 näppäimistötarkistusta. [Kolmen selaimen vertailu](../tests/results/compatibility.json) kattoi Brave-, Chrome- ja Edge-selaimet samalla Windows-koneella. Kaikki kolme käyttävät Chromiumia. [Firefox-kokeessa](../tests/results/firefox.json) käytiin lisäksi läpi kaikki 47 esimerkkiä suomeksi ja englanniksi, 20 Excel-tuontia ja viisi PNG-vientiä Gecko-moottorilla. Kaikki 114 tarkastettua tulosnäkymää mahtuivat käytettyyn selainikkunaan. Erillisillä mobiililaitteilla ja Safarilla ei tehty kokeita. Täydellinen saavutettavuusarvio ja loppukäyttäjien kenttäkoe ovat avoinna.

[Ohjeiden tarkistuksessa](../tests/readme.py) suoritetaan suomen- ja englanninkieliset käyttöesimerkit sekä kirjastojen asennusohjeet ilman verkkoa. [Kyselykolmion käyttöliittymäkokeessa](../tests/results/regret-ui.json) tarkistettiin 48 valintatilannetta sekä lukujen tarkkuus kaaviossa ja tiedostoviennissä.

[Hakukäänteen ja Tuntisiirron lisätaulukoissa](../tests/results/annual-ui.json) tarkistettiin 80 taulukon vientiä sekä 16 tallennetun työn avausta. Kokeessa tuotiin lisäksi aiemman Tuntisiirron työtiedosto. [Liikuntapaikkojen lisätaulukoissa](../tests/results/places-ui.json) tarkistettiin 96 tilannetta, 32 tallennetun työn avausta ja 80 CSV-vientiä. [Rivien ja taulukon vertailussa](../tests/results/rows-ui.json) kaikilla 20 työkalulla tarkistettiin tulokset myös 320 pikselin levyisessä ikkunassa. Kokeessa tehtiin 80 lajittelua, 40 hakua ja 80 tiedostovientiä. Laite oli Windows-tietokone.

Kaikki 35 laskennallista tulosraporttia toistettiin [alkuperäisaineistot tarkistaen](../tests/results/verification.json) sekä [erikseen ilman verkkoa](../tests/results/verification-offline.json) puhtaassa hakemistossa. Ohjelma vertasi kokonaislukuja, avaimia ja taulukoita sekä liukulukuja sallituilla pyöristyseroilla. Suoritusaikoja ei vaadittu samoiksi. Nämä havainnot kuvaavat mukana toimitettua versiota ja lähdepoimintaa. Laskennan tulos omilla tiedoilla voi poiketa esimerkeistä.
