# Lisäkoe 26 · yksi yhteinen sijainti ja tarkistettavat kenttäparit

Suunnitelma kirjattiin ennen tarkennetun geometrian toteutusta. Tutkitut kaupungit, aiempien kokeiden tulokset ja alkuperäisten rajojen laskutapa olivat tiedossa. Suunnitelma on paikallinen. Tavoitteena on löytää tarkempi vaihtoehto karkealle etäisyysrajalle sekä hyödyllinen päätös epävarmuuden vallitessa.

## Kysymys

Kunta haluaa tietää, mitkä remontit kannattaa tarkistaa yhdessä. Mittaamme lisämenetystä, jonka yhtäaikainen sulku aiheuttaa verrattuna kahteen erilliseen sulkuun. Samassa ruudussa vain yksi pari kerrallaan voi olla kahden viimeisen kentän joukko. Oletetaan, että kunkin asukkaan sijainti voi vaihdella oman ruutunsa suljetun kiekon sisällä muista ruuduista riippumatta. Tasatilanteessa palveluetäisyys tasan säteen päässä kelpaa.

Tavoitteena on kiristää yhtä paria koskevia rajauksia ja laskea yhdelle ennalta valitulle parille suurin mahdollinen ero siihen, että kaikki sijainnit nähtäisiin ennen valintaa. Lisäksi etsitään vähiten pahimmassa tapauksessa häviävä lyhyt tarkistuslista. Listan arvo on sen yhden parhaan parin tulos, kun sijainnit tiedetään. Tarkistuksen kohteena on sama lisämenetys koko ajan. Maksimoitava asukasmäärä tulkitaan varoitukseksi, ei sulkusuositukseksi.

## Ennalta määritetyt tarkistukset

1. Vertaa laskentaa erilliseen tarkistukseen, joka tutkii alueen muulla kuin sovelluksen jakomenetelmällä. Ainakin 150 pientä asetelmaa. Tarkista erikseen kaksi toisistaan erillistä ympyrää, sivuaminen, täsmälleen palveluetäisyydellä oleva kohde, samaa keskusta käyttävät kohteet, päällekkäiset kentät, kolmas vaihtoehto, nollavirhe ja usean kentän yhdistäminen. Epävarmalla tarkkuusrajalla voi palauttaa ulkorajan, mutta se ei saa jättää todellista pistettä pois.
2. Ratkaise pienet kuntakartat myös luettelemalla mahdolliset ruutukohtaiset vaihtoehdot ja lyhyet tarkistuslistat. Vertaa annettua pahinta tappiota sekä saavutettavia esimerkkisijoituksia. Tarkista listojen koko 1, 2 ja 3. Ota mukaan tasapelit.
3. Käytä samoja 16 alueaineistoa kuin `product_places.py`. Päätarkastelussa kukin LIPAS-kenttä on erillinen, palveluetäisyys 2 km, kotiruudun säde 0,71 km. Toista etäisyyksillä 1 ja 3 km ja yhdistämällä 100 metrin ketjut 2 km:n kokeessa. Mukana ovat vain aineiston paikat. Maantieteellinen sijainti ei sisällä matka-aikoja.
4. Raportoi, kuinka moni mahdolliseksi aiemmin luokiteltu ruutu–pari-yhdistelmä poistuu, miten kaikkien asukasylärajojen summa muuttuu ja laskeeko pahin valintatappio kunnan ruutukeskipisteisiin nähden. Summassa sama asukas voi esiintyä useita kertoja. Raportoi yhden, kahden ja kolmen paikan listojen suurin menetys. Yksittäistä ennalta valittua paria pidetään hyödyllisenä parannuksena, jos samaa laskentatarkkuutta käyttäen vähintään kolmessa kunnassa pahin tappio pienenee ainakin 10 % keskikohtien suurimman lisämenetyksen valinnasta. Nollanimittäjää ei lasketa mukaan.
5. Jos rajat eivät ole käytetyllä numeerisella tarkkuudella täsmällisiä, merkitse ero. Keskipistearviot, laajat ulkorajat sekä todistetut mahdollisuudet pidetään eri lukuina. Korjauksista ei päätellä todellista väestön sijaintia, kuntarajojen ulkopuolista kattavuutta tai palvelujen laatua.
