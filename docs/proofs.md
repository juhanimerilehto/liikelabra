# Miksi vertailun valinta ratkaisee

[Liikelabra](../README.md) · [Kyselykolmio](../tyokalut/36-kyselykolmio.html) · [Koneellinen tarkistus](../tests/product_identity.py) · [Tulokset](../tests/results/product-identity.json)

Seuraavat johdot on laadittu ohjelmistoa varten. Ne kuvaavat toteutettuja erityistapauksia. Maailmanlaajuista etusijaa ei ole selvitetty. Kaikissa osuuksia koskevissa väitteissä käytetään samaa perusjoukkoa. Prosentteja käsitellään välillä 0–100.

## 36 · Milloin yhden alueen oikotie riittää?

Kolme ehtoa toteutuvat osuuksilla a, b ja c. Tavoite on ainakin kaksi ehtoa täyttävien osuus. Oletetaan ensin, että A:n ja B:n yhteinen osuus z ilmoitetaan täsmälleen. Tällöin z henkilöä sadasta on jo varmasti mukana ja täsmälleen yhden A–B-ehdon täyttää a + b − 2z. Näin tavoitteen pienin ja suurin arvo ovat

    L(z) = z + max(0, c + a + b − 2z − 100)
    U(z) = z + min(c, a + b − 2z).

Molemmat saavutetaan jakamalla C:n osuus joko mahdollisimman paljon tai mahdollisimman vähän täsmälleen yhden ehdon täyttävään ryhmään. Mikä tahansa z väliltä I = [max(0, a+b−100), min(a,b)] on mahdollinen. Perusongelma kuuluu [k-out-of-n-tapahtumien rajoihin](../src/literature.json). Yleistys tunnettujen ristiosuuksien käyttöön on tavallinen yhteistaulukon lineaarinen optimointitehtävä.

Funktio L on V:n muotoinen, U ylösalaisin käännetty V. Niiden kärjet ovat t₁ = (a+b+c−100)/2 ja t₂ = (a+b−c)/2, ja kummankin kulmakertoimen itseisarvo on 1. Sallitun välin ääripisteet saadaan leikkaamalla kärjet välille I. Merkitään niiden etäisyyttä g. Jos raportin sallittu absoluuttinen virhe on e, sama raportti voi kattaa kaksi z-arvoa enintään 2e:n päässä toisistaan. Jäljelle jäävän välin pahin kaventuma on siksi max(0, g−2e). Alarajaa pienempi kaventuma vaatisi suuremman etäisyyden kuin 2e. Raja saavutetaan valitsemalla kärkiä lähimmät sallitut z-arvot, jotka mahtuvat yhteiseen 2e-ikkunaan. Tässä e koskee yhteisosuutta. Marginaalien omaa pyöristysvirhettä ei ole mukana.

### Yhden alueen suljettu sääntö

Merkitään A = |a−50|, B = |b−50| ja C = |c−50|. Kun vähennetään z-akselilta (a+b−50)/2, kärkien väli asettuu symmetrisesti kohtiin −C/2 ja C/2. Alkuperäisen sallitun välin päätepisteet ovat nyt (|a+b−100|−50)/2 ja (50−|a−b|)/2. Suureista |a+b−100| ja |a−b| toinen on A+B ja toinen |A−B|. Peilaus ei muuta pituutta. Siten g on näiden kahden välin leikkauksen pituus

    g = max(0, min(C, 50 − max(A,B), (50 − A − B + C)/2)).

Tämän näkee ottamalla pienimmän neljästä mahdollisesta oikean ja vasemman päätepisteen erotuksesta ja katkaisemalla negatiiviset arvot nollaan. Neljäs, kaavasta pois jätetty termi (50 + C − |A−B|)/2 on aina vähintään kolmas termi. Kaikki jäljelle jäävät minimin osat kasvavat tai pysyvät samoina, kun suurin etäisyys luvusta 50 siirretään jätettäväksi mittariksi C. **Yhdellä alueella kannattaa siis kysyä kahta osuutta, jotka ovat lähimpänä 50 prosenttia.** Muita yhtä hyviä pareja voi olla useita. Päätelmä säilyy samalla virhemarginaalilla kaikille pareille.

Helppo sääntö, joka maksimoi pelkän Fréchet-välin pituuden, valitsee jonkin parin, jolla 50 − max(A,B) on suurin. Tasatilanteessa väärä valinta on mahdollinen. Osuuksilla 5, 5 ja 10 kaikki kolme Fréchet-väliä ovat viisi pistettä leveitä. Kun e = 0, parilla 5 ja 5 ei ole taattua hyötyä, toiset parit takaavat viiden pisteen kaventuman.

### Kaksi aluetta samassa tilauksessa

Asetetaan e = 1. Alueiden marginaalit ovat (90, 5, 35) ja (25, 50, 75). Jokainen alue painaa saman verran ja kaikille on pyydettävä sama kysymyspari.

| Pyydetty pari | Fréchet-leveyden keskiarvo | Taattu kaventuma | Pahimmillaan jäljellä |
|---|---:|---:|---:|
| B ja C | 15 | 13 | 19,5 |
| C ja A | 17,5 | 4 | 28,5 |
| A ja B | 15 | 11,5 | 21,0 |

Fréchet-sääntö valitsee C ja A. Kyselykolmio valitsee B ja C. Pahimpien jäljelle jäävien leveyksien ero on yhdeksän prosenttiyksikköä. Tämä on etsitty vastaesimerkki, eikä sen perusteella voi arvioida edun yleisyyttä. Ohjelman mukana tulevassa yhdysvaltalaisessa tilastoesimerkissä molemmat säännöt johtivat samaan leveyteen.

**Tarkistus.** Identiteetti laskettiin 27 783 kertaa viiden pisteen hilalla. Kuudella virhetasolla oli yhteensä 55 566 valintaa. Fréchet-tasatilanteissa oli 3 468 tapausta, joissa vaihtoehtojen taattu hyöty vaihteli. Laskentamoottoria verrattiin lisäksi 360 jatkuva-arvoiseen tulokseen.

### Kuinka paljon leveimmän yhteisosuuden säännöllä voi menettää?

**Tulos koskee tarkkoja marginaaleja.** Olkoon n vähintään yksi. Kaikki n ryhmää painavat yhtä paljon. Kullekin ryhmälle tilataan sama pari, ja jokaisen vastauksen virhe on enintään e prosenttiyksikköä. Ryhmien mahdollisia taulukoita ei sidota toisiinsa. Asetetaan t = 2e, missä 0 ≤ t ≤ 50. Tavoite on vähintään kaksi ehtoa kolmesta täyttävän osuuden mahdollisimman kapea vaihteluväli pahimmassa tapauksessa. Yksinkertainen sääntö valitsee parin, jolla on suurin keskimääräinen yhteisosuuden vaihteluväli. Menetys on sen valinnalla jäljelle jäävän pahimman keskileveyden ja parhaan saavutettavan pahimman keskileveyden ero.

Määritellään kokonaisluvuille m = 0,…,n

    H(m) = min{ m(50−t), m(25−t) + (n−m)t/2 } / n.

Kun mikä tahansa tasatilanteen ratkaisu sallitaan, menetyksen suurin arvo on R = max H(m). Kun yksinkertaisen säännön on valittava pari yksikäsitteisesti, vastaava pienin yläraja on R₁ = max H(m) vain arvoilla m < n. Jälkimmäistä rajaa voidaan lähestyä mielivaltaisen läheltä. Molemmat luvut ovat prosenttiyksikköjä. Ne kuvaavat mahdollisuuksia kaikissa saman kokoisissa aineistoissa samoilla oletuksilla. Oman aineiston menetys lasketaan suoraan kolmesta vaihtoehdosta.

**Yläraja.** Nimetään säännön valitsema pari X = BC ja mikä tahansa muu pari Y = CA. Yhdessä ryhmässä merkitään osuuksien poikkeamia 50 prosentista kirjaimilla P = |a−50|, Q = |b−50| ja T = |c−50|. Määritellään δ pareilla Y ja X saatavien yhteisosuuden vaihteluvälien leveyksien erotukseksi. Olkoon D ero takuukaventumissa samassa järjestyksessä. Edellisestä yhden ryhmän johdosta saadaan

    δ = max(Q,T) − max(P,T)
    gX = max(0, min(P, 50−max(Q,T), (50−Q−T+P)/2))
    gY = max(0, min(Q, 50−max(P,T), (50−P−T+Q)/2))
    D = max(0, gY−t) − max(0, gX−t).

Jos D > 0, on Q > P, sillä päinvastaisessa järjestyksessä jokainen gY:n minimin termi olisi enintään vastaava gX:n termi. Siksi δ ≥ 0. Koska Q−P−T ≤ δ ja gY > 0, kolmas termi antaa D ≤ 25 − t + δ/2. Lisäksi D ≤ 50 − t.

Jos D ≤ 0, niin −δ ≤ t−D. Tämä on selvää, kun δ ≥ 0. Muussa tapauksessa P > max(Q,T). Merkitään v = −δ = P−max(Q,T). Nyt jokainen gX:n minimin termi on vähintään v:n verran suurempi kuin vastaava gY:n termi. Jokainen gX:n termi on myös vähintään v. Kolmannelle erotus v:hen on (50−P+|Q−T|)/2. Siis gX ≥ gY+v myös silloin, kun gY = 0. Kun hyödyistä vähennetään t ja negatiiviset arvot katkaistaan nollaan, jäljelle jää −D ≥ v−t.

Merkitään J = {i ∣ Dᵢ > 0} ja m = |J|. Koska X valittiin suurimman keskileveyden perusteella, Σδᵢ ≤ 0. Näin ollen

    Σ(i∈J) δᵢ ≤ Σ(i∉J) (−δᵢ) ≤ (n−m)t − Σ(i∉J) Dᵢ
    Σ Dᵢ ≤ m(25−t) + (n−m)t/2 + Σ(i∉J) Dᵢ/2
          ≤ m(25−t) + (n−m)t/2.

Samalla ΣDᵢ ≤ m(50−t). Jako n:llä antaa H(m):n. Jos X on ainoa säännön valinta, Σδᵢ < 0, joten ainakin yksi Dᵢ ≤ 0 ja m < n. Päättely pätee myös parhaan vaihtoehdon Y vertailuun. Jos X on jo paras, menetys on nolla.

**Miksi rajaa ei voi pienentää?** Valitaan H:n maksimoiva m. Jos suurin arvo on nolla, voidaan käyttää samaa riviä (100,50,50) kaikissa ryhmissä. Sääntö valitsee yksin parin BC ja se on paras. Jos maksimi on positiivinen, m > 0. Asetetaan w = min(50, (n−m)t/m) ja tehdään n riviä prosentteina

| Rivien määrä | A | B | C |
|---:|---:|---:|---:|
| m | 50 | 75 + w/2 | 75 − w/2 |
| n−m | 50 + t | 50 | 50 |

Ensimmäisillä riveillä δ on w ja viimeisillä −t. Niiden summa on enintään nolla. Kolmannella parilla AB yhteisosuuden leveys ei ylitä BC:n leveyttä yhdelläkään rivillä. Siksi BC on sallittu säännön valinta. Ensimmäisillä riveillä BC ei kavenna tavoiteväliä lainkaan ja CA kaventaa sitä luvulla 25+w/2−t. Viimeisillä riveillä kumpikaan ei kavenna väliä ja AB ei millään rivillä voita CA:ta. Erotuksen keskiarvo on H(m).

Jos vaaditaan yksikäsitteinen valinta ja m < n, pienennetään positiivista w:tä mielivaltaisen vähän. Silloin BC voittaa yksin ja menetys lähestyy H(m):ää. Kun t = 0, kasvatetaan viimeisten rivien ensimmäistä osuutta arvosta 50 mielivaltaisen vähän. Tämä ratkaisee myös nollatoleranssin tapauksen.

**Laskenta ja tulkinta.** H on kahden suoran alempi verho. Suorat leikkaavat kohdassa m = nt/(50+t). Riittää tarkistaa sallitun välin päätepisteet ja leikkauskohdan viereiset kokonaisluvut. Kun e = 1, n = 1 ja lähtöosuudet ovat 50, 75 ja 75, kaikki kolme yhteisosuuden leveyttä ovat 25. Valinnasta riippuen jäljelle jää 50 tai 27 pistettä. Menetys voi olla 23 pistettä. Yksikäsitteisellä yhden alueen valinnalla se on aina nolla. Kun n = 2 ja e = 1, yksikäsitteisen valinnan pienin yläraja on 12. Alla olevalla CSV-esimerkillä menetys on 11,9995 pistettä.

    area,below_hour,short_sleep,lonely
    X,50,75.999,74.001
    Y,52,50,50

Laskennan [koesuunnitelma](../tests/regret36-design.md), [erillinen toteutus](../tests/regret36.py) ja [luvut](../tests/results/regret36.json) sisältyvät pakettiin. Tulosarvio on projektin oma. Uutuusväitettä ei ole vertaisarvioitu. Todistus ei edellytä kyselyn todellista ihmisaineistoa. Se ei päde sellaisenaan eri kokoisiin vastaajajoukkoihin samassa ryhmässä, pyöristettyihin lähtöosuuksiin, eripainoisiin ryhmiin, etukäteen määrättyyn raportointihilaan tai tunnettuja korrelaatioita hyödyntävään tehtävään.

### Pyöristetyt lähtöosuudet

Olkoon kunkin lähtöosuuden sallittu vaihteluväli [A₀,A₁], [B₀,B₁] ja [C₀,C₁]. Rajat katkaistaan välille 0–100. Kiinnitetään A:n ja B:n todellinen yhteisosuus z. Sen mahdolliset arvot ovat välillä I = [max(0,A₀+B₀−100), min(A₁,B₁)].

Kun A ja B ovat tiedossa, vain toisen niistä täyttävä osuus on A+B−2z. Se on pienimmillään, kun A = max(z,A₀) ja B = max(z,B₀). Suurin sallittu summa A+B on min(100+z,A₁+B₁). Yhdistämällä nämä rajat C:n ääriarvoihin saadaan tavoitteen pienin ja suurin mahdollinen arvo annetulla z:lla.

    L(z) = max(z, A₀+B₀+C₀−100−z, A₀+C₀−100, B₀+C₀−100)
    U(z) = min(100, A₁+B₁−z, C₁+z)

Alaraja on tasapohjainen V ja yläraja samanlainen muoto ylösalaisin. Rajataan molemmat välille I. Merkitään alarajan minimiä L*, ylärajan maksimia U* ja nämä arvot saavuttavia z-välejä S ja T. Olkoon g välien S ja T lyhin etäisyys. Jos ne leikkaavat, g on nolla. Sallitulla välillä L(z)−L* on z:n etäisyys joukkoon S, ja U*−U(z) sen etäisyys joukkoon T. Siksi ennen mittausta leveys on U*−L*. Kun ilmoituksen ympärillä sallitaan virhe ±e, voi ylä- ja alarajan toteuttava z erota enintään 2e. Pahimmassa tapauksessa arvot sijoittuvat yhtä lähelle S:ää ja T:tä kuin rajoitus sallii. Taattu kaventuma on täsmälleen max(0,g−2e). Tämä koskee jokaista mahdollista ilmoituskeskusta ilman ennalta määrättyä pyöristyshilaa. Jos sallitut ilmoitukset ovat vain kokonaislukuja, takuu voi olla varovainen.

Usealla alueella sama pari valitaan minimoimalla aluekohtaisten pahimpien leveyksien aritmeettinen keskiarvo. Kukin alue voi saavuttaa oman pahimman arvonsa muista riippumatta. Sama paino jokaiselle alueelle kuvaa aluevertailua. Väestöosuuden estimointiin tarvitaan erikseen perustellut painot.

### Kun yksi tai useampi ristiosuus tunnetaan

Kahdeksalla mahdollisella vastausyhdistelmällä on ei-negatiiviset osuudet p. Rivivektori v = (1,A,B,C,AB,BC,CA) saa arvonsa kunkin yhdistelmän nolla–yksi-vastauksista. Merkitään tavoitteen indikaattoria kirjaimella h. Sallittujen momenttien laatikko B sisältää kokonaismäärän 100, kolme lähtöväliä ja annettujen ristiosuuksien virhevälit. Puuttuvan ristiosuuden väli on [0,100]. Tehtävässä minimoidaan tai maksimoidaan h:n painotettu summa ehdolla Σ pᵢvᵢ ∈ B.

Jokainen kerroinvektori c, jolle vᵢ·c ≤ hᵢ kaikilla kahdeksalla rivillä, antaa alarajan min{m·c ∣ m ∈ B}. Ehdon suunnan vaihtaminen antaa ylärajan max{m·c ∣ m ∈ B}. Lineaarisen optimoinnin vahvan dualiteetin nojalla parhaat tällaiset rajat ovat saavutettavat ääriarvot, kun tehtävä on mahdollinen. Kertoimien etumerkkien ollessa kiinnitetyt kumpikin tukiarvo on lineaarinen. Silloin riittää tutkia kärkivektorit, joissa seitsemän riippumatonta rajoitetta on aktiivisena. Nollakertoimet lasketaan mukaan etumerkkialueen reunoina.

Jos vᵢ·c ≥ 0 kaikilla riveillä, on myös max{m·c ∣ m ∈ B} ≥ 0 välttämätön. Jos laatikko ja vektorien muodostama kartio eivät kohtaa, niiden erottava taso rikkoo tällaista ehtoa. Etumerkkialueittain riittävät äärisäteet. [Kertoimien muodostus](../tools/certificates36.py) tuottaa rationaalilaskennalla 21 alarajaa, 27 ylärajaa ja 28 ei-triviaalia mahdollisuusehtoa. Selaimessa tarvitaan vain skalaarituloja ja vertailuja. Vertailutoleranssi on 10⁻⁸ prosenttiyksikköä.

[Riippumattomassa vertailussa](../tests/rounding36.py) 522 taulukkoa oli mahdollisia ja 178 mahdottomia. Kaikki luokiteltiin samoin kuin kahdeksan yhteissolun lineaarisessa optimoinnissa. Etukäteistakuu tarkistettiin 1 050 parivalinnalla kahden maailman eli 16 solun tehtävällä. [Tuloksissa](../tests/results/rounding36.json) suurin ero oli alle 0,0000005 prosenttiyksikköä. Nämä ovat laskennan tarkistuksia. Väitteet eivät koske kyselyvirhettä, aineistojen eroja tai tunnistamattomia vastaajia.

## 26 · Voiko kaksi kenttää olla saman kodin viimeiset vaihtoehdot?

Tässä tarkastellaan yhtä tai useampaa kenttää käsittävän kohteen sulkemista. Ryhmittely lukitaan ennen sijaintien vaihtelua. Jokainen kenttä palvelee suljetussa r-säteisessä kiekossa. Ryhmän alue on näiden kiekkojen yhdiste. Kotipaikka vaihtelee oman ruudun suljetussa e-säteisessä kiekossa. Kaikki mitat ovat tasokilometrejä. Käyttöaikoja, ruudun sisäistä asutusta tai kartan ulkopuolisia paikkoja ei päätellä.

### Täsmällinen parijoukko

Merkitään K(x):llä kaikkia kohdasta x saavutettavia kohteita. Kahden sulun lisämenetys yhden sulun vaikutusten lisäksi kohdistuu pariin P täsmälleen silloin, kun K(x) = P ja P sisältää kaksi kohdetta. Jos vaihtoehtoja on vähemmän tai enemmän, merkitään tulosta tyhjällä merkillä ∅. Yksittäisessä pisteessä vain yksi pari kerrallaan saa asukkaan hyväkseen.

**Miksi ruudun mahdollisuuksia voi yhdistellä?** Millä tahansa yhtenäisellä sijaintialueella, jolla kaikkialla on tasan kaksi vaihtoehtoa, parin täytyy olla vakio. Olkoon nykyinen pari i,j. Muiden äärellisen monen suljetun palvelualueen ulkopuolella on avoin ympäristö. Sillä muita vaihtoehtoja ei löydy, joten kahden ehdolla sekä i:n että j:n on säilyttävä. Parin kuvaus on siis paikallisesti vakio, mikä yhdessä yhtenäisyyden kanssa riittää. Tästä seuraa tärkeä ehto. Jokainen ruutu, jossa pari voi muuttua tai lakata olemasta, sallii myös ∅:n. Merkki voi toteutua pelkässä sivuamispisteessä.

**Ympyröiden läpikäynti.** Yllä olevien kiekkojen rajat jakavat kotikiekon kärkiin, avoimiin kaariin ja kaksiulotteisiin alueisiin. Samalle kehälle sattuvat kohteet yhdistetään laskennassa joukoksi. Jokainen erillinen leikkauspiste tarkistetaan, myös sivuamiset. Ympyrälle, jolla ei ole leikkausta, riittää sen itäisin piste ja ympäröivät puolet. Jokaisen leikkauspisteen kohdalla selvitetään myös kyseistä ympyrää seuraavan kaaren tila kumpaankin suuntaan. Avoimella kaarella vain kaaren omat kohteet vaihtuvat, kun mennään puolelta toiselle. Kotikiekon ulkopuolta ei hyväksytä. Näin tavoitetaan myös kapeat alueet ja aukot. Mikä tahansa kaksiulotteinen alue rajautuu ainakin jossakin kaareen, koska kotikiekko on rajattu. Kun e = 0, tarkistetaan vain keskipiste.

Merkitään ensimmäisen ympyrän sädettä u:lla ja toisen v:llä, niiden keskipisteiden eroa (x,y):llä ja d = x²+y² > 0. Tällöin P = d + u² − v² ja W = 4du² − P². Leikkauskohdan koordinaatit suhteessa ensimmäiseen keskipisteeseen ovat

    (P(x,y) ± √W(−y,x)) / (2d),    kun W ≥ 0.

Aseta tämä vektori z:ksi. Kun kolmannen ympyrän keskipiste on siirtynyt t ja sen säde on r, piste kuuluu kiekkoon ehdolla u² + |t|² − r² − 2z·t ≤ 0. Nollatapauksessa kahdelle viereiselle kaarelle saadaan merkki ensimmäisestä nollasta poikkeavasta kulmaderivaatasta. Ensimmäisen derivaatan merkki on sama kuin luvun z₂t₁ − z₁t₂, toisen sama kuin sisätulon z·t. Kumpikin häviäisi vain samalla kehällä, joka jo yhdistettiin. Tulos kattaa samassa pisteessä kohtaavat kolme tai useampaa kehää.

Sovellus käyttää saatujen lukujen lyhintä desimaaliesitystä yhteisessä kokonaislukumittakaavassa. Luvun a+b√W merkki ratkaistaan etumerkeistä ja tarvittaessa vertaamalla kokonaislukuja a² ja b²W. Etäisyyden ennakkorajaus siirtyy kokonaislukuihin alle 10⁻⁸ km:n päässä kynnysarvosta. Tällä ei korjata CSV-tiedostoon tai JavaScriptin liukuluvuksi muunnokseen jo syntynyttä pyöristymistä. Laskenta käyttää enintään 85 erilaista tarkistettavaa kehää yhdessä ruudussa ja neljän miljoonan työrajaa yli ruutujen. Yhdessä ruudussa laskettu työ on kehien lukumäärän kuutio. Ruutu, joka ylittäisi jommankumman rajan, saa alkuperäiset väljemmät ulkorajat. Tästä kerrotaan käyttäjälle. Työrajalla käytetty yläraja on edelleen turvallinen, mutta sille ei luvata toteuttavaa sijaintia.

### Kuinka monta paria kannattaa tarkistaa?

Olkoon Lₚ niiden asukkaiden määrä, joille P on aina täsmälleen viimeinen pari. Uₚ on määrä, jolle P on jossain sallitussa sijainnissa viimeinen pari. Luvut ovat täsmällisiä, kun kaikki tarpeelliset kotikiekot saatiin tarkistettua. Eri parien ylärajoja ei yleensä saavuteta yhtä aikaa.

Tarkistetaan etukäteen valittu lista S. Kun sijainnit myöhemmin selviävät, listalta valitaan yksi eniten yhteishaittaa aiheuttava pari tarkempaa selvitystä varten. Tappio on kaikkien parien suurimman lisämenetyksen ja listan suurimman lisämenetyksen erotus samoilla sijainneilla. Positiiviset luvut kertovat, kuinka paljon merkittävämpi pari voisi jäädä listan ulkopuolelle. Lista ei ole sulkusuositus.

**Tulos.** Suurin mahdollinen menetys on

    Δ(S) = max(0, max{Uₚ | P ∉ S} − max{Lᵣ | R ∈ S}),

missä tyhjän joukon maksimi on 0. Kaava seuraa ylärajana suoraan määritelmistä. Terävyyttä varten valitaan suurimman ylärajan ulkopuolinen P. Kaikilla sen sallivilla ruuduilla valitaan P. Muissa vaihtuvissa ruuduissa valitaan ∅. Koska eri ruutujen sijainteja ei ole sidottu toisiinsa, valinta on mahdollinen. P saa kaikki Uₚ asukasta ja jokainen listan R saa vain Lᵣ asukasta. Tämä todistaa tuloksen. Ruudun kaikkien asukkaiden voi tässä ääriesimerkissä antaa olla samassa kohdassa. Positiivisen pinta-alan vaatimus, esteet, rakennusten sijainnit ja toisistaan riippuvat paikat voivat muuttaa tulosta.

**Kaksi riittävää ehdokasta.** Lajittele parit ylärajan mukaan suurimmasta pienimpään. Kun listalle mahtuu k paria, tarkista ensin k ensimmäistä. Ota toiseksi listaksi k−1 ensimmäistä ja niiden ulkopuolelta suurimman alarajan pari. Jälkimmäisellä listalla sisäpuolen suurin alaraja on koko aineiston suurin. Jokaisesta ensimmäisestä listasta poikkeavasta k:n listasta puuttuu jokin k ensimmäisestä. Sen ulkopuolinen yläraja on siis vähintään k:nneksi suurin. Jälkimmäinen ehdokas saavuttaa enintään tämän ulkopuolisen ylärajan ja vähintään saman sisäpuolisen alarajan kuin mikä tahansa poikkeava lista. Näin kahdesta ehdokkaasta toinen on paras. Päättely sallii tasatilanteet. Kun mahdollisia pareja on vähemmän kuin k, kaikki riittävät.

Kahden ehdokkaan sääntö toimii myös riippumattomilla pistemääräväleillä. Tässä väleihin liittyy vahva riippuvuus. Olennaista on osoittaa, että yhden ulkopuolisen yläraja ja kaikkien listan parien alarajat voidaan saavuttaa samassa kartassa. Tätä perustelua ei saa käyttää kaikkien menetysten summalle, alueille joissa kotipaikat on sidottu toisiinsa tai epäyhtenäisille sallittujen sijaintien joukoille ilman erillistä tarkistusta. Aiemman tutkimuksen kattavuutta ei ole varmistettu vertaisarvioinnilla.

[Koesuunnitelma](../tests/geometry26-design.md) · [Pystysuorat leikkaukset ja täysi haku](../tests/geometry26.py) · [Tulosluvut](../tests/results/geometry26.json)

## 29 · Miksi kahden tarkistuksen takuu voi olla täsmälleen sama?

Ratkeamattomalla ruudulla on joukko S mahdollisesti maksuttomia kenttiä. Tieto ratkeaa, kun jokin S:n kenttä on todettu maksuttomaksi tai kaikki S:n kentät on tarkistettu. Henkilömäärät ovat ei-negatiivisia. Pahimmassa tapauksessa jokainen tarkistettu kenttä on maksullinen. Minkä tahansa mukautuvan menettelyn kielteisten vastausten polku muodostaa tavallisen kiinteän tarkistusjoukon F. Koko menettelyn takuu ei voi ylittää niiden ruutujen summaa, joille S ⊆ F. Kiinteä valinta F saavuttaa saman summan jokaisella vastauspolulla tai enemmän. Toisaalta mukautuva menettely voi aina valita saman F:n. Paras takuu on siis sama. Päättely pätee mille tahansa kiinteälle kysymysbudjetille, kun kaikki kielteiset vastaukset ovat yhtä aikaa mahdollisia. Odotusarvoon tulos ei ulotu.

### Kaksi puhelua, kun kenttien hinnat voivat riippua toisistaan

Oletetaan, että jokainen yksittäinen tieto on myönteinen todennäköisyydellä p. Merkitään q = 1−p ja ℓ = max(0, 2p−1). Kyseessä on suunnitteluoletus. Tieto hyväksytään vasta kun kyseinen kenttä on tarkistettu. Saman ylläpitäjän toisen kentän tarkistus ei riitä, vaikka hinnat sattuisivat aina olemaan samat. Tarkistukset ovat samanarvoisia, eikä puhelujärjestystä arvota.

Soita ensin kohteeseen i. Jos se on maksuton, soita j:lle. Jos maksullinen, soita k:lle. Vaihtoehto j = k tarkoittaa kiinteää paria. Merkitään vastauksille kyllä–kyllä, kyllä–ei, ei–kyllä, ei–ei ratkaistuja asukasmääriä järjestyksessä A, B, C ja D. Samassa haarassa jälkimmäinen myönteinen vastaus ei voi poistaa jo saatua tietoa, joten a = A−B ja b = C−D ovat ei-negatiivisia.

Jos x on i:n ja j:n yhtäaikaisen myönteisen vastauksen todennäköisyys ja y vastaava i:n ja k:n todennäköisyys, keskiarvo on

    M = pB + qD + ax + b(p−y).

Riippumattomuudessa x = y = p². Jos vain marginaalit tiedetään, kumpikin luku on välillä [ℓ,p]. Nämä ovat tavalliset kahden tapahtuman Fréchet-rajat. Erikseen optimoitava asia on, voivatko kaksi äärilukua esiintyä samassa hinnastojen jakaumassa.

- Kun j ≠ k, jokainen neliön piste (x,y) on mahdollinen. Aseta ensin i. Ehdolla i = kyllä käytä j:lle ja k:lle todennäköisyyksiä x/p ja y/p. Ehdolla i = ei käytä lukuja (p−x)/q ja (p−y)/q. Ehdollisesti riippumattomat arvonnat riittävät. Muut kentät voi arpoa erikseen. Nollatodennäköisyyden haaraa ei tarvita. Vähimmäisarvo saadaan kohdassa (ℓ,p), enimmäisarvo kohdassa (p,ℓ).
- Kun j = k, on pakko valita x = y. Nyt a ≤ b, sillä yhteiskenttien joukkoon sisältyvät myös ne ruudut, joilla vaihtoehtoja on tasan nämä kaksi. Yksittäisessä ruudussa sama asia seuraa siitä, että j:n myönteisestä vastauksesta saa lisähyötyä jo myönteisen i:n jälkeen vain, jos i ei ollut sen vaihtoehto. Pienin M on kohdassa (p,p) ja suurin kohdassa (ℓ,ℓ). Samasta kentästä kahteen eri haaraan tehty erillinen pahin valinta voi aliarvioida kiinteän suunnitelman tulosta.

Sovellus vertaa päätaulukon valintaa, alimman keskiarvon turvaavaa valintaa ja kummankin kiinteää vastinetta. Jos tavoite on ensin varmuus, vertailu rajataan parhaan takuun säilyttäviin ehdokkaisiin. Takuulla tarkoitetaan pienintä asukasmäärää kaikkien vastausten yli myös ääripään p-arvoilla. Alin keskiarvo on eri suure.

**Laskenta.** Ensimmäisen puhelun ollessa i eri haarojen alimman keskiarvon summa on eroteltavissa. Myönteisessä haarassa valitaan maksimi pB + ℓa, kielteisessä maksimi qD. Vaatimus takuusta G tarkoittaa erillisiä ehtoja B ≥ G ja D ≥ G. Tällöin G saadaan tätä ensimmäistä puhelua vastaavasta parhaasta kiinteästä takuusta. Jos maksimoijat sattuvat olemaan sama puhelu, saatu arvo on enintään saman kiinteän parin todellinen alaraja. Riittää siis verrata erillisiä maksimoijia ja kaikkia kiinteitä pareja. Alarajan lisälaskenta vaatii neliöllisen määrän vertailuja, vaikka puita on kuutiollinen määrä.

### Milloin puhelujen mukauttaminen voi parantaa keskiarvoa tasan neljänneksen?

**Tulos.** Paras mukautuva odotusarvo on enintään 1 + p(1−p) kertaa paras kiinteä odotusarvo. Sama kerroin pätee, kun kummallakin puolella maksimoidaan pienin mahdollinen odotusarvo kaikilla yhteisjakaumilla, joilla yksittäiset todennäköisyydet ovat p. Kummassakaan vertailussa ei vaadita ensin tiettyä takuuta. Jos kiinteä tulos on nolla, myös mukautuva on nolla. Kun tarkastellaan suhdetta, nimittäjän pitää olla positiivinen. Suurin kerroin yli p:n on 1,25.

**Todistus.** Kiinteän parin i,u tulosta merkitään Fᵤ = pYᵤ + qNᵤ. Riippumattomuudessa Y ja N ovat myönteisen ja kielteisen ensihaaran keskiarvot. Epävarman riippuvuuden alarajaa varten käytetään kiinteän parin huonointa jakaumaa, jossa molemmat kentät saavat saman vastauksen. Tällöin Y vastaa kahta myönteistä ja N kahta kielteistä vastausta. Tᵢ on kaikkien i:n vaikutuspiiriin kuuluvien avoimien ruutujen asukasmäärä. Molemmissa tapauksissa

    Yᵤ ≥ Tᵢ,    Yᵤ ≥ Nᵤ,    Nᵤ ≤ Fᵤ.

Itse asiassa i:n myönteinen vastaus yksinään ratkaisee Tᵢ:n ruutujen tilanteen. Kumman tahansa tiedon vaihtaminen kielteisestä myönteiseen voi vain lisätä ratkeavien määrää, kun toinen tarkistettava kohde on sama.

Olkoon P mukautuvan valinnan i,j,k arvo. Jos j = k, kiinteä pari riittää. Kun j ja k ovat eri kohteita, kummassakin tarkastelussa

    P − pFⱼ ≤ pqTᵢ + qNₖ.

Riippumattomana P = pYⱼ + qNₖ. Vastausten Yⱼ ja Nⱼ erotus voi syntyä vain i:n vaikutuspiirissä, sillä toiselle kohteelle j voi käyttää samaa arvontaa. Tällöin P − pFⱼ = pq(Yⱼ−Nⱼ) + qNₖ. Alimman odotusarvon tapauksessa käytetään yläarviota, jossa k saa saman vastauksen kuin i ja j on niistä riippumaton. Tämä jakauma on sallittu. Käytetään yllä määriteltyä B:tä eli ensin maksuton i, sitten maksullinen j. Tästä seuraa

    P ≤ p²Yⱼ + pqB + qNₖ
    P − pFⱼ ≤ pq(B−Nⱼ) + qNₖ.

Nyt B − Nⱼ ≤ Tᵢ, koska eroa laskettaessa j on molemmissa maksullinen ja vain i:n vastaus vaihtuu. Näin saadaan sama arvio. Lopuksi

    P − pFⱼ ≤ q[pYₖ + Nₖ] = q[Fₖ + pNₖ] ≤ (1−p²)Fₖ.

Kun Fⱼ ja Fₖ korvataan parhaalla kiinteällä tuloksella, seuraa väite.

**Esimerkki ja terävyys.** Ensimmäiset 100 asukasta voivat käyttää i:tä ja k:ta. Toiset 100q asukasta vain j:tä. Paras kiinteä pari antaa 100. Jos i on maksuton, tarkista j. Muussa tapauksessa tarkista k. Ensimmäiset saavat aina vastauksen ja toiset todennäköisyydellä p. Tulos 100(1 + pq) on riippumaton hinnastojen yhteisjakaumasta. Asukasmäärä on kokonaisluku jokaisella sovellukseen syötettävällä kokonaisprosentilla. Yleisillä reaalipainoilla esimerkki toimii kaikilla p:n arvoilla.

    id,x,y,people,kind,free
    A,0,0,100,home,
    B,7,0,50,home,
    i,0,1,0,site,unknown
    j,7,1,0,site,unknown
    k,1,0,0,site,unknown

Valitse 2 km, kaksi tarkistusta, 50 % ja keskiarvon ensisijaisuus. Sovellus antaa odotusarvoksi 125 asukasta ja kiinteälle parille 100. Suhdelukua ei pidä tulkita yhdenkään toteutuneen hinnaston parannukseksi.

### Jos riippuvuus olisi tiedossa

**Eri tavoite.** Jos havaintojen yhteisjakauma tunnetaan täsmälleen ja maksimoidaan juuri sen keskiarvo, edellinen kerroin ei päde. Tässäkin hyväksytään vain suoraan tarkistettu tieto. Terävä kerroin on nyt 2−p kaikilla 0 < p ≤ 1. Kun p = 0, kaikki vastaukset tiedetään kielteisiksi ja kiinteä pari riittää. Tämä on tutkimusvertailu. Ohjelma ei pyydä syöttämään tunnettua yhteisjakaumaa.

Tarkastellaan yksittäistä ruutua. Olkoon P todennäköisyys saada ratkaisu puulla i,j,k, jossa j ja k ovat eri kohteita. Merkitään Fᵢⱼ, Fᵢₖ ja Fⱼₖ vastaavia kiinteiden parien todennäköisyyksiä, α = max(p,q), β = min(p,q). Todistetaan

    P ≤ αFᵢⱼ + qFᵢₖ + βFⱼₖ.

Ruutu voi sisältää tarkasteltavasta kolmikosta seuraavat vaihtoehdot. Sen lisäksi sillä voi olla muitakin kenttiä.

- Ei yhtään. P = 0.
- Vain i tai vain j. Kun vain i osuu, Fᵢⱼ = Fᵢₖ = P ja α + q ≥ 1. Kun vain j osuu, P ≤ Fᵢⱼ = Fⱼₖ ja α + β = 1.
- Vain k. Ilman muita vaihtoehtoja P = q ja Fᵢₖ = Fⱼₖ = 1. Jos muitakin on, P ≤ β ja Fᵢₖ = Fⱼₖ = p. Nyt (q + β)p ≥ β. Tämä seuraa tapauksissa p ≤ 1/2 ja p ≥ 1/2 erikseen.
- Mukana i ja ainakin j tai k. Fᵢₖ = P, sillä ensimmäinen myönteinen ratkaisee ruudun aina ja ensimmäisen kielteisen jälkeen tarkistetaan k. Molemmat muut kiinteät parit ratkaisevat tilanteen vähintään todennäköisyydellä p. Näin qP + p ≥ P.
- Sekä j että k ilman i:tä. Kiinteä pari j,k ratkaisee vähintään yhtä paljon kuin P, sillä puu voi tarkistaa ruudulta vain yhden vaihtoehdon ja sen pitää olla myönteinen. Molemmat muut kiinteät parit ratkaisevat osuuden p. Riittää (α + q)p ≥ (1−β)P. Kun p ≤ 1/2, käytä P ≤ 2p. Muulloin käytä P ≤ 1.

Painotettu summa antaa väitteen, koska α + q + β = 2−p.

**Terävyys.** Anna p:n paino ruudulle {i,k} ja q:n paino ruudulle {j,u,v}. Kaikilla viidellä kentällä on yhteinen vastaus, joka on myönteinen todennäköisyydellä p. Kiinteä pari i,k tuottaa p. Mikään kiinteä pari ei tuota enempää, sillä muu pari ratkaisee tilanteita vain myönteisen hinnaston toteutuessa. Puulla i,j,k ensimmäisen ruudun tilanne ratkeaa aina, toisen myönteisen hinnaston tapauksessa. Arvo on p + qp. Myös jakaumilla, joissa jokainen hinnasto on mahdollinen, suhde voi päästä mielivaltaisen lähelle lukua 2−p. Sekoita yhteiseen jakaumaan mielivaltaisen pieni positiivinen osuus riippumatonta jakaumaa. Marginaalit säilyvät. Äärellisen monen odotusarvon maksimi on jatkuva, ja nimittäjä pysyy positiivisena.

[Alkuperäinen suunnitelma](../tests/dependence29-design.md) · [Jatkokysymys](../tests/known29-design.md) · [Tarkistusohjelma](../tests/dependence29.py) · [Tulokset](../tests/results/dependence29.json). Nämä johdot koskevat määriteltyä erityistehtävää. Etusijaa ei ole vahvistettu.

## 27 · Milloin naapurihallin etu säilyy?

Olkoon x asukasruudun keskipiste, b naapurihalli ja a kotikunnan halli. Ero ‖x−a‖²−‖x−b‖² on affiini x:n suhteen. Säteeltään ε olevassa kiekossa eron minimi on keskipisteen arvo vähennettynä luvulla 2ε‖a−b‖. Kun etu keskellä on aidosti positiivinen, kriittinen säde saadaan jakamalla neliöero luvulla 2‖a−b‖. Kahden samassa paikassa olevan hallin välillä ei ole tiukkaa etua. Kiinteän naapurihallin on voitettava jokainen oman kunnan sali, joten otetaan pienin säde kotikunnan saleista. Sen jälkeen otetaan suurin eri naapurisaleista ja asutuista ruuduista. Kahden suunnan raja on pienempi suuntien rajoista. Tulos koskee vähintään yhtä sijoitettavaa asukasta kummassakin suunnassa ja yhdelle ruudulle kiinteänä pysyvää hallia. Se ei takaa koko kiintiötä eikä kerro todellista kulkuaikaa.

## 22 · Kuinka paljon vuosipainon tunteminen voi säästää?

Hakukäänteen lisäkoe koskee kahden vuoden hakemusjakaumien sekoituksia. Yksi vaihto vaihtaa saman vuoden kahden eri avustuslajin myönteisen ja kielteisen päätöksen keskenään. Hakemusmäärät ja kummankin vuoden myönteisten kokonaismäärä säilyvät. Tarkoitus on mitata tulkinnan herkkyyttä. Ohjelma ei väitä, että päätökset olisi merkitty väärin.

### Sallittu painotus ja kaksi erillistä summaa

Merkitään ensimmäisen vuoden lajikohtaisia hakemusmääriä ja myönteisiä päätöksiä luvuilla nᵢ ja uᵢ, toisen vuoden luvuilla mᵢ ja vᵢ. Kaikki nᵢ ja mᵢ ovat positiivisia. N ja M ovat hakemusten kokonaismäärät. Asetetaan pᵢ = nᵢ/N, qᵢ = mᵢ/M, Eᵢ = uᵢ/nᵢ, Lᵢ = vᵢ/mᵢ, U = p·E ja V = q·L. Osuudet ovat välillä 0–1.

Vakiointipaino on (1−λ)p + λq. Etäisyys vuosien keskipainosta on |λ−½| TV(p,q), missä TV on itseisarvoerojen summa jaettuna kahdella. Käyttäjän sallima siirto b osuuksina antaa välin I = [½−h,½+h], jossa h = min(½,b/TV(p,q)). Kun p = q, valitaan h = ½. Mikään sekoitus ei alita lajikohtaista pienempää vuosipainoa. Se täyttää siten myös pääanalyysin suojarajan. Pääanalyysi sallii yleensä muita painoja, joihin tämä tulos ei ulotu.

Vakioitu muutos on (1−λ)X + λY, missä

- X = p·L − U muuttuu vain jälkimmäisen vuoden vaihdoilla.
- Y = V − q·E muuttuu vain ensimmäisen vuoden vaihdoilla.

Oletetaan ensin, että muutos on keskipainolla positiivinen. Tavoite on joko muutos ≤ 0 tai aidosti negatiivinen muutos. Jos keskikohta on negatiivinen, voidaan vaihtaa myönteisten ja kielteisten merkitys. Keskikohdan ollessa täsmälleen nolla lähtösuuntaa ei määritellä.

### Milloin suunnan voi vaihtaa?

Olkoon F(t) suurin mahdollinen q·z ehdoin p·z = t ja 0 ≤ zᵢ ≤ 1. Täytetään lajit alenevassa qᵢ/pᵢ-järjestyksessä. Jos alemman suhteen lajia käytetään, vaikka ylemmässä on tilaa, siirto saman p-massan verran parantaa tavoitetta. Näin saatu F on jatkuva, paloittain lineaarinen ja aidosti kasvava välillä [0,1]. Tarkalleen sama järjestys minimoi p·z:n ehdolla q·z = V ja antaa F⁻¹(V):n. Alkuosan jälkeen jää enintään yksi osin täyttyvä laji. Jäljellä oleva hakemusmäärä on kokonaisluku, koska NU ja MV ovat kokonaislukuja. Kumpikin ääriarvo toteutuu siis myös kokonaisilla päätöksillä.

Pienimmät saavutettavat arvot ovat X* = F⁻¹(V) − U ja Y* = V − F(U). Ne saadaan yhtä aikaa, sillä vuodet ovat erillisiä. Aidon kasvun vuoksi niillä on sama etumerkki. Jos se on negatiivinen, samalla suunnitelmalla voi kääntää suunnan kaikilla vuosipainoilla. Nollalla paras tulos on tasan jokaisella painolla. Positiivisella arvolla edes tasatulos ei onnistu millään vuosipainolla. Tämä kolmijako pätee, kun vaihtojen määrälle ei aseteta erillistä ylärajaa.

### Pienin vaihtomäärä

Ensimmäisenä vuonna myönteisiä päätöksiä siirretään pienimmästä mahdollisesta qᵢ/pᵢ-suhteesta suurimpaan. Toisena vuonna poistetaan ensin suurimman pᵢ/qᵢ-suhteen myönteisiä ja täytetään pienintä suhdetta. Kummassakin vuodessa r vaihdon hyöty on enintään r parhaan vapaan paikan ja r edullisimman luovutuksen yhteinen hyöty. Ahne järjestys saavuttaa sen, kunnes hyöty loppuu. Tasasuhteiden välillä ei tarvita vaihtoja.

Merkitään jäljelle jääviä arvoja X(j) ja Y(k−j), kun enintään k hyödyllistä vaihtoa jaetaan vuosille ja j niistä tehdään jälkimmäisenä vuonna. Molemmat jaksot alenevat oman vaihtomääränsä kasvaessa, ja peräkkäisten vaihtojen hyödyt pienenevät tai pysyvät samoina. Jokaisella painolla j:n funktio

**fⱼ(λ) = (1−λ)X(j) + λY(k−j)**

on siis diskreetisti konveksi. Sallittuja ovat ne j, joilla kummankin vuoden hyödyllinen kapasiteetti riittää. Enemmän kapasiteettia kuin tarvitaan ei ole pakko käyttää. Kiinteälle painolle minimoidaan f. Jonkin painon toteutumiseen riittää välin päätepisteistä edullisempi. Yhden kaikille sopivan suunnitelman on minimoitava kahden päätepistearvon maksimi. Sekin on diskreetisti konveksi, sillä j:n suhteen lineaarisesti jatkettujen konveksien funktioiden maksimi on konveksi. Jokainen minimi löytyy puolittamalla. Myös pienin riittävä k löytyy puolittamalla, sillä lisävaihto ei heikennä parasta saavutettavaa tulosta.

### Yhden vaihdon raja ja sen saavuttaminen

Olkoon K pienin määrä, jolla **yksi suunnitelma** riittää koko välille. Olkoon H pienin budjetti, jolla **jokaiselle painolle** löytyy sopiva, painon selvittyä valittava suunnitelma. Jos ratkaisu on mahdollinen, niin

**H ≤ K ≤ H + 1.**

Ensimmäinen epäyhtälö seuraa valinnanvapaudesta. Toista varten otetaan k = H ja oletetaan, ettei mikään k vaihdon jako yksin riitä. Suorien fⱼ kulmakertoimet Y(k−j)−X(j) kasvavat j:n mukana. Vasemmassa päässä täytyy onnistua jonkin positiivisen kulmakertoimen suoran, oikeassa jonkin negatiivisen. Muuten yksi suunnitelma kattaisi jo koko välin.

Valitaan viimeinen negatiivisen kulmakertoimen indeksi j ja seuraava indeksi j+1. Ne leikkaavat kohdassa λ₀ = a/(a+d), missä a = X(j)−X(j+1) ja d = Y(k−j−1)−Y(k−j) ovat positiivisia. Leikkauskohdassa ne ovat yhtä hyviä ja diskreetin konveksisuuden vuoksi parhaita kaikista jaoista. Kohta on välin sisällä. Jos se olisi vasemmassa päässä tai siitä vasemmalle, fⱼ olisi jo vasemmassa päässä enintään fⱼ₊₁ ja konveksisuuden vuoksi enintään jokainen sitä seuraava suora. Se onnistuisi siis vasemmassa päässä ja laskevana kaikkialla, mikä on ristiriita. Oikeassa päässä käytetään symmetristä perustelua suoralle fⱼ₊₁.

Koska jokin jako onnistuu myös leikkauskohdassa, molemmat vierekkäiset jaot onnistuvat siinä. Jako j kattaa loppuvälin ja jako j+1 alkuvälin. Yhdistämällä j+1 jälkimmäisen vuoden vaihtoa ja k−j ensimmäisen vuoden vaihtoa saadaan yksi enintään k+1 vaihdon suunnitelma, joka on kaikkialla vähintään yhtä hyvä kuin kumpikin erikseen. Todistus säilyttää myös aidon epäyhtälön. Siksi riittää tarkistaa ennakkotiedon mahdollinen hyöty budjetilla K−1, kun K > 0.

Raja saavutetaan kahdella lajilla. Ensimmäisenä vuonna A:ssa on 0 myönteistä 1 hakemuksesta ja B:ssä 1 kolmesta. Toisena vuonna vastaavat määrät ovat 0 kahdesta ja 1 kahdesta. Koko painovälillä yksi jälkimmäisen vuoden vaihto antaa päätepisteissä −25/2 ja 25/3 prosenttiyksikköä. Yksi ensimmäisen vuoden vaihto antaa 25/2 ja −25. Nollakohdat ovat 3/5 ja 1/3, joten jokaiselle painolle voidaan valita aidosti negatiivinen tulos yhdellä vaihdolla. Yhteinen suunnitelma vaatii kaksi. Helsingin vuosien 2023–2024 esimerkissä vastaavat määrät ovat 35 ja 36.

### Toteutuksen rajat

Lajit järjestetään kerran ja samansuuruiset hyödyt käsitellään erissä. Kun lajeja on s ja hyödyllisiä vaihtoja yhteensä enintään B, laskenta tarvitsee O(s log(s+1) + log²(B+2) log(s+1)) aritmeettista operaatiota ja O(s) lisätilaa. Etumerkit ja tasatilanteet tarkistetaan kokonaisluvuilla yhteisen nimittäjän avulla. Luvun bittipituus kasvattaa yhden operaation hintaa. Vaihtoehdot voi tarkistaa palautetuista päätösmääristä. Tulokset koskevat kahden vuoden sekoitusta, kahta päätösluokkaa ja yhdenhintaista vaihtoa.

## 30 · Miten tuntikirjauksen epävarmuus rajaa parhaan kohdistuksen?

Kahden sarjan tuntimäärät skaalataan kumpikin sataan. Merkitään jakaumia U ja V. Jokaisesta alkuperäisestä tunnista saa siirtää osuuden f välillä 0–1 enintään yhden tunnin päähän. Massa voi jakautua useaan osaan. Vastaanotettua massaa ei siirretä uudestaan. Sarjat voivat muuttua toisistaan riippumatta. Aika on joko peräkkäisten tuntien jana tai täyden vuorokauden rengas. Kohdistuksessa sallitaan enintään w tunnin etäisyys. Jokaisen kirjausvaihtoehdon jälkeen kohdistus optimoidaan uudelleen.

### Suurin mahdollinen kohdistus

Jaetaan kummankin sarjan jokainen tunti paikallaan pysyvään osaan (1−f) ja tarvittaessa liikkuvaan osaan f. Merkitään osan liikkumavaraa luvulla 0 tai 1. Kaksi osaa voidaan yhdistää täsmälleen silloin, kun niiden alkuperäinen etäisyys on enintään w lisättynä kummankin liikkumavaralla. Välttämättömyys seuraa kolmioepäyhtälöstä. Ehdon riittävyys nähdään siirtämällä osia toisiaan kohti lyhintä reittiä vain tarvittava määrä. Reitit saavat jakaa tunteja.

Ratkaistaan tämän kaksijakoisen verkon maksimivirtaus. Jokainen sallittu kohdistus voidaan kuvata sen virtaukseksi. Myös jokainen virtaus voidaan toteuttaa jakamalla liikkuvaa massaa reittien kesken ja jättämällä käyttämätön osa paikalleen. Siksi tulos antaa saavutettavan ylärajan.

### Pienin mahdollinen kohdistus

Joukon S suljettu r-naapurusto Nᵣ(S) sisältää kaikki tunnit enintään etäisyydellä r joukosta. Eᵣ(S) sisältää ne tunnit, joiden koko r-naapurusto kuuluu joukkoon S. Naapurustoa rajataan havaittujen tuntien mukaan. Merkintä U(S) tarkoittaa S:n tuntien yhteismäärää.

Kiinteille siirretyille sarjoille U′ ja V′ paras kohdistus on maksimivirtaus–minimileikkauslauseen nojalla

**100 − maxₛ [U′(S) − V′(N_w(S))].**

Joukko S valitaan vertailupuolen tunneista. Äärettömän kapasiteetin kohdistuskaaret pakottavat kaikki näiden tuntien naapurit samalle puolelle leikkausta. Rajalle jäävät lähteestä S:n ulkopuolelle menevä määrä sekä naapuruston kapasiteetti nieluun. Näin saadaan kaava. Myös tyhjä joukko on sallittu.

Pienintä parasta kohdistusta varten maksimoidaan puute sekä siirtojen että joukon suhteen. Maksimien järjestys voidaan vaihtaa. Kiinteällä S:llä viedään mahdollisimman paljon U:ta joukkoon S ja mahdollisimman paljon V:tä ulos joukosta T = N_w(S). Sarjojen riippumattomuus tekee molemmat valinnat samanaikaisesti mahdollisiksi. Puutteen suurin arvo kyseisellä joukolla on

**(1−f)[U(S)−V(T)] + f[U(N₁(S))−V(E₁(T))].**

Valitun joukon avulla saadaan myös molemmat tuntijakaumat, joilla ääriarvo toteutuu. Niihin sovellettu tavallinen paras kohdistus tuottaa saman rajan.

### Kaikkien osajoukkojen läpikäynti voidaan välttää

Kun w ≥ 1, asetetaan G = S:n komplementti ja H = E_w(G), joka on T:n komplementti. Koska kummankin sarjan summa on 100, sama puute on

**(1−f)[V(H)−U(G)] + f[V(N₁(H))−U(E₁(G))].**

G muodostuu valitsemattomien tuntien väleistä. Kutakin väliä lyhennetään w tuntia kummastakin päästä, jossa vieressä on valittu tunti. Jäljelle jää sen osuus H:sta. Aikasarjan reunasta, jossa ei ole viereistä tuntia, ei lyhennetä. Laajentaminen yhdellä pysyy saman välin sisällä, koska w ≥ 1. Tyhjän osan laajennus on tyhjä. Myös E₁(G) saadaan väleittäin. Näin kukin väli tuottaa oman summattavan arvonsa.

Etukäteen lasketuilla kertymillä yhden välin arvo saadaan vakioajassa. Janalla lasketaan paras summa kuhunkin seuraavaksi valittuun tuntiin käymällä kaikki edelliset valitut tunnit läpi. Sarjan molemmissa päissä käytetään apupisteitä, jotka eivät lyhennä reunaväliä. Renkaalla kiinnitetään ensin pienin valittu tunti ja palataan siihen yhden kierroksen lopussa. Tyhjä S antaa nollan. Kun tunteja on n, leikkauksen haku vie janalla O(n²) ja renkaalla O(n³) aikaa.

Kun w = 0, merkitään sᵢ = 1, jos i on joukossa S, ja muuten 0. Tunnin i osuus on

**(1−f)(Uᵢ−Vᵢ)sᵢ + f[Uᵢ max(sᵢ₋₁,sᵢ,sᵢ₊₁) − Vᵢ min(sᵢ₋₁,sᵢ,sᵢ₊₁)].**

Viimeiset kaksi valintaa riittävät tilaksi. Uusi valinta määrää keskimmäisen tunnin arvon. Janan reunassa toistetaan reunatunti. Renkaalla kokeillaan neljä alkutilaa ja suljetaan kierros. Neljän tilan laskenta vie O(n) aikaa.

### Mitä 95 prosentin raja kertoo?

Kun f kasvaa, aiemmin sallitut siirrot pysyvät sallittuina. Alaraja ei siis nouse. Ohjelma etsii puolittamalla suurimman osuuden, jolla kaikissa sallituissa kirjauksissa vähintään 95 prosenttia kohdistuu. Tarkkuus on 0,01 prosenttiyksikköä ja liukulukujen vertailuvara 10⁻⁹. Jos alkuperäinen kohdistus jää tavoitteesta, osuutta ei ilmoiteta. Auroransillan esimerkissä kahden tunnin aikaikkunalla ja ilman vuorokauden ylitystä raja on 5,24 %. Tämä on mallin sietoraja. Se ei ole arvio laskurin virheosuudesta tai luottamusväli.
