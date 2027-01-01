# Liikelabra

[English](README.en.md) · Pilotit 21–40 · Varattu DOI 10.5281/zenodo.25854249 · [Viitetiedot](CITATION.cff)

**Mitä tapahtuu, jos kaksi lähikenttää suljetaan? Voivatko puuttuvat kuntatiedot kääntää muutoksen suunnan?** Kokeile näitä ja 18 muuta kysymystä omalla koneellasi. Piloteissa käytetään data-analyysiä, optimointia, simulointia ja koneoppimista. Voit vaihtaa kieltä suomen ja englannin välillä.

[Selainohjelma](jakelu/Liikelabra.html) · [Lataa Excel-pohjat](jakelu/Liikelabra-esimerkit.xlsx) · [Pikaopas](jakelu/Liikelabra-opas.pdf) · [Muokattava esitys](jakelu/Liikelabra-opas.pptx) · [Tutkimusraportti](jakelu/Liikelabra-tutkimus.pdf)

Tallenna [Liikelabra.html](https://raw.githubusercontent.com/juhanimerilehto/liikelabra/main/jakelu/Liikelabra.html) omalle koneellesi valitsemalla linkin pikavalikosta **Tallenna linkki nimellä**. Säilytä tiedostopääte `.html` ja avaa tallennettu tiedosto selaimessa. [Lataa koko aineisto ZIP-pakettina](https://github.com/juhanimerilehto/liikelabra/archive/refs/heads/main.zip), jos tarvitset myös oppaat, esimerkit ja lähdekoodin.

## Kokeile ensin

1. **Pura ZIP-tiedosto** ja avaa `jakelu/Liikelabra.html` selaimessa. Jos sait vain HTML-tiedoston, kaksoisnapsauta sitä. Ladattu tiedosto toimii ilman palvelinta, kirjautumista ja verkkoyhteyttä.
2. **Kokeile Roolivaraa.** Vaihda poissaolijoiden määräksi kaksi. Esimerkin 66 poissaoloparista 47 jättää tehtäviä täyttämättä. Ohjelman ehdottaman lisäkoulutuksen jälkeen vastaavia tilanteita jää 16. Kyseessä on simulaatio. Voit palauttaa alkuasetukset valinnalla **Oletukset**.
3. **Tuo oma tiedosto** etusivulta tai pudota se työkalun tuontipainikkeeseen. Valitse tarvittaessa Excel-välilehti ja otsikkorivi. Tarkista ehdotetut sarakkeet ja yksiköt. Voit myös liittää taulukon. Tiedostoehdotus tunnistaa otsikot. Sinä varmistat, mitä tiedot tarkoittavat.
4. **Tarkista tulos.** Säädä yhtä asetusta kerrallaan. Avaa menetelmäkuvaus ja lisätaulukot. Valitse **Taulukko** tai **Riveittäin**. Haku ja lajittelu säilyvät, kun vaihdat näkymää. Vie taulukko CSV-muodossa, kuva PNG- tai SVG-muodossa tai tulosta raportti PDF-tiedostoon.
5. **Tallenna työ** ennen sivun sulkemista. JSON sisältää valitut sarakkeet ja asetukset. Avaa se uudelleen saman julkaisuversion etusivulta tai työkalusta. Tiedosto on salaamaton. Poista suorat tunnisteet ennen tuontia ja suojaa tallennus kuten alkuperäinen aineisto.

Tiedostoraja on 12 Mt aineistolle ja 32 Mt työtiedostolle. Selain lukee XLSX-tiedoston tallennetut arvot. Laske kaavat taulukkolaskennassa ja tallenna tiedosto ennen tuontia. Käytä tekstitiedostoissa UTF-8-merkistöä, CSV- tai TSV-muotoa ja päivämääriä muodossa VVVV-KK-PP. Syötä aikayksiköt mallin mukaan. Lisäsarakkeet ja rivirajat löytyvät [menetelmäkorteista](docs/suunnitelmat.md). Sovellus laskee ilman verkkoyhteyttä. Ulkoiset lähdelinkit avautuvat käyttäjän valinnasta. Voit avata yksittäisen työkalun lisäämällä osoitteen loppuun esimerkiksi `?lang=fi#roolivara`.

## Valitse oma kysymys

[Menetelmät ja esimerkit](docs/suunnitelmat.md) kuvaavat syötteet, tarkistusluvut ja rajoitukset.

Jokainen HTML-tiedosto toimii erikseen. Excel-työkirjassa on 20 perusesimerkkiä. Sovelluksessa on lisäksi 27 valmista vaihtoehtoa, esimerkiksi tieverkko, kyselytaulukot, siirroton suunnistusrata ja vertailukellon mittaus.

| Nro | Työkalu | Mihin sitä voi käyttää? | Pohja |
|---|---|---|---|
| 21 | [Tukilovi](tyokalut/21-tukilovi.html) | Keihin avustusleikkaus kasautuu? | [CSV](examples/21.csv) |
| 22 | [Hakukäänne](tyokalut/22-hakukaanne.html) | Voiko hakemusten jakauma kääntää vertailun? | [CSV](examples/22.csv) |
| 23 | [Roolivara](tyokalut/23-roolivara.html) | Mihin tehtävään tarvitaan varahenkilö? | [CSV](examples/23.csv) |
| 24 | [Vuorojousto](tyokalut/24-vuorojousto.html) | Kestääkö vakiovuoro yhden peruutuksen? | [CSV](examples/24.csv) |
| 25 | [Taukakaiku](tyokalut/25-taukakaiku.html) | Palaako ryhmä tauon jälkeen? | [CSV](examples/25.csv) |
| 26 | [Kenttäkato](tyokalut/26-kenttakato.html) | Entä jos kaksi lähikenttää suljetaan? | [CSV](examples/26.csv) |
| 27 | [Rajavuoro](tyokalut/27-rajavuoro.html) | Missä naapurikunnat hyötyvät toisistaan? | [CSV](examples/27.csv) |
| 28 | [Lajilenkki](tyokalut/28-lajilenkki.html) | Mahtuvatko uinti ja ulkosali samalle lenkille? | [CSV](examples/28.csv) |
| 29 | [Maksuaukko](tyokalut/29-maksuaukko.html) | Minkä kentän maksutieto kannattaa selvittää? | [CSV](examples/29.csv) |
| 30 | [Tuntisiirto](tyokalut/30-tuntisiirto.html) | Riittääkö kellonaikojen muutos selittämään eron? | [CSV](examples/30.csv) |
| 31 | [Sohjojälki](tyokalut/31-sohjojalki.html) | Näkyykö eilinen lumi tämän päivän pyöräilyssä? | [CSV](examples/31.csv) |
| 32 | [Paluukaiku](tyokalut/32-paluukaiku.html) | Vastaako illan paluu juuri saman aamun liikennettä? | [CSV](examples/32.csv) |
| 33 | [Kiertovara](tyokalut/33-kiertovara.html) | Kuinka monta pyörää tarvitaan päivän alussa? | [CSV](examples/33.csv) |
| 34 | [Ikäviive](tyokalut/34-ikaviive.html) | Auttaako viidennen luokan tulos kolmen vuoden päähän? | [CSV](examples/34.csv) |
| 35 | [Peittoraja](tyokalut/35-peittoraja.html) | Kestääkö muutoksen suunta puuttuvat kuntatiedot? | [CSV](examples/35.csv) |
| 36 | [Kyselykolmio](tyokalut/36-kyselykolmio.html) | Minkä kahden kysymyksen ristiintaulukko auttaisi eniten? | [CSV](examples/36.csv) |
| 37 | [Vastapari](tyokalut/37-vastapari.html) | Miltä joukkueet näyttävät samoja vastustajia vastaan? | [CSV](examples/37.csv) |
| 38 | [Tasoitusikkuna](tyokalut/38-tasoitusikkuna.html) | Kuinka usein joukkue tasoittaa pian takaiskun jälkeen? | [CSV](examples/38.csv) |
| 39 | [Leimavarjo](tyokalut/39-leimavarjo.html) | Oliko rastiväli hidas vai siirtyikö leimausaika? | [CSV](examples/39.csv) |
| 40 | [Tahtipoimu](tyokalut/40-tahtipoimu.html) | Missä kohtaa luisteluryhmän yhteinen tahti hajoaa? | [CSV](examples/40.csv) |

## Käytä omassa ohjelmassa

Komentorivi, JavaScript ja Python-sovitin edellyttävät Node.js-versiota 20 tai uudempaa. Aja seuraavat komennot puretun lähdepaketin kansiossa. [Erikseen asennettavat kirjastot](jakelu/kirjastot/README.md) ovat kansiossa `jakelu/kirjastot`.

```text
node cli.cjs list
node cli.cjs describe 39
node cli.cjs run 39 --case 1 --set review=8 --set reviewMin=30 --format report3
node cli.cjs run 40 --case 2 --format json --en
```

Yllä oleva Leimavarjon komento palauttaa kuusi riviä otsikon lisäksi. Kahdeksan on enimmäismäärä. Kun kohtaa `--set reviewMin=30` ei käytetä, tarkistuslistalle tulee kahdeksan riviä.

```javascript
const lab = require('./index.js')
const report = lab.runCase(36, 2)
console.log(report.audit.gapBest) // 9
const csv = lab.exampleCSV(23)
console.log(lab.suggest(csv)[0].name) // Roolivara
console.log(lab.run(23, csv, {absent: 2}, 'fi').summary)
```

```python
from pathlib import Path
import liikelabra as lab

print(lab.run(36, Path("examples/36.csv"), marginal=0.5)["summary"])
print(lab.run_case(39, 1, review=8, reviewMin=30)["reports"][-1]["rows"])
Path("tyo.json").write_text(lab.save_work(40, case_number=2), encoding="utf-8")
```

Pythonin `run` hyväksyy polkuolion, taulukkotekstin, sanakirjarivejä ja DataFrame-taulukon tavallisilla luku- ja tekstisarakkeilla. Koodissa käytetään sarakkeiden teknisiä nimiä. Selain hoitaa Excel-tuonnin ja sarakkeiden yhdistämisen. Kaikki rajapinnat käyttävät samaa laskentaa.

## Mitä näyttö kertoo?

- [Kokeet ja tulokset](docs/kokeet.md) sisältävät myös hylätyt tavoitteet. Laskennalliset rajat, mitatut aineistot ja keinotekoiset virheet on erotettu toisistaan.
- [Alkuperäisyysarvio](docs/uutuus.md) vertaa jokaista ratkaisua kirjallisuuteen ja aiempaan työhön. [Hakupäiväkirja](research/searches.json) ja [85 lähdeviitettä](src/literature.json) kuvaavat tarkastelun rajat.
- [Käyttöehdot ja aineistot](docs/aineistot.md), [kuvitus](docs/kuvitus.md), [algoritmit](docs/menetelmat.md), [matemaattiset perustelut](docs/proofs.md) ja [toistaminen](docs/toistaminen.md) täydentävät ohjelmaa. Kokoelman ZIP-paketin voi rakentaa komennolla `python tools/package.py`.

Käyttöliittymä on testattu Windowsissa Bravella, Chromella, Edgellä ja Firefoxilla. Kokeellisen pisteytyksen löydökset on tarkistettava alkuperäisestä aineistosta. Käytä suunnittelulaskelmia ja koosteita päätöksenteon tukena. Ihmisiä koskevat päätökset vaativat asianmukaisen erillisarvioinnin.

## Tietoa kokoelmasta

Kokoelman ylläpitäjä on Juhani Merilehto. Toteutuksessa ja dokumentoinnissa on käytetty tekoälyä. [MIT-lisenssi](LICENSE) koskee ohjelmakoodia. Kuvituksella ja ulkopuolisilla aineistoilla on omat ehtonsa. Vertailu ei osoita maailmanlaajuista ensisijaisuutta tai riippumatonta kenttävalidointia.

Tutustu myös [Sports Data Pilots -kokoelman](https://github.com/juhanimerilehto/sports-data-pilots) ensimmäiseen 20 Python-pilottiin.
