# Käytännön jatkokokeet 25 ja 40

Kirjattu ennen uusien asetusten tuloksia. Molemmat säilyttävät aiemman päätöksen ja testit oletuksena. Aineistojen valinta ja simulaatiot eivät ole riippumatonta ulkopuolista validointia.

## 25 · Käynnit samana viikonpäivänä

Valitse toteutuneista kerroista vähintään neljän välipäivän jälkeen pidetyt kerrat. Vertaa saman viikonpäivän kertoihin, joilla oli lyhyempi tauko. Kumpaakin edeltävän tauon on oltava kokonaan tunnettu. Välin ensimmäinen päivä on edellinen pidetty kerta, viimeinen seuraava pidetty kerta. Poista molemmat ryhmät koskevat puuttuvat jaksot. Rajaa parin päivämäärien ero 56 päivään ja käytä kutakin kertaa kerran. Optimoi ensin parimäärä, sitten kalenterietäisyyksien summa. Käyttäjä saa rajata pitkän tauon alun. Ryhmäkoolla käytetään prosenttiyksikköjä, ilman sitä käyntimääriä.

- Kokeile 120 pientä kalenteria eri taukorajoilla ja vertaa erilliseen yleiseen paritukseen. Tarkista tunnettuus, päivärajat ja parien yksikäsitteisyys. Testaa puuttuva päivä ja todellinen nolla.
- 100 uutta simuloitua sarjaa kuhunkin kokeeseen (aktiivinen, ei eroa, päinvastainen, kausi, poissaolokaudet, jäsenmuutos ja heikompi ero). Siemenet 975100–975199. Tarkastele vähintään kuuden parin sarjoissa suuntaa ja eron mediaania. Odota vahvan vaikutuksen kummassakin suunnassa vähintään 90 % oikeita etumerkkejä ja nollaverrokin mediaanieroksi alle 1 prosenttiyksikkö. Päätöstä tauon syystä, merkitsevyydestä tai ennusteen paremmuudesta ei tehdä. Toteutunut ero on takautuva.
- Testaa lisäksi jo käytetyt 52 toimintapaikkaa Washingtonissa pääkokeen mukaisella kirjaustulkinnalla. Jos yhtään luotettavasti tunnettua paria ei löydy, tämä on sovellettavuusraja. Älä korvaa puutteita havaituilla sulkupäivillä.

## 40 · Tunnettu mittausvirheiden riippuvuus

Käyttäjä voi asettaa etukäteen riippumattomasta kalibroinnista saadun ensimmäisen kertaluvun positiivisen autokorrelaation ρ. Asetus 0 säilyttää alkuperäisen laskennan. Käytä AR(1)-mallin tarkkaa jakson keskiarvon varianssia. Estimoi tarvittaessa marginaalihajonta peräkkäisistä erotuksista ja korjaa tekijällä 1 / √(1 − ρ). Pidä virhelähde erillään liikkeen havaitusta rytmistä. Älä päättele korjausta suoraan käsiteltävästä ohjelmasta. Eri jaksojen pistemäärien summassa jätetään jaksojen välinen riippuvuus huomiotta.

- Tarkista pienten sarjojen optimaalinen jaksotus vähintään 60 tapauksella vertaamalla kaikkia vaihtoehtoja sekä suoraan kovarianssimatriisista laskettua keskiarvon varianssia. Salli poikkeama 0,000001.
- Simuloi ulkoisen kellon ohjelmia ilman viivettä ja 180 ms viiveellä viidessä liikkeessä kahdeksalle osallistujalle. Tunnettu marginaalihajonta 40 tai 70 ms. Todellinen ρ = 0 tai 0,7. Mallille arvot 0 ja 0,7 sekä uutena vertailuna 0,4 jälkimmäiselle. Automaattinen hajonta erillisenä. Käytä aiemmista toistoista erillisiä siemeniä 976400–976519, 120 ohjelmaa tilannetta kohti. Käytä paritettuja ohjelmia. Mittaa ylimääräiset jaksot, F1 ja löytyneiden osuus. Ensisijainen hyöty toteutuu, jos 70 ms riippuvassa nollaverrokissa ylimääräiset jaksot puolittuvat ja muuten samoilla arvoilla viiveiden F1 paranee. Raportoi aiempi tavoite F1 ≥ 0,8 ja enintään yksi ylimääräinen jakso jokaisessa ohjelmassa erikseen.
- Kyse on rajatusta herkkyyskokeesta. Asetusta ei suositella, jos riippuvuus ei ole aidosti tiedossa. Väärä kellon nollapiste tai yksilöllinen ero ei korjaannu tällä säädöllä.
