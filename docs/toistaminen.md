# Näin toistat Liikelabran tulokset
[Alkuun](../README.md) · [Kokeet ja havainnot](kokeet.md) · [Lähteet](aineistot.md) · [Tekniset perustelut](proofs.md) · [English instructions below](#reproduction-in-english)

## Mitä tarvitset?

Sovellukseen riittää nykyinen verkkoselain. Ohjeen loput vaiheet on tarkoitettu laskennan ja lähdekoodin tarkistamiseen. Pura lähdepaketti omaan kansioonsa. Suorita komennot siellä hakemistossa, jossa ovat `package.json` ja `liikelabra.py`. Käytä tälle työlle omaa Python-ympäristöä. Komennot `python` ja `node` pitää löytää hakupolusta. Älä kytke Pythonin tarkistuslauseita pois asetuksella `-O`.

Tässä versiossa käytettiin 64-bittistä Windowsia, Node.js 20.7.0:aa ja CPython 3.10.9:ää. Numeerisissa kokeissa käytetyt kirjastoversiot ovat [requirements-tests.txt](../tools/requirements-tests.txt) ja lähdepoimintojen muunnosten lisäkirjastot [requirements-sources.txt](../tools/requirements-sources.txt). Nämä versiot kuvaavat kokeen ympäristöä. Itse HTML-sovellus ja komentorivi eivät käytä Python-kirjastoja. Python-sovitin käyttää paikallista Node.js-versiota 20 tai uudempaa.

## 1. Tarkista tiedostot ja kokeile yhtä tapausta

Zenodon julkaisuarkistossa on `SHA256SUMS.txt` paketin juuressa. Tarkista tiedostot sen avulla ennen uudelleenrakennusta. GitHubin omasta lähdekoodiarkistosta voit rakentaa tarkistussummat sisältävän paketin kohdassa 4 kuvatulla tavalla. Esimerkiksi Linuxissa käytä `sha256sum -c SHA256SUMS.txt`. Windowsissa yksittäisen tiedoston saa tarkistettua PowerShellissä komennolla `Get-FileHash -Algorithm SHA256 jakelu/Liikelabra.html`. Vertaa tulosta saman tiedoston riville merkittyyn arvoon. Tarkistussumma osoittaa, vastaako tiedosto vertailuarvoa. Lähteen luotettavuus arvioidaan erikseen.

```text
node cli.cjs list
node cli.cjs describe 36
node cli.cjs run 36 --case 2 --format json
node cli.cjs run 39 --case 1 --set review=8 --format report3 --en
node --test tests/smoke.cjs tests/product.cjs
python tools/manifest.py
python tools/check_workbook.py
python tools/score2027.py --self-test
```

Kyselykolmion vaihtoehdossa 2 tavoite on vähintään kaksi ehtoa kolmesta. Tarkista tuloksesta `audit.gapBest`. Esimerkissä se on 9 prosenttiyksikköä. Leimavarjon kolmannessa lisätaulukossa on otsikon lisäksi kahdeksan tarkistuspaikkaa. Jono saa sisältää rajan alittavia tapauksia. Luvut eivät todista yhdenkään leimauksen virheellisyyttä.

## 2. Toista laskennalliset kokeet ilman alkuperäisten aineistojen lataamista

Luo halutessasi erillinen ympäristö komennolla `python -m venv .venv` ja aktivoi se. Asentaminen voi edellyttää verkkoa, jos paketteja ei ole valmiiksi paikallisessa varastossa. Itse laskenta käyttää mukana olevia aineistoja.

```text
python -m pip install -r tools/requirements-tests.txt
python tools/replicate.py --extended --fit-check
```

Komento testaa aineistojen tarkistussummat, keinotekoisten esimerkkien muodostuksen, Excel-sisällön, vuoden 2027 pisteytysohjelman ja Kyselykolmion laskentarajat. Se laskee 35 tulosraporttia. Perusajo ilman valitsimia kattaa 25 tämän version raporttia. `--extended` lisää yhdeksän aiempaa vertailua ja `--fit-check` Leimavarjon uuden opetuksen. Jos tarvitset vain muutaman testin, käytä esimerkiksi `python tools/replicate.py --only product-identity rounding36 transfer39 group40 cohorts36 review39 reference40`.

Jokainen ajo saa oman kansion `_work/reproduction-…`, johon tallentuvat JSON-tulokset, lokit ja `verification.json`. Vertailu edellyttää samat avaimet, lukumäärät ja järjestykset. Liukuluvuissa sallitaan 10⁻⁷:n absoluuttinen tai 10⁻⁸:n suhteellinen ero. Roolivaran vertailun konekohtaiset ajat ja Node-versio ohitetaan. Opetus tarkistaa myös, vastaavatko muodostetut puut mukana olevaa mallia. Älä käytä `tests/learn39.py --fit` -valitsinta tarkistuskopiossa. Se vaihtaa tallennetun mallin.

- [Puhdas paikallinen ajo](../tests/results/verification-offline.json) käyttää puretun paketin aineistoja.
- [Raakatiedostot sisältävä ajo](../tests/results/verification.json) tarkistaa lisäksi alkuperäisten lähteiden paikalliset versiot.
- [Laskentasäännöt](menetelmat.md), [kokeiden asetelmat](../tests/product-design.md), [jatkokierros](../tests/product-round3.md), [ryhmäkokeen suunnitelma](../tests/group40-design.md) ja [tulosten tulkinta](kokeet.md) auttavat arvioimaan, mihin havainto yleistyy.

Molemmissa ajoissa verrataan samaa ohjelmaa ja samoja vertailutietoja. Ne testaavat toistettavuutta. Käyttöönottotutkimus uudessa organisaatiossa on erillinen tehtävä.

Hakukäänteen ja Tuntisiirron herkkyysrajat voi tarkistaa komennolla `python tools/replicate.py --only swaps22 annual22 drift30`. Ensimmäinen vaihe käy läpi mahdolliset päätösmäärät. Toinen tutkii, kuinka monta vaihtoa vuosipainon tunteminen säästää. Kolmas tarkistaa tuntijakaumat erillisellä optimoinnilla. [Perusteluissa](proofs.md) on kummankin menetelmän oletukset ja laskentatapa.

Kenttäkadon uudet vertailut ja Maksuaukon hinnastot voi toistaa erikseen komennolla `python tools/replicate.py --only geometry26 dependence29`. Komennot `python tests/geometry26.py --local` ja `python tests/dependence29.py --local` tarkistavat pienten esimerkkien matematiikan. Kuntakoe tarvitsee kokoelman lähdepaketista löytyvät 16 alueaineistoa. Lisäkokeet eivät korvaa riippumatonta tarkistusta.

## 3. Valinnainen tarkistus alkuperäisistä tiedostoista

Tavalliseen toistoon riittää vaihe 2. Lähdetiedostojen muunnosten testiin tarvitaan myös tutkittujen ajankohtien lähdepoiminnat. Lähteiden ajantasainen sisältö voi olla eri. Älä muokkaa vertailusummia saadaksesi testin läpi.

1. Asenna lisäkirjastot komennolla `python -m pip install -r tools/requirements-sources.txt`.
2. Sijoita [ensimmäisen luettelon](sources.json) 75 lähdetiedostoa niissä mainituilla nimillä kansioon `_work/sources`. Polun voi korvata ympäristömuuttujalla `LIIKELABRA_SOURCES`. Alkuperäisten Helsingin laskuri- ja HSL-tiedostojen vaihtoehtoinen hakemisto on `LIIKELABRA_CACHE`.
3. Sijoita [toisen luettelon](product-sources.json) 89 tiedostoa kansioon `_work/inputs`. Tarkista tiedostonimet, versiot ja saatavuus [aineistokuvauksista](aineistot.md). [Noutorutiinit](../research/acquire.py) ja [Digiroad-esimerkki](../research/download_roads.py) koskevat osaa lähteistä. Verkosta noutaminen ei ole osa tarkistusajoa. Kaikkia vanhoja poimintoja ei välttämättä saa enää samanlaisina.
4. Suorita `python tools/replicate.py --extended --fit-check --raw`. Tarkistukset perustuvat [lähdeluetteloon](../tools/manifest.py), [perusaineistojen muunnoksiin](../tools/replay.py) ja [lisäaineistojen muunnoksiin](../tools/replay_inputs.py). Aiemmin koottujen profiilien alkuperä ja rajaukset on kuvattu lähteissä. Koosteista ei voida palauttaa yksittäisiä suorituksia. Uusi 2015–2021-kooste tallentaa sarakenumerot ja lähdeversiot tiedostoon [cohorts36.json](../research/data/cohorts36.json). Valinnainen verkkotarkistus `python research/cohorts36.py` laskee sen uudelleen CDC:n lähteistä ja vertaa mukana oleviin lukuihin tallentamatta henkilörivejä.

## 4. Käyttöliittymä ja ohjelmistopaketit

```text
node build.cjs
node tools/cards.cjs
node tools/guide.cjs fi
python tools/libraries.py
python tests/libraries.py
python tools/package.py --check
```

Rakennus tekee uudelleen yhdistetyn sovelluksen ja erilliset HTML-tiedostot. Korttigeneraattori tekee kaksi menetelmäopasta. Kaikki 20 työkalua ja esimerkit sisältyvät yhteen kokoelmaan.

Pakkaus tuottaa yhden ZIP-tiedoston ja tarkistussumman kansioon `jakelu`. Tarkista koskematon, purettu paketti komennolla `python tools/verify_release.py --extracted`.

[Tutkimusraportti](../jakelu/Liikelabra-tutkimus.pdf) on mukana valmiina. Valinnainen tarkistus `python tools/check_report.py` käy läpi 32 sivua, sisällysluettelon, 61 kuvioarvoa, 77 menetelmäkohtaista lukua, 86 lisätaulukoiden arvoa ja linkkien kohteet suhteessa lähdeluetteloon. Vertailu käyttää esimerkkejä ja tallennettuja koetuloksia. Se ei testaa verkkosivujen saatavuutta. Tarkistukseen käytettiin PyMuPDF-versiota 1.22.3. Uudelleenladonnassa käytetään ReportLab-versiota 4.4.10 ja asennettuja Segoe UI -fontteja. Komento `python tools/report.py` luo tiedoston `output/pdf/Liikelabra-tutkimus.pdf`. Tarvittaessa aseta `LIIKELABRA_FONT_DIR` kansioon, josta löytyvät `segoeui.ttf` ja `segoeuib.ttf`. Tarkasta uusi vedos ja siirrä se jakeluun erikseen. Nämä paketit ja fontit eivät ole sovelluksen riippuvuuksia.

Selainkokeiden erillinen testiympäristö käytti Node.js-versiota 24 ja Playwrightia 1.62.1. Tarvitset paikallisen Chromium-pohjaisen selaimen. Aseta `EDGE_PATH` oman selaimen suoritettavaan tiedostoon, jos käytät muuta polkua kuin Windowsin oletusta. Yhteensopivuuskoe tunnistaa lisäksi `BRAVE_PATH`- ja `CHROME_PATH`-muuttujat. Aja kokeet työskentelykopiossa, sillä selaintestit kirjoittavat tuloksensa `tests/results`-kansioon.

```text
npm install --no-save --ignore-scripts --package-lock=false playwright@1.62.1
node tests/browser.cjs
node tests/excel.cjs
node tests/product_browser.cjs
node tests/accessibility.cjs
node tests/finder.cjs
node tests/compatibility.cjs
node tests/regret_ui.cjs
node tests/places_ui.cjs
node tests/annual_ui.cjs
node tests/rows_ui.cjs
```

[Firefoxin erilliskoe](../tests/firefox.py) käyttää Pythonin vakiokirjastoa, Node.js:ää ja paikallista Firefoxia. Komento `python tests/firefox.py` käynnistää selaimen ilman näkyvää ikkunaa ja omalla tilapäisellä testiprofiililla. Aseta tarvittaessa `FIREFOX_PATH`. Koe käy läpi 47 esimerkkiä molemmilla kielillä ja tarkistaa myös työkirjatuonnin sekä PNG-viennin. Selaimen testirajapinnan [kuvaus on Mozillan dokumentaatiossa](https://firefox-source-docs.mozilla.org/remote/marionette/Protocol.html). Jakelusivun kokeeseen tarvitaan kaikki paketit.

[Ohjeiden koe](../tests/readme.py) ajetaan paikallisille, itse rakennetuille paketeille komennolla `python tests/readme.py`. Se suorittaa README-tiedostojen esimerkkikoodin väliaikaisissa työkansioissa ja asentaa molemmat paikalliset kirjastot ilman verkkoa. Käytä vain luotettavia lähdetiedostoja. Komento käyttää Pythonin venv-moduulia ja npm:ää.

## 5. Vuosi 2027

[Ikäviiveen pisteytys](../tools/score2027.py) vertaa vuoden 2027 kahdeksannen luokan alueosuuksia kahteen ennalta tallennettuun 192 alueen laskelmaan. Kun vertailukelpoinen tilasto on olemassa, syötä UTF-8-tiedosto otsikoilla `area,year,grade8` komennolle `python tools/score2027.py toteumat.csv`. Käytä samoja alueita, määritelmää ja prosenttiasteikkoa. Ohjelman oma testi käyttää rakennettuja tuloksia. Toteumatesti on vielä avoin.

## Reproduction in English

Extract the full source bundle and run commands from its root in a disposable copy. The browser app runs offline without setup. The CLI and the Python adapter use Node.js 20 or newer. For a numerical replay, use CPython 3.10.9, install `tools/requirements-tests.txt` in an isolated environment, then run `python tools/replicate.py --extended --fit-check`. Do not disable assertions. The command writes 35 reports and separate logs to a new directory under `_work`. It uses only bundled inputs and verifies the trained model without replacing it. For the new uncertainty analyses, run `python tools/replicate.py --only swaps22 annual22 drift30`. With PyMuPDF installed, `python tools/check_report.py` compares the Finnish report with the examples and saved test outputs. The optional `--raw` step needs the historical inputs described in section 3.

For the product build, follow section 4. Rebuilding the app, validating the workbook, generating the input for the guides and testing both local libraries are separate checks. The delivered presentation, PDF and Excel files are preserved as supplied. Browser tests were conducted on Windows with three Chromium-based browsers and Firefox. The Firefox check uses a fresh temporary profile. Build a single archive with `python tools/package.py --check`. The Zenodo ZIP includes `SHA256SUMS.txt`. Check the extracted archive with `python tools/verify_release.py --extracted`. For a GitHub download, build the release archive first to generate that manifest. The optional report check uses PyMuPDF. The numeric checks and packaged applications do not require it. Set the environment variables listed in section 4 to your local browser paths. The documentation and tests distinguish software correctness, agreement on a measured dataset, and simulated detection performance. None establishes clinical utility or real-world effectiveness on its own.
