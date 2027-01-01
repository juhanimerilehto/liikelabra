# Menetelmien tekninen liite

[Alkuun](../README.md) · [Kaksikieliset menetelmäkortit](suunnitelmat.md) · [Vertailut](kokeet.md) · [Aineistot](aineistot.md)

## Tulkinta

Kunkin luvun alussa kuvataan peruslaskenta. Kohdassa **Versio 1.0** ovat lisäasetukset, uudet vertailut ja käyttörajat. Tunnettuja perusratkaisuja käytetään osina. Uutuushypoteesi koskee kunkin menetelmän nimenomaista yhdistelmää, tulkintaa tai tehokasta laskentaa. Laajempi kirjallisuushaku, tunnetun toteutuksen etsintä, vertaisarvio ja todellinen käyttötapaus tarvitaan ennen alkuperäisyysväitteitä. Menetelmien nimet ovat ehdotuksia.

- Aikakenttä on paikallisen kalenterin päivä tai kellonaika. Päivämäärät muunnetaan laskennassa UTC-vuorokausiksi kesäaikavirheiden välttämiseksi.
- pp tarkoittaa prosenttiyksikköä. MAE on itseisarvovirheiden keskiarvo. Ennusteen ja toteuman ero 40 % vs. 46 % on 6 pp.
- Geometria on euklidinen. Sijaintivirhe ε koskee asukkaan ja ruudun keskikohdan välistä etäisyyttä. Neliökilometrin ruudun kulma on noin 0,707 km keskeltä. Oletusarvo 0,71 km kattaa kulmat, jos keskipiste on oikea. Kohteiden omaa virhettä ei mallinneta.
- Laskennalliset rajat pätevät annetuilla oletuksilla. Tilastollinen luottamusväli on eri suure. Näyttöluvut pyöristetään. Laskenta käyttää liukulukua ja pieniä toleransseja rajatapauksissa. Älä tee sitovia rahapäätöksiä pyöristettyjen prosenttien perusteella.

## 21 Tukilovi

**Tehtävä.** Etsi saajien lukumäärän pienin ja suurin arvo, kun säästö B jakautuu enintään kahden avustuslajin kesken. Saman lajin kaikki saajat menettävät yhtä suuren suhteellisen osuuden. Painona on jokaisen saajan oma positiivinen avustussumma tiedostossa.

Lajien a ja b kokonaissummat ovat A ja C. Jos x on lajiin a kohdistuva osuus säästöstä, mahdollinen väli on [max(0, 1−C/B), min(1, A/B)]. Saajan i suhteellinen menetys on

    mᵢ(x) = B [x sᵢₐ / A + (1−x) sᵢᵦ / C]

missä s on lajin osuus saajan kaikista mukana olevista avustuksista. Saajakohtainen funktio on suora. Lukumäärä voi muuttua vain, kun suora leikkaa menetyksen rajan. Lajitellaan leikkaukset pareittain. Samassa rajakohdassa nousevat tapaukset lisätään ennen laskentaa ja laskevat poistetaan sen jälkeen. Tämä säilyttää myös yhden pisteen mittaisen maksimin. Aikavaativuus on O(K² N log N) K lajilla ja N saajalla. Yhtä lajia käsitellään omana tapauksenaan. CSV antaa yhden maksimia vastaavan prosenttiparin. Vertailuohjelma laskee jokaisen kohdan suoraan saajittain.

**Kuinka tarkka jako tarvitaan?** Jatkuvassa mallissa säilytetään myös pisin yhtenäinen osuus, jolla rajan saavuttavien lukumäärä on suurin. Jos avoin väli tuottaa maksimin, sen kumpikin pää kuuluu mukaan, koska tasaraja hyväksytään. Maksimi voi toteutua myös yhdessä pisteessä, jolloin leveys on nolla. Ohjelma palauttaa pisimmän välin keskipistettä vastaavan prosenttiparin ja A-lajin euromääräiset rajat. Tasavahvoista vaihtoehdoista taulukossa suositaan leveämpää jakoväliä.

[Pyöristyskoe](../tests/stability.py) käsittelee myönnöt kokonaisina sentteinä. Kokonaisleikkaus pyöristetään lähimpään sallittuun rahayksikköön g. Jos säästöä kertyy T yksikköä ja lajiin A kohdistuu z yksikköä, 20 prosentin ehto on 5 g [aᵢ z C + bᵢ (T−z) A] ≥ sᵢ A C. Tässä aᵢ ja bᵢ ovat saajan euromääräiset osuudet lajeista, sᵢ on kaikkien saajan avustusten summa. Käytä kaikissa rahamäärissä samaa yksikköä. Yksi ehto antaa välin sallittuja kokonaislukuja. Laskuriin lisätään yksi välin alkukohdassa ja vähennetään yksi ylärajaa seuraavassa kohdassa. Tarkkuusehto koskee lajien välisiä siirtoja, ei saajakohtaisten maksujen pyöristyksiä. 20,09 euroa kuvaa leveintä enimmäismäärän säilyttävää jakoväliä yhdellä avustuslajiparilla. Se ei ole yksittäisen saajan menetys.

### Versio 1.0

Jatkuva jako on oletus. Mallissa `grid` = 1, 2, 3 tai 4 rajoittaa lajien säästöt sentin, euron, sadan euron tai tuhannen euron askeliin. Kaikki lähtösummat muunnetaan sentteihin. Suhdelukujen risteyskohdat rajataan kokonaisluvuilla ja yhtäsuuruus lasketaan mukaan. Kelpoisuus ja ääriarvot koskevat toteutunutta kokonaisleikkausta, joka voi poiketa tavoiteprosentista. Katso jaot lisätaulukosta ennen eri portaiden vertailua.

[Sovelluksen laskenta](../src/methods/21.js)

## 22 Hakukäänne

**Tehtävä.** Erottele myöntöosuuden muutos hakemusrakenteesta. Lajilla j on vuosiosuudet p ja q sekä myönteisten hakemusten osuuden erotus d. Lähtöpaino w₀ on vuosiosuuksien aritmeettinen keskiarvo. Sallittu paino w toteuttaa ehdot

    Σw = 1,   wⱼ ≥ ρ min(pⱼ,qⱼ),   ½ Σ|wⱼ − w₀ⱼ| ≤ b.

Tavoite on ääriarvo Σwⱼdⱼ. Ylärajaa varten siirretään sallittua painoa pienimmästä d:stä suurimpaan keskittyen kunkin luovuttajan lattian ylittävään osaan. Alaraja saadaan käänteisessä järjestyksessä. Lineaarisuus takaa vaihtoargumentilla, ettei pienempi saman painon hyöty voi olla edullisempi. Pienin budjetti saadaan käymällä siirrot läpi tässä järjestyksessä. Viimeisestä siirrosta tarvitaan vain nollaan pääsemiseksi jäljellä oleva erotus jaettuna luovuttajan ja saajan muutoslukujen erotuksen itseisarvolla. Mahdoton tulos tarkoittaa, ettei nolla kuulu sallittuun joukkoon edes budjetilla 100 %.

### Versio 1.0

Käänteinen tehtävä hakee vähimmän painosiirron, jolla vakioitu erotus yltää nollaan. Jokaisen luovuttajan käytettävissä oleva paino on lähtöpainon ja suojatun alarajan erotus. Yhdessä suunnassa vastaanottajaksi riittää suotuisin laji. Järjestys on marginaalivaikutuksen mukainen. Jos nollaa ei saavuteta, vaihto ei onnistu edes kaikella vapaalla massalla. Nollan saavuttava painojakauma ja annetun siirtobudjetin vaihteluväli ovat eri tuloksia.

### Päätösten vaihtokoe

Saman vuoden kahdessa lajissa yhden myönteisen ja yhden kielteisen päätöksen paikkaa vaihdetaan. Hakemusten jakauma ja myönnettyjen päätösten kokonaismäärä säilyvät. Vuosipainot liikkuvat kahden vuosijakauman välisellä janalla käyttäjän siirtobudjetin rajoissa. Suojaraja täyttyy tällöin automaattisesti. Tämä on suppeampi joukko kuin päätuloksen sallimat yleiset painot.

Taulukosta saa vähimmäismäärät tasatulokseen tai sen yli sekä aidolle suunnanvaihdolle. Kukin tarkistetaan jollakin sekoituksella, vuosien keskipainolla ja yhdellä kaikille painoille sopivalla suunnitelmalla. Myös painon selvittyä tehtävän valinnan arvo lasketaan. Se on joko nolla tai yksi vaihto, kun tavoite on saavutettavissa. Tasan alkavalla vertailulla ei ole lähtösuuntaa. Ääriesimerkki näyttää yhdessä saavutettavissa olevat vuosikohtaiset rajat.

Ohjelmalliset tulokset löytyvät kohdasta `audit.swaps`. Taulukon `plans` järjestys on jokin paino, keskipaino ja kaikki painot, jokaisesta ensin heikko ja sitten aito ehto. Mahdottoman tehtävän vaihtomäärä on `null`. Kohdan `timing` luvut `common` ja `after` koskevat samaa koko välin tavoitetta ennen painon tuntemista ja sen jälkeen. Alkuperäisten päätösten ja korjatun esimerkin erot on esitetty lajeittain.

[Yhden vaihdon rajan todistus](proofs.md) · [Sovelluksen laskenta](../src/methods/22.js)

## 23 Roolivara

**Tehtävä.** Valitse yksi uusi henkilö–rooli-pätevyys poissaolojen varalta. Yhdestä roolista tehdään tarpeen mukainen määrä samanlaisia paikkoja. Yksi henkilö voi täyttää yhden paikan.

Muodosta kussakin poissaolossa suurin paritus. Etsi vapaista henkilöistä vuorottelevia polkuja pitkin saavutettavat henkilöt L. Etsi vastakkaiseen suuntaan vapaista paikoista saavutettavat roolit R. Uusi pätevyys (i,r) voi kasvattaa suurinta paritusta täsmälleen yhdellä, kun i kuuluu joukkoon L ja r joukkoon R. Muuten paritus ei parane. Kun alkuperäinen paritus on suurin, polkujen yhdistäminen vaatii uuden kaaren. Samassa roolissa paikat ovat vaihdettavia. Ratkaisut järjestetään ensin pienimmän pahimman vajauksen mukaan, sitten täysin korjautuvien tilanteiden ja lopuksi kaikkien parannusten mukaan. Tasatulos ratkaistaan rooli- ja henkilökoodilla. Käytännössä pätevyyden vaatima aika voi rikkoa tasatilanteen.

### Versio 1.0

Kaikki yhden tai kahden poissaolon joukot ovat yhtä painavia. Uudelle taidolle näytetään myös toteuttava työnjako. Poissaolijoita ei saa sijoittaa, sama henkilö voi täyttää vain yhden paikan ja paikkamäärä on roolikohtainen. Vajauksen väheneminen yhdellä on eri tulos kuin kaikkien paikkojen täyttyminen.

[Sovelluksen laskenta](../src/methods/23.js)

## 24 Vuorojousto

**Tehtävä.** Minimoi harjoitusjakson kokonaiskustannus pahimmassa yhden peruutuksen tapauksessa. Mukana on myös peruutukseton vaihtoehto.

    C = Σ|aᵢ−p| + λ Σ|aᵢ−aᵢ₋₁|,    tavoite = min [C + max(0, maxᵢ Δᵢ)].

Aloitusminuutti on a, toive p, vaihdoksen paino λ. Δᵢ on halvimman sallittuun paikalliseen vaihtoon siirtymisen lisäkustannus. Se riippuu enintään kolmesta peräkkäisestä ajasta. Dynaaminen ohjelmointi säilyttää viimeiset kaksi aloitusaikaa ja mahdolliset osakustannukset. Samassa tilassa toinen osapolku syrjäyttää toisen, jos sekä normaali että pahin tähänastinen kustannus ovat enintään samat. Jatkossa kumpikin saa saman lisäkustannuksen, ja tuleva korjaus voi vain kasvattaa valittua maksimia. Viimeinen viikko ratkaistaan ilman oikeaa naapuria. Osapolkujen määrä voi kasvaa. Sovellus rajoittaa valinnat 2–8 vuoroon viikossa.

### Versio 1.0

Kun `nextWeek` on käytössä, peruutus voi muuttaa myös heti seuraavan viikon varauksen. Yhden peruutuksen paikallinen kustannus riippuu nyt neljästä ajasta. Tulevia vertailuja varten riittää kolmen viimeisen ajan historia, siihen mennessä kertynyt normaalikustannus ja suurin toteutuva lisähaitta. Viimeiset peruutukset ratkaistaan kauden loppurajalla. Varavuorot ovat keskenään vaihtoehtoisia suunnitelmia. Takuuta kahdesta samanaikaisesta peruutuksesta ei ole.

[Sovelluksen laskenta](../src/methods/24.js)

## 25 Taukakaiku

**Tehtävä.** Ennusta ryhmän seuraava käyntiosuus menneistä harjoituksista ilman henkilörekisteriä. Ensimmäinen kello etenee vain harjoituksissa. Toinen laskee välipäivät g.

Vertaa uuden harjoituksen tilannetta enintään 365 aiempaan pidettyyn harjoitukseen. P on viimeisin osallistumisosuus, M enintään neljän viimeisen keskiarvo, j harjoituskertojen etäisyys ja α tauon paino.

    d = 5|ΔP| + 2,5|ΔM| + α|Δlog(1+g)| + 0,65 I(eri viikonpäivä) + 0,005 j.

Valitse k lähintä ja painota osuudet luvulla 1/(0,2+d). Viimeiset noin 35 % kelvollisista kerroista arvioidaan liukuvasti, aina vain menneen avulla. Vertailut ovat saman viikonpäivän enintään neljän edellisen kerran keskiarvo ja α = 0. Uuden harjoituksen oletetaan olevan asetettu määrä päiviä viimeisen aineistopäivän jälkeen. Menneeseen testiin asetuksella ei ole vaikutusta. Liukuvan vertailun vakiot ovat suunnitteluoletuksia.

### Versio 1.0

Tuote käsittelee myös käyntimääriä, kun ryhmäkoko puuttuu kaikilta päiviltä. Kahden osallistumistermin skaala lukitaan ensimmäisestä opetusjaksosta. Valintajaksolla verrataan taukomallia, samaa mallia ilman taukomuuttujaa sekä viikonpäiväkeskiarvoa. `margin` kertoo, kuinka monta neljän peräkkäisen kerran lohkoista arvioitua virhe-eron keskivirhettä lisäpiirteen hyötyä edellytetään. Aiemman itseisarvovirheen empiirinen 90 prosentin raja on kuvaileva. Sillä ei ole varmaa tulevaa peittävyyttä.

Saman viikonpäivän parivertailu on erillinen. Rajaa pitkät ja lyhyet tauot asetuksella `breakDays`. Käytä vain tunnettuja välejä. Dynaaminen ohjelmointi maksimoi 56 päivän sisällä olevien parien määrän, sitten minimoi yhteenlasketun päiväeron. Rivejä ei käytetä kahdesti. Ensisijainen ennustetesti säilyttää erillisen neljän välipäivän luokkansa.

[Sovelluksen laskenta](../src/methods/25.js)

## 26 Kenttäkato

**Tehtävä.** Laske kahden sulun aiheuttama lisämenetys yhden sulun vaikutusten päälle. Ruutu osallistuu pariin vain, jos sillä on täsmälleen nämä kaksi saavutettavaa kohdetta. Läheiset kentät voidaan ennen laskentaa yhdistää etäisyyskynnyksellä muodostuvan verkon yhtenäisiksi komponenteiksi. Ketjun ääripäät voivat olla kynnystä kauempana toisistaan.

Kun r on hakusäde, keskipisteen etäisyys d antaa varman naapurin ehdolla d + ε ≤ r ja mahdollisen naapurin ehdolla d ≤ r + ε. Alarajaan lasketaan ruudut, joissa juuri nämä kaksi ovat sekä varmoja että ainoita mahdollisia. Ylärajaan riittää, että molemmat ovat mahdollisia eikä kolmatta varmaa ole. Yläraja voi olla väljä, koska kahden ehdon yhtäaikainen toteutuminen vaatii saman kotisijainnin. Taulukon kokonaismenetys sisältää myös yhden kentän varassa olevat asukkaat. Perustaulukosta jäävät pois parit, joiden lisämenetyksen karkea yläraja on nolla. Saman kotipaikan tarkistus voi sulkea pois vielä lisää pareja.

### Versio 1.0

Laskenta erottaa kummankin yksittäisen sulun menetykset, yhteissulun kokonaismenetyksen ja niiden erotuksen. Jos vain yksi kohde palvelee ruutua, sen menetys kuuluu kokonaismäärään. Yhteissulun lisävaikutus on silloin nolla. Sijaintihäiriön ala- ja ylärajat koskevat samaa tarkasteltavaa sulkuparia ja ilmoitettua virhesädettä.

### Yhteinen kotipaikka ja vähiten häviävä tarkistuslista

Ensimmäinen taulukko näyttää etäisyyksistä nopeasti saatavat alkuperäiset ulkorajat. Lisätaulukko **Yhteinen sijainti** käyttää samaa kotipaikkaa kaikkiin vertailuihin. Kahden kehän sivuaminen sallitaan. Mukana ovat myös päällekkäiset ympyrät sekä yhdistettyjen kenttien peittoalueet. Laskenta käyttää kokonaislukuvektoreita ja neliöjuurilausekkeiden etumerkkejä. Yli 85 kehän ruudussa tai yhteisen työrajan ylittyessä jäävät voimaan aiemmat ulkorajat. Tieto näkyy käyttöliittymässä ja kentässä `audit.geometry.skipped`.

Kun ainakin yksi pari on mahdollinen, **Tarkistuslista** vertaa 1–3 parin joukkoja. Valinta minimoi suurimman mahdollisen eron, joka syntyy, kun sijaintien selvittyä saa tarkistaa vain listan haitallisimman parin. Eri listakokojen ratkaisut voivat vaihtua. Ellei listan ulkopuolelle jää mahdollista paria, ero on nolla. Kun mahdollisia pareja on vähemmän kuin listan koko, ohjelmointirajapinta toistaa viimeisen tuloksen ja näkymä näyttää sen vain kerran. Nollaero ei tarkoita nollamenetystä. Se kertoo, että listalta löytyy jokin yhtä paljon vaikuttava pari kuin koko kartalta. Jos listan sijaan joudutaan tekemään yksi lopullinen valinta ilman lisätietoa, käytä yhden parin riviä.

[Perustelu](proofs.md) · [Kuvitteelliset ja mitatut asetelmat](../tests/geometry26-design.md) · [Tulosluvut](../tests/results/geometry26.json). Rajapinnassa `audit.geometry.lists` ja `audit.geometry.byCentre` sisältävät tiedot valituista pareista, parhaasta varmasti saatavasta määrästä, suurimmasta ulkopuolisesta ylärajasta sekä niiden erotuksesta nollaan rajattuna. Kun `exact` on epätosi, vertailu optimoi väljempien rajojen antamaa varovaista ylärajaa.

[Sovelluksen laskenta](../src/methods/26.js)

## 27 Rajavuoro

**Tehtävä.** Maksimoi kahden kunnan pienempi etäisyyshyöty samankokoisilla paikkakiintiöillä. Kullakin ruudulla yhtä monta painoyksikköä kuin asukkaita.

Koti h voi siirtyä vektorilla u, jonka normi on enintään ε. Vertaillaan oman kunnan salia a ja naapurikunnan salia b. Keskipiste-etäisyydet ovat A ja B. Kun osoittaja on positiivinen, etäisyyssäästön alaraja on

    (A² − B² − 2ε ||a−b||) / (A+B+2ε).

Neliöiden erotuksessa termin ||u||² vaikutus kumoutuu. Osoittajaa aliarvioidaan Cauchyn ja Schwarzin epäyhtälöllä ja nimittäjää yliarvioidaan kolmioepäyhtälöllä. Ota pienin raja omien salien yli ja suurin eri naapurisalien yli. Valitse vahvempi tästä ja suorasta A_min−B_min−2ε-rajasta. Valitse suurimmat positiiviset säästöt samaan kiintiöön molemmissa suunnissa. Maksimoi suunnista pienempi summa. Kiintiö koskee yhtä suuntaa ja yhtä käyntiä. Yksikkö on asukaskilometri.

### Versio 1.0

Molemmat suunnat, kriittiset säteet sekä samalla kiintiöllä saavutettu etu raportoidaan erikseen. [Säteen perustelu](proofs.md) edellyttää, että yhdelle ruudulle varattu naapurihalli ei vaihdu ruudun sisällä. Päätepisteessä voi syntyä tasan yhtä pitkä matka, joka ei täytä tiukan hyödyn ehtoa.

[Sovelluksen laskenta](../src/methods/27.js)

## 28 Lajilenkki

**Tehtävä.** Minimoi kotiruudun keskeltä alkavan ja sinne palaavan kahden kohteen lenkin pituus. Menetelmä kokeilee uinnin ja ulkosalin järjestämistä samalle lenkille.

Jos a ja b ovat vektorit kohteista kotiin, A ja B niiden pituudet ja D kohteiden välimatka, keskilenkki on S = A+B+D. Määrittele G = ||a/A+b/B||. Mahdollisista sijainneista saadaan rajat

    ala = max(2D, S−εG)
    ylä = min(S+2ε, S+εG+ε²(1/A+1/B)/2).

Alaraja seuraa normin tukitasosta, yläraja neliöjuuren tangentista. Nollaetäisyydellä käytetään suoraa 2ε-rajaa. Pienin alaraja kaikkien reittien yli rajoittaa mahdollista parasta lenkkiä alhaalta. Pienin yläraja antaa yhden reitin, joka varmasti pysyy enimmäispituutensa sisällä. Uimapaikka ja sali voivat vaihtua eri todistuksissa. Vertailuina ovat erilliset edestakaiset matkat sekä kahden lähimmän kohteen yhdistäminen.

**Valinnainen tarkistus osissa.** Etäisyyden yläraja voidaan alittaa eri kotipaikoissa eri kohdepareilla. Kiinteälle parille AB määritellään lenkin pituus f_AB(x) = ‖x−A‖ + ‖A−B‖ + ‖x−B‖. Se on kahden kuperan funktion ja vakion summa. Jos yhden monikulmion jokainen kärki kelpaa samalle parille, saman parin reitti kelpaa myös kaikissa monikulmion sisäpisteissä. Pienimmän pituuden funktio yli kaikkien parien ei yleisesti ole kupera. Siksi pelkkä eri vaihtoehtojen löytäminen erikseen kullekin kärjelle ei riitä.

Ympäröi mahdollisten kotipaikkojen ε-säteinen kiekko säännöllisellä 24-kulmiolla, jonka apoteema on vähintään ε. Kärjen etäisyys keskipisteestä on ε (1+10⁻¹²) / cos(π/24). Tarkista ensin, löytyykö sama pari kaikkien 24 ulkokärjen käyttöön. Jaa muuten alue 24 sisäkolmioon ja 24 ulompaan puolisuunnikkaaseen. Sisempi samankeskinen monikulmio on puolessa mittakaavassa. Jokaista palaa varten tarvitaan yksi pari, jonka kaikki kolme tai neljä pituutta ovat enintään sallittu lenkin pituus vähennettynä 10⁻⁹ kilometrillä. Jos jokainen pala peittyy, jokaisesta mahdollisesta lähtöpisteestä on kelvollinen reitti. Tämä on riittävä ehto. Epäonnistuminen jättää ruudun epävarmaksi.

Lisätesti suoritetaan vain aiemmin epävarmoille ruuduille, joiden keskipisteestä lenkki on mahdollinen. Kohdepari voidaan jättää pois, jos sen edestakainen kohteiden välinen matka jo ylittää rajan tai jos keskeltä laskettu matka vähennettynä 2ε:llä ylittää rajan. Laskenta jatkuu enintään 700 000 ehdokaspariin tässä lisävaiheessa. Komennolla `node cli.cjs run 28 --set sectors=1` saa tuloksen sekä lisävarmistukset kentässä `certificates.proofs`. Kärjet alkavat positiiviselta x-akselilta ja kiertävät vastapäivään. Alkio k kattaa kärjet k ja k+1 modulo 24. `constant` tarkoittaa yhtä paria koko alueelle. Muuten `inner` ja `outer` sisältävät kullekin sisä- ja ulko-osalle valitut parit. Taulukon aiempi kilometriyläraja ja sitä vastaavat kohteet koskevat edelleen yhtä paria. Viimeinen sarake huomioi myös lisätarkistuksen.

[Erillinen tarkistus](../tests/sectors.py) laskee pituudet jokaisessa tarkistukseen käytetyssä kärjessä. Se etsii lisäksi jokaiselle mahdolliselle kiinteälle parille vastaesimerkkiä 512 ympyrän kehän tai sisäosan pisteestä ruutua kohti. Jos jokaista paria vastaan löytyy piste, yhtenäistä paria ei ole koko kiekolle. Ympäröivä kiekko on neliöruutua suurempi. Kummankaan alueen sisäisestä väestöjakaumasta ei tehdä oletuksia. Reiteistä ei seuraa päätelmää kävelyverkosta tai sisäänkäyntien sijainnista.

### Versio 1.0

`kind=link` lisää valmiit lyhimmät yhdysmatkat. Kaikkien kolmen matkan täytyy löytyä samalle kodille ja kohdeparille. Etäisyys ei voi alittaa suoraa väliä muunnostoleranssia enempää. Suora geometria, kiinteä suorin kohdepari verkossa ja verkon paras pari pidetään erillään. Verkkoesimerkin asukasmäärä perustuu keskipisteisiin. Puuttuva lenkki jätetään tuntemattomaksi. Tarkastelu ei tuota reittiohjetta.

[Sovelluksen laskenta](../src/methods/28.js)

## 29 Maksuaukko

**Tehtävä.** Ratkaise, mitkä kaksi puuttuvaa kenttätietoa kannattaa tarkistaa kaikista mahdollisista vastauspoluista huolimatta. Uusi havainto vastaa kysymykseen, onko vähintään yksi lähikenttä maksuton.

Poista ruudut, joilla on tunnettu maksuton vaihtoehto tai ei yhtään tuntematonta. Laske painot Tᵢ (ruudut, joissa i on vaihtoehto), Sᵢ (vain i), Jᵢⱼ (molemmat vaihtoehtoina) ja Dᵢⱼ (täsmälleen i ja j). Kun ensimmäinen kysymys on i ja toinen j, ratkeavat asukasmäärät ovat

    kyllä, kyllä    Tᵢ + Tⱼ − Jᵢⱼ
    kyllä, ei       Tᵢ + Sⱼ
    ei, kyllä       Sᵢ + Tⱼ
    ei, ei          Sᵢ + Sⱼ + Dᵢⱼ

Kun ensisijainen tavoite on takuu ja maksuttomuusoletus on 50 %, kielteisen vastauksen jälkeen maksimoidaan viimeinen luku ja sen tasatilanteessa kolmas. Myönteisessä haarassa maksimoidaan kahden ensimmäisen summa siten, ettei alin takuu heikkene. Kiinteä pari voi aina saavuttaa saman huonoimman haaran takuun, koska molemmat kielteiset vastaukset muodostavat sen. Mukautuvuuden mahdollinen hyöty on muissa haaroissa. Oletusarvo 50 % antaa neljälle vastauspolulle yhtä suuret painot riippumattomuusoletuksella. Testi muissa kaupungeissa jäi asetetun tavoitteen alle.

### Versio 1.0

Ensisijaisena tavoitteena on käyttäjän valinnan mukaan pahimman haaran tulos tai odotusarvo. `freeRate` antaa kenttäkohtaisen yhteisen maksuttomuusoletuksen ja vastaukset oletetaan riippumattomiksi. Lisätaulukkoon tulevat myös kiinteän suunnitelman tulos sekä toteuttavat vastauspolut. [Kaikki vastaukset kielteisiä](proofs.md) selittää, miksi vaihtuva suunnitelma ei tässä voi voittaa parasta kiinteää takuuta.

### Kun eri kenttien maksuttomuustiedot riippuvat toisistaan

Jos kaksi eri tietoa voidaan tarkistaa ja ainakin yksi asukas odottaa vastausta, **Maksutietojen riippuvuus** antaa tuloksen neljälle vaihtoehdolle. Ensimmäinen vastaa päätaulukkoa. Toinen suojaa alinta keskiarvoa annetulla maksuttomuusoletuksella. Kolmas ja neljäs ovat näiden kiinteät vastineet. Tavoitejärjestys noudattaa painotuskytkintä. Odotusarvoon perustuva valinta voi alentaa varmaa asukasmäärää. Kun takuu asetetaan etusijalle, sitä ei heikennetä. Kahden eri rivin huonoin yhteisjakauma voi olla eri. Alinta mahdollista keskiarvoa ei tule sekoittaa yhden toteuman pienimpään asukasmäärään.

`audit.dependence` sisältää neljä vaihtoehtoa `independent`, `robust`, `fixed` ja `fixedRobust`. Kullakin ovat `first`, `ifFree`, `ifPaid`, `minimum`, `mean`, `lower` ja `upper`. Viimeiset kaksi ovat jakauman yli laskettavan odotusarvon terävät rajat. Kun keskiarvo on etusijalla, `factorLimit` on mukautuvan ja kiinteän optimin suhteen raja sekä riippumattomuudessa että kummankin alinta keskiarvoa optimoitaessa. Takuun ensisijaisuudella suhdetta ei luvata ja kentän arvo on `null`. [Johto ja viiden kentän vastaesimerkki](proofs.md) · [Koe](../tests/dependence29-design.md) · [Luvut](../tests/results/dependence29.json).

[Sovelluksen laskenta](../src/methods/29.js)

## 30 Tuntisiirto

**Tehtävä.** Selvitä, kuinka paljon kahden tuntiprofiilin massaa voidaan yhdistää enintään w tunnin siirtymällä.

Etene molemmissa sarjoissa vanhimmasta jäljellä olevasta tunnista lähtien. Yhdistä sallittu määrä ja siirrä liian aikainen tunti jäännökseen. Sallittujen aikojen rajat kasvavat samassa järjestyksessä, joten risteävän ratkaisun voi vaihtaa ajallisesti järjestettyyn ratkaisuun menettämättä virtausta. Jäännösverkossa edetään vapaista vertailutunneista kaikkia sallittuja kaaria pitkin ja palataan myönteistä virtausta pitkin taaksepäin. Löytyvien tuntijoukkojen S ja T erotus ΣA(S)−ΣB(T) on täsmälleen yhdistämättä jäänyt vertailumäärä. Skaalaa molemmat sarjat erikseen sataan ja toista. Hae pienin w, jolla koko suhteellinen profiili voidaan kattaa. Käyttäjän valitsema ikkuna rajoittuu 12 tuntiin, vaikka koko sovituksen vaatima jousto voi olla pidempi.

### Versio 1.0

Vain täydelle vuorokaudelle sallitaan ympyräetäisyys min(|i−j|,24−|i−j|). Silloin ratkaisu käyttää verkkovirtaa ja tulosta tarkistetaan leikkauksen arvolla. Käyttäjä saa myös kohdistuksen tunneittain. Jakaumien normalisointi vastaa eri kysymykseen kuin raakamäärien täsmäytys.

### Tuntikirjauksen häiriö

Asetuksen `drift` oletus on 0. Suuremmalla prosentilla kummankin jakauman jokaisesta alkuperäisestä tunnista voi siirtää tämän osuuden enintään tunnin päähän. Huonoin ja paras sallittu jakaumapari ratkaistaan erikseen. Kummallekin etsitään paras kohdistus. Vain alkuperäisen tunnin sisältöä voi siirtää. Tätä oletusta ei pidä käyttää samanaikaisen koko vuorokauden kellovirheen tunnistamiseen.

Kohdassa `audit.drift` arvot `low.value` ja `high.value` ilmoittavat kohdistettavan osuuden prosentteina. Vektorit `ref` ja `obs` antavat tuloksen toteuttavat tuntiosuudet samassa järjestyksessä kuin tuntitaulukko. `critical` on 0,01 prosenttiyksikön tarkkuudella suurin siirto-osuus, jolla vähintään 95 % aina kohdistuu. Jos 95 % jää saavuttamatta jo alussa, arvo on `null`. Pääanalyysin raakamäärät eivät muutu.

[Tuntirajojen johto](proofs.md) · [Sovelluksen laskenta](../src/methods/30.js)

## 31 Sohjojälki

**Tehtävä.** Arvioi saman päivän pyöräilymäärää päivän säästä ja aiemmasta lumesta. Kohde on log(1 + ohitukset). Muuttujat ovat aikatrendi, kaksi vuotuista sini–kosini-paria, viikonpäivä, lämpötila, yli 10 asteen lämpötilaosa, log(1 + sade), log(1 + lumi) ja lumipeitteen osoitin.

    sₜ = log(1 + lumiₜ)
    Eₜ = max(sₜ, Eₜ₋₁ × 2^(−1/hₜ))
    mₜ = Eₜ − sₜ

Lämpötila enintään 0 °C käyttää kylmän kauden puoliintumisaikaa. Lämpimän sään aika valitaan joukosta 1, kylmän ajan puolikas ylöspäin pyöristettynä ja kylmän ajan pituus. Puuttuva säähavaintopäivä katkaisee jäljen. Malliin lisätään m sekä m kertaa kylmän päivän osoitin. Vakautus on 2 muille kertoimille ja 0,000001 vakiolle. Valintavuoden MAE alkuperäisellä asteikolla voi suosia myös muistittomuutta. Erikseen sovitetaan yhden yhteisen puoliintumisajan versio ja tavallinen lumiviive 1…h_max vuorokautta samoilla kahdella lisäsarakkeella. Viiveen säähavainnon puuttuessa käytetään tämän päivän syvyyttä. Testivuosi on viimeinen kalenterivuosi. Suora käänteismuunnos ei korjaa logaritmiasteikon harhaa.

### Versio 1.0

Vertailussa ovat saman päivän sää, yksittäinen viive, yhden vaimennuksen lumimuisti ja erilliset kylmän ja lämpimän päivän nopeudet. Toiseksi viimeisen vuoden virhe ratkaisee valinnan. Tavallinen viive kilpailee ensin pelkän päivän sään kanssa. Lumimuistihaku saa korvata näistä paremman vain, jos se pienentää virhettä yli 3 %. Yhden vaimennuksen tulos raportoidaan erikseen ja sama vaimennus on sallittu myös haussa. Kertoimet sovitetaan uudelleen valintavuosi mukaan lukien ja virhe lasketaan viimeiselle vuodelle. Käyttöliittymä näyttää valitun mallin virheen ja neljän vaihtoehdon taulukon. Toteutunut sää on mukana, joten tulos ei ole ennuste tuntemattomalle säälle.

[Sovelluksen laskenta](../src/methods/31.js)

## 32 Paluukaiku

**Tehtävä.** Arvioi aamun ja illan vastakkaisten reittiosuuksien saman päivän yhteys ilman matkustajakohtaisia linkkejä.

Normalisoi kunkin päivän aamun ja illan matkat erikseen valitun reittijoukon sisällä. Havaittu päällekkäisyys on päiväkeskiarvo summasta Σ min(aᵢ, bᵢ). Vertailuarvo käyttää saman viikonpäivän muina päivinä havaittuja iltoja. Valinnalla voi rajata vertailut saman kalenterikuukauden sisälle. Järjestä kohderyhmän iltaosuudet, käytä kertymäsummia hakemaan kuhunkin a-arvoon rajoitettu summa ja poista kyseinen ilta. Aikavaativuus on O(D log D) reittiä kohti D päivän aineistossa. Päivät ilman aamu- tai iltamäärää jäävät pois, samoin yksittäiset päivät vailla paria. Reitin merkki tulkitaan vakaaksi, jos se on positiivinen kaikissa yhden viikonpäivän poistoissa. Tämä kuvaileva poistokoe ei yksin tuota p-arvoa.

### Versio 1.0

Saman viikonpäivän sisällä vaihdetaan koko illan reittijakauma kerralla, valinnaisesti myös saman vuoden ja kuukauden sisällä. Samoja sekoituksia käytetään kaikille reiteille. Yksisuuntainen p = (1 + vähintään yhtä suuri lisä)/(1 + 1 999). P-arvo jätetään pois, jos laskennan työmääräraja tai 2 000 päivän enimmäismäärä ylittyy. Vaihdettavuus on lisäoletus. Sesonki, sää ja tapahtumat voivat selittää päiväkohtaisen yhteyden.

[Sovelluksen laskenta](../src/methods/32.js)

## 33 Kiertovara

**Tehtävä.** Laske pienin lähtövarasto annetulle toteutuneelle tapahtumavirralle. Peruskaava olettaa, ettei päivän aikana tehdä huoltosiirtoja. Yksi asema käsitellään itsenäisesti.

Jos käsittelyaika on d minuuttia ja kellovirhe on enintään e, palautuksen suhteellinen viive lähtöön voi vaihdella välillä d−2e ja d+2e. Jokainen aikaleima saa siirtyä erikseen. Aikaisempi saatavuus kuin vuorokauden alussa lasketaan jo saatavaksi. Samalla minuutilla käyttövalmiit palautukset tulevat ensin. Huonoimmassa tapauksessa korkeintaan k palautusta asemaa kohden voi viivästyä vielä r minuuttia.

    tarve(t) = lähdöt tähän asti − valmiit palautukset + min(k, viime r minuutin aikana valmistuneet palautukset)

Tarkista jokainen lähtöhetki, ota suurin epänegatiivinen arvo. Maksimointi hetken ja viivästyvän osajoukon yli voidaan tehdä kummassa tahansa järjestyksessä. Tätä käytetään vain pahimman huipun rajaan. Sama häiriöjoukko ei yleensä maksimoi jokaista hetkeä. Lajittelun jälkeen laskenta on lineaarinen. Asemien summa kuvaa annettua asemavalikoimaa rajattomalla telakkatilalla.

### Versio 1.0

Palautus vie telakkatilaa heti. Käyttöön vapautuminen voi viivästyä. Yksi ajoitusvirhe ei voi yhtä aikaa olla molemmissa ääripäissä. Käytettävyyden alaraja ja tilan yläraja saadaan erikseen suurimmista mahdollisista kumulatiivisista vajeista ja ylityksistä. Telakkamäärä `docks` sekä suunnitellut `add`- ja `remove`-siirrot ovat valinnaisia. Lisätyt pyörät ovat heti käytettävissä. Poistot vaativat käyttövalmiin pyörän. Ajoitusepävarmuus koskee myös siirtoja. Tasatilanteessa asema tarvitsee tilan saapuvalle pyörälle ennen lähtevän pyörän poistumista. Epäkelpo tulos tarkoittaa, ettei sama lähtövarasto täytä molempia ehtoja kaikissa sallituissa tilanteissa.

[Sovelluksen laskenta](../src/methods/33.js)

## 34 Ikäviive

**Tehtävä.** Arvioi kokonaisen kunnan 8. luokan prosenttiosuutta kolmen vuoden päähän. Olkoon x saman vuoden 8. luokan poikkeama kuntamediaanista ja y 5. luokan vastaava poikkeama. Kohde z on 8. luokan poikkeama oman tulevan vuoden kuntamediaanista.

    min keskiarvo[(z−u x−v y)²] + λ(u²+v²)
    u ≥ 0, v ≥ 0, u+v ≤ 1

Sovita suljetun muodon sisäratkaisu ja kaikki kolme reunaa. Pieni lisä 10^−8 varmistaa ratkaisun yksikäsitteisyyttä. Tulos prosentteina on lähtövuoden 8. luokan mediaani + u x + v y rajattuna välille 0–100. Sovitukseen kuuluvat vain ne kolmen vuoden parit, joiden päätevuosi on enintään ennusteen lähtövuosi. Testivuosia on korkeintaan kolme. Jokaisessa tarvitaan vähintään yksi aiempi täydellinen siirtymä. Tulevan vuoden arviota varten malli sovitetaan vastaavalla aikarajalla.

Vertaa 5. luokkaan yksin, 8. luokkaan yksin, aiempaan kuntaosuuteen sekä mediaaniin. Ajoituskokeessa ainoastaan y korvataan vuotta aiemman 5. luokan poikkeamalla ja painot säilyvät. Vapaa kahden selittäjän ridge-vertailu on erillisessä testissä. Esimerkin kaikki painot osuivat sallittuun kolmioon myös ilman rajoitusta. Painorajan parantavasta vaikutuksesta ei siten ole tässä näyttöä. Kaikkien vuosien tiedon saatavuuteen perustuva kuntavalinta voi tuoda valikoitumista, vaikka ennustemallin sovitus ei näe tulevia arvoja.

**Kiinteä vertailu.** Kummankin luokan poikkeamalle annetaan paino 1/3, joten ennuste on lähtövuoden 8. luokan mediaani + (x+y)/3. Sääntö ei opi painoja. Tämä lisävertailu määriteltiin ensimmäisten tulosten jälkeen. Se raportoidaan erillään 2027 kokeen alkuperäisestä neljästä verrokista. [Lisäkoe](../tests/stability.py) vertaa myös kolmen viimeisen 8. luokan osuuden keskiarvoon sekä kuuden muuttujan vakautettuun regressioon. Viimeksi mainittu vaatii kolmen vuoden syötejakson ja kolmen vuoden päästä havaitun kohdearvon jo opetusaineistossa. Siksi samaa aikarajaa noudattava koe on mahdollinen vasta vuoden 2026 ennusteelle.

### Versio 1.0

Kuntajoukko kootaan kullakin lähtövuodella siihen asti saatavilla olevista tiedoista. Puuttuva tuleva havainto näkyy kattavuustaulukossa. Toinen lisätaulukko näyttää etukäteen määritettyjen painojen arvion samoille kunnille. Yhteenvetovirhe on vuosittaisten keskimääräisten itseisarvovirheiden keskiarvo. Jokainen testivuosi painaa yhtä paljon, vaikka kuntamäärä vaihtelisi. Vuodelle 2027 on kaksi erillistä tiedostoa. Tulosten puuttuessa ensisijainen päätös on edelleen avoin.

[Sovelluksen laskenta](../src/methods/34.js)

## 35 Peittoraja

**Tehtävä.** Rajaa kahden mittauskierroksen välinen kuntapainotettu keskimääräinen muutos, kun osasta kunnista puuttuu alku-, loppu- tai molemmat havainnot.

Täydestä parista tulee tarkka erotus. Jos vain alkuprosentti a tunnetaan, muutos on välillä [−a,100−a]. Jos vain loppuprosentti b tunnetaan, väli on [b−100,b]. Muuten väli on [−100,100]. Leikkaa puutteellisen parin väli oletuksella [−d,d]. Alarajojen ja ylärajojen keskiarvot ovat saavutettavissa, kun kunnat voivat vaihdella erikseen. Hae puolituksella pienin d, jolla väli sisältää nollan. Poikkeusmäärää varten laske, paljonko kukin puutteellinen pari voi liikkua kohti suunnan vaihtumista, jos sen oma oletus vapautetaan. Järjestä suurimmasta pienimpään ja pysähdy nollan tullessa mahdolliseksi. Tyhjä tulos tarkoittaa, ettei nolla ole mahdollinen. Tulokset koskevat pareja erillään, eivät yhteistä koko aikajanan täydennystä.

Oletusasetus d = 100 ei rajaa muutosta prosenttiasteikon lisäksi. Kymmenen pisteen esimerkki on erillinen herkkyyskoe. Vuosina 2023–2025 havaittu muutos ylitti sen 30 kunnassa 241:stä. Ohjelma ilmoittaa käyttäjän valitseman rajan ylitykset havaituista pareista, mutta ei leikkaa havaittuja muutoksia. Kuntien painot ovat samat niiden koosta riippumatta.

### Versio 1.0

`exceptions` sallii jokaisessa tarkastellussa aikavälissä enintään annetun määrän muutosehdon ylityksiä puuttuville pareille. Perusehdon poistamisesta seuraava kasvu lasketaan erikseen kumpaankin suuntaan. Suurimmat hyödyt summataan. Eri ääripäitä toteuttavat joukot voivat poiketa toisistaan. Havaittujen parien muutoksia ei leikata. Tulos koskee kutakin vuosiväliä erikseen.

[Sovelluksen laskenta](../src/methods/35.js)

## 36 Kyselykolmio

**Tehtävä.** Rajaa vähintään kahden ehdon täyttävien osuus ja valitse lisäkysymys. Käytä prosentteja asteikolla 0–100 yhteisessä oletetussa perusjoukossa. Olkoon z kahden ehdon A ja B yhteisosuus ja a, b ja c kolmen ehdon marginaalit.

    max(0,a+b−100) ≤ z ≤ min(a,b)
    täsmälleen yksi ehdoista A ja B = a+b−2z
    L(z) = z + max(0,c+a+b−2z−100)
    U(z) = z + min(c,a+b−2z)

Molemmat ehdot täyttävä ryhmä kuuluu tavoitteeseen joka tapauksessa. Vain yhden niistä täyttävästä ryhmästä lasketaan mukaan osuus, jolla toteutuu myös C. Yhteisosuuden ilmoitettu arvo r sallii z:n välillä [r−e,r+e] leikattuna toteuttamiskelpoiseen joukkoon. Kyseessä on taattu itseisarvovirheen raja. Otannasta aiheutuvaa epävarmuutta ei mallinneta.

**Pahin jäljelle jäävä leveys.** Merkitään säteellä e ilmoitetun tiedon pahinta mahdollista leveyttä W(e). Operaattori clip rajaa arvon ensimmäisen kaavan sallimalle z-välille.

    x = (a+b+c−100)/2             y = (a+b−c)/2
    L(z) = x + |z−x|              U(z) = (a+b+c)/2 − |z−y|
    p = clip(x)                   q = clip(y)
    d = |p−q|                     W_alku = U(q)−L(p)
    W(e) = W_alku − max(0,d−2e)

Pienin alaraja saadaan p:ssä ja suurin yläraja q:ssa. Sama r sopii näihin molempiin, jos d ≤ 2e. Muuten ääriarvojen välimatkaa on lyhennettävä vähintään d−2e. Molempien funktioiden kulmakertoimien itseisarvo on yksi. Jokainen siirtymäyksikkö maksaa leveyttä yhden yksikön. Vaadittu lyhennys onnistuu p:n ja q:n välissä, joten raja on saavutettavissa. Kun e = 0, vastaus on tarkka. Kun e ≥ d/2, lisätiedon hyötyä ei enää voi taata.

**Käänteinen tehtävä.** Kiinteällä virherajalla valitaan kolmesta parista se, jolla aluekohtaisten pahimpien leveyksien aritmeettinen keskiarvo on pienin. Kun sen sijaan annetaan tavoite G > 0, etsitään kaikille n alueelle yhteinen pari, joka sietää suurimman virheen ja silti takaa G prosenttiyksikköä keskimääräistä kavennusta. Järjestä jokaisen parin luvut d suurimmasta pienimpään. Olkoon S_k ensimmäisen k:n summa.

    Σ_i max(0,d_i−2e) = max_{0≤k≤n}(S_k−2ke)
    e_max = max_{1≤k≤n} (S_k−nG)/(2k)

Ensimmäinen yhtäsuuruus seuraa siitä, että järjestetyn listan positiiviset termit ovat alussa. Jokin etuliite riittää tavoitteeseen, jos sen summa vähennettynä 2ke:llä on vähintään nG. Negatiivinen maksimi merkitsee, ettei tavoite onnistu edes täydellä tarkkuudella. Täsmälleen nolla vaatii tarkan vastauksen. Näytettävä enimmäisvirhe pyöristetään alaspäin kahden desimaalin tarkkuuteen. Aikavaativuus on O(n log n), kun myös käänteinen tehtävä ratkaistaan.

**Tarkistus.** [Riippumaton optimointitesti](../tests/priority.py) rakentaa kaksi kahdeksansoluista jakaumaa samoilla marginaaleilla ja sallii yhteisosuuksien erota korkeintaan 2e. [Käänteisen tehtävän koe](../tests/inverse.py) minimoi kaikkien alueiden yhteisen virherajan, jolla kaksi mahdollista jakaumaa vielä tuottaa alkuperäisen leveyden vähennettynä G:llä. Ohjelmassa on 16n+1 muuttujaa. Toteuttamiskelpoisuus tarkistetaan ensin virheellä nolla. Kolmen osuuden on koskettava samaa vastaajajoukkoa ja samaa painotusta. Maakuntien esimerkkilukuja käytetään tiedonkeruun suunnittelun ajatuskokeena.

### Versio 1.0

[Johdot ja tarkistukset](proofs.md) osoittavat, miten ennakkolaskenta laajenee myös pyöristettyihin lähtöosuuksiin. `marginal` kertoo lähtölukujen epävarmuuden ja `rounding` mahdollisen tai tunnetun ristiosuuden epävarmuuden. Toteutuneiden `ab`-, `bc`- ja `ca`-arvojen jälkeen rajat lasketaan kahdeksan yhteissolun lineaarisen ohjelman duaaliarvoista. Jos vain osa alueista toimittaa tietoa, uusi taulukko ja sen keskiarvot kattavat vain nämä rivit. Ennen lisätietoa laskettu taulukko sisältää edelleen kaikki rivit. Yhden ja usean alueen tiedonkeruuta ei pidä samaistaa.

### Kuinka suuri ero valintasäännöistä voi syntyä?

[Johdossa](proofs.md) rajataan yksinkertaisen säännön suurin mahdollinen menetys. Laskenta käyttää ryhmien lukumäärää ja yhteisosuuden toleranssia. Siihen riittää neljä lukuarviota ryhmämäärästä riippumatta. Etukäteisvertailu käsittää kaikki rivit. `audit.gapBest` ja `audit.gapWorst` ovat oman aineiston parhaan ja huonoimman tasatilanneratkaisun erot parhaaseen mahdolliseen pariin. `audit.regretLimit` sallii tasatilanteet. `audit.uniqueRegretLimit` koskee tapauksia, joissa helppo sääntö valitsee yhden ainoan parin. Jos `marginal > 0`, nämä teoreettiset ylärajat ovat `null`. Vaihtoehdoissa ero alle 0,00000001 pistettä käsitellään tasatilanteena. Näytettävä yläraja pyöristetään ylöspäin kolmen desimaalin tarkkuuteen.

[Lisäkoe ja testiehtojen rajaus](../tests/regret36-design.md) · [Laskenta](../tests/regret36.py) · [Tulos](../tests/results/regret36.json)

### Valinnan tarkistus muilla vuosikerroilla

Tarkista [suunnitelmasta](../tests/cohorts36-design.md), [ohjelmasta](../tests/cohorts36.py) ja [tuloksista](../tests/results/cohorts36.json) neljä aikaisempaa kyselyvuotta. Vuosikohtainen valinta Yhdysvalloissa ei tuonut eroa yksinkertaiseen yhteisen parin valintaan. Kun käytät sovelluksen esimerkkiä Neljä kyselyvuotta, sama pari valitaan kaikille 16 riville kerralla. Vuosikohtaisen kokeen toistamiseen suodata CSV-tiedostoon kerrallaan yksi vuosi. Aineistossa A tarkoittaa liikuntatunnin jäämistä vajaaksi ainakin yhtenä päivänä seitsemästä, B lyhyttä yöunta koulupäivän alla ja C joukkueurheiluun osallistumattomuutta. Painotus on yksi ääni kutakin luokkatasoa kohti.

[Sovelluksen laskenta](../src/methods/36.js)

## 37 Vastapari

**Tehtävä.** Vertaa kahden joukkueen vastustajakohtaisia maalieroja. Säilytä pelipaikkaluokka, aikajärjestys ja otteluiden kertakäyttö.

Järjestä molemmat ottelulistat päivämäärän mukaan vastustaja–pelipaikka-ryhmässä. Osataulukon tilassa (i,j) voidaan ohittaa kumman tahansa joukkueen viimeinen peli tai parittaa viimeiset pelit, jos päiväraja täyttyy. Säilytä suurimmalla parimäärällä pienin aikavälien summa ja sen maalierovertailu. Säilytä erikseen kaikkien yhtä suurten paritusten pienin ja suurin maalierojen erotusten summa. Käytä otteluissa käyttäjän asettamaa symmetristä maalierokattoa. Yhdistä ryhmät summaamalla, jaa parimäärällä. Vertailun suunta määräytyy joukkueiden koodijärjestyksestä ja kerrotaan tuloksessa. Aikavaativuus per ryhmä on O(nm). Arvot säilytetään kahdella rivillä. Lisäksi jäljitykseen varataan (n+1)(m+1) tavua. Kuhunkin tavuun koodataan kolmen ratkaisun edeltävät siirrot. Muistinkulutus on siten O(nm). Järjestyksen vaihtavat paritukset eivät kuulu sallittuun joukkoon.

### Versio 1.0

Jokaisesta vastustaja–pelipaikka-ryhmästä talletetaan kolme jäljitettävää ratkaisua. Valitaan suurin parimäärä ja sen sisällä pienin aikakustannus. Kaksi muuta ratkaisua minimoivat ja maksimoivat maalieroeron suurimmalla parimäärällä ilman aikakustannuksen minimointia. Sallitut ottelut säilyttävät aikajärjestyksen. Tarkista peitto koko aineistosta.

[Sovelluksen laskenta](../src/methods/37.js)

## 38 Tasoitusikkuna

**Tehtävä.** Etsi tasatilanteesta tappiolle joutumista seuraavat tasoitukset. Aikaikkunan on päätyttävä viimeistään minuutilla 90. Tasoituksen on oltava seuraava maali.

Ottelussa on n maalia, joista F omalle joukkueelle. Sekoitus pitää lopputuloksen ja maaliajat samoina, ja kaikki C(n,F) maalin tekijäjoukkueiden järjestykset ovat yhtä todennäköisiä. Jos maalia edeltää j = 2r maalia, tasatilanteesta vastustajalle tulevan maalin todennäköisyys on

    P = C(j,r) C(n−j−1,F−r) / C(n,F).

Jos seuraava maali on ikkunassa, kerro P tekijällä (F−r)/(n−j−1) saadaksesi tasoituksen yhteistodennäköisyyden. Viimeisen maalin jälkeen onnistuminen on mahdotonta. Parittomalla j:llä tasatulos on mahdoton. Laske odotettujen onnistumismäärien ja odotettujen tilannemäärien osamäärä. Yksittäisten permutaatioiden onnistumisosuuksien odotusarvo on eri suure. Eri ikkunoihin pääsevät eri tilannejoukot.

### Versio 1.0

`fixture` liittää saman ottelun kaksi joukkuenäkymää. Maaliminuuttien ja maalien tekijäpuolten on vastattava toisiaan täsmälleen vastakkaisista näkökulmista. Uusintaotannassa arvotaan kokonaisia otteluita takaisinpanolla ja lasketaan suhdeluvut uudelleen. Rajat ovat 2 000 otoksen empiirisiä 2,5 ja 97,5 prosentin pisteitä. Tuloksissa ei tehdä usean ikkunan merkitsevyysvalintaa.

[Sovelluksen laskenta](../src/methods/38.js)

## 39 Leimavarjo

**Tehtävä.** Anna leimauslokin tarkistuslista. Samalla radalla jokaisen rastivälin vertailuaika on kyseisen välin mediaani yli suunnistajien.

Testaa kukin vierekkäinen välipari poistamalla molemmat välit juoksijan vauhtisovituksesta. Ota jäljelle jäävien välien logaritmisista suhteista kaikki parittaiset kaltevuudet järjestysnumeron yli, laske mediaani ja sovita vakiotermi mediaanilla. Muunna odote sekunneiksi ja vähennä havaituista ajoista. Kahden jäännöksen p ja q kumoutumisosuus on

    K = 1 − |p+q|/(|p|+|q|).

Jos molemmat ovat nollia, K on nolla. Vaadi vastakkaiset merkit, molemmilta vähimmäiskesto ja K:n vähimmäistaso. Parin paino on K × min(|p|,|q|). Valitse painavin päällekkäisyyksiä välttävä joukko polun dynaamisella ohjelmoinnilla. Yksi poikkeava väliaika voi tukea vain yhtä leimausta. Testissä mukana on myös vahvempi vertailu, jossa merkit ja sekuntiraja tarkistetaan mutta ei kumoutumisen astetta eikä päällekkäisyyttä. Vertailu käyttää 0,1 sekuntiin pyöristettyjä jäännöksiä. Voimakas reittivaihtelu voi aiheuttaa vääriä hälytyksiä.

### Versio 1.0

Sääntöpohjainen vertailu säilyy oletuksena. `weighted` suhteuttaa signaalin paikalliseen hajontaan. `ranked` käyttää 70 kolmen tason puun gradienttitehostusta, jonka piirteet ja parametrit ovat [mallitiedostossa](../src/rank39.json). Puut opetettiin vain synteettisillä radoilla. Kynnys 0,30 valittiin erillisellä kehitysaineistolla. Tarkastettavien parien valinta maksimoi pisteiden summan ilman päällekkäisiä rastivälejä.

`review` = 1–40 jakaa tarkistusmäärän koko kilpailulle. Järjestä ehdokkaat juoksijoittain ja rasteittain. Ratkaise kullekin listan alkuosalle ja jäljellä olevalle budjetille paras pistemäärä. Ehdokkaan valinta kuluttaa yhden tarkistuksen ja sulkee samaa rastiväliä käyttävän edeltäjän pois. Myös kynnyksen alle jäävä ehdokas voi päästä listalle. Mallin piste ei ole kalibroitu todennäköisyys. [Koulutus](../tests/learn39.py) ja [valintakoe](../tests/queue39.py) ovat mukana.

Valitse lisätaulukolle `reviewMin` väliltä 0–100. Ehdokas poistetaan ennen optimointia, kun täysi, pyöristämätön mallipiste on tätä arvoa pienempi. Oletusarvo 0 vastaa enimmäismäärään asti täytettävää vertailua. Nosta arvo 30:een kokeillaksesi päämallin kynnystä tarkistusjonossa. Itse tunnistimien ratkaisut säilyvät. Tyhjä lista on mahdollinen. Yhdessäkään asetuksessa pisteen suuruus ei ole todiste virheestä. [Toinen jonokoe](../tests/review39-design.md) sisälsi sekä harvoja että yleisiä simuloituja siirtoja ja 160 vertailurataa ilman siirrettyjä leimoja. [Tulokset](../tests/results/review39.json).

[Sovelluksen laskenta](../src/methods/39.js)

## 40 Tahtipoimu

**Tehtävä.** Etsi toistuvia yksilöllisiä poikkeamia suunnitellusta yhteisrytmistä. Havaittu aika vähennettynä suunnitellulla ajalla säilyttää tarkoituksellisen liikeaallon.

Sovita aikaeroon additiivinen henkilövaikutus ja liikehetken yhteinen poikkeama päivittämällä ryhmä- ja henkilömediaaneja vuorotellen 16 kertaa. Puuttuvat solut ohitetaan. Vähennä henkilövaikutus ja arvioi vertaisrytmi muiden samassa liikkeessä mukana olevien henkilökorjatuista aikaeroista. Merkitse vähintään valitun mittaiset samanmerkkiset kynnysylitysjaksot. Puuttuva liike katkaisee jakson.

Kahteen tahtiin jakautumisesta syntyy erillinen varoitus, jos järjestettyjen henkilökorjattujen aikaerojen keskikolmanneksessa on vähintään 70 %:n kynnystä vastaava hyppäys. Tämä on kuvaileva lisäsääntö. Sama ryhmä voi kokonaisuutena olla myöhässä musiikista. Vertaiskello ei ratkaise, kumpi kahdesta ryhmästä on oikeassa. Tarvitaan myös ulkoinen kello tai video.

### Versio 1.0

`external` vähentää suunnitellusta poikkeamasta erikseen mitatun kellokorjauksen. Sen puuttuessa oletus on 0 ms ja ohjelma varoittaa. `episodes` sovittaa toisistaan erotettuja jaksoja mediaanitasoituksen sijaan. Yksilön vakioviiveen pisteestä vähennetään aloituskustannus log(2N/0,01). Kun virheet ovat AR(1)-mallin mukaisia, keskiarvon varianssikerroin on 1 + 2Σₖ(1−k/n)ρᵏ, missä k kulkee yhdestä arvoon n−1. Korjaus voi vähentää myös oikeita löytöjä.

**Ryhmän yhteinen viive.** Käytä molempia asetuksia yhtä aikaa. Tuote olettaa ulkoisen kellon nollatason tunnetuksi. Vapaata vakiota kokeiltiin erikseen ja sen rajoitukset on kuvattu [koesuunnitelmassa](../tests/group40-design.md). Kun mittausten väli on Δ liikettä, havainnot valkaistaan henkilön sisällä käyttäen kerrointa ρ^Δ. Yksikään jakso ei ylitä 20 liikettä. Kukin mukaan otettava henkilö tarvitsee vähintään `span` ja 60 % jakson havainnoista sekä kolme havaintoa jakson ulkopuolelta.

Siirtymäehdokkaat ovat ±{1, 1,25, 1,5, 1,75, 2, 2,5, 3, 4} kertaa tarkistusraja. Kullekin ehdokkaalle lasketaan normaaliin virhemalliin perustuva log-uskottavuuden lisä henkilöittäin ja vähennetään log(9). Tarvitaan ainakin kaksi positiivista henkilökohtaista lisäystä. Positiivisista lisäyksistä vähennetään jaksokohtaisesti log(2 × 8 × 20 × K / 0,01), missä K on liikkeiden määrä. Ohjelma maksimoi jaksopisteiden summan ja jättää vähintään yhden liikkeen väliin. Tämä on jaksoittaisten pisteiden optimointia, ei kaikkien vuorovaikutusten yhteistä sovitusta. Jaettu kellovirhe voi olla tulkinnan kannalta erottamaton aidosta myöhästymisestä.

### Kellon muuttuva virhe

Kun mittaus ja vertailukello on yhdistetty riippumattomalla pulssilla, voi antaa valinnaisen sarakkeen `clock_ms`. Merkitse mittauskellon lukema miinus vertailuaika kokonaisina millisekunteina väliltä −1 000…1 000. Syötä vähintään yksi yhteinen arvo jokaiselle liikkeelle. Voit toistaa sen muilla saman liikkeen riveillä. Jos yhdelläkin liikkeellä on kaksi eri arvoa tai sen arvo puuttuu koko ryhmältä, aineisto hylätään. Jos mitään ei anneta, vähennettävä yhteinen virhe on nolla. Henkilökohtainen vakio on `offset_ms`. Älä sisällytä samaa poikkeamaa molempiin lukuihin.

    ulkoinen jäännös = havainto − suunniteltu aika − henkilökohtainen vakio − liikkeen kellovirhe

Korjaus vaikuttaa ulkoiseen aikaan, siitä laskettuihin yksilö- ja ryhmäjaksoihin ja kellon tarkistukseen. Suora vertailu ja vertaisryhmän laskenta säilytetään erillisinä. Yhteistä kellovirhettä ei voi päätellä pelkistä suorituksista. Jos koko ryhmän aitoa myöhästymistä käytetään omana vertailupulssinaan, laskenta poistaisi aidon viiveen. Tämän vuoksi vertailu tulee mitata erikseen. Tarkista [uusi koeasetelma](../tests/reference40-design.md) ja [kohinatason vaikutus](../tests/results/reference40.json).

[Sovelluksen laskenta](../src/methods/40.js)

## Riippumattomat laskutavat

[Vertailuohjelma](../tests/reference.py) käyttää pieniä täysiä hakuja, rajatapauksia ja muuttumattomuustestejä. [Kolmen ehdokkaan tarkistus](../tests/priority.py) sisältää suoran leikkaustasojen läpikäynnin, erillisen regressiosovituksen ja lineaarioptimoinnin. [Simulaatiot](../tests/study.py) sekä [kuntakoe](../tests/holdout.py) arvioivat käyttörajoja. [Lisäkokeissa](../tests/transfer.py) tutkitaan myös Lajilenkkiä kahdella uudella seudulla, ja [Roolivaran vertailu](../tests/roles.cjs) mittaa parituksen laskenta-aikaa. Tarkistukset ovat tämän projektin sisäisiä. Ulkopuolista arviointia ei ole tehty.
