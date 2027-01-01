# Liikelabra · Menetelmät ja esimerkit

[Alkuun](../README.md) · [English](plans.md) · [Hakupäiväkirja](../research/searches.json)

Korteissa erotetaan tunnettu tausta, oma toteutus ja vertailutulos. Maailmanlaajuista ensisijaisuutta ei väitetä. Tarkistusluvut lasketaan mukana tulevista tiedostoista ja asetuksista. Koetulokset voivat koskea laajempia vertailuaineistoja.

## 21 · Tukilovi

**Keihin avustusleikkaus kasautuu?** Avustusten valmistelija voi verrata saman säästötavoitteen seurauksia ennen päätöstä.

[Avaa sovellus](../tyokalut/21-tukilovi.html) · [Laskenta](../src/methods/21.js)

Täsmällinen erikoisratkaisu kahden tukilajin päätökseen. Porras koskee lajien jakoa. Saajakohtaista senttipyöristystä ei mallinneta. Tarkastelu kattaa tiedoston avustukset. Saajan koko talous, muu rahoitus ja lakisääteiset rajat puuttuvat.

### Kokeile ja tarkista

**Perusesimerkki** · [21.csv](../examples/21.csv) · 607 riviä

Helsinki 2025. Liikunnan 607 myönteistä saaja–laji-yhdistelmää, yhteensä 8 009 953 euroa. Laitosavustus on rajattu pois.

Asetuksina oletusasetukset. Tarkistusluvut · Enimmillään **122 saajaa** · Vähimmillään **0** · Tasaleikkauksella **0**

Lisätaulukot · Kaksi mahdollista jakoa

**Helsinki 2024 · sentit** · [21-extra.csv](../examples/21-extra.csv) · 645 riviä

Helsingin liikunta-avustusten 645 myönteistä saaja–laji-yhdistelmää. Jako sentin tarkkuudella.

Asetuksina `grid=1`. Tarkistusluvut · Enimmillään **135 saajaa** · Vähimmillään **0** · Tasaleikkauksella **0**

Lisätaulukot · Kaksi mahdollista jakoa

### Omat tiedot

Anna pysyvä saajakoodi, avustuslaji ja positiivinen euromäärä. Saman saajan rivit yhdistetään. Lajeja saa olla enintään 24. Porrasjaossa summien pitää olla sentteinä esitettävissä. Rivejä voi olla enintään 3 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `org` | Saajatunnus | teksti | kyllä | ei |
| `stream` | Avustuslaji | teksti | kyllä | ei |
| `amount` | Myönnetty summa | > 0 | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `cut` | Kokonaisleikkaus | 1…35 % | 1 | 10 |
| `loss` | Suuren menetyksen raja | 5…90 % | 5 | 20 |
| `grid` | Jaon tarkkuus | 0 = Jatkuva, 1 = 0,01 €, 2 = 1 €, 3 = 100 €, 4 = 1 000 € | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Leikkaus jaetaan enintään kahteen avustuslajiin. Lajin sisällä sama prosentti koskee kaikkia. Laskenta käy läpi kohdat, joissa saajan menetys saavuttaa rajan, sekä niiden välit.

**Tunnettu tausta**  
Tukien hajautuminen on tuttu tutkimuskohde. Amaldin, Pfetschin ja Trotterin MaxFS-tehtävässä etsitään yhtä aikaa toteutuvia epäyhtälöitä. Tässä kiinteän lajiparin leikkaus jättää yhden vapaan muuttujan.

**Tämän toteutuksen ratkaisu**  
Ratkaise samalle säästölle molemmat ääriarvot ja pisin jaon väli, jolla enimmäismäärä säilyy. Sentti- ja europortaissa rajakohdat lasketaan kokonaisluvuilla. Taulukosta saa konkreettiset jaot kummallekin ääriarvolle.

**Koetulos**  
Helsingissä 2025 kymmenen prosentin leikkaus koskisi vähintään viidenneksen menetyksenä enintään 122 saajaa senttijaolla ja 121 saajaa tuhannen euron jaolla. Laskenta täsmäsi 10 034 vaihtoehtoon 159 pienessä kokeessa.

**Tarkista myös**  
Tarkista myös toteutuva säästösumma. Porras pyöristää sitä, joten saajamäärän muutos voi johtua kahdesta asiasta. Helsingin kolme vuotta eivät osoita, että sama vaikutus toistuisi muissa kunnissa.

### Aineistojen alkuperä

- [Helsingin kaupunki · Avustukset](https://avoindata.suomi.fi/data/fi/dataset/helsingin-kaupungin-avustukset) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [The Impact of Revenue Diversification on Nonprofit Financial Health: A Meta-analysis](https://journals.sagepub.com/doi/full/10.1177/0899764018807080)
- [Understanding the interactions among revenue categories using elasticity measures—Evidence from a longitudinal sample of non-profit sport clubs in Germany](https://www.sciencedirect.com/science/article/pii/S1441352311000957)
- [Stress Scenario Selection by Empirical Likelihood](https://www.financialresearch.gov/working-papers/2013/04/09/stress-scenario-selection-by-empirical-likelihood/)
- [On the Maximum Feasible Subsystem Problem, IISs and IIS-hypergraphs](https://www2.mathematik.tu-darmstadt.de/~pfetsch/Publications/maxfs.pdf)

## 22 · Hakukäänne

**Voiko hakemusten jakauma kääntää vertailun?** Seuratuen arvioija näkee, riippuuko myönteisten päätösten osuuden muutos siitä, millaisia hakemuksia tuli.

[Avaa sovellus](../tyokalut/22-hakukaanne.html) · [Laskenta](../src/methods/22.js)

Tarkka erityistulos kahden vuoden luokitusvaihdoille. Jälkikäteen valittavan vaihtotavan hyöty on rajattu yhteen vaihtoon, kun verrataan pahinta sallittua vuosipainoa ja kaikille yhteistä korjausta. Yksi vaihto muuttaa kahden saman vuoden hakemuksen luokitusta eri lajeissa. Tämä on herkkyyskoe. Se ei havaitse virheitä eikä arvioi päätösten oikeudenmukaisuutta. Positiivinen summa tulkitaan myönnöksi. Sama hakija voi toistua.

### Kokeile ja tarkista

**Perusesimerkki** · [22.csv](../examples/22.csv) · 4 riviä

Helsinki 2023 ja 2025. Neljä yhteistä liikunta-avustuslajia, joissa on kumpanakin vuonna vähintään kymmenen riviä.

Asetuksina oletusasetukset. Tarkistusluvut · Vakioitu muutos **1,51 pp** · Raaka muutos **0,8 pp** · Siirto nollaan **Ei onnistu**

Lisätaulukot · Päätösten vaihdot · Vaihtoesimerkit · Kun vuosipaino tunnetaan

**Viisi tukilajia** · [22-extra.csv](../examples/22-extra.csv) · 5 riviä

Helsingin vuosien 2024 ja 2025 yhteiset liikunta-avustuslajit, joista kummaltakin vuodelta vähintään kymmenen riviä.

Asetuksina oletusasetukset. Tarkistusluvut · Vakioitu muutos **1,66 pp** · Raaka muutos **1,6 pp** · Siirto nollaan **Ei onnistu**

Lisätaulukot · Päätösten vaihdot · Vaihtoesimerkit · Kun vuosipaino tunnetaan

**Helsinki · luokitusvaihdot** · [22-swaps.csv](../examples/22-swaps.csv) · 5 riviä

Helsingin liikunta-avustukset 2023 ja 2024. Vähintään kymmenen riviä kumpanakin vuonna. Lisätulokset näyttävät, kuinka monta kuvitteellista päätösluokkien vaihtoa muuttaisi suunnan.

Asetuksina `budget=15`. Tarkistusluvut · Vakioitu muutos **2,02 pp** · Raaka muutos **−0,57 pp** · Siirto nollaan **Ei onnistu**

Lisätaulukot · Päätösten vaihdot · Vaihtoesimerkit · Kun vuosipaino tunnetaan

### Omat tiedot

Yksi rivi kutakin molempina vuosina mukana ollutta lajia kohti. Anna hakemusten ja myönteisten päätösten lukumäärät samoilla rajauksilla. Rivejä voi olla enintään 300.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `stream` | Avustuslaji | teksti | kyllä | ei |
| `early_n` | Alun hakemukset | 1, 2, 3… | kyllä | ei |
| `early_yes` | Alun myönteiset | 0, 1, 2… | kyllä | ei |
| `late_n` | Lopun hakemukset | 1, 2, 3… | kyllä | ei |
| `late_yes` | Lopun myönteiset | 0, 1, 2… | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `budget` | Siirrettävä osuus enintään | 0…100 % | 1 | 15 |
| `protect` | Säilytä yhteisestä osuudesta | 0…100 % | 5 | 50 |

### Menetelmä ja näyttö

**Laskenta**  
Laske muutos lajeittain ja anna kummallekin vuodelle sama keskimääräinen lajijakauma. Siirrä sallittu paino pienimmän tai suurimman muutoksen suuntaan ja säilytä valittu osuus kummankin vuoden yhteisestä pohjasta.

**Tunnettu tausta**  
Vakiointi ja Simpsonin paradoksi kuvaavat ryhmäjakauman vaikutusta kokonaislukuun. Rajoitetun kokonaisvaihteluetäisyyden ääriarvot tunnetaan myös optimoinnissa.

**Tämän toteutuksen ratkaisu**  
Suojaa osa lajien painosta ja laske, paljonko painoa pitäisi siirtää tasatulokseen. Lisäkokeessa hakemusmäärät ja myöntöjen vuosisummat säilyvät. Kuinka monta myönteisen ja kielteisen kirjauksen vaihtoa tarvitaan, jos samaa korjausta vaaditaan kaikilla vuosipainoilla? Jos paino on ensin tiedossa, sama määrä tai yksi vaihto vähemmän riittää pahimmassakin tapauksessa.

**Koetulos**  
Helsingissä 2023–2024 suunta vaihtui 17 vaihdolla jollakin vuosipainolla, 29 vaihdolla keskellä ja 36 vaihdolla kaikilla vuosipainoilla. Kun paino tiedettiin, 35 riitti pahimmillaan. Kahdessa muussa vuosiparissa suunta säilyi. Vaihtoehdot tarkistettiin 12 252 vertailussa, joissa lähtötilanteella oli suunta.

**Tarkista myös**  
Valitse Helsinki · luokitusvaihdot ja avaa Päätösten vaihdot. Etsi viimeisestä esimerkistä äärijakauma. Vaihda siirtoraja yhteen prosenttiin. Tarkista taulukosta erikseen tasatulos ja suunnan vaihtuminen. Päätaulukko sallii muitakin painoja kuin vuosijakaumien sekoitukset.

### Aineistojen alkuperä

- [Helsingin kaupunki · Avustukset](https://avoindata.suomi.fi/data/fi/dataset/helsingin-kaupungin-avustukset) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Extremum Problems with Total Variation Distance and their Applications](https://arxiv.org/abs/1301.4763)
- [Resolution of Simpson’s paradox via the common cause principle](https://papers.neurips.cc/paper_files/paper/2025/file/3f66d5cdbe032bb750f2dc523357b7a5-Paper-Conference.pdf)
- [Sensitivity Analysis for Binary Outcome Misclassification in Randomization Tests via Integer Programming](https://arxiv.org/abs/2201.03111)
- [The quantification of Simpson’s paradox and other contributions to contingency table theory](https://doi.org/10.1371/journal.pone.0262502)
- [Adjustability in robust linear optimization](https://doi.org/10.1007/s10107-023-02049-w)
- [Hypothesis Testing and the Neyman-Pearson Lemma](https://stat210a.berkeley.edu/fall-2025/reader/hypothesis-testing.html)

## 23 · Roolivara

**Mihin tehtävään tarvitaan varahenkilö?** Tapahtumavastaava voi valita yhden lisäkoulutuksen, joka auttaa useassa poissaolotilanteessa.

[Avaa sovellus](../tyokalut/23-roolivara.html) · [Laskenta](../src/methods/23.js)

Oma osaamistarpeen pisteytys ja tarkistettava työnjako. Taustalla oleva paritusperiaate on tunnettu. Jokainen voi hoitaa yhden samanaikaisen tehtävän. Taito, suostumus ja pätevyys on varmistettava tapahtumassa.

### Kokeile ja tarkista

**Perusesimerkki** · [23.csv](../examples/23.csv) · 24 riviä

Simuloitu tapahtuma, jossa on 12 vapaaehtoista, 7 tehtävätyyppiä ja 10 samanaikaista paikkaa.

Asetuksina oletusasetukset. Tarkistusluvut · Vajaaksi jää **5 / 12** · Lisätaidolla korjautuu **5** · Pahin vajaus jälkeen **0**

Lisätaulukot · Vajaus poissaoloittain · Työnjako

**Kaksi poissaoloa** · [23-extra.csv](../examples/23-extra.csv) · 21 riviä

Kuvitteellinen tapahtuma, jossa on 11 vapaaehtoista, kuusi tehtävätyyppiä ja kahdeksan paikkaa.

Asetuksina `absent=2`. Tarkistusluvut · Vajaaksi jää **21 / 55** · Lisätaidolla korjautuu **16** · Pahin vajaus jälkeen **1**

Lisätaulukot · Vajaus poissaoloittain · Työnjako

### Omat tiedot

Yksi rivi henkilö–tehtävä-paria kohti. Toista sama paikkatarve kaikilla tehtävän riveillä. Käytä nimien sijaan koodeja. Rivejä voi olla enintään 800.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `person` | Vapaaehtoisen koodi | teksti | kyllä | ei |
| `role` | Tehtävä | teksti | kyllä | ei |
| `need` | Tarve yhteensä | 1, 2, 3… | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `absent` | Poissa samanaikaisesti | 1…2 | 1 | 1 |

### Menetelmä ja näyttö

**Laskenta**  
Kokeile jokaista yhden tai kahden henkilön poissaoloa. Täytä mahdollisimman moni paikka ja jäljitä sekä vapaat ihmiset että avoimet paikat tehtävävaihtojen ketjuissa.

**Tunnettu tausta**  
Tassan algoritmi löytää maksimaalisen kokoiseen paritukseen kelpaavat olemassa olevat yhteydet. Henkilöstön moniosaamista on tutkittu myös poissaolojen varalta.

**Tämän toteutuksen ratkaisu**  
Yhdestä parituksesta poissaoloa kohti voidaan löytää kaikki lisäpätevyydet, jotka kasvattaisivat täyttöä. Yhdistä niiden pisteet eri poissaoloista, aseta pahin vajaus etusijalle ja näytä toteuttava työnjako.

**Koetulos**  
170 pienessä poissaolokokeessa tarkistettiin 3 464 työnjakoriviä. Malli löysi parantavan lisäpätevyyden 146 kokeessa. Todellisen tapahtuman osallistujalistaa tai koulutuksen vaikutusta ei mitattu.

**Tarkista myös**  
Kokeile yhden ja kahden henkilön poissaoloa. Vertaa avoimia tehtäviä ennen lisäkoulutusta ja sen jälkeen. Varmista järjestäjältä, ovatko työnvaihdot ja tehtävien ehdot realistisia.

### Aineistojen alkuperä

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0

### Valikoidut vertailut

- [An Investigation of the Recoverable Robust Assignment Problem](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.IPEC.2021.19)
- [Calibrating cross-training to meet demand mix variation and employee absence](https://www.sciencedirect.com/science/article/abs/pii/S0377221715006700)
- [Finding All Allowed Edges in a Bipartite Graph](https://arxiv.org/abs/1107.4711)

## 24 · Vuorojousto

**Kestääkö vakiovuoro yhden peruutuksen?** Valmentaja saa viikoittaisen harjoitusajan ja varasuunnitelman yhden vuoron peruuntumisen varalle.

[Avaa sovellus](../tyokalut/24-vuorojousto.html) · [Laskenta](../src/methods/24.js)

Kahden viikon rajattu korjaus on tarkka tämän kustannusfunktion puitteissa. Lisäjouston arvo riippuu kalenterista. Vain yksi peruutus ja yksi ryhmä kerrallaan. Tarkista erikseen, voiko varavuoron oikeasti varata.

### Kokeile ja tarkista

**Perusesimerkki** · [24.csv](../examples/24.csv) · 50 riviä

Simuloitu 12 viikon harjoituskausi. Valittavana on yhteensä 50 aloitusaikaa klo 16–20.

Asetuksina oletusasetukset. Tarkistusluvut · Pahin haitta **1 095 pistettä** · Ilman varautumista **1 095** · Varmuuden hinta **0**

**Myös seuraava viikko** · [24-extra.csv](../examples/24-extra.csv) · 24 riviä

Kuvitteellinen kymmenen viikon kausi. Peruutuksen sattuessa myös seuraavan viikon varaus saa muuttua.

Asetuksina `nextWeek=1`. Tarkistusluvut · Pahin haitta **1 020 pistettä** · Ilman varautumista **1 020** · Varmuuden hinta **0**

**Espoonlahti · vesiliikunta** · [24-espoo.csv](../examples/24-espoo.csv) · 56 riviä

Syksyn 2025 keskiviikkoajat klo 9 jälkeen Espoonlahden uimahallista. Kaksi julkaistua viikko-ohjelmaa toistetaan kumpikin neljästi. Harjoitusten ajat ovat suuntaa antavia. Vapaita varauksia ei tunneta.

Asetuksina `preferred=840`, `nextWeek=1`. Tarkistusluvut · Pahin haitta **1 230 pistettä** · Ilman varautumista **1 230** · Varmuuden hinta **0**

### Omat tiedot

Yksi rivi vapaata vuoroa kohti. Anna viikon järjestysnumero sekä aloitus minuutteina keskiyöstä. Jokaisella viikolla tarvitaan 2–8 aikaa. Rivejä voi olla enintään 500.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `week` | Viikko | 1, 2, 3… | kyllä | ei |
| `minute` | Aloitusminuutti | 0–1439 tai TT:MM | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `preferred` | Toiveaika | 0…1 430 minuuttia keskiyöstä | 10 | 1 080 |
| `change` | Aikasiirron paino | 0…4 × | 0,5 | 1,5 |
| `nextWeek` | Myös seuraava viikko saa muuttua | 0 = ei, 1 = kyllä | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Anna pisteitä sekä poikkeamasta toiveaikaan että peräkkäisten viikkojen aikaerosta. Laske peruutusviikon halvin korjaus ja salli halutessasi myös seuraavan viikon vaihto. Valitse suunnitelma, jonka pahin kausihaitta jää pienimmäksi.

**Tunnettu tausta**  
Palautuva optimointi sallii rajatun korjauksen häiriön jälkeen. Samaa periaatetta on käytetty sekä lukujärjestyksissä että muuttuvissa matkaketjuissa.

**Tämän toteutuksen ratkaisu**  
Riittää, että osasuunnitelmasta säilytetään kaksi tai kolme viimeistä aikaa, tavallinen kustannus ja suurin paikallinen lisähaitta. Karsi saman lopun vaihtoehto, jos toinen voittaa sekä perus- että häiriökustannuksessa.

**Koetulos**  
260 simuloidusta kaudesta 47:ssä lisäjousto pienensi pahinta haittaa vähintään 5 %. Espoonlahden kahteen viikko-ohjelmaan perustuvissa 69 asetuksessa lisäviikko ei auttanut yhdessäkään. Varautuminen paransi perusohjelmaa yhdeksässä.

**Tarkista myös**  
Tarkista myös tavallisen viikon lisähaitta. Aikataulujen keskinäinen korvattavuus, matkat ja ryhmän sitoutuminen ratkaisevat, voidaanko varasuunnitelma toteuttaa.

### Aineistojen alkuperä

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [Espoon kaupunki · Espoonlahti Hydrohex 9/2025](https://admin.espoo.fi/sites/default/files/2025-09/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf) · Kellonajat · Times only
- [Espoon kaupunki · Espoonlahti Hydrohex 11/2025](https://admin.espoo.fi/sites/default/files/2025-11/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf) · Kellonajat · Times only

### Valikoidut vertailut

- [Robust university course timetabling problem subject to single and multiple disruptions](https://www.sciencedirect.com/science/article/pii/S037722171930935X)
- [Recoverable robust shortest path problems](https://onlinelibrary.wiley.com/doi/10.1002/net.20487)
- [Recoverable Robust Timetable Information](https://drops.dagstuhl.de/entities/document/10.4230/OASIcs.ATMOS.2013.1)

## 25 · Taukakaiku

**Palaako ryhmä tauon jälkeen?** Ohjaaja näkee, auttaako välipäivien määrä arvioimaan seuraavan kerran osallistumisosuutta tai käyntimäärää.

[Avaa sovellus](../tyokalut/25-taukakaiku.html) · [Laskenta](../src/methods/25.js)

Käytä mallivertailuun ja seuraavan kerran suunnitteluun. Taukomuuttuja ei osoittanut yleistä ennuste-etua. Kirjaustauko voi johtua puuttuvasta tiedosta. Tulos ei osoita tauon syytä eikä sitä, lopettaako yksittäinen jäsen. Aitojen harjoitusryhmien näyttö puuttuu.

### Kokeile ja tarkista

**Perusesimerkki** · [25.csv](../examples/25.csv) · 440 riviä

Simuloitu 45 hengen ryhmä, 440 kalenteripäivää. Harjoitusten aikataulu ja taukojen vaikutus ovat ennalta määriteltyjä.

Asetuksina oletusasetukset. Tarkistusluvut · Valitun virhe **6,6 pp** · Viikonpäivävertailu **8,4 pp** · Seuraava harjoitus **73,2 %**

Lisätaulukot · Mallin valinta · Saman viikonpäivän parit · Seuraavan harjoituksen arvio

**Ryhmä ilman taukovaikutusta** · [25-extra.csv](../examples/25-extra.csv) · 440 riviä

Simuloidussa vertailuryhmässä tauon pituus ei vaikuta käynteihin suoraan. Satunnaisvaihtelu voi silti suosia taukomallia.

Asetuksina `margin=0.5`. Tarkistusluvut · Valitun virhe **7,9 pp** · Viikonpäivävertailu **7,9 pp** · Seuraava harjoitus **68,3 %**

Lisätaulukot · Mallin valinta · Saman viikonpäivän parit · Seuraavan harjoituksen arvio

**Käyntimäärä · Washington, DC** · [25-dc.csv](../examples/25-dc.csv) · 92 riviä

Arboretum Community Center, loka–joulukuu 2019. Tyhjä päivä tarkoittaa puuttuvaa kirjausta. Ryhmäkokoa ei annettu, joten tulos ilmoitetaan käynteinä.

Asetuksina `margin=0.5`. Tarkistusluvut · Valitun virhe **4,2 käyntiä** · Viikonpäivävertailu **5,2 käyntiä** · Seuraava kerta **4,3 käyntiä**

Lisätaulukot · Mallin valinta · Saman viikonpäivän parit · Seuraavan kerran käyntimäärä

### Omat tiedot

Yksi rivi joka päivälle. Pidetty kerta 1 ja osallistujamäärä, suljettu 0 ja 0. Jätä molemmat tyhjiksi tuntemattomalta päivältä. Ryhmäkoko kaikille päiville tuottaa prosentit. Jätä sarake pois käyntimääriä varten. Rivejä voi olla enintään 4 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `day` | Päivä | VVVV-KK-PP | kyllä | ei |
| `open` | Harjoitus pidettiin | 0 / 1 | kyllä | kyllä |
| `members` | Ryhmäkoko | 1, 2, 3… | ei | kyllä |
| `visits` | Osallistujia | 0, 1, 2… | kyllä | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `k` | Vertailukertoja | 3…28 | 1 | 10 |
| `gapWeight` | Välipäivien paino | 0…4 × | 0,25 | 1,5 |
| `next` | Päiviä aineiston lopusta seuraavaan kertaan | 1…35 päivää | 1 | 2 |
| `margin` | Vaadittu etu lohkovirheinä | 0…2 × | 0,5 | 0 |
| `breakDays` | Pitkä tauko parivertailussa | 1…21 päivää | 1 | 4 |

### Menetelmä ja näyttö

**Laskenta**  
Etsi aiemmista harjoituksista samankaltaiset kerrat. Vertailuun vaikuttavat viikonpäivä, tauon pituus, viimeisin osallistumisaste, neljän kerran keskiarvo ja harjoituskertojen etäisyys.

**Tunnettu tausta**  
Liikuntarutiinien katkeamista on tutkittu. Lähinaapurien avulla tehtävä aikasarjaennuste ja sen virheen arviointi löytyvät myös tsfknn-paketista.

**Tämän toteutuksen ratkaisu**  
Harjoituskerta ja kalenteripäivä ovat eri aikamittareita. Vertaa mallia tauon kanssa ja ilman sekä viikonpäivälukuun. Valitse aiemmilla kerroilla ja laske karkea virheväli. Voit vaatia lisähyötyä neljän kerran lohkojen vaihteluun nähden.

**Koetulos**  
Washingtonissa 52 liikuntakeskuksen 1 259 testipäivänä taukomalli voitti molemmat vertailut 16 keskuksessa. Virhe oli keskimäärin 28,90 käyntiä ja ilman taukoa 28,70. Simulaatiossa varovainenkin valinta suosi taukoa 25 kertaa 120:stä ilman suoraa taukovaikutusta.

**Tarkista myös**  
Vertaa pitkän ja lyhyen tauon jälkeisiä saman viikonpäivän kertoja enintään 56 päivän etäisyydellä toisistaan. Simuloiduissa vahvoissa vaikutuksissa suunta löytyi 97 sarjasta 97:stä kumpaankin suuntaan. Washingtonissa kirjausaukot estivät kaikki parit.

### Aineistojen alkuperä

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [District of Columbia · Department of Parks and Recreation · Recreation Center Attendance](https://catalog.data.gov/dataset/recreation-center-attendance) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Can the Easter break induce a long-term break of exercise routines? An analysis of Danish gym data using a regression discontinuity design.](https://pubmed.ncbi.nlm.nih.gov/30765400/)
- [What can machine learning teach us about habit formation? Evidence from exercise and hygiene](https://pmc.ncbi.nlm.nih.gov/articles/PMC10151500/)
- [Time Series Forecasting with KNN in R: the tsfknn Package](https://journal.r-project.org/articles/RJ-2019-004/)
- [Aki Vehtari · Cross-validation FAQ](https://users.aalto.fi/~ave/CV-FAQ.html)
- [Exchangeability in the case-crossover design](https://pmc.ncbi.nlm.nih.gov/articles/PMC4190513/)

## 26 · Kenttäkato

**Entä jos kaksi lähikenttää suljetaan?** Kunta voi tunnistaa kenttäparin, jonka yhtäaikainen remontti vie viimeisen lähivaihtoehdon suurelta alueelta.

[Avaa sovellus](../tyokalut/26-kenttakato.html) · [Laskenta](../src/methods/26.js)

Tarkistettava laskenta huoltotöiden yhteensovittamiseen. Asukkaiden määrät kuvaavat laskennallista saavutettavuutta. Matka on linnuntietä. Kodit voivat sijaita vapaasti omissa kiekoissaan, eri ruudut toisistaan riippumatta. Kuntarajan takaiset paikat, kulkuesteet ja käyttöajat voivat muuttaa tulosta. Työrajan ylittyessä ohjelma näyttää väljemmät rajat.

### Kokeile ja tarkista

**Perusesimerkki** · [26.csv](../examples/26.csv) · 1 572 riviä

Jyväskylä, Laukaa ja Muurame. LIPAS 29.12.2026, 119 pallokenttää. Väestöruudut vuodelta 2025, yhteensä 177 486 asukasta.

Asetuksina oletusasetukset. Tarkistusluvut · Lisämenetys **2 261 asukasta** · Alaraja **1 541** · Yläraja **2 452**

Lisätaulukot · Kokonaismenetys · Tarkistuslista · Yhteinen sijainti

**Espoo · kenttäparit** · [26-extra.csv](../examples/26-extra.csv) · 496 riviä

Espoon pallokentät ja asutut ruudut. Kokeile lähellä toisiaan sijaitsevien kenttien yhdistämistä.

Asetuksina oletusasetukset. Tarkistusluvut · Lisämenetys **1 447 asukasta** · Alaraja **0** · Yläraja **2 663**

Lisätaulukot · Kokonaismenetys · Tarkistuslista · Yhteinen sijainti

### Omat tiedot

Anna yksilöllinen tunnus ja tasokoordinaatit kilometreinä. Asukasruutu on home ja kenttä site. Merkitse 2–500 kentän asukasmääräksi nolla. Rivejä voi olla enintään 12 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `id` | Kohdetunnus | teksti | kyllä | ei |
| `x` | Itä km | km | kyllä | ei |
| `y` | Pohjoinen km | km | kyllä | ei |
| `people` | Asukkaita | 0, 1, 2… | kyllä | ei |
| `kind` | Tyyppi | teksti | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `radius` | Etäisyysraja | 0,5…12 km | 0,5 | 2 |
| `error` | Sijaintiepävarmuus | 0…1,5 km | 0,01 | 0,71 |
| `cluster` | Yhdistä lähekkäiset kentät | 0…400 m | 50 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Vertaa ensin kahden sulun lisämenetystä ruutujen keskeltä. Avaa Yhteinen sijainti. Se tarkistaa, yltävätkö molemmat kentät samaan kotiin ilman kolmatta vaihtoehtoa. Tarkistuslista valitsee 1–3 paria, joiden avulla suurin mahdollinen virhe pienenee tai pysyy samana.

**Tunnettu tausta**  
Usean toimipaikan menetyksiä, ympyröiden peittoa sekä pahimman valintavirheen minimointia on tutkittu aiemmin.

**Tämän toteutuksen ratkaisu**  
Kun kotikiekossa viimeinen pari voi vaihtua, jossakin kohdassa vaihtoehtoja on muu määrä kuin kaksi. Tämän ominaisuuden avulla voi rajata kaikkien tarkistuslistojen valintavirheen samassa kartassa. Kahden listan vertailu riittää kussakin koossa.

**Koetulos**  
Kahden kilometrin kokeessa 16 kaupungissa tarkistettiin 54 645 kenttäparia. Yhteinen sijainti sulki pois 6 862 alun perin mahdollisesta 9 190 ruudun ja parin yhdistelmästä. Yhden parin suurin mahdollinen valintavirhe pieneni vähintään 10 % kuudessa kaupungissa.

**Tarkista myös**  
Tarkista myös palveluetäisyyden raja ja yhteen yhdistetyt kentät. Pienissä kokeissa 251 karttaa laskettiin erikseen pystysuorien leikkausten avulla. Tarkistuslistoja verrattiin 6 527 sijaintiyhdistelmässä.

### Aineistojen alkuperä

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Designing robust coverage networks to hedge against worst-case facility losses](https://www.sciencedirect.com/science/article/pii/S0377221710005904)
- [Identifying Critical Infrastructure: The Median and Covering Facility Interdiction Problems](https://doi.org/10.1111/j.1467-8306.2004.00410.x)
- [On Solving Coverage Problems in a Wireless Sensor Network Using Voronoi Diagrams](https://www1.se.cuhk.edu.hk/~manchoso/papers/cover-wine05.pdf)
- [Regret-based Optimal Recommendation Sets in Conversational Recommender Systems](https://www.cs.toronto.edu/~cebly/Papers/Viappiani_Boutilier_recsys09.pdf)

## 27 · Rajavuoro

**Missä naapurikunnat hyötyvät toisistaan?** Kaksi kuntaa voi arvioida, onko molemmille hyötyä samankokoisista vastavuoroisista salikiintiöistä.

[Avaa sovellus](../tyokalut/27-rajavuoro.html) · [Laskenta](../src/methods/27.js)

Geometrinen raja on perusteltu. Vastavuoroisuuden käytännön hyöty riippuu alueesta ja vapaista vuoroista. Paikka tarkoittaa laskennallista asukasta. Malli ei tunne salien kapasiteettia, kysyntää eikä tieverkkoa.

### Kokeile ja tarkista

**Perusesimerkki** · [27.csv](../examples/27.csv) · 1 537 riviä

Jyväskylä, Laukaa ja Muurame. LIPAS-aineistossa on 84 salia ja Tilastokeskuksen aineistossa 1 453 asuttua ruutua.

Asetuksina oletusasetukset. Tarkistusluvut · Paikkoja / suunta **145** · Pienempi hyöty **131,1 as.km** · Yhteensä **381,9 as.km**

Lisätaulukot · Suunnat ja sijaintivirhe

**Viisi Uudenmaan kuntaa** · [27-extra.csv](../examples/27-extra.csv) · 980 riviä

Järvenpää, Kerava, Sipoo, Tuusula ja Vantaa. Vain näiden kuntien liikuntasalit ovat mukana.

Asetuksina oletusasetukset. Tarkistusluvut · Paikkoja / suunta **9** · Pienempi hyöty **3,5 as.km** · Yhteensä **15,6 as.km**

Lisätaulukot · Suunnat ja sijaintivirhe

### Omat tiedot

Anna tunnus, tasokoordinaatit kilometreinä, kunta ja tyyppi home tai site. Jokaisessa kunnassa tarvitaan asukkaita ja saleja. Saleilla on nolla asukasta. Rivejä voi olla enintään 12 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `id` | Kohdetunnus | teksti | kyllä | ei |
| `x` | Itä km | km | kyllä | ei |
| `y` | Pohjoinen km | km | kyllä | ei |
| `people` | Asukkaita | 0, 1, 2… | kyllä | ei |
| `kind` | Tyyppi | teksti | kyllä | ei |
| `city` | Kunta | teksti | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `quota` | Paikkoja kumpaankin suuntaan | 10…5 000 | 10 | 500 |
| `error` | Sijaintiepävarmuus | 0…1,5 km | 0,01 | 0,71 |

### Menetelmä ja näyttö

**Laskenta**  
Laske kunkin kotiruudun etäisyyssäästö naapurikunnan saliin. Järjestä säästöt, varaa sama määrä paikkoja kumpaankin suuntaan ja maksimoi pienempi hyöty.

**Tunnettu tausta**  
Epävarman sijainnin Voronoi-alueet ja huonoimman hyödyn maksimointi tunnetaan. Tässä epävarma sijainti on asiakkaan kotiruutu ja hallit pysyvät paikallaan.

**Tämän toteutuksen ratkaisu**  
Vertaa etäisyyksien neliöitä samalla kotisijainnilla. Niiden erotus antaa tarkan säteen, jolla yhden kiinteän naapurihallin etu säilyy kaikkiin oman kunnan halleihin nähden. Näytä molemmat suunnat myös ilman vastavuoroisuutta.

**Koetulos**  
Vain kahdessa kuudesta aluekokeesta löytyi oletuksilla molemminpuolinen hyöty. Jyväskylän ja Laukaan välillä alaraja oli 145 asukaspaikkaa suuntaansa. Yksisuuntainen hyöty saattoi säilyä muuallakin.

**Tarkista myös**  
Kokeile sijaintivirhettä kriittisen säteen molemmin puolin. Tarkka säde koskee ainakin yhtä hyötyvää asukasta ja hänelle kiinteää kohdetta, ei koko kiintiön toteutumista.

### Aineistojen alkuperä

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [The Effect of Cross-Boundary Supply on the Accessibility of Public Services in Urban Governance: An Example of Shanghai](https://www.mdpi.com/2071-1050/14/19/12771)
- [Guaranteed Voronoi Diagrams of Uncertain Sites](https://www.cs.ubc.ca/tr/2008/tr-2008-17)

## 28 · Lajilenkki

**Mahtuvatko uinti ja ulkosali samalle lenkille?** Liikuntasuunnittelija voi selvittää, miltä alueilta kaksi liikuntapaikkaa mahtuu yhdelle rajatun pituiselle lenkille.

[Avaa sovellus](../tyokalut/28-lajilenkki.html) · [Laskenta](../src/methods/28.js)

Suora etäisyys soveltuu ensimmäiseen seulontaan. Reittipäätös vaatii verkkotiedon ja paikallistarkistuksen. Verkko koskee ruutujen keskipisteitä. Puuttuva yhteys voi johtua aineiston rajauksesta. Esimerkin verkko voi sisältää yksityisteitä. Tarkista todellinen kulkuoikeus, turvallisuus ja esteettömyys erikseen.

### Kokeile ja tarkista

**Perusesimerkki** · [28.csv](../examples/28.csv) · 1 566 riviä

Jyväskylä, Laukaa ja Muurame. Mukana on 113 uima- ja ulkokuntosalikohdetta sekä 1 453 väestöruutua.

Asetuksina oletusasetukset. Tarkistusluvut · Keskipisteestä **157 141 asukasta** · Varmasti rajassa **142 579** · Enintään **162 738**

**Reittiverkko · Keski-Suomi** · [28-network.csv](../examples/28-network.csv) · 21 441 riviä

Digiroad 3/2025. Mukana on 19 875 valmiiksi laskettua yhteysmatkaa 15 km:iin asti. Tiet eivät takaa kulkukelpoista kävelyreittiä.

Asetuksina `sectors=1`. Tarkistusluvut · Verkossa rajassa **122 851 asukasta** · Linnuntietä rajassa **157 141** · Parin vaihto auttoi **2 711**

Lisätaulukot · Linnuntiearvio

### Omat tiedot

Anna home-, swim- ja gym-riveille tasokoordinaatit kilometreinä. Linkkirivillä kind on link, tunnus oma, x, y ja people nollia. Sarakkeet from, to ja length kuvaavat kahden kohteen kaksisuuntaista yhteyttä kilometreinä. Rivejä voi olla enintään 90 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `id` | Kohdetunnus | teksti | kyllä | ei |
| `x` | Itä km | km | kyllä | ei |
| `y` | Pohjoinen km | km | kyllä | ei |
| `people` | Asukkaita | 0, 1, 2… | kyllä | ei |
| `kind` | Tyyppi | teksti | kyllä | ei |
| `from` | Yhteyden alku | teksti | ei | kyllä |
| `to` | Yhteyden loppu | teksti | ei | kyllä |
| `length` | Verkkomatka km | ≥ 0 | ei | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `loop` | Lenkin enimmäispituus | 1…30 km | 0,5 | 6 |
| `error` | Sijaintiepävarmuus | 0…1,5 km | 0,01 | 0,71 |
| `sectors` | Tarkista myös ruudun osat | 0 = ei, 1 = kyllä | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Etsi lyhin lenkki kotoa uimaan, ulkosalille ja takaisin. Laske suorien matkojen varma alaraja asukasmäärälle. Kun tuot yhteydet, tarkista myös kaikki annetut kolmen yhteyden lenkit ruutujen keskeltä.

**Tunnettu tausta**  
Trip Planning Query -tutkimuksessa etsitään jo lyhyintä reittiä usean kohdetyypin kautta. Lenkin optimointi yksin on tunnettu ongelma.

**Tämän toteutuksen ratkaisu**  
Jaa kodin epävarmuusalue 48 osaan. Kohdepari saa vaihtua osien välillä, kunhan se toimii koko osan alueella. Vertaa tulosta valmiiksi laskettujen verkkoyhteyksien parhaaseen pariin.

**Koetulos**  
Jyväskylän seudulla 6 km:n suora geometrinen raja piti sijaintivirheestä huolimatta 145 212 asukkaalle. Heistä 122 763:lle (84,5 %) löytyi sopiva lenkki myös Digiroad-verkosta. Kohteiden vaihto toi verkossa mukaan 2 711 asukasta lisää.

**Tarkista myös**  
Avaa verkkoesimerkki ja vertaa alueita, joilla lenkki on pitkä tai yhteys puuttuu. Ennalta valittu 90 %:n vastaavuustavoite jäi saavuttamatta. Ohjelma käyttää annettuja yhteysmittoja sellaisinaan.

### Aineistojen alkuperä

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Väylävirasto · Digiroad K 3/2025 · Keski-Suomi](https://www.nic.funet.fi/index/geodata/vayla/digiroad/2025/LICENCE.TXT) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Moving from trip-based to activity-based measures of accessibility](https://www.sciencedirect.com/science/article/pii/S0965856405000820)
- [My space or your space? Towards a measure of joint accessibility](https://www.sciencedirect.com/science/article/pii/S019897150800032X)
- [On Trip Planning Queries in Spatial Databases](https://users.cs.utah.edu/~lifeifei/tpq.html)

## 29 · Maksuaukko

**Minkä kentän maksutieto kannattaa selvittää?** Rekisterin ylläpitäjä saa järjestyksen kahdelle puhelulle. Ensimmäinen vastaus kertoo, mihin kannattaa soittaa seuraavaksi.

[Avaa sovellus](../tyokalut/29-maksuaukko.html) · [Laskenta](../src/methods/29.js)

Pahin tapaus tunnetaan täsmällisesti. Mukautumisen hyöty voi näkyä keskiarvossa, jos vastausoletukset sopivat kuntaan. Päätaulukko olettaa hintatiedot riippumattomiksi. Lisätaulukossa sallitaan kaikki riippuvuudet samalla oletetulla maksuttomuuden todennäköisyydellä. Hinta varmistuu vain kyseistä kenttää koskevalla tiedolla. Maksuttomuus ei takaa vapaata vuoroa.

### Kokeile ja tarkista

**Perusesimerkki** · [29.csv](../examples/29.csv) · 1 572 riviä

Jyväskylä, Laukaa ja Muurame. LIPAS-aineiston 119 kentästä 68:lta puuttui tieto maksuttomuudesta 29.12.2026.

Asetuksina oletusasetukset. Tarkistusluvut · Epäselvä kattavuus **17 570 asukasta** · Selviää vähintään **2 945** · Keskimäärin **3 564**

Lisätaulukot · Tarkistuspolut · Maksutietojen riippuvuus

**Vaasa · oletettu maksuttomuus** · [29-extra.csv](../examples/29-extra.csv) · 294 riviä

Vaasan kentät. Kohteiden maksuttomuus oletetaan toisistaan riippumattomaksi. Kokeile toista todennäköisyyttä.

Asetuksina `expected=1`. Tarkistusluvut · Epäselvä kattavuus **948 asukasta** · Selviää vähintään **918** · Keskimäärin **918**

Lisätaulukot · Tarkistuspolut · Maksutietojen riippuvuus

### Omat tiedot

Käytä kilometrikoordinaatteja sekä tyyppejä home ja site. Merkitse kentälle asukkaita 0 ja free-sarakkeeseen yes, no tai unknown. Jätä ruudun free tyhjäksi. Rivejä voi olla enintään 12 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `id` | Kohdetunnus | teksti | kyllä | ei |
| `x` | Itä km | km | kyllä | ei |
| `y` | Pohjoinen km | km | kyllä | ei |
| `people` | Asukkaita | 0, 1, 2… | kyllä | ei |
| `kind` | Tyyppi | teksti | kyllä | ei |
| `free` | Maksuton | teksti | kyllä | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `radius` | Etäisyysraja | 0,5…12 km | 0,5 | 2 |
| `audits` | Tarkistettavia tietoja | 1…2 | 1 | 2 |
| `freeRate` | Oletus maksuttomista | 0…100 % | 1 | 50 |
| `expected` | Painota keskiarvoa takuun sijaan | 0 = ei, 1 = kyllä | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Avaa Tarkistuspolut ja vertaa vastauksia. Kahdella tarkistuksella Maksutietojen riippuvuus näyttää keskiarvon rajat myös silloin, kun kenttien hinnat liittyvät toisiinsa. Vertaa saman tavoitteen kiinteää ja vaihtuvaa paria.

**Tunnettu tausta**  
Mukautuvia tarkistuksia ja pahimman yhteisjakauman odotusarvoa on tutkittu aiemmin. Tässä ratkaistaan useita asuinalueen kysymyksiä kahdella puhelulla.

**Tämän toteutuksen ratkaisu**  
Kaksi puhelua voidaan valita alinta keskiarvoa varten vertaamalla haarakohtaisia valintoja ja kiinteitä pareja. Yhteisellä maksuttomuusoletuksella toisen puhelun mukauttaminen voi parantaa parasta keskiarvoa enintään 25 %. Ehto koskee riippumattomuutta ja erikseen huonointa yhteisjakaumaa ilman takuuehtoa.

**Koetulos**  
Kymmenen kunnan 2 000 lisäkokeessa odotusarvon alaraja nousi 793 kertaa, kun valinta suojattiin riippuvilta hinnoilta. Peitettyjen rekisteritietojen perusteella ratkenneita asukastapauksia kertyi yhteensä 0,9 % vähemmän. Alaraja kertoo riskistä.

**Tarkista myös**  
Vertaile hinnastojen jakaumia. 9 296 päätöspuun ylä- ja alarajat tarkistettiin lineaarisella optimoinnilla. Alimman odotusarvon ja riippumattomuusoletuksen valinnat testattiin peittämällä tunnettuja hintoja satunnaisesti ja alueittain.

### Aineistojen alkuperä

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Adaptive Submodularity: Theory and Applications in Active Learning and Stochastic Optimization](https://arxiv.org/abs/1003.3967)
- [Adaptivity Gaps for the Stochastic Boolean Function Evaluation Problem](https://arxiv.org/abs/2208.03810)
- [Approximation Algorithms for Stochastic Boolean Function Evaluation and Stochastic Submodular Set Cover](https://www.cs.umd.edu/projects/reucaar/approx.pdf)
- [Worst-Case Adaptive Submodular Cover](https://arxiv.org/abs/2210.13694)
- [Correlation Robust Stochastic Optimization](https://arxiv.org/abs/0902.1792)
- [Trading off Worst and Expected Cost in Decision Tree Problems and a Value Dependent Model](https://arxiv.org/abs/1406.3655)

## 30 · Tuntisiirto

**Riittääkö kellonaikojen muutos selittämään eron?** Liikennesuunnittelija voi eritellä, kuinka suuri osa kahden päivän erosta liittyy kellonaikaan ja kuinka suuri osa kokonaismäärään.

[Avaa sovellus](../tyokalut/30-tuntisiirto.html) · [Laskenta](../src/methods/30.js)

Rajat koskevat kahden normalisoidun tuntijakauman parasta mahdollista sovitusta sen jälkeen, kun kirjausten epävarmuus on ratkennut. Todellista kellon virhettä ei tunneta. Kierto sopii toistuvien vuorokausiprofiilien vertailuun. Kunkin tunnin määrä voi jakautua useaan osaan. Siirto kuvaa mahdollista epävarmuutta. Se ei osoita kellovirhettä eikä yhdistä ihmisiä.

### Kokeile ja tarkista

**Perusesimerkki** · [30.csv](../examples/30.csv) · 24 riviä

Helsingin Auroransilta, touko–elokuu 2025. Vertailussa on 52 tiistain, keskiviikon tai torstain keskiprofiili ja 18 lauantain keskiprofiili.

Asetuksina oletusasetukset. Tarkistusluvut · Sovitettavissa **99,7 %** · Aikajouston hyöty **61,9** · Jäljelle jää **3,2**

Lisätaulukot · Tuntien kohdistus

**Eteläesplanadi · yli yön** · [30-extra.csv](../examples/30-extra.csv) · 24 riviä

Helsingin Eteläesplanadi 2025. Tiistain ja lauantain keskimäärät. Keskiyön yli saa siirtyä. Kokeessa enintään 10 % tunnin määrästä voi kuulua viereiselle tunnille.

Asetuksina `wrap=1`, `drift=10`. Tarkistusluvut · Sovitettavissa **99,9 %** · Aikajouston hyöty **52,1** · Jäljelle jää **0,5**

Lisätaulukot · Tuntien kohdistus · Tunnin epävarmuus · Rajojen tuntijakaumat

### Omat tiedot

Anna peräkkäiset tunnit 0–23. Kullekin tunnille tarvitaan molempien sarjojen määrä. Käytä samaa aikavyöhykettä ja mittayksikköä. Rivejä voi olla enintään 24.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `hour` | Tunti | 0–23 | kyllä | ei |
| `reference` | Vertailumäärä | ≥ 0 | kyllä | ei |
| `observed` | Havaittu määrä | ≥ 0 | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `window` | Sallittu siirtymä | 0…12 h | 1 | 2 |
| `wrap` | Salli siirto yli keskiyön | 0 = ei, 1 = kyllä | 1 | 0 |
| `drift` | Viereiselle tunnille enintään | 0…100 % | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Kohdista mahdollisimman suuri määrä tuntien välillä annetun aikaeron sisällä. Toista sovitus skaalaamalla molemmat päivät sataan. Kiertovalinta sallii myös 23:n ja 0:n välisen tunnin.

**Tunnettu tausta**  
Kuljetusoptimointi, verkkovirtaukset ja ympyrällä määritellyt etäisyydet tunnetaan. Tässä kysytään, paljonko kahdesta profiilista voidaan kohdistaa annetulla tuntijoustolla.

**Tämän toteutuksen ratkaisu**  
Erota määrän ja suhteellisen tuntijakauman erot. Salli haluttaessa vuorokauden kierto. Kun osa tunnin määrästä voi kuulua naapuritunnille, etsi heikoin ja vahvin sovitus kaikkien sallittujen siirtojen jälkeen. Molemmat rajat saa näkyviin tuntitaulukkoina.

**Koetulos**  
Kun 10 % tunnista sai siirtyä, 95 prosentin sovitus jäi epävarmaksi Eteläesplanadilla 15 päiväparissa 362:sta ja Kulosaaren sillalla 25 parissa 360:sta. Viiden prosentin tavoite täyttyi vain jälkimmäisellä. Kaikki 660 rajoja toteuttavaa tuntitaulukkojen paria tarkistettiin erillisellä optimoinnilla.

**Tarkista myös**  
Valitse Auroransillan perusesimerkissä 10 % viereiselle tunnille ja kahden tunnin aikaikkuna. Avaa Tunnin epävarmuus. Vertaa 5 ja 10 prosentin rajoja. Rajojen tuntijakaumat näyttävät, miten ääripäät syntyvät.

### Aineistojen alkuperä

- [Helsingin kaupunki · Pyöräilijämäärät](https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Comparing time series in hydrogeology using optimal transport](https://www.sciencedirect.com/science/article/abs/pii/S0309170826001806)
- [Unbalanced Optimal Transport, from theory to numerics](https://www.sciencedirect.com/science/chapter/handbook/pii/S1570865922000230)
- [Transportation Distances on the Circle and Applications](https://arxiv.org/abs/0906.5499)
- [Worst-Case Analysis of Process Flexibility Designs](https://doi.org/10.1287/opre.2014.1334)
- [Partial Stochastic Dominance](https://faculty-research.ipag.edu/wp-content/uploads/recherche/WP/IPAG_WP_2014_403.pdf)
- [Lower Bounds on Adversarial Robustness from Optimal Transport](https://arxiv.org/abs/1909.12272)

## 31 · Sohjojälki

**Näkyykö eilinen lumi tämän päivän pyöräilyssä?** Pyöräliikenteen tutkija voi kokeilla, auttaako lumikerroksen hidas häviäminen selittämään laskurimääriä.

[Avaa sovellus](../tyokalut/31-sohjojalki.html) · [Laskenta](../src/methods/31.js)

Käytä neljän säämallin paikalliseen vertailuun. Lisämuistin yleinen etu jäi osoittamatta. Arvio käyttää saman päivän toteutunutta säätä. Varsinaiseen ennusteeseen tarvittaisiin myös ennustetun sään epävarmuus.

### Kokeile ja tarkista

**Perusesimerkki** · [31.csv](../examples/31.csv) · 2 554 riviä

Helsingin Auroransilta ja Kaisaniemen sääasema 100971. Päivähavainnot 2019–2025. Erillisessä vertailussa on neljä muutakin laskuria.

Asetuksina oletusasetukset. Tarkistusluvut · Valitun virhe **347,2 ohitusta/pv** · Päivän sää **361,6** · Lumimuistihaku **350,4**

Lisätaulukot · Mallien vertailu

**Kulosaaren silta** · [31-extra.csv](../examples/31-extra.csv) · 2 554 riviä

Kulosaaren sillan eteläinen laskuri ja Kaisaniemen sää. Mukana ovat vuodet 2019–2025.

Asetuksina oletusasetukset. Tarkistusluvut · Valitun virhe **107,1 ohitusta/pv** · Päivän sää **109,7** · Lumimuistihaku **103,8**

Lisätaulukot · Mallien vertailu

### Omat tiedot

Yksi rivi päivää kohti. Anna lämpötila celsiusasteina, sade millimetreinä ja lumi senttimetreinä. Laskurimäärä voi puuttua. Tarvitaan 250 opetuspäivää ja kahtena viimeisenä vuonna kummassakin 100 havaintopäivää. Rivejä voi olla enintään 8 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `day` | Päivä | VVVV-KK-PP | kyllä | ei |
| `temp` | Lämpötila | °C | kyllä | ei |
| `rain` | Sademäärä mm | ≥ 0 | kyllä | ei |
| `snow` | Lumensyvyys cm | ≥ 0 | kyllä | ei |
| `count` | Ohituksia | ≥ 0 | kyllä | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `maxDays` | Lumimuistin pisin puoliintumisaika | 1…14 päivää | 1 | 7 |

### Menetelmä ja näyttö

**Laskenta**  
Sovita pyöräilymäärään sää- ja kalenterimalli. Anna aiemman lumihuipun pienentyä eri tahtiin pakkasella ja suojasäällä. Valitse puoliintumisajat toiseksi viimeisellä vuodella ja arvioi viimeisellä.

**Tunnettu tausta**  
Sään yhteyttä pyöräilyyn on tutkittu laskuriaineistoilla. Myös aiempien päivien lumitiedot, eksponentiaalinen vaimeneminen ja säännöllistetty regressio ovat tunnettuja.

**Tämän toteutuksen ratkaisu**  
Lisää aiemmasta lumihuipusta jäljellä oleva osa, joka ylittää tämänhetkisen syvyyden. Anna sen vaimentua eri tahtiin pakkasella ja suojasäällä. Vertaa samaa säätä, tavallista viivettä ja yhtä vaimenemisaikaa.

**Koetulos**  
Viidestä uudesta Helsingin laskurista vain yhdellä kaksiosainen lumimuisti pienensi vuoden 2025 virhettä vähintään 3 % tavalliseen viiveeseen verrattuna. Tavoite oli kolme viidestä.

**Tarkista myös**  
Katso sekä edeltävän vuoden perusteella valittu malli että viimeisen vuoden virheet. Toista toisessa kaupungissa, ennen kuin teet päätelmiä talvihoidosta.

### Aineistojen alkuperä

- [Helsingin kaupunki · Pyöräilijämäärät](https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Ilmatieteen laitos · Avoin data](https://www.ilmatieteenlaitos.fi/avoin-data-lisenssi) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Impact of weather on bicycle use: Evidence from Helsinki in 2017–2021](https://oulurepo.oulu.fi/items/df53bd4c-e64e-4e3c-ac6d-00a6c85fd603)
- [Weather or Not to Cycle: Temporal Trends and Impact of Weather on Cycling in an Urban Environment](https://journals.sagepub.com/doi/10.3141/2247-06)

## 32 · Paluukaiku

**Vastaako illan paluu juuri saman aamun liikennettä?** Kaupunkipyörätiimi voi tutkia, vastaavatko illan vastakkaiset matkat juuri saman aamun reittijakaumaa.

[Avaa sovellus](../tyokalut/32-paluukaiku.html) · [Laskenta](../src/methods/32.js)

Uusi kausi tuki saman päivän reittijakaumien yhteyttä. Se koskee valittuja reittejä ja päiviä. Henkilöiden paluumatkoja ei tunnisteta. Paluuta ei voi yhdistää henkilöön. Sää, lomat, kysyntäpiikit ja asemien täyttyminen voivat tuottaa saman havainnon.

### Kokeile ja tarkista

**Perusesimerkki** · [32.csv](../examples/32.csv) · 1 032 riviä

HSL 2021. Huhtikuun arkipäivien 24 vilkkainta aamureittiä. Varsinaisessa kokeessa on 43 arkipäivää touko–kesäkuussa.

Asetuksina oletusasetukset. Tarkistusluvut · Saman päivän lisä **2,22 pp** · Päällekkäisyys **68,4 %** · Vakaa suunta **16 / 24**

**HSL 2022 · kuukausittain** · [32-extra.csv](../examples/32-extra.csv) · 2 112 riviä

24 reittiä valittiin huhtikuussa. Toukokuun ja elokuun väliset arkipäivät sekoitetaan saman viikonpäivän ja kuukauden sisällä.

Asetuksina `minDays=10`, `withinMonth=1`. Tarkistusluvut · Saman päivän lisä **2,66 pp** · Päällekkäisyys **72,4 %** · Vakaa suunta **17 / 24**

### Omat tiedot

Yksi rivi jokaiselle päivän ja reitin yhdistelmälle. Kirjaa samalle riville aamun A–B-määrä ja illan B–A-määrä. Merkitse aidot nollat. Rivejä voi olla enintään 30 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `day` | Päivä | VVVV-KK-PP | kyllä | ei |
| `route` | Reitti | teksti | kyllä | ei |
| `morning` | Menot aamulla | 0, 1, 2… | kyllä | ei |
| `evening` | Paluut illalla | 0, 1, 2… | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `minDays` | Vähintään vertailupäiviä | 5…60 päivää | 1 | 20 |
| `withinMonth` | Vain saman kuukauden illat | 0 = ei, 1 = kyllä | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Muunna reitit osuuksiksi kunkin aamun ja illan kokonaismääristä. Laske pienempien osuuksien summa. Vertaa jokaista aamua kaikkiin muihin saman viikonpäivän iltoihin.

**Tunnettu tausta**  
Työmatkavirtoja on tutkittu matka-aineistoilla. Ryhmittäinen sekoittaminen on tuttu tapa säilyttää riippuvuuksia tilastollisessa testissä.

**Tämän toteutuksen ratkaisu**  
Laske vaihdettujen iltojen vertailuarvo järjestetyistä reittiosuuksista. Sekoita kokonaisia iltoja saman viikonpäivän sisällä, haluttaessa samassa kuussa. Tarkista myös yksittäisen reitin vakaus jättämällä viikonpäiviä pois.

**Koetulos**  
HSL:n vuoden 2022 kokeessa valittiin 24 reittiä huhtikuussa. Saman päivän lisä oli touko–elokuussa järjestyksessä 3,98, 2,88, 1,74 ja 2,03 prosenttiyksikköä. Kaikki neljä ylittivät yhden pisteen ja alittivat kuukausikohtaisen p-rajan 0,05.

**Tarkista myös**  
Vertaa eri kuukausia. Testi käyttää 1 999 kokonaisten iltojen vaihtoa, kun aineiston koko sen sallii. Erillinen tarkistus käytti 9 999 vaihtoa. Tulkinta edellyttää iltojen vaihdettavuutta ryhmien sisällä.

### Aineistojen alkuperä

- [HSL · Helsingin ja Espoon kaupunkipyörämatkat](https://avoindata.suomi.fi/data/fi/dataset/helsingin-ja-espoon-kaupunkipyorilla-ajatut-matkat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Uncovering commuting flows in Bike Sharing Systems](https://arxiv.org/abs/2606.23054)
- [Role detection in bicycle-sharing networks using multilayer stochastic block models](https://www.cambridge.org/core/journals/network-science/article/role-detection-in-bicyclesharing-networks-using-multilayer-stochastic-block-models/5D73728650C5C3E2DB9455FCDF46F0E2)
- [Permutation inference for the general linear model](https://doi.org/10.1016/j.neuroimage.2014.01.060)

## 33 · Kiertovara

**Kuinka monta pyörää tarvitaan päivän alussa?** Asemavastaava saa suuntaa antavan aloitusvaraston sekä arvion siitä, montako pyörää viiveisiin on varauduttava.

[Avaa sovellus](../tyokalut/33-kiertovara.html) · [Laskenta](../src/methods/33.js)

Varasto- ja tilarajat koskevat annettua tapahtumavirtaa ja viiveoletuksia. Tuleva kysyntä on arvioitava erikseen. Ilman kapasiteettia ohjelma laskee tarvittavan tilan. Se ei tunne kirjaamattomia siirtoja, toteutumatta jäänyttä kysyntää eikä yksittäisten pyörien kiertoa.

### Kokeile ja tarkista

**Perusesimerkki** · [33.csv](../examples/33.csv) · 7 057 riviä

HSL, 8.6.2021. Huhtikuun arkipäivien tapahtumamäärällä valitut 24 asemaa. Aineistossa on 7 057 aktiivista asema–minuutti-yhdistelmää.

Asetuksina oletusasetukset. Tarkistusluvut · Kellon mukaan **728 pyörää** · Pienin tarve **706** · Suurin tarve **788**

Lisätaulukot · Telakat ja siirrot

**HSL 2022 · täydennys** · [33-extra.csv](../examples/33-extra.csv) · 4 213 riviä

HSL 4.5.2022. Matkoihin on lisätty esimerkin vuoksi 26 telakkapaikkaa ja neljän pyörän kuvitteellinen siirto asemaa kohti.

Asetuksina oletusasetukset. Tarkistusluvut · Kellon mukaan **272 pyörää** · Pienin tarve **266** · Suurin tarve **292**

Lisätaulukot · Telakat ja siirrot

### Omat tiedot

Anna yhden päivän asemat, minuutit keskiyöstä, lähdöt ja palautukset. Puuttuva minuutti merkitsee nollaa. Voit lisätä telakat (docks), käyttövalmiit tuonnit (add) ja viennit (remove). Rivejä voi olla enintään 90 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `station` | Asema | teksti | kyllä | ei |
| `minute` | Minuutti | 0–1439 tai TT:MM | kyllä | ei |
| `leaves` | Lähtöjä | 0, 1, 2… | kyllä | ei |
| `arrives` | Palautuksia | 0, 1, 2… | kyllä | ei |
| `docks` | Telakoita | 1, 2, 3… | ei | kyllä |
| `add` | Tuotu käyttöön | 0, 1, 2… | ei | kyllä |
| `remove` | Viety huoltoon | 0, 1, 2… | ei | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `delay` | Palautuksen käsittelyaika | 0…60 min | 1 | 10 |
| `clock` | Kellon epätarkkuus | 0…10 min | 1 | 1 |
| `faults` | Lisäviiveitä per asema | 0…10 | 1 | 1 |
| `repair` | Lisäviiveen pituus | 5…120 min | 5 | 30 |

### Menetelmä ja näyttö

**Laskenta**  
Seuraa lähtöjen ja käyttövalmiiden palautusten kertymää. Suurin vajaus määrää aloitusvaraston. Kokeile aikaleimojen ääriasentoja ja rajattua määrää lisäviiveitä.

**Tunnettu tausta**  
Kaupunkipyörien alkuvarastoja, asemien tasapainotusta ja siirtoautojen reittejä on tutkittu optimoinnissa.

**Tämän toteutuksen ratkaisu**  
Laske erikseen lähtöihin tarvittavat käyttövalmiit pyörät ja palautusten viemät telakat. Etsi kullakin hetkellä käyttövalmiutta uhkaavat lisäviiveet ilman kaikkien viivästyvien pyöräjoukkojen luettelointia.

**Koetulos**  
Pienissä kokeissa käytiin läpi 17 792 tapahtumapolkua. Vuoden 2022 kokeessa 336 asemapäivän 10 080 simuloitua häiriötilannetta pysyivät laskettujen rajojen sisällä.

**Tarkista myös**  
Vertaa pienintä turvallista alkuvarastoa tyhjien telakoiden tarpeeseen. Jos annetut telakat eivät riitä, muuta siirtojen ajoitusta ja laske uudelleen.

### Aineistojen alkuperä

- [HSL · Helsingin ja Espoon kaupunkipyörämatkat](https://avoindata.suomi.fi/data/fi/dataset/helsingin-ja-espoon-kaupunkipyorilla-ajatut-matkat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0

### Valikoidut vertailut

- [On the Simultaneous Computation of Target Inventories and Intervals for Bimodal Bike-Sharing Systems](https://publications.polymtl.ca/57340/1/2024_MartinsSilva_Simultaneous_Computation_Target_Inventories_Intervals.pdf#page=2)
- [Inventory rebalancing and vehicle routing in bike sharing systems](https://www.sciencedirect.com/science/article/pii/S0377221716306658)

## 34 · Ikäviive

**Auttaako viidennen luokan tulos kolmen vuoden päähän?** Hyvinvointikoordinaattori voi arvioida, tuoko 5. luokan kuntatulos lisätietoa 8. luokan tilanteesta kolme vuotta myöhemmin.

[Avaa sovellus](../tyokalut/34-ikaviive.html) · [Laskenta](../src/methods/34.js)

Kahden luokan yhdistelmä tuotti pienemmän virheen kuin yhden luokan vertailu. Kiinteät painot riittivät tässä kokeessa. Kuntataso ei seuraa samoja lapsia. Muuttoliike, peitto ja puuttuvat tulokset voivat vääristää vertailua. Vuoden 2027 toteumia ei ole vielä arvioitu.

### Kokeile ja tarkista

**Perusesimerkki** · [34.csv](../examples/34.csv) · 1 728 riviä

Move! ja Sotkanet, indikaattorit 5477 ja 5478. Heikon fyysisen toimintakyvyn osuus 192 kunnassa, joissa kummankin luokan tiedot ovat saatavilla 2018–2026.

Asetuksina oletusasetukset. Tarkistusluvut · Kahden luokan virhe **6,61 pp** · Vain 8. luokka **7,13 pp** · Kiinteät kolmasosat **6,57 pp**

Lisätaulukot · Kiinteä vertailu · Testin kattavuus · Kokeellinen arvio vuodelle 2027

**Myös puuttuvia vuosia** · [34-extra.csv](../examples/34-extra.csv) · 2 489 riviä

Move! 2018–2026. Mukana ovat myös kunnat, joilta jokin vuosista tai luokka-asteista puuttuu.

Asetuksina oletusasetukset. Tarkistusluvut · Kahden luokan virhe **6,59 pp** · Vain 8. luokka **7,11 pp** · Kiinteät kolmasosat **6,54 pp**

Lisätaulukot · Kiinteä vertailu · Testin kattavuus · Kokeellinen arvio vuodelle 2027

### Omat tiedot

Anna kunta, vuosi ja kummankin luokan prosenttiosuus samasta mittarista. Vähintään seitsemän peräkkäistä vuotta. Kussakin lähtövuodessa tarvitaan neljä kuntaa, joiden aiempi sarja on täydellinen. Rivejä voi olla enintään 12 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `area` | Alue | teksti | kyllä | ei |
| `year` | Vuosi | vuosi | kyllä | ei |
| `grade5` | Viides luokka % | 0–100 | kyllä | kyllä |
| `grade8` | Kahdeksas luokka % | 0–100 | kyllä | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `ridge` | Painojen vakautus | 0…50 | 1 | 8 |

### Menetelmä ja näyttö

**Laskenta**  
Mittaa kunnan ero saman vuoden kuntamediaanista kummallakin luokalla. Opi painot aiemmista kolmen vuoden siirtymistä. Vertailu lisää 8. luokan mediaaniin kolmasosan kummastakin erosta.

**Tunnettu tausta**  
Toistuvista poikkileikkauksista muodostettuja ryhmiä ja vakautettua regressiota on käytetty kehityksen arviointiin jo pitkään.

**Tämän toteutuksen ratkaisu**  
Sovita luokkien poikkeamille yhteiset painot. Vertaa kiinteisiin kolmasosiin ja aiempaan viidennen luokan tietoon. Muodosta kuntajoukko vain ennustehetken tiedoilla ja näytä myöhemmin puuttuvat tulokset.

**Koetulos**  
Vuosien 2024–2026 kokeessa pisteytettiin 580 kunta–vuosi-paria. Keskimääräinen itseisarvovirhe oli opituilla painoilla 6,59, kiinteillä 6,54 ja pelkällä kahdeksannella luokalla 7,11 prosenttiyksikköä.

**Tarkista myös**  
Tarkista kattavuustaulukko ja kiinteä vertailu. Vuodelle 2027 on tallessa erilliset ennusteet 192 kunnalle. Pisteytä ne tulosten valmistuttua muuttamatta tiedostoja.

### Aineistojen alkuperä

- [THL · Sotkanet.fi](https://sotkanet.fi/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Opetushallitus · Move!](https://www.oph.fi/fi/move/move-mittaustulokset) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Panel data from time series of cross-sections](https://www.sciencedirect.com/science/article/pii/0304407685901344)
- [Move! – monitoring system for physical functional capacity | Finnish National Agency for Education](https://www.oph.fi/en/education-and-qualifications/move-monitoring-system-physical-functional-capacity)
- [Longitudinal associations among cardiorespiratory and muscular fitness, motor competence and objectively measured physical activity](https://www.sciencedirect.com/science/article/pii/S1440244019302841)
- [Estimating dynamic models from repeated cross-sections](https://www.sciencedirect.com/science/article/pii/S0304407604001393)

## 35 · Peittoraja

**Kestääkö muutoksen suunta puuttuvat kuntatiedot?** Kuntaraportin tekijä näkee, voiko puuttuvien kuntien tulos muuttaa koko tarkastelun suunnan.

[Avaa sovellus](../tyokalut/35-peittoraja.html) · [Laskenta](../src/methods/35.js)

Täsmällinen herkkyyslaskelma valitulle poikkeusmäärälle. Johtopäätöksen suunta voi riippua oletuksesta. Jokainen kunta painaa yhtä paljon. Rajat koskevat valittua oletusta ja yhtä vuosiparia kerrallaan. Kyseessä ei ole väestöpainotettu valtakunnan tulos.

### Kokeile ja tarkista

**Perusesimerkki** · [35.csv](../examples/35.csv) · 1 330 riviä

THL:n Kouluterveyskysely, indikaattori 4727. Vähintään tunnin päivässä liikkuvat 8.- ja 9.-luokkalaiset. Vuosina 2017–2025 mukana on 266 kuntaa, joilta saatiin vähintään yksi tieto.

Asetuksina oletusasetukset. Tarkistusluvut · Alaraja **−4,67 pp** · Yläraja **8,48 pp** · Havaittu molemmissa **241 / 266**

**Kaksi kyselyvuotta** · [35-extra.csv](../examples/35-extra.csv) · 532 riviä

THL:n indikaattori 4727 vuosina 2019 ja 2021. Kahden kunnan muutos saa ylittää asetetun rajan.

Asetuksina `step=10`, `exceptions=2`. Tarkistusluvut · Alaraja **0,59 pp** · Yläraja **3,82 pp** · Havaittu molemmissa **241 / 266**

### Omat tiedot

Kunta ja vuosi tarvitaan myös silloin, kun osuus puuttuu. Jätä puuttuva prosentti tyhjäksi. Älä korvaa sitä nollalla. Rivejä voi olla enintään 12 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `area` | Kunta | teksti | kyllä | ei |
| `year` | Vuosi | vuosi | kyllä | ei |
| `percent` | Osuus % | 0–100 | kyllä | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `step` | Muutosraja puuttuvalle parille | 0…100 pp | 1 | 100 |
| `exceptions` | Muutosrajan sallittuja poikkeuksia | 0…100 | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Pidä havaitut muutokset ennallaan. Salli puutteelliselle kuntaparille valittu enimmäismuutos ja huomioi prosenttien rajat 0 ja 100. Laske keskiarvon pienin ja suurin arvo.

**Tunnettu tausta**  
Vaihteluvälit puuttuvan tiedon vallitessa ja herkkyys oletusten rikkomiselle ovat tunnettuja. Tässä rajataan puutteellisten kuntaparien muutosta.

**Tämän toteutuksen ratkaisu**  
Laske sekä pienin suunnan kadottava muutosraja että poikkeavien kuntien määrä. Salli käyttäjän valitsema määrä poikkeuksia ja etsi rajaa eniten muuttavat kunnat erikseen kummallekin suunnalle.

**Koetulos**  
1 120 asetuksen tulokset täsmäsivät 17 920 poikkeusjoukon läpikäyntiin. THL:n vuosien 2023–2025 aineistossa 30 kuntaa 241 havaitusta ylitti kymmenen prosenttiyksikön muutoksen.

**Tarkista myös**  
Vertaa havaittuja ylityksiä oletukseen. Suuren muutoksen kuntien peittäminen koetteli rajoja neljällä vuosiparilla. Poikkeusten oikea määrä ei ole tiedossa puuttuville kunnille.

### Aineistojen alkuperä

- [THL · Sotkanet.fi](https://sotkanet.fi/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Valikoidut vertailut

- [Partial identification with missing data: concepts and findings](https://www.sciencedirect.com/science/article/pii/S0888613X04001124)
- [Off-policy Evaluation Beyond Overlap: Sharp Partial Identification Under Smoothness](https://faculty.washington.edu/msaveski/assets/publications/2024_ope_lipschitz/paper.pdf#page=4)
- [A More Credible Approach to Parallel Trends](https://www.jonathandroth.com/assets/files/HonestParallelTrends_Main.pdf)

## 36 · Kyselykolmio

**Minkä kahden kysymyksen ristiintaulukko auttaisi eniten?** Kyselyn suunnittelija saa ehdotuksen yhdestä lisätaulukosta, joka rajaisi usean huolen päällekkäisyyttä tehokkaimmin.

[Avaa sovellus](../tyokalut/36-kyselykolmio.html) · [Laskenta](../src/methods/36.js)

Aluekohtaiselle säännölle on matemaattinen perustelu. Eri alueiden yhteisen valinnan etu riippuu osuuksista ja tarkkuudesta. Osuuksien on kuvattava samaa joukkoa. Muuten tulos on suunnitteluskenaario. Säädä lähtöosuuksien ja ristiosuuksien tarkkuus erikseen. Virhemarginaalit eivät poista vastauskatoa. Yhdysvaltain esimerkin kolmas ehto on joukkueurheiluun osallistumattomuus.

### Kokeile ja tarkista

**Perusesimerkki** · [36.csv](../examples/36.csv) · 19 riviä

Kouluterveyskysely 2025, 19 maakuntaa. Indikaattori 4727 vähennetään sadasta. Näin saadaan alle tunti liikuntaa päivässä. Muut ehdot ovat alle kahdeksan tuntia unta arkena (3725) ja yksinäisyys (4712).

Asetuksina oletusasetukset. Tarkistusluvut · Väli aluksi **39,2 pp** · Jäljelle enintään **14,9 pp** · Taattu kaventuma **24,3 pp**

Lisätaulukot · Kolmen parin vertailu

**Yhdysvallat · ristiosuus** · [36-extra.csv](../examples/36-extra.csv) · 4 riviä

CDC YRBS 2023, neljä luokkaa. A = ei tuntia päivittäin, B = arkiunta alle 8 h, C = ei urheilujoukkuetta. A:n ja C:n yhteisosuus on pyöristetty. Painottamaton harjoitus.

Asetuksina `rounding=0.5`. Tarkistusluvut · Lähtöleveys **46,4 pp** · Uusi leveys **23,2 pp** · Kaventuma **23,2 pp**

Lisätaulukot · Ennen lisätietoa · Kolmen parin vertailu

**Vastaesimerkki · kaksi aluetta** · [36-counterexample.csv](../examples/36-counterexample.csv) · 2 riviä

Kaksi kuvitteellista aluetta. Vertaa valitun parin enimmäisleveyttä yksittäisellä alueella toimivaan sääntöön.

Asetuksina `rounding=1`. Tarkistusluvut · Väli aluksi **32,5 pp** · Jäljelle enintään **19,5 pp** · Taattu kaventuma **13 pp**

Lisätaulukot · Kolmen parin vertailu

**Neljä kyselyvuotta** · [36-cohorts.csv](../examples/36-cohorts.csv) · 16 riviä

CDC:n kansallinen YRBS vuosilta 2015, 2017, 2019 ja 2021. Täydellisiä vastauksia oli 43 357. Valitse tässä yksi yhteinen pari kaikille 16 riville. Tutkimusraportissa pari valittiin kullekin vuodelle erikseen. Aiheina ovat liikunta, uni ja joukkueeseen osallistuminen.

Asetuksina `rounding=0.5`. Tarkistusluvut · Väli aluksi **44,8 pp** · Jäljelle enintään **24,7 pp** · Taattu kaventuma **20,2 pp**

Lisätaulukot · Kolmen parin vertailu

### Omat tiedot

Yksi rivi aluetta kohti. Anna kolme prosenttiosuutta samasta perusjoukosta. Sarakkeet ab, bc ja ca ovat ehdot täyttävien yhteisosuuksia koko joukosta. Vaihda aiheiden nimet sarakkeilla label_a, label_b ja label_c. Rivejä voi olla enintään 1 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `area` | Alue | teksti | kyllä | ei |
| `below_hour` | Alle tunti liikuntaa % | 0–100 | kyllä | ei |
| `short_sleep` | Lyhyt uni % | 0–100 | kyllä | ei |
| `lonely` | Yksinäisyys % | 0–100 | kyllä | ei |
| `ab` | Yhteinen A ja B % | 0–100 | ei | kyllä |
| `bc` | Yhteinen B ja C % | 0–100 | ei | kyllä |
| `ca` | Yhteinen C ja A % | 0–100 | ei | kyllä |
| `label_a` | Mittarin A nimi | teksti | ei | kyllä |
| `label_b` | Mittarin B nimi | teksti | ei | kyllä |
| `label_c` | Mittarin C nimi | teksti | ei | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `rounding` | Ristiosuuden virhemarginaali | 0…25 pp | 0,5 | 1 |
| `goal` | Tavoiteltu välin kavennus | 0,5…50 pp | 0,5 | 10 |
| `marginal` | Lähtöosuuksien virhemarginaali | 0…10 pp | 0,5 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Laske, kuinka monella voisi täyttyä vähintään kaksi kolmesta ehdosta. Kokeile jokaista kysymysparia ja etsi suurin jäljelle jäävä vaihteluväli, kun myös vastauksen tarkkuus huomioidaan.

**Tunnettu tausta**  
Vähintään k ehtoa täyttävän osuuden rajat, Fréchet-rajat ja tapahtumayhdistelmien lineaarinen optimointi ovat vakiintunutta todennäköisyyslaskentaa.

**Tämän toteutuksen ratkaisu**  
Täsmällisillä lähtöluvuilla yhdelle alueelle riittää kahden lähimpänä 50 prosenttia olevan osuuden valinta. Usealle alueelle optimoi yhden yhteisen parin taattu keskimääräinen kavennus. Laske myös riittävä raportointitarkkuus ja huomioi lähtölukujen pyöristys. Tarkkojen lähtölukujen vertailu näyttää, paljonko yksinkertaisella valintasäännöllä voi enintään menettää. Raja ottaa huomioon ryhmämäärän ja tasatilanteet.

**Koetulos**  
Yhdysvaltain kyselyn 12 112 vastauksella sama A–C-pari kavensi neljän luokkatason keskimääräisen välin 46,39 pisteestä 23,18 pisteeseen. Luokkakohtainen valinta ja luokittain sovellettu yksinkertainen sääntö antoivat kumpikin 23,09. Kahden kuvitteellisen alueen yhteisoptimointi toi 9 pisteen lisähyödyn.

**Tarkista myös**  
Neljässä aiemmassa YRBS-kyselyssä (43 357 täydellistä vastausta) yksi pari vuodessa kavensi keskileveyden 44,81 pisteestä 24,23 pisteeseen. Yksinkertainen sääntö valitsi joka vuosi saman parin kuin optimointi. Kaikki 96 tarkistettua väliä sisälsivät havaitun osuuden, myös pyöristyskokeessa.

### Aineistojen alkuperä

- [THL · Sotkanet.fi](https://sotkanet.fi/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [CDC · National Youth Risk Behavior Survey 2015–2023](https://www.cdc.gov/yrbs/data/national-yrbs-datasets-documentation.html) · Kooste · Aggregate
- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0

### Valikoidut vertailut

- [Strengthened bounds for the probability of k-out-of-n events](https://www.sciencedirect.com/science/article/pii/S0166218X15002735)
- [An Incomplete Data Approach to the Ecological Inference Problem](https://imai.fas.harvard.edu/research/files/coarse.pdf#page=7)
- [Best Possible Inequalities for the Probability of a Logical Function of Events](https://doi.org/10.1080/00029890.1965.11970533)
- [Sharp Bounds on Probabilities Using Linear Programming](https://ideas.repec.org/a/inm/oropre/v38y1990i2p227-239.html)
- [Fréchet optimal bounds on the probability of a union with supplementary information](https://www.sciencedirect.com/science/article/abs/pii/S016771520700243X)
- [Cell Bounds in k-way Tables Given Conditional Frequencies](https://www.scb.se/contentassets/ca21efb41fee47d293bbee5bf7be7fb3/cell-bounds-in-iki-way-tables-given-conditional-frequencies.pdf)
- [Minimax-regret sample design in anticipation of missing data, with application to panel data](https://www.sciencedirect.com/science/article/pii/S0304407620304000)
- [Exact and Approximate Schemes for Robust Optimization Problems with Decision Dependent Information Discovery](https://optimization-online.org/wp-content/uploads/2021/07/8515.pdf)
- [Optimal Information Discovery in Correlated Environments: Measuring the Value of Information](https://optimization-online.org/2026/11/optimal-information-discovery-in-correlated-environments-measuring-the-value-of-information/)
- [Easy and optimal queries to reduce set uncertainty](https://doi.org/10.1016/j.ejor.2016.06.038)

## 37 · Vastapari

**Miltä joukkueet näyttävät samoja vastustajia vastaan?** Joukkueanalyytikko voi verrata kahta joukkuetta saman vastustajan ja pelipaikan otteluissa ja tarkistaa, paljonko tulos riippuu peliparien valinnasta.

[Avaa sovellus](../tyokalut/37-vastapari.html) · [Laskenta](../src/methods/37.js)

Toimii varsinkin tasapainoisissa sarjoissa. Tarkista otteluohjelman peitto ennen joukkueiden vertailua. Vaihteluväli kertoo parituksen herkkyydestä. Se ei ole joukkueiden tasoeron luottamusväli. Matala peitto rajaa tulkinnan vain pieneen osaan peleistä.

### Kokeile ja tarkista

**Perusesimerkki** · [37.csv](../examples/37.csv) · 552 riviä

Suomen ja Ruotsin naisten maajoukkueiden 552 ottelua muita maita vastaan 2000–2025.

Asetuksina oletusasetukset. Tarkistusluvut · Pareja **62** · Maalierojen ero **−2,08 maalia** · Parituksen vaihteluväli **−2,18 … −1,98**

Lisätaulukot · Otteluparit

**HJK ja Ilves 2024** · [37-extra.csv](../examples/37-extra.csv) · 40 riviä

Veikkausliigan runkosarja 2024. Mukana ovat HJK:n ja Ilveksen ottelut muita joukkueita vastaan.

Asetuksina oletusasetukset. Tarkistusluvut · Pareja **20** · Maalierojen ero **0,4 maalia** · Parituksen vaihteluväli **0,4 … 0,4**

Lisätaulukot · Otteluparit

### Omat tiedot

Anna kahden joukkueen pelit muita vastaan, yksi ottelu päivässä joukkuetta kohti. Merkitse koti H, vieras A tai neutraali N ja maaliero oman joukkueen suunnasta. Rivejä voi olla enintään 7 500.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `day` | Päivä | VVVV-KK-PP | kyllä | ei |
| `team` | Joukkue | teksti | kyllä | ei |
| `opponent` | Vastustaja | teksti | kyllä | ei |
| `venue` | Pelipaikka | teksti | kyllä | ei |
| `margin` | Maaliero | kokonaisluku ±1 000 | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `days` | Otteluparin aikaraja | 30…1 080 päivää | 30 | 360 |
| `cap` | Maalieron katto | 1…10 | 1 | 4 |

### Menetelmä ja näyttö

**Laskenta**  
Ryhmittele ottelut vastustajan ja pelipaikan mukaan. Muodosta aikajärjestyksen säilyttäen mahdollisimman monta paria annetun päivärajan sisällä. Kukin peli käytetään vain kerran.

**Tunnettu tausta**  
Matching Bounds -tutkimuksessa tarkastellaan useiden sallittujen paritusten tuottamia eri tuloksia. Myös vastustajien huomiointi joukkuevertailussa on vakiintunutta.

**Tämän toteutuksen ratkaisu**  
Rajaa vastustaja, pelipaikka, päiväväli ja aikajärjestys. Etsi suurimmalla parimäärällä pienin aikaero sekä tuloksen molemmat ääriarvot. Näytä kaikki kolme toteuttavaa otteluparilistaa.

**Koetulos**  
Veikkausliigan runkosarjoissa 2023 ja 2024 kaikki 132 joukkueparivertailua saivat täyden peiton pitkällä aikarajalla. 30 päivän rajalla vain 81 vertailua saavutti 30 %:n peiton. Naisten Suomi–Ruotsi-esimerkissä peitto oli 22,5 %.

**Tarkista myös**  
Vaihda päiväraja 30:stä 180:een. Tarkista peitto, parimäärä ja tuloksen suunta myös muilla suurimman koon parituksilla.

### Aineistojen alkuperä

- [Mart Jürisoo · Women’s international results](https://github.com/martj42/womens-international-results) · Unlicense
- [OpenFootball · Finland · Veikkausliiga](https://github.com/openfootball/europe/tree/ad0889ecbffdeee33bb2681cb9c7c4e72f1b76ab/finland) · Public domain

### Valikoidut vertailut

- [Ranking in Incomplete Tournaments: The Generalized Win Percentage Method, Efficiency, and NCAA Football](https://journals.sagepub.com/doi/10.1177/15270025241268738)
- [Improving strength of schedule metrics in sports scheduling](https://www.degruyterbrill.com/document/doi/10.1515/jqas-2024-0171/html)
- [Matching Bounds: How Choice of Matching Algorithm Impacts Treatment Effects Estimates and What to Do about It](https://arxiv.org/abs/2009.02776)

## 38 · Tasoitusikkuna

**Kuinka usein joukkue tasoittaa pian takaiskun jälkeen?** Valmennus voi verrata nopeita tasoituksia tilanteeseen, jossa maalien ajat ja loppulukemat säilyvät mutta maalintekijäjoukkueiden järjestys vaihtelee.

[Avaa sovellus](../tyokalut/38-tasoitusikkuna.html) · [Laskenta](../src/methods/38.js)

Esimerkissä eron suunta jäi avoimeksi. Käytä tapahtumajärjestysten vertailuun, vältä tulkintoja joukkueen henkisistä ominaisuuksista. Maalittomat, ristiriitaiset ja epäselvästi ajoitetut pelit on rajattu pois. Loppulukemaan ehdollistettu vertailu ei mittaa henkistä kanttia.

### Kokeile ja tarkista

**Perusesimerkki** · [38.csv](../examples/38.csv) · 492 riviä

Suomen miesten maajoukkue 1990–2025. Aineiston 392 ottelusta 188 täytti ehdot. Mukana on 492 maalia yksikäsitteisillä minuuteilla.

Asetuksina oletusasetukset. Tarkistusluvut · Tasoituksia **6 / 96** · Osuus **6,3 %** · Sekoitusvertailu **9,7 %**

Lisätaulukot · Ottelukohtainen vertailu

**Miesten EM-lopputurnaukset** · [38-extra.csv](../examples/38-extra.csv) · 1 428 riviä

Vuosien 1990–2025 ehdot täyttävät EM-lopputurnausottelut kahdesta näkökulmasta. Epävarmuus arvioidaan otteluittain.

Asetuksina oletusasetukset. Tarkistusluvut · Tasoituksia **40 / 299** · Osuus **13,4 %** · Sekoitusvertailu **13,9 %**

Lisätaulukot · Ottelukohtainen vertailu

### Omat tiedot

Anna kaikki maalit, yksi rivi maalia kohti. Minuutti 1–90, yksilöllinen pelinäkökulman (game) sisällä. Oma maali 1, vastustajan 0. Kahden vastakkaisen näkökulman yhteinen ottelutunnus kuuluu fixture-sarakkeeseen. Rivejä voi olla enintään 35 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `game` | Ottelu | teksti | kyllä | ei |
| `minute` | Maaliminuutti | 1–90 | kyllä | ei |
| `own` | Oman joukkueen maali | 0 / 1 | kyllä | ei |
| `fixture` | Yhteinen ottelutunnus | teksti | ei | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `window` | Aika tasoitukseen | 3…35 min | 1 | 15 |

### Menetelmä ja näyttö

**Laskenta**  
Aloita seuranta, kun tasatilanne muuttuu yhden maalin tappioksi. Tasoituksen on oltava seuraava maali. Laske vertailun odotetut tilanteet ja tasoitukset täsmällisesti kaikista sallituista järjestyksistä.

**Tunnettu tausta**  
Maaliprosesseja, maalien ajoitusta ja pelitilanteen yhteyttä seuraavaan maaliin on tutkittu muun muassa Poisson-malleilla.

**Tämän toteutuksen ratkaisu**  
Pidä maaliajat ja loppulukema ennallaan. Jaa odotettu tasoitusten lukumäärä odotetulla tilannemäärällä erikseen kullekin aikaikkunalle. Arvo kokonaisia otteluita, jotta kahden joukkueen näkökulmat pysyvät yhdessä.

**Koetulos**  
Miesten EM-aineiston 323 ottelusta 273 soveltui analyysiin. Joukkue tasoitti 15 minuutissa 40 kertaa 299 tilanteessa (13,38 %). Vertailuarvo oli 13,87 % ja eron 95 %:n uudelleenotantaväli −2,87…+1,80 prosenttiyksikköä.

**Tarkista myös**  
Tarkista riittävä seuranta-aika ja maaliaikojen yksiselitteisyys. Vertailu tarkistettiin 1 546 maalijärjestyksellä. Epävarmuutta tutkittiin 2 000 ottelutason uusintaotoksella.

### Aineistojen alkuperä

- [Mart Jürisoo · International results](https://github.com/martj42/international_results) · CC0 1.0

### Valikoidut vertailut

- [Temporal dynamics of goal scoring in soccer](https://arxiv.org/abs/2501.18606)
- [How Does the Past of a Soccer Match Influence Its Future? Concepts and Statistical Analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC3511508/)
- [Soccer: is scoring goals a predictable Poissonian process?](https://arxiv.org/abs/1002.0797)

## 39 · Leimavarjo

**Oliko rastiväli hidas vai siirtyikö leimausaika?** Suunnistuskilpailun tulospalvelu voi poimia leimaukset, joiden molemmin puolin näkyy toisiaan kumoavia aikapoikkeamia.

[Avaa sovellus](../tyokalut/39-leimavarjo.html) · [Laskenta](../src/methods/39.js)

Kokeellinen tarkistuslista ajanottajalle. Kahdeksasta profiilin ja kohinan yhdistelmästä neljä saavutti molemmat alkuperäiset tavoitteet. Todellisista virheistä tarvitaan varmennettu loki. Virheet lisättiin simulaatioon. Mallin piste ei ole havainnon virhetodennäköisyys. Myös reitinvalinta voi synnyttää kuvion. Tarkista alkuperäinen loki ja rata ennen johtopäätöksiä.

### Kokeile ja tarkista

**Perusesimerkki** · [39.csv](../examples/39.csv) · 540 riviä

Simulaatio, jossa 30 suunnistajaa juoksee 18 rastiväliä. Kymmenen leimaa on siirretty ja kymmeneen suoritukseen on lisätty pysähdys.

Asetuksina oletusasetukset. Tarkistusluvut · Tarkistettavia leimoja **9** · Yhden välin hälytyksiä **51** · Rastipareja **510**

Lisätaulukot · Ehdokkaat ja kohina · Opetettu malli ja säännöt

**Kuopion MM-profiili** · [39-extra.csv](../examples/39-extra.csv) · 532 riviä

Simuloituja väliaikoja Kuopion MM-kilpailun 2025 rastivälien mediaaneista ja hajonnoista. Mukana on sekä siirrettyjä leimoja että pysähdyksiä.

Asetuksina `weighted=1`, `noise=2.5`, `ranked=1`, `review=8`. Tarkistusluvut · Tarkistettavia leimoja **6** · Yhden välin hälytyksiä **24** · Rastipareja **504**

Lisätaulukot · Ehdokkaat ja kohina · Opetettu malli ja säännöt · Tarkistuslista

**Rata ilman leimavirheitä** · [39-clean.csv](../examples/39-clean.csv) · 504 riviä

Rakennetulla radalla on vaihtelevia väliaikoja ja pysähdyksiä. Yhtään leimausaikaa ei ole siirretty. Laske listan vähimmäispisteet nollaan ja vertaa, kuinka monta turhaa tarkistusta tulee lisää.

Asetuksina `ranked=1`, `review=8`, `reviewMin=30`. Tarkistusluvut · Tarkistettavia leimoja **4** · Yhden välin hälytyksiä **131** · Rastipareja **476**

Lisätaulukot · Ehdokkaat ja kohina · Opetettu malli ja säännöt · Tarkistuslista

### Omat tiedot

Syötä 5 tai useamman suunnistajan kaikki väliajat sekunteina samalta radalta. Käytä 7–55 peräkkäistä väliä. Anna välin kesto, älä kertynyttä aikaa. Vähimmäispisteet vaikuttavat erilliseen tarkistuslistaan, kun listan koko on vähintään yksi. Rivejä voi olla enintään 25 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `runner` | Suunnistajan koodi | teksti | kyllä | ei |
| `leg` | Rastiväli | 1, 2, 3… | kyllä | ei |
| `seconds` | Aika s | > 0 | kyllä | ei |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `threshold` | Pienin aikapoikkeama | 5…90 s | 5 | 30 |
| `cancel` | Vähintään kumoutuu | 30…95 % | 5 | 65 |
| `noise` | Vähimmäispoikkeama suhteessa kohinaan | 0…4 × | 0,25 | 0 |
| `weighted` | Painota tarkempaa väliaikaa | 0 = ei, 1 = kyllä | 1 | 0 |
| `ranked` | Opetettu malli (koe) | 0 = ei, 1 = kyllä | 1 | 0 |
| `review` | Erillinen tarkistuslista, enintään | 0…40 | 1 | 0 |
| `reviewMin` | Listan vähimmäispisteet | 0…100 | 1 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Etsi hitaasti ja nopeasti kuljettujen vierekkäisten rastivälien pareja, joiden yhteisaika on tavanomainen. Vertaa sääntöä erikseen opetettuun malliin. Avaa taulukosta tarkistettavat leimat.

**Tunnettu tausta**  
SplitsBrowser ja muut suunnistustyökalut vertaavat rastiväliaikoja ja arvioivat aikahukkaa. Päätöspuiden tehostaminen ja polun optimointi ovat tunnettuja.

**Tämän toteutuksen ratkaisu**  
Sovita vauhti ilman kahta tutkittavaa väliä. Pisteytä vastakkaisia poikkeamia joko säännöllä tai 70 puun mallilla. Erilliselle listalle voit jakaa tarkistusajan koko tapahtuman kesken niin, ettei yksikään väliaika toistu. Listan vähimmäispisteet tarkistetaan ennen valintaa.

**Koetulos**  
Kuopion MM-kilpailujen neljästä profiilista muodostetuissa 320 simulaatiossa opitun mallin F1 oli 0,746 ja vastamerkkisäännön 0,458. Väärät löydöt vähenivät 3 814:stä 451:een. Löytyneiden siirtojen osuus laski 74:stä 70 prosenttiin.

**Tarkista myös**  
Toisessa kokeessa 30 pisteen vähimmäisraja vähensi turhia tarkistuksia 1 280:stä 292:een 160 simulaatioradalla ilman siirrettyjä leimoja. Virheitä sisältäneillä 400 radalla havaittiin 2 228 siirtoa 3 200:sta. Ilman rajaa löytyi 2 372. Pistemäärä ei vahvista virhettä.

### Aineistojen alkuperä

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [O-Splits · Kuopio WOC 2025](https://github.com/Mariana2000/O-Splits) · Tunnusluvut · Aggregates

### Valikoidut vertailut

- [WinSplits Pro · Terms, errors and time loss](https://obasen.orientering.se/winsplits/help.aspx?lang=en&topic=terms)
- [Decomposing orienteering performance into speed, instability, and mistake severity using split times](https://journals.sagepub.com/doi/10.1177/22150218261460282)
- [SPORTident Orienteering App](https://docs.sportident.com/products/software/orienteering-app)
- [SplitsBrowser · Orienteering results analysis](https://github.com/LukeWoodward/SplitsBrowser)
- [scikit-learn · GradientBoostingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html)

## 40 · Tahtipoimu

**Missä kohtaa luisteluryhmän yhteinen tahti hajoaa?** Muodostelmaluistelun valmentaja saa listan liikkeistä, jotka kannattaa katsoa uudelleen musiikin kanssa.

[Avaa sovellus](../tyokalut/40-tahtipoimu.html) · [Laskenta](../src/methods/40.js)

Kokeellinen työkalu harjoitusvideon ajoituksen tarkistamiseen. Varmenna kello ja katso liike videolta. Yhteinen kellovirhe voi näyttää ryhmän viiveeltä. Varmista kellot ja tarkista ehdotukset videolta. Yksilömallin riippuvuuskorjaus voi peittää viiveitä. Luisteluharjoituksista ei vielä ole varmennettua aineistoa. Älä päättele vertailukellon lukemaa luistelijoiden omasta ajoituksesta.

### Kokeile ja tarkista

**Perusesimerkki** · [40.csv](../examples/40.csv) · 364 riviä

Simuloitu ohjelma, 12 luistelijaa ja 32 liikettä. Mukana on suunniteltuja aaltoja, yhteistä rytminvaihtelua, puuttuvia havaintoja ja 12 viivästettyä suoritusta.

Asetuksina oletusasetukset. Tarkistusluvut · Poikkeamajaksoja **4** · Merkittyjä havaintoja **12** · Suoralla aikavertailulla **129**

Lisätaulukot · Kahden vertailun erot · Kellon tarkistus

**Ulkoinen kello** · [40-extra.csv](../examples/40-extra.csv) · 384 riviä

Simulaatiossa kahdeksan luistelijaa kahdestatoista myöhästyy 180 ms liikkeissä 12–16. Kellokorjaus tunnetaan erillisestä mittauksesta.

Asetuksina `external=1`, `episodes=1`, `instrument=20`. Tarkistusluvut · Poikkeamajaksoja **8** · Merkittyjä havaintoja **40** · Suoralla aikavertailulla **126**

Lisätaulukot · Kahden vertailun erot · Sovitetut jaksot · Kellon tarkistus · Ryhmän jaksot · Ryhmän havainnot

**Kello edistää** · [40-pulses.csv](../examples/40-pulses.csv) · 384 riviä

Simuloitu kello edistää 180 ms liikkeissä 20–24. Riippumaton mittaus on sarakkeessa clock_ms. Lataa tiedosto ja kokeile myös ilman saraketta. Henkilöiden todellinen viive on liikkeissä 12–16.

Asetuksina `external=1`, `episodes=1`, `instrument=20`. Tarkistusluvut · Poikkeamajaksoja **8** · Merkittyjä havaintoja **40** · Suoralla aikavertailulla **153**

Lisätaulukot · Kahden vertailun erot · Sovitetut jaksot · Kellon tarkistus · Vertailupulssit · Ryhmän jaksot · Ryhmän havainnot

### Omat tiedot

Anna tunnus ja liikenumero sekä suunniteltu ja havaittu aika millisekunteina samasta nollapisteestä. Tarvitaan 4–80 osallistujaa, jokaiselta vähintään viisi liikettä ja kullekin liikkeelle neljä havaintoa. offset_ms on henkilökohtainen kellokorjaus. clock_ms on mittauskellon aika miinus riippumaton vertailuaika. Anna sama arvo liikkeen vähintään yhdelle riville jokaiselle liikkeelle tai jätä sarake pois. Molemmat vähennetään ulkoisessa aikavertailussa. Rivejä voi olla enintään 10 000.

| Sarake | Sisältö | Tyyppi | Sarake tarvitaan | Tyhjä solu sallittu¹ |
|---|---|---|---|---|
| `skater` | Luistelijan koodi | teksti | kyllä | ei |
| `cue` | Liikkeen numero | 1, 2, 3… | kyllä | ei |
| `scheduled` | Suunniteltu aika ms | ≥ 0 | kyllä | ei |
| `observed` | Havaittu aika ms | ≥ 0 | kyllä | ei |
| `offset_ms` | Kellokorjaus ms | kokonaisluku ±1 000 | ei | kyllä |
| `clock_ms` | Kellon yhteinen virhe ms | kokonaisluku ±1 000 | ei | kyllä |

¹ Sarakkeen voi olla pakko kuulua aineistoon, vaikka osa soluista saa olla tyhjiä. Myös rivien ja arvojen keskinäiset ehdot tarkistetaan. Tyhjä arvo ja mitattu nolla ovat eri asioita.

### Asetukset

| Avain | Selitys | Arvot | Askel | Oletus |
|---|---|---|---|---|
| `threshold` | Tarkistusraja | 20…250 ms | 10 | 100 |
| `span` | Peräkkäisiä liikkeitä | 1…6 | 1 | 2 |
| `external` | Vertaa suoraan ulkoiseen kelloon | 0 = ei, 1 = kyllä | 1 | 0 |
| `smooth` | Kolmen liikkeen mediaani | 0 = ei, 1 = kyllä | 1 | 0 |
| `episodes` | Sovita poikkeamajaksot | 0 = ei, 1 = kyllä | 1 | 0 |
| `instrument` | Jaksojen mittauskohina (0 = arvio) | 0…150 ms | 1 | 0 |
| `rho` | Mittausvirheiden riippuvuus (ρ) | 0…0,9 | 0,05 | 0 |

### Menetelmä ja näyttö

**Laskenta**  
Vähennä suunniteltu porrastus. Vertaa ryhmään tai ulkoiseen kelloon. Kun otat käyttöön sekä ulkoisen kellon että jaksot, saat myös erillisen listan samaan suuntaan siirtyvistä ryhmistä ja yksittäisistä mittauksista.

**Tunnettu tausta**  
Ryhmäliikkeen synkronia, anturien kellokorjaukset ja muutospisteiden haku ovat tuttuja tutkimusaiheita.

**Tämän toteutuksen ratkaisu**  
Sovita enintään 20 liikkeen yhteinen jakso kalibroidusta ajasta. Salli puuttuvia havaintoja ja anna etukäteen mitattu virheiden riippuvuus. Optimoi erillisten jaksojen kokonaispisteet ja pidä yksilömalli vertailuna. Jos käytössä on riippumaton vertailupulssi, vähennä mitattu kellovirhe liikkeittäin.

**Koetulos**  
Yksilömallin F1 oli 0,826 tunnetulla 70 ms:n satunnaiskohinalla. Peräkkäisten virheiden riippuvuus heikensi tulosta. Korjaus poisti vääriä jaksoja, mutta löysi tällöin vain pienen osan oikeista viiveistä.

**Tarkista myös**  
Simulaatiossa 8 henkilöä myöhästyi 180 ms viidessä liikkeessä. Kun mittauskohina oli 70 ms ja peräkkäisten virheiden riippuvuus 0,7, ryhmämalli sai F1-arvon 0,988. Erillisessä kellokokeessa väärä ryhmäjakso näkyi kaikissa 120 ohjelmassa ilman korjausta. Vertailupulssin 10 ms:n kohinalla tällaisia ohjelmia oli 0 ja 50 ms:n kohinalla 116.

### Aineistojen alkuperä

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [Bååth & Madison · ICMPC 2012 · bayes_timing](https://github.com/rasmusab/bayes_timing) · MIT

Vertailuaineistoa koskeva [MIT License](../research/LICENSE-tapping.txt). Bååth, R. & Madison, G. (2012). The subjective difficulty of tapping to a slow beat. ICMPC, 82–85.

### Valikoidut vertailut

- [Measuring group synchrony: a cluster-phase method for analyzing multivariate movement time-series](https://pmc.ncbi.nlm.nih.gov/articles/PMC3475977/)
- [Competing together: Assessing the dynamics of team–team and player–team synchrony in professional association football](https://www.sciencedirect.com/science/article/pii/S0167945713000262)
- [Accuracy of Marker Actions for the Offline Synchronization of Wearable Devices](https://repositum.tuwien.at/bitstream/20.500.12708/226907/1/Kuegler%20Christoff%20-%202026%20-%20Accuracy%20of%20Marker%20Actions%20for%20the%20Offline...pdf)
- [Optimal detection of changepoints with a linear computational cost](https://arxiv.org/abs/1101.1438)
- [Bååth & Madison · The subjective difficulty of tapping to a slow beat](https://www.sumsar.net/papers/ICMPC_2012_rasmus_baath.pdf)
- [A linear time method for the detection of collective and point anomalies](https://onlinelibrary.wiley.com/doi/full/10.1002/sam.11586)
- [Epidemic changepoint detection in the presence of nuisance changes](https://link.springer.com/article/10.1007/s00362-022-01307-x)
- [Subset Multivariate Collective and Point Anomaly Detection](https://arxiv.org/abs/1909.01691)
