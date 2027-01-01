"""Bilingual contracts. Each field is [canonical CSV key, type, fi, en]."""
import json
from pathlib import Path
CATEGORIES=[["Seurat ja järjestöt","Clubs and associations"],["Liikuntapaikat","Sports facilities"],["Arkiliikunta","Active travel"],["Hyvinvointi","Wellbeing"],["Urheilu","Sport"]]
TOOLS=[]
def define(id,key,name,q,en,fields,params,limit=12000):
    category=sum(id>=i for i in [26,30,34,37])
    fields=[f.split('|') for f in fields.split('\n') if f]
    assert all(len(f)==4 for f in fields)
    TOOLS.append(dict(id=id,key=key,name=name,category=category,question=[q,en],fields=fields,params=params,
      sourceKind=('synthetic' if id in [23,24,25,39,40] else 'national' if id in [37,38] else 'finland'),limit=limit))
def knob(key,fi,en,unit,low,high,step,default):return dict(key=key,label=[fi,en],unit=unit,min=low,max=high,step=step,default=default)
define(21,'tukilovi','Tukilovi','Keihin avustusleikkaus kasautuu?','How concentrated could a grant cut be?',
"""org|s|Saajatunnus|Recipient code
stream|s|Avustuslaji|Grant stream
amount|pos|Myönnetty summa|Amount awarded""",
[knob('cut','Kokonaisleikkaus','Total cut','%',1,35,1,10),knob('loss','Suuren menetyksen raja','Large loss threshold','%',5,90,5,20)],3000)
define(22,'hakukaanne','Hakukäänne','Voiko hakemusten jakauma kääntää vertailun?','Could a change in the application mix reverse the result?',
"""stream|s|Avustuslaji|Grant stream
early_n|n+|Alun hakemukset|Applications before
early_yes|n|Alun myönteiset|Positive before
late_n|n+|Lopun hakemukset|Applications after
late_yes|n|Lopun myönteiset|Positive after""",
[knob('budget','Siirrettävä osuus enintään','Maximum share to move','%',0,100,1,15),knob('protect','Säilytä yhteisestä osuudesta','Keep of common share','%',0,100,5,50)],300)
define(23,'roolivara','Roolivara','Mihin tehtävään tarvitaan varahenkilö?','Which role needs a trained backup?',
"""person|s|Vapaaehtoisen koodi|Volunteer code
role|s|Tehtävä|Role
need|n+|Tarve yhteensä|Total required""",
[knob('absent','Poissa samanaikaisesti','Absent at once','',1,2,1,1)],800)
define(24,'vuorojousto','Vuorojousto','Kestääkö vakiovuoro yhden peruutuksen?','Can the weekly practice plan absorb a cancellation?',
"""week|n+|Viikko|Week
minute|minute|Aloitusminuutti|Start minute""",
[knob('preferred','Toiveaika','Preferred time','clock',0,1430,10,1080),knob('change','Aikasiirron paino','Time change weight','×',0,4,.5,1.5)],500)
define(25,'taukakaiku','Taukakaiku','Palaako ryhmä tauon jälkeen?','Will the group return after a break?',
"""day|date|Päivä|Date
open|bin?|Harjoitus pidettiin|Session held
members|n+?|Ryhmäkoko|Group size
visits|n?|Osallistujia|Attendees""",
[knob('k','Vertailukertoja','Neighbour sessions','',3,28,1,10),knob('gapWeight','Välipäivien paino','Days off weight','×',0,4,.25,1.5),knob('next','Päiviä aineiston lopusta seuraavaan kertaan','Days from data end to next session','d',1,35,1,2)],4000)
spatial="""id|s|Kohdetunnus|Location code
x|km|Itä km|Easting km
y|km|Pohjoinen km|Northing km
people|n|Asukkaita|Residents
kind|s|Tyyppi|Kind"""
radius=knob('radius','Etäisyysraja','Distance limit','km',.5,12,.5,2)
err=knob('error','Sijaintiepävarmuus','Location uncertainty','km',0,1.5,.01,.71)
define(26,'kenttakato','Kenttäkato','Entä jos kaksi lähikenttää suljetaan?','What if two nearby pitches close together?',spatial,[radius,err,knob('cluster','Yhdistä lähekkäiset kentät','Merge nearby pitches','m',0,400,50,0)])
define(27,'rajavuoro','Rajavuoro','Missä naapurikunnat hyötyvät toisistaan?','Which towns benefit from sharing sports halls?',spatial+'\ncity|s|Kunta|Municipality',
[knob('quota','Paikkoja kumpaankin suuntaan','Places in each direction','',10,5000,10,500),err])
define(28,'lajilenkki','Lajilenkki','Mahtuvatko uinti ja ulkosali samalle lenkille?','Can one outing include a swim and an outdoor gym?',spatial,
[knob('loop','Lenkin enimmäispituus','Maximum loop length','km',1,30,.5,6),err,knob('sectors','Tarkista myös ruudun osat','Also check subareas','bool',0,1,1,0)])
define(29,'maksuaukko','Maksuaukko','Minkä kentän maksutieto kannattaa selvittää?','Which pitch fee should be verified first?',spatial+'\nfree|s?|Maksuton|Free of charge',
[radius,knob('audits','Tarkistettavia tietoja','Number of checks','',1,2,1,2)])
define(30,'tuntisiirto','Tuntisiirto','Riittääkö kellonaikojen muutos selittämään eron?','Can a change in timing explain the gap?',
"""hour|hour|Tunti|Hour
reference|u|Vertailumäärä|Reference count
observed|u|Havaittu määrä|Observed count""",
[knob('window','Sallittu siirtymä','Allowed time shift','h',0,12,1,2)],24)
define(31,'sohjojalki','Sohjojälki','Näkyykö eilinen lumi tämän päivän pyöräilyssä?','Does past snow help explain today’s cycling volume?',
"""day|date|Päivä|Date
temp|temp|Lämpötila|Temperature
rain|u|Sademäärä mm|Precipitation mm
snow|u|Lumensyvyys cm|Snow depth cm
count|u?|Ohituksia|Crossings""",
[knob('maxDays','Lumimuistin pisin puoliintumisaika','Longest snow half-life','d',1,14,1,7)],8000)
define(32,'paluukaiku','Paluukaiku','Vastaako illan paluu juuri saman aamun liikennettä?','Do evening flows mirror that particular morning?',
"""day|date|Päivä|Date
route|s|Reitti|Route
morning|n|Menot aamulla|Morning outbound
evening|n|Paluut illalla|Evening reverse""",
[knob('minDays','Vähintään vertailupäiviä','Minimum comparable days','d',5,60,1,20),knob('withinMonth','Vain saman kuukauden illat','Same calendar month only','bool',0,1,1,0)],30000)
define(33,'kiertovara','Kiertovara','Kuinka monta pyörää tarvitaan päivän alussa?','How many bikes are needed at opening time?',
"""station|s|Asema|Station
minute|minute|Minuutti|Minute
leaves|n|Lähtöjä|Departures
arrives|n|Palautuksia|Returns""",
[knob('delay','Palautuksen käsittelyaika','Turnaround time','min',0,60,1,10),knob('clock','Kellon epätarkkuus','Clock error','min',0,10,1,1),knob('faults','Lisäviiveitä per asema','Extra delays per station','',0,10,1,1),knob('repair','Lisäviiveen pituus','Extra delay','min',5,120,5,30)],90000)
define(34,'ikaviive','Ikäviive','Auttaako viidennen luokan tulos kolmen vuoden päähän?','Does the grade 5 result help three years later?',
"""area|s|Alue|Area
year|year|Vuosi|Year
grade5|pct|Viides luokka %|Grade 5 %
grade8|pct|Kahdeksas luokka %|Grade 8 %""",
[knob('ridge','Painojen vakautus','Weight stabilisation','',0,50,1,8)])
define(35,'peittoraja','Peittoraja','Kestääkö muutoksen suunta puuttuvat kuntatiedot?','Is the direction robust to missing municipalities?',
"""area|s|Kunta|Municipality
year|year|Vuosi|Year
percent|pct?|Osuus %|Share %""",
[knob('step','Muutosraja puuttuvalle parille','Change cap for missing pairs','pp',0,100,1,100)])
define(36,'kyselykolmio','Kyselykolmio','Minkä kahden kysymyksen ristiintaulukko auttaisi eniten?','Which pair of survey items is most useful to tabulate?',
"""area|s|Alue|Area
below_hour|pct|Alle tunti liikuntaa %|Below one hour %
short_sleep|pct|Lyhyt uni %|Short sleep %
lonely|pct|Yksinäisyys %|Loneliness %""",
[knob('rounding','Ristiosuuden virhemarginaali','Joint share tolerance','pp',0,25,.5,1),knob('goal','Tavoiteltu välin kavennus','Target interval reduction','pp',.5,50,.5,10)],1000)
define(37,'vastapari','Vastapari','Miltä joukkueet näyttävät samoja vastustajia vastaan?','How do two teams compare against shared opponents?',
"""day|date|Päivä|Date
team|s|Joukkue|Team
opponent|s|Vastustaja|Opponent
venue|s|Pelipaikka|Venue
margin|int|Maaliero|Goal difference""",
[knob('days','Otteluparin aikaraja','Maximum day gap','d',30,1080,30,360),knob('cap','Maalieron katto','Goal margin cap','',1,10,1,4)],7500)
define(38,'tasoitusikkuna','Tasoitusikkuna','Kuinka usein joukkue tasoittaa pian takaiskun jälkeen?','How often does the team equalise soon after falling behind?',
"""game|s|Ottelu|Match
minute|goal|Maaliminuutti|Goal minute
own|bin|Oman joukkueen maali|Scored by focal team""",
[knob('window','Aika tasoitukseen','Equaliser window','min',3,35,1,15)],35000)
define(39,'leimavarjo','Leimavarjo','Oliko rastiväli hidas vai siirtyikö leimausaika?','A slow orienteering leg or a shifted timestamp?',
"""runner|s|Suunnistajan koodi|Runner code
leg|n+|Rastiväli|Leg
seconds|pos|Aika s|Time s""",
[knob('threshold','Pienin aikapoikkeama','Minimum timing deviation','s',5,90,5,30),knob('cancel','Vähintään kumoutuu','Minimum cancellation','%',30,95,5,65)],25000)
define(40,'tahtipoimu','Tahtipoimu','Missä kohtaa luisteluryhmän yhteinen tahti hajoaa?','Where does the skating team lose synchrony?',
"""skater|s|Luistelijan koodi|Skater code
cue|n+|Liikkeen numero|Cue
scheduled|u|Suunniteltu aika ms|Planned time ms
observed|u|Havaittu aika ms|Observed time ms""",
[knob('threshold','Tarkistusraja','Review threshold','ms',20,250,10,100),knob('span','Peräkkäisiä liikkeitä','Consecutive cues','',1,6,1,2)],10000)
# Version 1 features. Extra columns are optional and do not invalidate earlier worksheets.
def more(n,*params,extra="",limit=None):
    spec=TOOLS[n-21]
    spec['params']+=list(params)
    spec['extras']=[f.split('|') for f in extra.splitlines() if f]
    assert all(len(f)==4 and f[1].endswith('?') for f in spec['extras'])
    if limit is not None:spec['limit']=limit
def flag(k,f,e,v=0):return knob(k,f,e,'bool',0,1,1,v)
more(21,dict(knob('grid','Jaon tarkkuus','Allocation step','choice',0,4,1,0),choices=[['Jatkuva','Continuous'],['0,01 €','€0.01'],['1 €','€1'],['100 €','€100'],['1 000 €','€1,000']]))
more(24,flag('nextWeek','Myös seuraava viikko saa muuttua','Allow changing the following week'))
TOOLS[25-21]['optionalColumns']=['members']
more(25,knob('margin','Vaadittu etu lohkovirheinä','Required gain in block errors','×',0,2,.5,0),knob('breakDays','Pitkä tauko parivertailussa','Long gap in matched comparison','d',1,21,1,4))
more(28,extra="""from|s?|Yhteyden alku|Link from
to|s?|Yhteyden loppu|Link to
length|u?|Verkkomatka km|Network km""",limit=90000)
more(29,knob('freeRate','Oletus maksuttomista','Assumed free share','%',0,100,1,50),flag('expected','Painota keskiarvoa takuun sijaan','Prioritise mean over guarantee'))
more(30,flag('wrap','Salli siirto yli keskiyön','Allow shifts across midnight'),knob('drift','Viereiselle tunnille enintään','Allow adjacent-hour error up to','%',0,100,1,0))
more(33,extra="""docks|n+?|Telakoita|Dock capacity
add|n?|Tuotu käyttöön|Added ready bikes
remove|n?|Viety huoltoon|Removed bikes""")
for field in TOOLS[34-21]['fields'][2:]:field[1]='pct?'
more(35,knob('exceptions','Muutosrajan sallittuja poikkeuksia','Exceptions to change cap','',0,100,1,0))
more(36,knob('marginal','Lähtöosuuksien virhemarginaali','Input share tolerance','pp',0,10,.5,0),extra="""ab|pct?|Yhteinen A ja B %|A and B %
bc|pct?|Yhteinen B ja C %|B and C %
ca|pct?|Yhteinen C ja A %|C and A %
label_a|s?|Mittarin A nimi|Label A
label_b|s?|Mittarin B nimi|Label B
label_c|s?|Mittarin C nimi|Label C""")
more(38,extra="fixture|s?|Yhteinen ottelutunnus|Shared match ID")
more(39,knob('noise','Vähimmäispoikkeama suhteessa kohinaan','Minimum noise multiple','×',0,4,.25,0),flag('weighted','Painota tarkempaa väliaikaa','Weight by leg precision'),flag('ranked','Opetettu malli (koe)','Trained model (trial)'),knob('review','Erillinen tarkistuslista, enintään','Separate review list, up to','',0,40,1,0),knob('reviewMin','Listan vähimmäispisteet','Minimum score for the queue','',0,100,1,0))
more(40,flag('external','Vertaa suoraan ulkoiseen kelloon','Use an external reference clock'),flag('smooth','Kolmen liikkeen mediaani','Three-cue median'),flag('episodes','Sovita poikkeamajaksot','Fit shift intervals'),knob('instrument','Jaksojen mittauskohina (0 = arvio)','Noise for intervals (0 = estimate)','ms',0,150,1,0),knob('rho','Mittausvirheiden riippuvuus (ρ)','Error autocorrelation (ρ)','',0,.9,.05,0),extra="""offset_ms|int?|Kellokorjaus ms|Calibration ms
clock_ms|int?|Kellon yhteinen virhe ms|Shared clock error ms""")
if __name__=='__main__':
    assert [x['id'] for x in TOOLS]==list(range(21,41))
    assert all(x['key'].isascii() for x in TOOLS)
    Path(__file__).with_name('specs.json').write_text(json.dumps({'categories':CATEGORIES,'tools':TOOLS},indent=1,ensure_ascii=False),encoding='utf8')
