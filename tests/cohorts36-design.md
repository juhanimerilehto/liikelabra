# Lisäkoe 36 · ristiintaulukon ennakkovalinta toisilla vuosilla

Asetelma kirjoitettiin ennen vuosien 2015–2021 vastausaineistojen käsittelyä. Vuoden 2023 vertailutulos, aikaisempi simulaatio, rakennetut vastaesimerkit sekä aiempien vuosien koodikirjojen yksittäiset lukumäärät olivat jo tiedossa. Kyseessä on paikallinen koesuunnitelma. Asetelmaa ei ole rekisteröity ulkopuolisesti.

## Tutkimuskysymys

Pieneneekö vähintään kahta ehtoa kolmesta koskeva epävarmuusväli yhtä paljon, kun neljälle luokkatasolle valitaan yksi yhteinen lisätaulukko ennen kuin parien todellisia tietoja käytetään? Takaako valinta lasketun rajan? Kuinka paljon jää valinnan jälkeen parannettavaa, jos kaikki todelliset taulukot voisi nähdä etukäteen?

## Ennalta määritelty aineisto

- CDC:n yhdysvaltalainen kansallinen YRBS vuosilta 2015, 2017, 2019 ja 2021. Neljä luokkatasoa 9–12 vuodessa. Vuoden 2023 vertailuaineisto jätetään ulkopuolelle.
- Indikaattori A tarkoittaa, että tunti liikuntaa ei täyty jokaisena seitsemänä päivänä. B tarkoittaa alle kahdeksan tunnin arkiunta ja C sitä, ettei ole osallistunut joukkueeseen viimeisen vuoden aikana. Lue vain luokkataso ja nämä kolme luokitusta. Tarkista jokaisen vuoden muuttujat kyseisen vuoden SPSS-kuvauksesta ja vastausten määrät koodikirjasta ennen yhdistämistä.
- Mukaan otetaan vain rivit, joilla kaikilla kolmella on kyllä/ei-vastaus ja luokkataso on tiedossa. Älä tallenna vastausrivejä. Tallenna vain luokkakohtaisia laskureita, kun saman ryhmän jokaisessa 8 solussa on yli 10 vastausta. Hylkää vuosi kokonaan, jos tarkistus epäonnistuu, ja kerro miksi. Yritystä saa korjata dokumentoidun tiedostorakenteen perusteella.
- Kohteena ovat havaitut taulukot. Ei painotusta, yksilöpäätelmiä, syypäätelmiä eikä arviota muutoksesta väestössä. Jokainen vuosiluokka painaa yhtä paljon sen vuoden valinnassa.

## Ensisijainen tarkistus

1. Anna ohjelmalle vain kolme tarkkaa marginaalia luokkatasoa kohti. Valitse kyseiselle vuodelle yhteinen BC, CA tai AB, joka minimoi suurimman mahdollisen keskileveyden, kun lisätieto annetaan kokonaisprosentteina (toleranssi ±0,5 prosenttiyksikköä).
2. Vertaa tähän leveimmän mahdollisen pariosuuden keskiarvon sääntöä, kiinteää vuoden 2023 CA-valintaa sekä jokaiselle luokkatasolle erikseen optimoitua paria. Tasatilanteessa käytä järjestystä BC, CA, AB. Tulosta myös kaikki tasatulokset.
3. Paljasta sen jälkeen kaikille kolmelle vaihtoehdolle todellinen pariosuus pyöristettynä lähimpään kokonaisprosenttiin. Puolikas pyöristetään ylös. Laske toteutuneet leveydet ja vertaa jälkikäteen parhaaseen yhteiseen pariin. Tätä arvoa ei saa käyttää alkuperäiseen valintaan.
4. Vähintään kahden ehdon havaittu osuus pitää sisältyä jokaiseen pyöristyksen sallimaan väliin. Yhdessäkään vuodessa havaittu keskileveys ei saa ylittää vastaavan parin ennalta laskettua ylärajaa. Vertaa jokaista rajaa erikseen kahdeksan solun lineaariseen optimointiin. Numeerinen toleranssi on 0,00001 prosenttiyksikköä.
5. Jos ehdotettu valinta voittaa yksinkertaisen säännön toteutuneessa leveydessä vähintään 0,5 prosenttiyksikköä vähintään kolmessa vuodessa neljästä, katso se tämän koesarjan käytännön eroksi. Muulloin jätä hyöty vahvistamatta riippumatta siitä, mitä simulaatiossa nähtiin.

## Herkkyys ja toistaminen

Toista sama pyöristämällä myös kolme alkuosuutta kokonaisprosentteihin ja antamalla niille ±0,5 prosenttiyksikön toleranssi. Raportoi raja ja havaittu ero erikseen. Tarkistuksen lähteinä ovat [CDC:n aineistot ja koodikirjat](https://www.cdc.gov/yrbs/data/national-yrbs-datasets-documentation.html). Pääkoe tehdään kaikilla neljällä vuosikerralla ilman tuloksiin perustuvaa rajausta.
