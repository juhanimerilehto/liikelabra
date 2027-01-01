# Liikelabra 1.0 · kolmas koesarja

Suunnitelma kirjattu paikallisesti 29.12.2026 kahden edellisen sarjan jälkeen. Ei ulkoista ennakkorekisteröintiä. Aiemmat tulokset tunnetaan ja säilytetään. Tämä on tutkiva sarja. Vertaa myös aiemmin epäedullista yksinkertaista vaihtoehtoa tai parempaa vertailumallia ja raportoi jokainen alkuperäinen kriteeri. Ohjelmaan lisättävät valinnat ovat erillisiä. Alkuperäisten sarjojen oletuksia ei muuteta takautuvasti.

## 25 · tauon tiedollinen lisäarvo

Käyttötilanteessa seuralle on hyödyllistä tietää, onko tauon huomioimisesta toistuvaa etua. Lisää varovainen valinta. Vertaa aikajärjestyksessä taukomallia parhaaseen yksinkertaiseen malliin aiempien harjoitusten itseisarvovirheillä. Arvioi eron vaihtelu peräkkäisillä neljän harjoituksen lohkoilla. Valitse yksi kerroin kehityssarjassa ja testaa toisilla siemenillä. Aikaisempi testi käytti ainoastaan pienintä keskivirhettä.
 
- Kehityssarja 40 simulaatiota / tapaus, satunnaisluvut 850250 alkaen. Kertoimet 0, 0.5, 1, 1.5 ja 2. Pisteytä viiden tapauksen keskimääräinen osuus oikeita valintoja (tauko mukaan, käänteinen tai vaihtuva jäsenmäärä mukaan, verrokki ilman taukoa tai pelkkä kausi). Tasatilanteessa pienempi kerroin. Tämä on simulaation diagnostiikkaa, ei tilastollinen merkitsevyystesti.
- Testaa samalla viidellä tilanteella 120 kertaa, siemenet 950250 alkaen. Pidä myös erillinen 60 simulaation lievempi taukovaikutus (kerroin 0,09) ja kahden lamaannuttavan lomakauden testi ilman suoraa taukovaikutusta. Raportoi virhe seuraavalla testijaksolla. Tavoite on enintään 10 % taukovalintoja nollavaikutuksessa, vähintään 80 % vahvassa taukovasteessa ja enintään 0,25 prosenttiyksikön huononnus alkuperäiseen virheeseen.
- Tallenna valintaperuste sekä kolmen mallin virheet ja näytä ne käytössä. Huomioi puuttuva näyttö todellisesta harjoitusryhmästä.

## 39 · harjoiteltu leimaehdokkaiden järjestys

Yksittäisellä pitkällä välillä voi olla suuri luontainen vaihtelu. Kahdella vastakkaisella poikkeamalla voi myös olla yhteinen kellonsiirto. Kokeile näiden hypoteesien erottelua kevyellä harjoitetulla puumallilla.

- Sovita järjestyspisteitä vain synteettisillä siirroilla. Älä käytä nimeä, tunnusta, rastinumeroa tai ohjelman siementä mallipiirteenä. Aikojen ja hajontojen lisäksi käytä parin muutosarviota, jäljelle jäävää virhettä, poikkeaman suuntaa ja pysähdysvaihtoehtoa. Samoja laskentapiirteitä käytetään selaimessa ja koulutuksessa. Yksi väli kelpaa enintään yhteen poikkeamaan. Käyttäjä saa myös alkuperäisten sääntöjen vertailun.
- Opeta itsenäisesti muodostetuilla, vaihtelevan pituisilla satunnaisradoilla. Kuopion neljän rataprofiilin yksittäisiä aikoja, mediaaneja ja testisarjoja ei saa käyttää opettamiseen tai päätösrajan valintaan. Harjoittele molempiin suuntiin siirrettyjä leimauksia, pysähdyksiä, hitaita osuuksia ja tavallisia suorituksia. Vältä keinotekoisia tunnisteita, kuten siirron tunnistamista pyöristyksestä. Tulkitse pisteet määrätyn generaattorin tuottamaksi järjestykseksi. Ne eivät ole todellisten kilpailuvirheiden todennäköisyyksiä.
- Kehityssarjan siemenalue 830000–839999. Valitse päätösraja ennen testiajoa erillisellä satunnaisratojen sarjalla. Tavoittele vähintään vastamerkkisäännön herkkyyttä. Tasatilanteessa suosi pienempää väärien hälytysten määrää. Tarkista koodin puumallin pisteet rinnakkaislaskennalla.
- Testaa 40 aineistolla jokaista 4 × 2 Kuopion profiili- ja kohinayhdistelmää kohti, siemenet 930000 alkaen. Aiempi ehto (vähintään 20 % vähemmän vääriä hälytyksiä ja herkkyys saa laskea enintään 2 prosenttiyksikköä). Raportoi myös F1 ja positiivisten löydösten osuus. Jos vastamerkkisäännöllä on nolla väärää hälytystä, suoraa parannusta ei voi näyttää.
- Siirrettävyyskokeessa käytä erikseen vain pysähdyksiä ja toisessa sarjassa havaintojakson sisällä kasvavaa vauhtieroa ja kahden hitaamman peräkkäisen välin yhdistelmää. Jälkitarkistus todellisten aikojen pohjalta on sallittu ainoastaan yhdistelminä ilman henkilötunnisteita. Alkuperäiset lokit tarvitaan ennen leimaustulkintaa. Valintaa ei käytetä automaattisiin korjauksiin.

## 40 · mittausepävarmuus ja jaksot

- Kokeile erona suoraan peräkkäisten rajanylitysten laskemiseen yhtenäisen poikkeamajakson sovitusta. Päätä jakson kustannus kohinaan suhteutettuna. Laske myös arvioitu ajoituksen hajonta. Havaintojen puuttumista ei täytetä. Tarkista lyhyillä sarjoilla täyshaulla, että valittu joukko maksimoi määritellyn tavoitteen.
- Käytä ulkoista aikaa, tunnettua kellokorjausta ja 5 % puuttuvia havaintoja. Ensisijainen hajonta arvioidaan liike-eroista. Toisena kokeena käytä tiedettyä laitekohinaa. Pidä alkuperäiset 100 ms tarkistusraja ja vähintään kaksi peräkkäistä havaintoa. Pisteoletus on riippumaton likimain normaalinen virhe. Varsinaisen mittauksen riippuvuutta, yhteistä väärää ajanhetkeä tai erilaisia henkilöiden hajontoja ei ratkaista tällä oletuksella.
- 100 ohjelmaa / tapaus eri siemenillä 940000 alkaen. Ryhmän leveys 3, 8 tai 12, viive 180 ms, sekä kahdeksan 100 ms:n viive ja nollaverrokki. Kohinatasot 18, 40 ja 70 ms. Lisätestit positiivisesti korreloivalla kohinalla ja ±60 ms kellovirheellä. Tavoite on F1 ≥ 0,80 ja enintään yksi ylimääräinen jakso jokaisessa ohjelmassa. Vertaa alkuperäiseen sääntöön. Simulaatio ei validoi todellisen luisteluryhmän suoritusta.

## Käyttöliittymä ja rajapinnat

Lisää kokeelliset tilat erillisinä asetuksina. Näytä sekä löydökset että rajoitteet. Valinnaisen harjoitetun mallin on kuljettava mukana myös yksittäisessä ohjelmistossa. Aiemmasta käyttöliittymäversiosta poiketen lisää työn tallenteeseen eroteltu aineistotyyppi, esimerkin tunniste tai käyttäjän itse antama lyhyt nimi. Älä tallenna ladattujen tiedostojen nimiä tai polkuja automaattisesti.
