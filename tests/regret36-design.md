# Kyselykolmion lisätarkistus · suurin mahdollinen menetys

## Rajaus

Tämän erillisen matematiikkakokeen tavoite on tarkistaa ehdotettu terävä yläraja erikoistapauksessa. Johto ja käsin muodostetut kokeet olivat tiedossa suunnitelmaa tehtäessä. Testi ei ole riippumaton replikaatio eikä ennalta rekisteröity empiirinen tutkimus. Asetelma koskee mitä tahansa n yhtä paljon painavaa ryhmää. Ryhmien marginaaliosuudet tunnetaan täsmälleen. Yhden yhteisen kysymysparin ilmoittamisessa sallitaan jokaiselle ryhmälle absoluuttinen virhe enintään e prosenttiyksikköä. Yhteisosuuksien ilmoitusarvoa ei rajoiteta hilaan.

Verrataan kahta parinvalintatapaa. Helppo sääntö valitsee sen parin, jonka yhteisosuuden mahdollinen vaihteluväli on keskimäärin levein. Varsinainen tavoite on minimoida vähintään kaksi ehtoa kolmesta täyttävän osuuden epävarmuusvälin pahin keskileveys. Menetys on jäljelle jäävien pahimpien keskileveyksien erotus. Tasatilanteessa osa helpon säännön valinnoista voi olla parempia kuin toiset.

## Tarkistettava väite

Kirjoitetaan t = 2e. Tarkoitus on testata kaavaa

    H(m) = min(m(50−t), m(25−t) + (n−m)t/2) / n
    R(n,e) = max{H(m) : 0 ≤ m ≤ n, m kokonaisluku}.

Jos tavallisen säännön valinta on yksikäsitteinen, jätetään m = n pois. Tällöin raja on supremum, joka ei välttämättä toteudu. H(0) = 0. Pienimmän riittävän enimmäisrajan perustelu vaatii sekä ylärajan että sen saavuttavat tai sitä mielivaltaisen lähelle pääsevät esimerkit. Tässä m laskee ryhmät, joissa vertailupari hyödyttää päätöstä tarkasti enemmän.

## Ohjelmalliset tarkistukset

1. Käy läpi kaikki kolmikot viiden prosenttiyksikön välein sekä kaikki kolme paria ja niiden järjestetyt vertailut. Tarkista jokainen sallittu e välillä 0–25 puolen pisteen välein. Luvut esitetään tuplattuina kokonaislukuina.
2. Muodosta pienelle kokonaislukuhilalle paras mahdollinen yhdistelmä täsmällisellä taulukoinnilla. Tila on kahden yhteisosuusleveyden erotus ja arvo suurin tavoite-etu kyseisellä erotuksella. Kolmannen parin ehtoa saa tässä vertailussa löysentää. Tarkista, ettei löysennettykään vastaus ylitä rajaa.
3. Tarkista raja itsenäisesti lineaarisella optimoinnilla. Verrataan alapuolen ja yläpuolen mahdollisia yhteistaulukoita, joilla on täsmälleen samat marginaalit ja samaan vastaukseen sopivat ristiinosuudet. Ratkaise erikseen kaikki kolme paria. Käytä lisäksi desimaaliesimerkkejä.
4. Muodosta rajan saavuttajat ja yksikäsitteisyyteen pakotetut lähes saavuttajat. Aja oikealla 36:n laskentamoottorilla sekä yhden, kahden että useiden kymmenien ryhmien tapauksia. Varmista erikseen 50/75/75-tasatilanne, 11,9995 pisteen kaksiryhmäesimerkki, nollavirhe ja hyödyttömän mittauksen raja.
5. Jos jokin tapaus rikkoo rajaa yli 0,000001 pisteellä, väitettä ei julkaista sellaisenaan. Tulokset ja mahdolliset korjaukset kirjataan. Tarkista, ettei tarkkojen marginaalien tulosta käytetä automaattisesti pyöristetyille lähtöosuuksille. Havaintoaineistosta ei arvioida hyötyjen yleisyyttä tällä kokeella.
