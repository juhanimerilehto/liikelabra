# Lisäkoe 40 · yhteinen kellohäiriö ja erillinen vertailukello

Aiemmassa kokeessa yhteinen kellovirhe aiheutti vääriä ryhmälöydöksiä. Suunnitelma kirjattiin ennen tätä paikallista lisäkoetta. Aikaisempi luistinmalli ja [ryhmäkokeen](group40-design.md) tulokset tunnetaan. Ulkopuolista rekisteröintiä ei ole.

## Oletus

Tarkasteltava asema tallentaa liikkeet käyttäen kelloa, joka on poikennut oikeasta ajasta hetkittäin. Erillinen riippumaton vertailupulssi näyttää poikkeaman jokaisella liikkeellä. Ajoitusta ei korjata ryhmän omasta mediaanista, koska se voisi hävittää aidon yhteisen viiveen. Korjauksen merkki on havaintokello miinus erillinen vertailu. Saman liikkeen pulssi on kaikille sama. Käytä lisäksi henkilön mahdollista vakiokorjausta.

## Koe

- Generoi 120 ohjelmaa per ehto 12 henkilölle ja 36 liikkeelle. Käytä aiempaa simulaattoria, 70 ms:n kohinaa, peräkkäisten virheiden riippuvuutta 0,7, noin 5 % puuttuvia havaintoja ja siemeniä 1 043 000–1 043 119. Ulkoisessa ajassa käytä ryhmäjaksojen oletusrajaa 100 ms, pituutta vähintään kaksi, mitattua 70 ms:n mittausvirhettä ja riippuvuutta 0,7.
- Lisää kelloon +180 ms liikkeissä 13–17. Samanaikaisesti joko ei lisättyä liikettä tai 8 taikka 12 henkilöä myöhästyy aidosti 180 ms viidellä liikkeellä. Älä muuta muita arvoja. Kellopulssien tarkkuus vaihtelee. Vertaa korjaamatonta, täsmällistä ja riippumattomalla normaalikohinalla (keskihajonta 10, 25 ja 50 ms) mitattua pulssia. Sisällytä myös väärän etumerkin käyttö varoittavana virhetapauksena. Kohinan siemenet alkavat arvosta 1 044 000.
- Tarkka pulssi pitää palauttaa vertailu ilman kellohäiriötä jokaiselle henkilölle ja liikkeelle. Ryhmäjaksojen alkua ja loppua, valittuja henkilöitä, pisteitä ja korjattuja jäännöksiä verrataan. Keskeneräinen tai ristiriitainen kalibrointi tulee hylätä.
- Ensisijainen käytännön koe on 10 ms:n kohina. Tavoitteena on, että virheellinen ryhmäjakso syntyy enintään viidessä prosentissa ohjelmista ilman oikeaa siirtymää, ja kahdeksan oikeasti myöhästyvän henkilön kokeessa F1 laskee enintään 0,05 täsmällisestä. Raportoi myös kaikkien myöhästyminen ja epätarkemmat pulssit.
- Kuvitteellisten kellojen koe ei osoita, että kahdella oikealla mittausjärjestelmällä saavutetaan vastaava tarkkuus. Kelloilla ei saa olla samaa virhelähdettä.
