"""Produce a linked Finnish research companion. Uses ReportLab and local TrueType fonts.
Run from the root with Node.js available. Exact layout was checked with Segoe UI.
Set LIIKELABRA_FONT_DIR to a directory containing installed segoeui.ttf and segoeuib.ttf.
"""
from pathlib import Path
import math, os, re, json, shutil, subprocess as sp
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf'
OUT.mkdir(exist_ok=True,parents=True)
DEST=OUT/'Liikelabra-tutkimus.pdf'
FONT=Path(os.environ.get('LIIKELABRA_FONT_DIR','C:/Windows/Fonts'))
for name,filename in [('R','segoeui.ttf'),('B','segoeuib.ttf')]:
    pm.registerFont(TTFont(name,str(FONT/filename)))
def data(name):return json.loads((ROOT/name).read_bytes())
N=data('src/notes.json')
spec=data('src/specs.json')
entries=spec['tools']
lit=data('src/literature.json')
assert len(lit)==85
guide={r['id']:r for r in json.loads(sp.check_output(['node','tools/guide.cjs','fi'],cwd=ROOT))}
g36=data('tests/results/cohorts36.json')
g39=data('tests/results/review39.json')
g40=data('tests/results/reference40.json')
W,H=A4
L=42
R=W-42
width=R-L
blue='#11064E'
ink='#1E2142'
muted='#46526B'
pink='#CA0E52'
mint='#E7F5F2'
teal='#00695D'
tint='#F1F1F9'
slate='#C5CEE2'
white='#FFFFFF'
catcols=['#9F1A51','#155AC0','#006958','#4F3EA6','#A33706']
catbg=['#FFEEF3','#EDF5FF','#E7F6F1','#F1EFFF','#FFF2E8']
land=ImageReader(str(ROOT/'src/maisema.webp'))
out=canvas.Canvas(str(DEST),pagesize=A4,pageCompression=1,invariant=1,lang='fi-FI')
out.setTitle('Liikelabra 1.0 | Menetelmät ja koetulokset')
out.setAuthor('Juhani Merilehto')
out.setSubject('20 työkalua liikuntaan, urheiluun ja järjestötyöhön. Tutkimusraportti.')
out.setCreator('Liikelabra 1.0')
out.setViewerPreference('DisplayDocTitle','true')
page=0
total=32
refstarts=[21,26,32,37,41]
refpage={i:28+j for j in range(4)for i in range(refstarts[j],refstarts[j+1])}
# Short titles of cited works remain in their original language.
def norm(s):return str(s).replace('–','-').replace('—','-').replace('−','-').replace('‑','-').replace('\xa0',' ').replace('\u202f',' ').replace('’',"'").replace(' ',' ')
def measure(s,font,size):return pm.stringWidth(norm(s),font,size)
def col(c):return colors.HexColor(c)
def rect(x,y,w,h,color):
    out.setFillColor(col(color));out.rect(x,H-y-h,w,h,stroke=0,fill=1)
def line(x,y,x2,y2,c=slate,thick=.75):
    out.setLineWidth(thick);out.setStrokeColor(col(c));out.line(x,H-y,x2,H-y2)
def img(asset,x,top,w,h):
    out.drawImage(asset,x,H-top-h,width=w,height=h,mask='auto')
def tx(x,y,s,sz=11,f='R',c=ink,align='left',maxw=None):
    s=norm(s)
    present=pm.getFont(f).face.charWidths
    absent=[z for z in s if ord(z)>126 and ord(z)not in present]
    assert not absent,(s,absent)
    w=measure(s,f,sz)
    if maxw is not None:assert w<=maxw+.2,(page,'width',s,w,maxw)
    left=x if align=='left'else x-w if align=='right'else x-w/2
    assert left>=-0.1 and left+w<W+.1 and 0<=y<=H-1,(page,s,x,y)
    out.setFont(f,sz);out.setFillColor(col(c));out.drawString(left,H-y,s)
    return w
def wrap(s,w,sz,f):
    words=[];lines=[];current=''
    for token in norm(s).split():
        if words and re.search(r'\d$',words[-1]) and (re.fullmatch(r'\d{3}([.,]\d+)?[.:,]?',token) or token.startswith('%')):
            words[-1]+=' '+token
        else:words.append(token)
    for word in words:
        s=current+' '+word if current else word
        if current and measure(s,f,sz)>w:
            lines.append(current);s=word
        current=s
    if current:lines.append(current)
    return lines
def para(x,y,s,w=width,sz=11,lh=15,f='R',c=ink):
    for r in wrap(s,w,sz,f):
        tx(x,y,r,sz,f,c,maxw=w)
        y+=lh
    return y
def link(x,top,w,h,target):
    box=(x,H-top-h,x+w,H-top)
    if str(target).startswith('https:'):out.linkURL(target,box,relative=0,thickness=0)
    else:out.linkAbsolute('',str(target),Rect=box,thickness=0)
def txtlink(x,y,text,target,size=10,f='B',c=teal,maxw=None):
    w=tx(x,y,text,size,f,c,maxw=maxw)
    line(x,y+2.7,x+w,y+2.7,c,.49)
    link(x,y-size-2,w,size+7,target)
    return w
def start(title,section='Tutkimusraportti',head=True):
    global page
    page+=1
    key='p'+str(page);out.bookmarkPage(key)
    out.addOutlineEntry(norm(title),key,level=0,closed=False)
    if head:
        tx(L,39,'LIIKELABRA    /    1.0',10,'B',blue)
        tx(L,54,section,9.3,'R',muted)
        txtlink(R-82,45,'Sisällys', 'p2',9,'B',blue)
        tx(R,45,f'{page:02d} / {total}',9,'B',muted,'right')
        line(L,72,R,72)
def end(foot='Juhani Merilehto'):
    line(L,H-49,R,H-49)
    tx(L,H-30,foot,9,'R',muted,maxw=345)
    tx(R,H-30,'Liikelabra    /    30.12.2026',9,'R',muted,'right')
    out.showPage()
def num(v,k=0,pct=False):
    return f'{v*(100 if pct else 1):,.{k}f}'.replace(',',' ').replace('.',',')+(' %'if pct else'')
def sections(s):return N['notes'][str(s['id'])]
def group(s):return spec['categories'][s['category']][0]
def figure(g,y,idx):
    values=g['values'];labels=g['labels'];unit=g['fmt'];count=len(values)
    assert min(values)>=0 and max(values)>0
    size=10 if count<=4 else 9.5
    use_pct='%'in unit
    digits=len(unit.replace('%','').partition('.')[2])
    rect(L,y,width,165,catbg[idx])
    tx(L+14,y+23,'ESIMERKKI',9,'B',catcols[idx])
    tx(L+85,y+23,g['measure'],10.5,'B',blue,maxw=width-94)
    base=y+116
    cell=(width-22)/count
    for j,(v,label)in enumerate(zip(values,labels)):
        left=L+11+j*cell
        w=min(62,cell*.45)
        h=58*v/max(values)
        centre=left+cell/2
        if h>0:rect(centre-w/2,base-h,w,h,catcols[idx] if count==9 or j==count-1 else blue)
        tx(centre,base-h-6,num(v,digits,use_pct),11 if count>4 else 13,'B',blue,'center',cell-1)
        ls=wrap(label,cell-5,size,'R')
        assert len(ls)<=2,(g['id'],label)
        for k,r in enumerate(ls):tx(centre,base+16+12*k,r,size,'R',ink,'center',cell-4)
    line(L+12,base,R-12,base,blue,.65)
    y=para(L,y+183,g['credit'],width,9.45,12.8,'R',muted)
    return y+3
def block(y,title,body,sz=11.15,lh=15.5):
    tx(L,y,title,11.9,'B',blue)
    return para(L,y+17.5,body,width,sz,lh,'R',ink)+11.5
explanation=[
    "Kun leikkaus jaetaan enintään kahden avustuslajin kesken, rajan saavuttavien saajien määrä voi muuttua, vaikka säästö pysyy samana. Tukilovi etsii pienimmän ja suurimman määrän sekä näyttää, millä jaolla kumpikin toteutuu. Jaon tarkkuuden voi valita sentistä tuhanteen euroon.",
    "Hakukäänne laskee, kuinka paljon avustuslajien painoja pitäisi muuttaa, jotta vuosien välinen ero katoaisi. Kullekin lajille voi jättää vähimmäispainon. Lisäkokeessa hakemusmäärät säilyvät ja päätösten luokkia vaihdetaan pareittain.",
    "Roolivara kokeilee, mihin tehtäviin kukin osallistuja voisi saada lisäpätevyyden. Se laskee, kuinka monessa poissaolotilanteessa koulutus pienentäisi vajausta. Ehdotuksesta voi avata työnjaon ja tarkistaa, kenelle tehtävät menisivät.",
    "Vuorojousto vertailee harjoituskalentereita ja etsii vaihtoehdon, joka kestää yhden vuoron peruuntumisen. Se näyttää, miten suurin haitta muuttuu, jos perutun harjoituksen lisäksi saa siirtää seuraavan viikon harjoituksen.",
    "Taukakaiku etsii samanlaisia aiempia harjoituskertoja. Se testaa, tarkentuuko osallistujamäärän arvio, jos mukaan otetaan tauon pituus. Pitkien ja lyhyiden taukojen jälkeisiä kertoja voi verrata samana viikonpäivänä.",
    "Kenttäkato erottaa kaksi lukua. Kuinka moni jää ilman lähikenttää, kun molemmat suljetaan? Kuinka monelle juuri yhteissulku aiheuttaa menetyksen? Tarkistuslista huomioi kaikki mahdolliset kotipaikat ruudun kiekossa ja näyttää, kuinka paljon valinnassa voi pahimmillaan menettää.",
    "Rajavuoro etsii, kuinka paljon kodin sijainti saa vaihdella, kun saman naapurihallin on pysyttävä lähempänä kuin yksikään oman kunnan halli. Se näyttää erikseen kummankin kunnan hyödyn ja molemmille sopivan paikkamäärän.",
    "Lajilenkki jakaa kodin mahdollisen sijainnin 48 osaan. Eri osista voi kulkea eri kohdeparin kautta, kunhan valittu pari toimii osan jokaisesta lähtöpisteestä. Ohjelma vertaa suoraa matkaa myös annetuista tieyhteyksistä laskettuun lenkkiin.",
    "Maksuaukko laskee, kuinka monelle asukkaalle yksi tai kaksi puhelua selvittää, löytyykö läheltä maksuton kenttä. Se näyttää, mille kentälle kannattaa soittaa toisena, jos ensimmäinen vastaus on kyllä tai ei. Voit myös vertailla vaihteluväliä, kun eri kenttien hintatiedot voivat riippua toisistaan.",
    "Tuntisiirto muodostaa toisilleen sopivat tuntiparit ja laskee yhdistämättä jäävät ohitukset. Kun määrät suhteutetaan samaan kokonaismäärään, tuloksesta näkyy, kuinka suuri ajallinen jousto tarvitaan jakaumien sovittamiseen. Lisäkokeessa osa havainnoista voi kuulua viereiseen tuntiin.",
    "Sohjojälki laskee aiemmasta lumihuipusta jäljellä olevan osuuden. Sen vaikutus voi hiipua eri tahtiin pakkasella ja suojasäällä. Ohjelma vertaa arviota päivän säähän, aiempaan lumihavaintoon sekä malliin, jossa sulamisnopeus pysyy samana.",
    "Paluukaiku vertaa aamun reittejä saman illan vastakkaisiin matkoihin. Se vaihtaa kokonaisia iltoja saman viikonpäivän sisällä. Näin saadaan vertailu sille, kuinka hyvin jakaumat osuisivat yhteen jo toistuvan viikkorytmin vuoksi.",
    "Kiertovara seuraa palautuksia ja lähtöjä asema kerrallaan. Palautettu pyörä vie heti telakan mutta voi vapautua seuraavan käyttäjän ajoon myöhemmin. Ohjelma laskee, millainen aamuvarasto olisi riittänyt eri viiveillä.",
    "Ikäviive laskee, kuinka paljon kunnan kahden luokkatason tulokset eroavat muiden kuntien keskitasosta. Aiempien vuosien tiedoista opittuja painoja verrataan kiinteisiin painoihin. Ennusteen tekohetken jälkeiset havainnot erotetaan opetuksesta.",
    "Peittoraja laskee, kuinka paljon puuttuvien kuntatulosten pitäisi voida muuttua, jotta havaittu suunta katoaisi. Kokeessa voi sallia poikkeuksia ja nähdä, kuinka monen kunnan poikkeava kehitys riittäisi muuttamaan tulkinnan.",
    "Jos yhden alueen osuudet tunnetaan tarkasti, paras pari löytyy kahdesta lähimpänä 50 prosenttia olevasta osuudesta. Kyselykolmio valitsee usealle alueelle yhden parin, joka takaa suurimman keskimääräisen tarkennuksen myös pyöristetyillä osuuksilla.",
    "Vastapari etsii kummallekin joukkueelle pelejä samoja vastustajia vastaan. Se pitää kiinni pelipaikasta, ajallisesta järjestyksestä ja sallitusta päivävälistä. Yhtä monen otteluparin eri valinnat voivat muuttaa tulosta.",
    "Tasoitusikkuna pitää ottelun maaliajat ja loppulukeman ennallaan. Se vertaa toteutuneita tasoituksia muihin mahdollisiin maalintekojärjestyksiin. Epävarmuutta arvioidaan poimimalla uudelleen kokonaisia otteluita.",
    "Leimavarjo arvioi vauhdin ilman kahta tutkittavaa rastiväliä. Se etsii peräkkäistä hidasta ja nopeaa väliä sääntöjen tai 70 päätöspuun avulla. Tarkistuslistaan voi asettaa vähimmäispisteet ja enimmäispituuden. Sama rastiväli voi esiintyä vain kerran.",
    "Tahtipoimu etsii yhteisiä ajoituspoikkeamia enintään 20 liikkeen pituisilta jaksoilta. Sama häiriö voi vaikuttaa useaan peräkkäiseen mittaukseen. Jos käytössä on riippumaton vertailupulssi, ohjelma voi vähentää kellovirheen erikseen jokaisesta liikkeestä."
]
def card(s):
    i=s['id'];name=s['name'];n=sections(s);idx=s['category'];g=guide[i]
    start(str(i)+'  '+name,group(s))
    tx(L,113,name,28,'B',blue)
    tx(R,113,str(i),26,'B',catcols[idx],'right')
    lines=wrap(g['title'],width,16.3,'B')
    y=para(L,143,g['title'],width,16.3,21,'B',catcols[idx])+1
    y=para(L,y,g['finding'],width,11.5,16,'R',ink)
    assert y<=224,(page,y)
    y=figure(g,max(199,y+2),idx)+10
    # A primary demonstration and an independent comparison are different sources.
    note=n['pilot'][0]
    if i==22:
        stats=data('tests/results/product-clubs.json')['22']
        assert stats['cases']==160 and stats['with_tie']==140 and stats['max_error_pp']<.001
        note='Erillinen optimointi vahvisti 160 laskelmaa. Niistä 140:ssä muutos saatiin nollaan. Helsingissä 2024–2025 myönteisten osuus nousi neljässä lajissa viidestä. Toiminta-avustuksissa osuus laski 0,09 prosenttiyksikköä. Yhteinen muutos säilyi oletuspainoilla positiivisena.'
    if i==30:note='Kun 10 % tunnin määrästä sai siirtyä, 95 prosentin kohdistus jäi epävarmaksi Eteläesplanadilla 15 päiväparissa 362:sta ja Kulosaaren sillalla 25 parissa 360:sta. Rajat saavuttavat 660 tuntijakaumaparia tarkistettiin erillisellä optimoinnilla.'
    if i==28:note='Kun lähtöpiste voi vaihdella 710 metriä, suora laskenta riittää 145 212 asukkaalle. Heistä 122 763:lle (84,54 %) löytyi sopiva lenkki myös tieverkosta. Yksikään neljästä tieverkkokokeesta ei saavuttanut 90 %:n tavoitetta.'
    if i==36:note='Neljän aikaisemman kyselyvuoden 43 357 täydellisellä vastauksella valittiin yksi yhteinen pari vuosittain. Välin keskileveys pieneni 44,81 pisteestä 24,23 pisteeseen. Yksinkertainen sääntö valitsi joka vuosi saman parin kuin tarkka menetelmä.'
    if i==39:note='Toisessa kokeessa 30 pisteen vähimmäisvaatimus vähensi turhia tarkistuksia 1 280:stä 292:een 160 radalla ilman siirrettyjä leimoja. Virheitä sisältäneillä 400 radalla havaittiin 2 228 siirtoa 3 200:sta. Ilman vaatimusta löytyi 2 372.'
    if i==40:note='Kellovirheen kokeessa ilman korjausta näkyi väärä ryhmäjakso kaikissa 120 ohjelmassa. Vertailupulssin 10 ms:n kohinalla tällaisia ohjelmia oli nolla, 25 ms:n kohinalla 11 ja 50 ms:n kohinalla 116.'
    limits=n['limit'][0]
    if i==36:limits='Vertaa osuuksia vain, kun ne kuvaavat samoja vastaajia. Muuten luvut ovat suunnitteluskenaario. Yhdysvalloissa kolmas ehto oli joukkueeseen osallistumattomuus. Suomessa se oli yksinäisyys.'
    if i==40:limits='Vertailupulssi pitää mitata riippumatta luistelijoista. Tarkista ehdotus videolta. Korjaus voi peittää viiveen, jos kellotiedot ovat epätarkkoja. Kokeessa ei ole varmennettuja jäällä mitattuja viiveitä.'
    blocks=[('Tunnettu lähtökohta',n['known'][0]),('Mitä työkalu tekee?',explanation[i-21]),('Mitä tarkistettiin?',note),('Mihin tulos ei riitä?',limits)]
    if i==36:
        witness=data('tests/results/regret36.json')['construct']
        assert witness['one_row']['widths']==[50,27,27] and abs(witness['two_rows']['gapBest']-11.9995)<1e-7
        blocks.insert(3,('Milloin tasatilanne merkitsee?', 'Jos osuudet ovat 50, 75 ja 75 %, helppo sääntö hyväksyy kaikki parit. Kun lähtöluvut ovat tarkat ja yhteisosuuden virhe on enintään yksi piste, huono valinta voi jättää 50 pisteen välin ja hyvä 27. Tämän ääritapauksen perustelu on tiedostossa docs/proofs.md.'))
    for sz in [11.35,11.1,10.9,10.6,10.35]:
        lh=round(1.34*sz,2)
        length=sum(29+lh*len(wrap(z,width,sz,'R'))for _,z in blocks)
        if length+y<753:break
    for label,z in blocks:y=block(y,label,z,sz,lh)
    assert y<762,(page,'body',y,sz)
    dest='p'+str(refpage[i])
    loc=[j for j,v in enumerate(lit,1)if v['id']==i]
    txtlink(L,773,f'Vertailukohteet {loc[0]}-{loc[-1]}',dest,9.6,'B',teal)
    if i in (22,30):txtlink(L+163,773,'Lisäkoe','p27',9.6,'B',teal)
    if i in (26,29):txtlink(L+163,773,'Lisäkoe','p26',9.6,'B',teal)
    if i in (36,39,40):txtlink(L+163,773,'Lisäkoe',('p24'if i==36 else'p25'),9.6,'B',teal)
    d=g['sources'][0]
    tx(R,773,d,8.9,'R',muted,'right',254)
    end('Liikelabra 1.0   /   '+group(s))
def cover():
    start('Liikelabra | Menetelmät ja koetulokset',head=False)
    tx(L,55,'URHEILUDATAN ANALYYSI',10.2,'B',teal)
    tx(R,55,'TUTKIMUSRAPORTTI',10.2,'B',blue,'right')
    tx(R,76,'Versio 1.0    /    30.12.2026',10,'R',muted,'right')
    tx(L,169,'Liikelabra',50,'B',blue)
    tx(L,205,'Menetelmät ja koetulokset',22,'B',teal)
    para(L,246,'20 käytännön kysymystä liikunnasta, urheilusta, hyvinvoinnista ja järjestötyöstä.',475,17,23,'R',ink)
    img(land,0,308,W,W/2)
    tx(L,651,'Juhani Merilehto',13,'B',blue)
    tx(L,675,'Urheiludatan ja koneoppimisen pilotit 21-40',11.4,'R',muted)
    txtlink(L,735,'Liikelabra GitHubissa','https://github.com/juhanimerilehto/liikelabra',11.1,'B',teal)
    line(L,776,R,776)
    txtlink(L,800,'Avaa sisällysluettelo','p2',10.5)
    tx(R,800,'Pilotit 21-40',10,'R',muted,'right')
    out.showPage()
def contents():
    start('Sisällys')
    tx(L,115,'Valitse kysymys',26,'B',blue)
    tx(L,141,'Avaa menetelmän sivu valitsemalla rivi. Yläreunan Sisällys tuo takaisin.',11.3)
    y=177
    nav=[('Tulkinta',3),('Kyselyt',24),('Ajanotto',25),('Liikuntapaikat',26),('Virherajat',27),('Lähteet',28)]
    for j,(label,n)in enumerate(nav):
        x=[L,122,196,275,382,473][j]
        txtlink(x,y,label+'  '+str(n),'p'+str(n),9.35)
    prior=-1
    y=193
    for s in entries:
        cat=s['category'];i=s['id'];p=i-17
        if cat!=prior:
            y+=23
            tx(L,y,group(s).upper(),9.75,'B',catcols[cat])
            prior=cat
            y+=7
        y+=20.4
        tx(L,y,str(i),9.7,'B',catcols[cat])
        tx(L+25,y,s['name'],10.4,'B',blue,maxw=105)
        title=guide[i]['title']
        tx(L+137,y,title,9.95,'R',ink,maxw=width-160)
        tx(R,y,f'{p:02d}',9.7,'B',muted,'right')
        link(L,y-12,width,19,'p'+str(p))
        if i<40:line(L+25,y+5.9,R,y+5.9,'#E5E5F0',.63)
    assert y<774
    end()
def intro():
    start('Näytön tulkinta')
    tx(L,115,'Mitä tuloksesta voi päätellä?',25,'B',blue)
    y=para(L,151,'Kyselykolmio kertoo, mitä lisätietoa kannattaa pyytää. Leimavarjo auttaa valitsemaan tarkistettavat väliajat. Tahtipoimu etsii usean luistelijan yhteisiä viiveitä. Miten näiden tuloksia voi käyttää?',width,13.2,18.3,'R',ink)
    y+=18
    rect(L,y-13,width,102,mint)
    tx(L+15,y+9,'Yksi kysymys ennen päätöstä',12,'B',teal)
    para(L+15,y+32,'Kokeile ensin, muuttuuko vastaus, kun oletusta vaihdetaan. Tulos voi kertoa laskennallisesta rajasta, yhden esimerkin käyttäytymisestä tai onnistumisesta uudessa aineistossa. Näitä on syytä arvioida erikseen.',width-30,11.4,16)
    y+=121
    y=block(y,'Laskentatarkistus','Sama tehtävä ratkaistaan myös toisella tavalla, esimerkiksi kokeilemalla kaikki pienet vaihtoehdot tai käyttämällä yleistä optimointiohjelmaa. Yhtäpitävyys kertoo rajatun laskennan oikeellisuudesta. Käyttötilanteen oletukset tarkistetaan erikseen.')
    y=block(y,'Havaintoaineisto ja simulaatio','Esimerkki voi perustua avoimiin tilastoihin, rajattuun poimintaan tai kokonaan keinotekoisiin tapahtumiin. Uusi satunnaisotos samasta simulaattorista ei vastaa uutta kenttäkoetta. Osassa vertailuja tavoitteet jäivät saavuttamatta.')
    y=block(y,'Lukujen tulkinta','Prosenttiyksikkö on kahden prosenttiluvun erotus. F1 on löydösten osumatarkkuuden ja todellisten tapausten löytymisosuuden harmoninen keskiarvo. Luku 1 merkitsee täydellistä osumaa. Pienen virheen tavoittelussa myös yksinkertainen vertailu voi olla paras.')
    y=block(y,'Uutuusarvio','Kartoitus kattaa 85 lähdeviitettä sekä vertailun aiempaan ohjelmistosarjaan. Osasta tutkimuksia luettiin vain tiivistelmä tai kuvaustieto. Rajattu oma ratkaisu on kuvattu jokaiselle työkalulle. Kartoitus ei osoita maailmanlaajuista ensisijaisuutta.')
    y=block(y,'Näin toistat esimerkin','Avaa Liikelabra selaimessa ja valitse työkalun nimi. Kuvion alla on aineisto ja sivun alalaidassa lähdepaketin esimerkkitiedosto tai koeraportti. Tarkat asetukset löytyvät lähdepaketin tiedostosta tools/guide.cjs. Alkuperäisyysarvio on tiedostossa docs/uutuus.md.')
    assert y<791,('intro',y)
    end()
def table(y,heads,widths,data):
    assert abs(sum(widths)-width)<1
    for i,rec in enumerate([heads,*data]):
        if not i or i%2==1:rect(L,y,width,25,blue if not i else tint)
        x=L
        for j,(row,w)in enumerate(zip(rec,widths)):
            tx(x+8 if not j else x+w-8,y+16.5,str(row),10.05,'B'if not i or not j else'R',white if not i else ink,'left'if not j else'right',w-14)
            x+=w
        y+=25
    line(L,y,R,y);return y
def comparison36():
    start('Kyselykolmio | Neljä kyselyvuotta','Lisäkoe   /   Kyselykolmio')
    tx(L,115,'Yksi kysymyspari neljälle luokalle',23.5,'B',blue,maxw=width)
    y=para(L,149,'Paljonko vähintään kahden ehdon osuus tarkentuu, kun neljälle luokkatasolle saa pyytää vain yhden yhteisen ristiintaulukon?',width,13.1,18)
    y=para(L,y+10,'Aiempi vertailu käytti vuoden 2023 kansallista YRBS-kyselyä. Neljältä aikaisemmalta kierrokselta saatiin 43 357 täydellistä vastausta 61 298 vastausrivistä. Testissä käytettiin luokka-asteita 9-12. Kyseessä on painottamaton vertailu. Tuloksista ei arvioida väestön osuuksia.',width,11.2,15.4)
    tx(L,y+17,'Kuinka leveäksi mahdollinen vaihteluväli jäi?',11.8,'B',blue)
    z=g36['primary']
    rows=[[r['year'],num(r['complete']),r['choice'].upper(),num(r['initial'],2),num(r['actual_selected'],2)] for r in z['years']]
    rows.append(['Keskiarvo','', '',num(z['mean']['initial'],2),num(z['mean']['actual_selected'],2)])
    y=table(y+30,['Kierros','Vastauksia','Pari','Aluksi, pp','Lopuksi, pp'],[90,111,72,112,width-385],rows)
    y=para(L,y+19,'A = liikuntatunti jäi vajaaksi ainakin yhtenä päivänä seitsemästä. B = alle kahdeksan tuntia unta koulupäivän alla. C = ei osallistumista urheilujoukkueeseen. Lyhenne pp tarkoittaa prosenttiyksikköä.',width,9.65,13.4,'R',muted)
    y=block(y+15,'Molemmat säännöt löysivät saman parin','Molemmat säännöt saivat aluksi vain kolme yksittäistä osuutta. Yksinkertainen sääntö valitsi parin, jonka yhteisosuuden mahdollinen vaihteluväli oli levein. Optimointi minimoi tavoitteen epävarmuutta. Ristiosuus annettiin kokonaisprosentteina. Tavoitteena oli vähintään puolen pisteen etu kolmena vuonna. Etua ei nähty yhtenäkään vuonna.')
    y=block(y,'Mitä saatiin tarkistettua?','Kaikki 96 laskettua väliä sisälsivät havaitun osuuden. Mukana olivat kaikki kolme paria, neljä luokkatasoa, neljä vuotta ja kaksi tarkkuutta. Kun myös lähtöosuudet pyöristettiin, keskileveys laski 46,17 pisteestä 26,94 pisteeseen. Virhemarginaali koskee pyöristystä.')
    y=block(y,'Sama tutkimuskysymys voi tarkoittaa kolmea eri tilausta','Kun pari valittiin erikseen kullekin luokkatasolle, lopputulos oli 23,55 pistettä. Yksi pari vuotta kohti tuotti 24,23 pistettä. Yksi yhteinen pari kaikille 16 riville tuotti 24,65 pistettä. Viimeistä vaihtoehtoa voi kokeilla suoraan valinnalla Neljä kyselyvuotta.')
    assert y<=753,('survey',y)
    txtlink(L,772,'CDC   /   National YRBS',N['sources']['cdc']['url'],9.5)
    tx(R,772,'tests/results/cohorts36.json',9,'R',muted,'right')
    end()
def comparisonSport():
    start('Ajanotto | Kaksi lisäkoetta','Lisäkokeet   /   Leimavarjo ja Tahtipoimu')
    tx(L,115,'Milloin tarkistus kannattaa?',24,'B',blue)
    y=para(L,148,'Molemmissa kokeissa virheet lisättiin simulaatioon. Oikeiden kilpailujen leimauksista tai luisteluharjoitusten viiveistä ei ollut varmennettuja virhemerkintöjä.',width,12.25,17)
    tx(L,y+20,'Leimavarjo   /   Enintään kahdeksan tarkistusta radalla',12.1,'B',pink)
    items=[['Löytöjä, 400 rataa ja 8 siirtoa/rata','main','tp'],['Vääriä tarkistuksia samoilla radoilla','main','fp'],['Löytöjä, 400 rataa ja 1 siirto/rata','sparse','tp'],['Vääriä tarkistuksia samoilla radoilla','sparse','fp'],['Tarkistuksia, 160 rataa ilman siirtoja','control','fp']]
    y=table(y+34,['Simulaatio','Ilman rajaa','Vähintään 30 pistettä'],[243,110,width-353],[[s,num(g39[g]['0'][k]),num(g39[g]['30'][k])]for s,g,k in items])
    y=para(L,y+20,'30 pisteen raja vähensi turhia tarkistuksia 77,2 % radoilla, joilla leimausajat olivat oikein. Kahdeksan siirron asetelmassa herkkyys putosi 4,5 prosenttiyksikköä. Yhden siirron asetelmassa 824 tarkistuksesta vain 280 osui oikeaan. Varmenna leima alkuperäisestä lokista.',width,10.8,14.7)
    tx(L,y+21,'Tahtipoimu   /   Mittauskello edistää 180 millisekuntia',12.1,'B',pink)
    rows=[]
    for key,label in [('none','Ilman korjausta'),('exact','Täsmällinen'),('10','Kohina 10 ms'),('25','Kohina 25 ms'),('50','Kohina 50 ms'),('reverse','Väärä etumerkki')]:
        v=[g['by_mode'][key]for g in g40['groups']]
        rows.append([label,str(v[0]['programmes_with_false_interval'])+' / 120',num(v[1]['f1'],3),num(v[2]['f1'],3)])
    y=table(y+35,['Vertailupulssi','Vääriä löytöjä¹','F1, viive 8/12','F1, viive 12/12'],[142,127,116,width-385],rows)
    y=para(L,y+17,'¹ Ohjelmia, joihin tuli vähintään yksi väärä ryhmäjakso ilman todellista viivettä. F1-sarakkeet kuvaavat eri kokeita, joissa kahdeksan tai kaikki kaksitoista luistelijaa myöhästyivät.',width,9.5,12.5,'R',muted)
    y=para(L,y+12,'Tarkka korjaus palautti alkuperäisen laskennan kaikissa 360 ohjelmassa. Huono kello voi silti saada hyvän F1-arvon, jos kaikki myöhästyvät. F1 kertoo, mitkä henkilöt ja liikkeet löytyivät. Se ei mittaa viiveen suuruutta. Mittaa kellovirhe erillisestä pulssista.',width,10.8,14.5)
    assert y<765,('sport',y)
    tx(L,777,'tests/results/review39.json     ·     tests/results/reference40.json',9,'R',muted)
    end()
def comparisonPlaces():
    start('Lisäkokeet 26 ja 29','Liikuntapaikat   /   Kuntavertailu')
    tx(L,114,'Mitkä kentät kannattaa tarkistaa?',23,'B',blue)
    y=para(L,146,'Kunnalla on aikaa tarkistaa vain osa kentistä. Ensimmäisessä kokeessa valitaan mahdollinen remonttipari. Toisessa päätetään, mistä puuttuvat maksutiedot kysytään.',width,12.1,16.9)
    g=data('tests/results/geometry26.json')
    main=g['cities'][0]
    assert main['totals']['first_better']==6 and main['n']==16
    assert main['totals']['initial']==9190 and main['totals']['excluded']==6862
    tx(L,y+23,'Kenttäkato   /   Voiko pahempi yhteissulku jäädä huomaamatta?',13,'B',teal)
    y=para(L,y+48,'Kahden kilometrin säteellä tavoitettavat kentät voivat vaihtua ruudun sisällä. Tarkistuslista minimoi sen, kuinka monen asukkaan lisämenetys voisi jäädä huomaamatta. Mitä pienempi luku, sen parempi.',width,11,15)
    vals=[['Keski-Suomen esimerkki',g['main']],*[ [c['city'],c] for c in main['details'] if c['city'] in ('Joensuu','Järvenpää','Vantaa')]]
    rows=[[label,num(z['centre_regret'][0]),num(z['minimax_regret'][0]),num(z['minimax_regret'][2])]for label,z in vals]
    y=table(y+7,['Alue','Keskipiste, 1 pari','Lista, 1 pari','Lista, 3 paria'],[178,120,99,width-397],rows)
    y=para(L,y+21,'Yhden parin suurin mahdollinen virhe pieneni vähintään 10 % kuudessa kaupungissa 16:sta. Aiempi laskelma salli 9 190 ruudun ja kenttäparin yhdistelmää. Näistä 6 862 osoittautui mahdottomiksi. Kotipaikka saa vaihdella 710 metriä. Etäisyydet ovat linnuntietä.',width,10.7,14.4)
    d=data('tests/results/dependence29.json')['observed']
    z=d['mean_objective_totals']
    assert z['masks']==2000 and z['larger_floor']==793 and d['meets_criterion']==0
    tx(L,y+25,'Maksuaukko   /   Entä jos hinnat riippuvat toisistaan?',13,'B',teal)
    y=para(L,y+49,'Peitimme tunnettuja maksutietoja kymmenessä kunnassa satunnaisesti ja lähekkäisiltä kentiltä. Kaksi puhelua valittiin 50 %:n maksuttomuusoletuksella. Tavoitteena oli joko suurin keskiarvo riippumattomilla hinnoilla tai paras alaraja riippuvuuden jäädessä avoimeksi.',width,10.9,14.8)
    rows=[[label,num(z[a]/z['masks'],1),num(z[b]/z['masks'],1)] for label,a,b in [('Kiinteä pari','fixed','fixedRobust'),('Toinen puhelu vastauksen mukaan','independent','robust')]]
    y=table(y+5,['Ratkenneita asukastapauksia / koe','Riippumattomuus','Alarajan suojaus'],[236,132,width-368],rows)
    y=para(L,y+20,'Vaihtuvalla parilla laskettu alaraja parani 793 kertaa 2 000 kokeessa. Peitettyjen tietojen perusteella toteutunut tulos kuitenkin heikkeni yhteensä 0,9 %. Vertaa vaihtoehtoja ennen soittoja. Sama asukas voi olla mukana useassa kokeessa.',width,10.7,14.5)
    assert y<755,('places',y)
    txtlink(L,773,'Avaa Kenttäkato','p9',9.5,'B',teal)
    txtlink(L+134,773,'Avaa Maksuaukko','p12',9.5,'B',teal)
    tx(R,773,'geometry26.json  /  dependence29.json',9,'R',muted,'right',217)
    end('Aineistot    /    LIPAS ja Tilastokeskus, väestöruudut 2025')
def comparisonErrors():
    start('Lisäkokeet 22 ja 30','Helsinki   /   Herkkyyskokeet')
    tx(L,114,'Milloin tulkinta muuttuu?',24,'B',blue)
    y=para(L,146,'Kaksi esimerkkiä Helsingistä näyttää, miten herkkiä tulokset ovat luokittelulle ja kellonajoille. Molemmissa kokeissa havaintojen kokonaismäärä säilyy.',width,12.1,16.9)
    h=data('tests/results/swaps22.json')['Helsinki']['values']
    a=next(r for r in h if (r['first'],r['second'],r['minimum'],r['budget'])==(2023,2024,10,15))
    b=data('tests/results/annual22.json')['Helsinki']['strict']
    result=[a['swaps'][1],a['swaps'][3],b['after'],b['common']]
    assert result==[17,29,35,36] and b['common']==a['swaps'][5]
    tx(L,y+23,'Hakukäänne   /   Montako vaihtoa kääntäisi muutoksen suunnan?',13,'B',teal)
    y=para(L,y+48,'Vuosina 2023 ja 2024 vertailuun jäi viisi avustuslajia. Yhdessä vaihdossa saman vuoden myönteinen ja kielteinen päätös vaihtavat paikkaa kahden lajin välillä. Lajien painot voivat vaihdella vuosien hakemusjakaumien välillä.',width,11.15,15.2)
    headings=['Jokin sallittu vuosipaino riittää','Vuosia painotetaan yhtä paljon','Suunnitelma valitaan, kun paino tiedetään','Saman suunnitelman on riitettävä kaikilla painoilla']
    y=table(y+6,['Millä ehdolla suunta vaihtuu?','Vähintään vaihtoja'],[344,width-344],[[label,num(n)]for label,n in zip(headings,result)])
    y=para(L,y+20,'Painon tunteminen säästi yhden vaihdon. Kahden vuoden mallissa se on suurin mahdollinen säästö. Koe ei osoita virheitä yksittäisissä päätöksissä.',width,11.05,15.1)
    tx(L,y+22,'Tuntisiirto   /   Voiko tuntimerkintä muuttaa vertailua?',13,'B',teal)
    y=para(L,y+46,'Vertasimme peräkkäisten päivien pyöräilyä vuonna 2025. Tavoite oli kohdistaa vähintään 95 % tuntijakaumista enintään kahden tunnin erolla. Kummankin päivän jokaisesta tunnista sai siirtää enintään 10 % havainnoista viereiseen tuntiin saman päivän sisällä.',width,11.15,15.2)
    sites=[s for s in data('tests/results/drift30.json')['Helsinki']['sites']if not s['wrap']]
    rows=[]
    for label,site in zip(['Eteläesplanadi','Kulosaaren silta et.'],sites):
        z=next(r for r in site['curve']if r['rate']==10)
        assert site['days']==z['always']+z['maybe']+z['never']
        rows.append([label,site['days'],z['always'],z['maybe'],z['never']])
    assert [r[3]for r in rows]==[15,25]
    y=table(y+6,['Laskuri','Päiväpareja','Aina ≥ 95 %','Epävarma','Aina alle 95 %'],[142,86,87,77,width-392],rows)
    y=para(L,y+20,'Kirjaustapa ratkaisi tavoitteen saavuttamisen 4,14 ja 6,94 prosentissa päiväpareista. Ennakoimme vähintään viittä prosenttia kummassakin paikassa. Ehto täyttyi vain Kulosaaren sillalla. Todellista mittausvirhettä ei tunneta.',width,11.05,15.1)
    assert y<757,('errors',y)
    txtlink(L,773,'Avaa Hakukäänne','p5',9.5,'B',teal)
    txtlink(L+134,773,'Avaa Tuntisiirto','p13',9.5,'B',teal)
    tx(R,773,'swaps22.json  /  annual22.json  /  drift30.json',9,'R',muted,'right',222)
    end('Aineistot    /    Helsingin kaupungin avustukset ja pyörälaskurit')
def reference_page(lim,hi):
    start('Lähteet '+str(lim)+'-'+str(hi-1),'Lähteet   /   Kohdennettu kirjallisuushaku')
    tx(L,113,'Vertailukohteet',24,'B',blue)
    tx(R,110,f'{lim}-{hi-1}',18,'B',teal,'right')
    para(L,139,'Otsikko avaa lähteen verkossa. Työkalun nimi vie menetelmäsivulle. Sisältöön kuuluu tutkimusartikkeleita, tiivistelmiä, menetelmäoppaita ja ohjelmistoja.',width,10.4,14,'R',muted)
    groups=entries[lim-21:hi-21]
    def collect(size):
        o=[];length=0
        for s in groups:
            i=s['id']
            rr=[]
            length+=29
            for j,item in enumerate(lit,1):
                if item['id']!=i:continue
                lines=wrap(item['title'],width-34,size,'R')
                rr.append((j,lines,item['url']))
                length+=len(lines)*size*1.235+4.5
            o.append((i,s['name'],rr))
        return o,length
    for size in (10.45,10.25,10,9.85,9.7,9.5,9.25,9.1,8.95,8.8):
        outlist,h=collect(size)
        if h<=589:break
    y=164
    for i,name,rows in outlist:
        y+=20
        txtlink(L,y,str(i)+'   '+name,'p'+str(i-17),11.35,'B',blue)
        y+=9
        for j,parts,url in rows:
            top=y
            tx(L,y+size,f'{j:02d}',size-.25,'B',muted)
            for s in parts:
                tx(L+31,y+size,s,size,'R',teal,maxw=width-29)
                y+=size*1.235
            link(L+30,top,width-30,y-top+2,url)
            y+=4.5
    assert y<774,('refs',page,y)
    end('Kirjallisuus ja ohjelmistot    /    29.-30.12.2026')
def contacts():
    start('Aineistot ja ohjelmistokokoelmat','Aineistot ja ohjelmistot')
    tx(L,113,'Aineistot ja käyttö',24,'B',blue)
    y=para(L,145,'Napsauta aineiston nimeä siirtyäksesi alkuperäiseen lähteeseen. Käyttöehdot, muunnokset, poimintojen tarkisteet ja alkuperäislinkit ovat lähdepaketin aineistokuvauksessa docs/aineistot.md.',width,11,15)
    y+=11
    for k,item in N['sources'].items():
        ids=', '.join(str(s['id']) for s in entries if k in sections(s)['sources'])
        name=item['name']if k!='syn'else 'Liikelabran simulaatiot ja rakennetut esimerkit'
        if k=='dc':name='District of Columbia · Recreation Center Attendance'
        if 'url'in item:txtlink(L,y,name,item['url'],9.6,'R',teal,345)
        else:tx(L,y,name,9.6,'R',ink,maxw=345)
        tx(R,y,ids,9.1,'B',muted,'right',153)
        y+=18.4
    y+=12
    y=block(y,'Kokoelman ylläpitäjä ja työn rajaus','Juhani Merilehto. Toteutus, laskentakokeet ja dokumentaatio on tehty tekoälyavusteisesti. Lähdeaineistojen tuottajat eivät ole arvioineet tuotteita. Kuvitteellinen järvimaisema on tuotettu tekoälyllä. Ohjelmakoodi on saatavilla MIT-lisenssillä. Kuvalla ja lähdeaineistoilla on omat käyttöehtonsa.',10.6,14.4)
    tx(L,y+4,'Tutustu myös',11.9,'B',blue)
    for i,(label,url) in enumerate([
     ('Liikelabra   /   20 työkalua ja esimerkkiaineistot','https://github.com/juhanimerilehto/liikelabra'),
     ('Sports Data Pilots   /   20 aiempaa Python-pilottia','https://github.com/juhanimerilehto/sports-data-pilots')]):
        txtlink(L,y+26+19*i,label,url,10.25,'B'if i==0 else'R')
    assert y+102<783,('contacts',y)
    end()

if __name__=='__main__':
    cover();contents();intro()
    for entry in entries:card(entry)
    comparison36();comparisonSport();comparisonPlaces();comparisonErrors()
    for a,b in zip(refstarts,refstarts[1:]):reference_page(a,b)
    contacts()
    assert page==total
    out.save()
    print(DEST.name,page,'pages',DEST.stat().st_size,'bytes')
