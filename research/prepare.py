"""Reproduce the v1 benchmark tables from the source snapshots. No network."""
import csv,datetime as dt,json,sys,collections as co,re,math
from pathlib import Path
from acquire import D,CITIES,ROOT
sys.path[:0]=[str(ROOT/'src'),str(ROOT/'_work/vendor')]
from prepare_data import src as OLD,external_file
OUT=ROOT/'research/data'
def obj(path):return json.loads(path.read_bytes())
def load(path):
    with path.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def write(name,fields,rows):
    OUT.mkdir(parents=True,exist_ok=True)
    with (OUT/(name+'.csv')).open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f,lineterminator='\n');w.writerow(fields.split());w.writerows(rows)
def meta(name,doc):
    (OUT/(name+'.json')).write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def places():
    from pyproj import Transformer
    transform=Transformer.from_crs(4326,3067,always_xy=True).transform
    log=[]
    for k,city in CITIES.items():
        grid=obj(D/f'grid-{k}.json')
        assert len(grid['features'])==grid.get('numberMatched',len(grid['features']))
        homes=[];sites=[]
        for f in grid['features']:
            p=f['properties']
            assert int(p['kunta'])==k
            if p['vaesto']<=0:continue
            x,y=f['geometry']['coordinates']
            homes.append((p['grd_id'],x/1000,y/1000,p['vaesto'],'home',city,''))
        files=sorted(D.glob(f'lipas-{k}-*.json'));assert files
        for file in files:
            lipas=obj(file)
            assert len(files)==lipas['pagination']['total-pages']
            for s in lipas['items']:
                assert s['location']['city']['city-code']==k and s['status']=='active'
                kind={1340:'pitch',2150:'hall',3220:'swim',3230:'swim',1130:'gym'}[s['type']['type-code']]
                g=s['location']['geometries']['features']
                if not g or g[0]['geometry']['type']!='Point':continue
                x,y=transform(*g[0]['geometry']['coordinates'])
                free=({True:'yes',False:'no',None:'unknown'}[s.get('properties',{}).get('free-use?')] if kind=='pitch' else '')
                sites.append(('L'+str(s['lipas-id']),round(x/1000,4),round(y/1000,4),0,kind,city,free))
        assert len({r[0]for r in homes+sites})==len(homes)+len(sites)
        write(f'area-{k}','id x y people kind city free',sorted(homes+sites))
        log.append(dict(city=city,code=k,cells=len(homes),population=sum(r[3]for r in homes),venues=dict(co.Counter(r[4]for r in sites)),fee=dict(co.Counter(r[6]for r in sites if r[4]=='pitch'))))
        print(city,len(homes),log[-1]['fee'])
    meta('areas',log)
def counters():
    import openpyxl
    xlsx=external_file('Helsingin_pyorailijamaarat.xlsx')
    book=openpyxl.load_workbook(xlsx,read_only=True,data_only=True)
    it=book.active.values;heads=list(next(it))
    prior=('Auroransilta','Huopalahti (asema)','Kuusisaarentie','Kaivokatu','Kaisaniemi/Eläintarhanlahti')
    ids=[j for j in range(3,len(heads))if heads[j] and heads[j] not in prior]
    byday=co.defaultdict(list)
    for row in it:
        t=row[0]
        if isinstance(t,dt.datetime) and 2019<=t.year<=2025:byday[t.date().isoformat()].append((t.hour,[row[j]for j in ids]))
    book.close()
    weather=load(ROOT/'examples/31.csv')
    data=[];n=0
    for i,k in enumerate(ids):
        valid={}
        for d,rec in sorted(byday.items()):
            if len(rec)!=24 or len(set(h for h,x in rec))!=24:continue
            xs=[x[i]for h,x in sorted(rec)]
            if all(isinstance(z,(int,float)) and math.isfinite(z) and z>=0 for z in xs) and sum(xs)>0:valid[d]=xs
        tally=co.Counter(r['day'][:4] for r in weather if r['day'] in valid)
        # Pick first 5 eligible counters in native file order. No selection on model errors.
        ok=sum(x for y,x in tally.items() if y<'2024')>=250 and min(tally['2024'],tally['2025'])>=100
        use=ok and n<5
        rec=dict(name=heads[k].strip(),position=k+1,valid_days=tally,eligible=ok,chosen=use)
        if use:
            n+=1
            write('counter'+str(n),'day temp rain snow count',[(r['day'],r['temp'],r['rain'],r['snow'],sum(valid[r['day']])if r['day']in valid else '')for r in weather])
            if n<=2:
                write('profile'+str(n),'day hour reference',[(d,h,t)for d,v in valid.items() if d.startswith('2025') for h,t in enumerate(v)])
        data.append(rec)
        print(heads[k],use,tally['2025'])
    assert n==5
    meta('counters',data)
def bikes():
    rank,byord,events,stations=co.Counter(),co.Counter(),co.Counter(),co.Counter()
    names={};days=set();stats={}
    for m in (4,5,6,7,8):
        v=co.Counter()
        with (D/f'hsl-2022-0{m}.csv').open(encoding='utf-8-sig',newline='')as f:
            it=csv.reader(f);next(it)
            for raw in it:
                if not raw:continue
                v['rows']+=1
                dep,arr,a,an,b,bn,dist,dur,*rest=raw
                if len(dep)<16 or len(arr)<16 or not dep[:4].isdigit() or not arr[:4].isdigit() or not an or not bn:continue
                if not a or not b or not dist or not dur or float(dur)<60 or float(dist)<100 or arr<=dep:continue
                v['kept']+=1
                h=int(dep[11:13]);d=dep[:10]; wd=dt.date.fromisoformat(d).weekday()
                if m==4:
                    names[a]=an;names[b]=bn
                    if wd<5 and 6<=h<10 and a!=b:rank[a,b]+=1
                    stations[a]+=1
                if m>=5 and wd<5:
                    days.add(d)
                    if 6<=h<10 and (a,b)in routes:byord[d,(a,b),'am']+=1
                    if 15<=h<19 and (b,a)in routes:byord[d,(b,a),'pm']+=1
                if m<=5:
                    for t,s,e in ((dep,a,0),(arr,b,1)):
                        if '2022-05-01'<=t[:10]<='2022-05-14':events[t[:10],s,int(t[11:13])*60+int(t[14:16]),e]+=1
        if m==4:
            routes=sorted(rank,key=lambda k:(-rank[k],k))[:24]
            choices=sorted(stations,key=lambda k:(-stations[k],k))[:24]
        stats[str(m)]=dict(v)
        print(m,v)
    assert days=={d.isoformat() for i in range(123) if (d:=dt.date(2022,5,1)+dt.timedelta(days=i)).weekday()<5}
    write('hsl32','day route morning evening',[(d,' → '.join(r),byord[d,r,'am'],byord[d,r,'pm']) for d in sorted(days)for r in routes])
    write('hsl33','day station minute leaves arrives',[(d,s,t,events[d,s,t,0],events[d,s,t,1]) for d,s,t in sorted({k[:3]for k in events}) if s in choices])
    meta('hsl',dict(counts=stats,selected_routes=[[*r,rank[r]]for r in routes],selected_stations=[[i,stations[i]]for i in choices],names={k:names[k] for k in sorted(set(choices)|{x for r in routes for x in r})}))
def wellness():
    cities={r['id']:r['title']['fi']for r in obj(OLD/'areas.json')if r['category']=='KUNTA'}
    def obs(key):return {(r['region'],int(r['year'])):r['value']for r in obj(OLD/f'thl{key}all.json') if r['gender']=='total'and r['value'] is not None}
    a,b=obs(5477),obs(5478)
    write('move34','area year grade5 grade8',sorted((cities[i],y,a.get((i,y),''),b.get((i,y),'')) for i in cities for y in range(2018,2027) if (i,y)in a or (i,y)in b))
def football():
    info={}
    for year in (2023,2024,2025):
        fixtures=[];having=0;total=0
        for s in (ROOT/f'research/football/{year}_fi1.txt').read_text('utf-8').splitlines():
            if s.startswith('▪ ')and not s.startswith('▪ Matchday '):break
            t=re.match(r'^\s+(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat) ([A-Z][a-z]+) (\d+)',s)
            if t:
                m='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split().index(t.group(1))+1
                date=dt.date(year,m,int(t.group(2)))
            if ' v 'not in s:continue
            total+=1
            k=re.match(r'^\s*(?:\d\d?:\d\d\s+)?(.+?)\s+v (.+?)\s+(\d+)-(\d+)',s)
            if not k:continue
            a,b,x,y=k.groups();having+=1
            fixtures.extend([(date,a,b,'H',int(x)-int(y)),(date,b,a,'A',int(y)-int(x))])
        print(year,total,having)
        info[str(year)]=dict(fixtures=total,results=having)
        if year!=2025:
            assert having==total==132
            assert len({(a,b)for d,a,b,v,g in fixtures if v=='H'})==132
            assert len({a for d,a,b,v,g in fixtures})==12
            write('league'+str(year),'day team opponent venue margin',sorted(fixtures))
    meta('league37',info)
    matches={(r['date'],r['home_team'],r['away_team']):(int(r['home_score']),int(r['away_score'])) for r in load(OLD/'men.csv') if '1990'<=r['date']<'2026' and r['tournament']=='UEFA Euro' and r['home_score'].isdigit() and r['away_score'].isdigit()}
    goals=co.defaultdict(list)
    for r in load(OLD/'mgoals.csv'):
        k=r['date'],r['home_team'],r['away_team']
        if k not in matches:continue
        assert r['team'] in k[1:]
        t=int(r['minute'])if r['minute'].isdigit()else -1
        goals[k].append((t,int(r['team']==k[1])))
    result=[];tally=co.Counter()
    for idx,(key,(x,y))in enumerate(sorted(matches.items()),1):
        g=sorted(goals[key])
        if not x+y:reason='goalless'
        elif len(g)!=x+y or sum(z for _,z in g)!=x:reason='missing_or_mismatched'
        elif g[0][0]<1 or g[-1][0]>90:reason='outside1_90_or_unknown'
        elif len({t for t,z in g})<len(g):reason='tied_minutes'
        else:
            reason='used'
            result.extend((f'E{idx:03d}',t,z)for t,z in g)
        tally[reason]+=1
    write('euro38','match minute home_scored',result)
    meta('euro38',dict(universe=len(matches),**tally))
    print(len(matches),tally)
if __name__=='__main__':
    for fn in (places,counters,bikes,wellness,football):
        if not sys.argv[1:] or fn.__name__ in sys.argv[1:]:fn()
