# Maksuaukon siirtokoe

Paikallinen suunnitelma 29.12.2026 ennen viiden uuden kunnan latausta. Tämä on ennalta kirjattu tekninen tarkistus, joka ei ole julkisessa rekisterissä. Tulosta ei käytetä oletusasetusten säätöön.

- Paikkakunnat ovat Helsinki 091, Tampere 837, Turku 853, Oulu 564 ja Kuopio 297. Rajaa kuntakoodin mukaan käyttäen vuoden 2025 Tilastokeskuksen asuttuja kilometriruutuja ja aktiivisia LIPAS-kohteita lajissa 1340.
- Käytä vain paikkakunnan kohteita, joiden maksuttomuustieto on olemassa. Vähintään kahdeksan kohdetta vaaditaan. Tietojen puuttuessa merkitse kunta puuttuvaksi. Älä korvaa toisella.
- Piilota jokaisella kierroksella satunnaisesti kolmannes tiedoista ylöspäin pyöristäen, kuitenkin vähintään neljä. Käytä 200 kierrosta kuntaa kohti, Pythonin Random-siementä 31000 + kuntakoodi. Säde on 2 km, tarkistuksia on kaksi. Säilytä myös tapaukset, joissa epäselviä ruutuja ei jää.
- Vertaa kolmea sääntöä. Mukautuva valitsee toisen tarkistuksen ensimmäisen vastauksen mukaan. Paras kiinteä pari maksimoi ensin taatun hyödyn, sitten neljän vastaushaaran keskiarvon. Peittosääntö valitsee kaksi paikkaa, joiden piirissä on eniten epäselviä asukkaita erikseen laskien. Sido tasatulokset tunnusjärjestyksellä.
- Mittaa todellisten piilotettujen maksutietojen perusteella, kuinka monen asukkaan tilanne selvisi kahdella kysymyksellä. Tulos selviää, jos vähintään yksi lähikenttä on todistetusti maksuton tai kaikki mahdolliset on todettu maksullisiksi. Laske kunnan keskiarvot. Jos molempien vertailujen keskiarvo on nolla, kunta ei osoita suhteellista parannusta.
- Jatkoraja on vähintään 10 % suurempi keskiarvo kuin paremmalla vertailulla vähintään kolmessa kunnassa ilman yhtään taatun vähimmäismäärän alitusta. Jos ehto jää täyttymättä, käsittele mukautuvuuden etua avoimena hypoteesina.
- Koe koskee puuttuvuuden simulointia havaittujen arvojen joukossa. Se ei todista vaikutusta aidosti puuttuvilla tiedoilla, maastoreiteillä tai eri tavalla rajatussa rekisterissä.
