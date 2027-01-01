"""Recreate additional open-data test inputs. See docs/aineistot.md. No network."""
from pathlib import Path
import datetime as dt,csv,json,sys,collections as co,math
ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'src'),str(ROOT/'_work/vendor')]
from prepare_data import read,save,src,external_file

def load(path):
    with open(path,encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))

def write(folder,number,cols,rows):
    save(number,cols,rows,path=folder/f'check{number}.csv')

def grants(folder):
    import openpyxl
    book=openpyxl.load_workbook(src/'avustukset.xlsx',data_only=True,read_only=True)
    stats=co.defaultdict(list)
    for _,_,typ,kind,yr,amount in list(book.active.values)[1:]:
        if not str(typ).startswith('Liikunta:') or 'Laitosavustus' in typ:continue
        stats[int(yr),kind.strip()].append(int(amount>0))
    write(folder,22,'year stream n yes',[(y,k,len(v),sum(v)) for (y,k),v in sorted(stats.items())])

def districts(folder):
    from pyproj import Transformer
    transform=Transformer.from_crs(4326,3067,always_xy=True).transform
    areas={int(r['code']):r['title']['fi'] for r in read('areas') if r['category']=='KUNTA' and r['code'].isdigit()}
    for place,ids in [(837,[837,604,536]),(853,[853,202,680])]:
        homes=[];sites=[]
        for c in ids:
            area=areas[c]
            grid=read(('extra' if c==place else 'check')+'-grid-'+str(c))
            assert len(grid['features'])==grid.get('numberMatched',len(grid['features']))
            for f in grid['features']:
                p=f['properties']
                assert int(p['kunta'])==c
                if p['vaesto']<=0:continue
                x,y=f['geometry']['coordinates']
                homes.append([p['grd_id'],x/1000,y/1000,p['vaesto'],'home',area])
            files=list(src.glob(f'check-lipas-{c}-*.json'))
            assert files
            for file in files:
                obj=read(file.stem)
                assert len(files)==obj['pagination']['total-pages']
                for s in obj['items']:
                    assert c==s['location']['city']['city-code'] and s['status']=='active'
                    kind={2150:'site',3220:'swim',3230:'swim',1130:'gym'}[s['type']['type-code']]
                    g=s['location']['geometries']['features']
                    if not g or g[0]['geometry']['type']!='Point':continue
                    x,y=transform(*g[0]['geometry']['coordinates'])
                    sites.append(['L'+str(s['lipas-id']),round(x/1000,4),round(y/1000,4),0,kind,area])
        assert len({r[0] for r in sites+homes})==len(sites+homes)
        write(folder,f'27-28-{place}','id x y people kind city',sorted(homes+sites))

def hours(folder):
    import openpyxl
    book=openpyxl.load_workbook(external_file('Helsingin_pyorailijamaarat.xlsx'),data_only=True,read_only=True)
    it=book.active.values;column=list(next(it)).index('Huopalahti (asema)')
    days=co.defaultdict(list)
    for row in it:
        t=row[0]
        if isinstance(t,dt.datetime) and t.year==2025:
            days[t.date()].append([t.hour,row[column]])
    ok=sorted(d for d,v in days.items() if len(v)==24 and len({h for h,x in v})==24 and all(isinstance(x,(int,float)) and x>=0 for h,x in v) and sum(x for h,x in v)>0)[:30]
    assert len(ok)==30
    write(folder,30,'day hour reference',[(d,h,x) for d in ok for h,x in sorted(days[d])])

def bikes(folder):
    routes=sorted({r['route'] for r in load(ROOT/'examples/32.csv')})
    stations=sorted({r['station'] for r in load(ROOT/'examples/33.csv')})
    assert len(stations)==len(routes)==24
    routes_by_pair={tuple(k.split(' → ')):k for k in routes}
    dates={};events=co.Counter();sums=co.Counter()
    for month in (6,7,8):
        path=external_file('hsl6.csv') if month==6 else src/f'check-hsl{month}.csv'
        with path.open(encoding='utf-8-sig',newline='') as f:
            it=csv.reader(f);next(it)
            for dep,arr,a,an,b,bn,dist,dur,*rest in it:
                if len(dep)<16 or len(arr)<16 or not dep[:4].isdigit() or not arr[:4].isdigit() or not an or not bn:continue
                if not a or not b or not dist or not dur or float(dur)<60 or float(dist)<100 or arr<=dep:continue
                if month==6 and arr[:10]<'2021-07-01':continue
                d=dep[:10];h=int(dep[11:13])
                if month!=6:dates[d]=dt.date.fromisoformat(d).weekday()
                if month!=6 and dates[d]<5:
                    if 6<=h<10 and (an,bn) in routes_by_pair:sums[d,routes_by_pair[an,bn],0]+=1
                    if 15<=h<19 and (bn,an) in routes_by_pair:sums[d,routes_by_pair[bn,an],1]+=1
                for stamp,name,direction in ((dep,an,0),(arr,bn,1)):
                    if '2021-07-01'<=stamp[:10]<='2021-07-20' and name in stations:
                        events[stamp[:10],name,int(stamp[11:13])*60+int(stamp[14:16]),direction]+=1
    assert len(dates)==62 and all(d[:7] in ('2021-07','2021-08') for d in dates)
    write(folder,32,'day route morning evening',[(d,r,sums[d,r,0],sums[d,r,1]) for d in sorted(dates) if dates[d]<5 for r in routes])
    write(folder,33,'day station minute leaves arrives',[(d,s,t,events[d,s,t,0],events[d,s,t,1]) for d,s,t in sorted({k[:3] for k in events})])

def populations(folder):
    regions={r['id']:r['title']['fi'] for r in read('areas') if r['category']=='KUNTA'}
    p={regions[r['region']]:int(r['value']) for r in read('check-population') if r['region'] in regions and r['gender']=='total' and r['year']==2025 and r['value'] is not None}
    wanted={r['area'] for r in load(ROOT/'examples/35.csv')}
    write(folder,35,'area population',[(a,p[a]) for a in sorted(wanted)])

def sport(folder):
    teams={'Finland','Norway','Denmark','Iceland','Estonia','Germany','Netherlands','England','France'}
    women=[]
    for r in load(src/'women.csv'):
        if not '2000'<=r['date']<'2026' or not r['home_score'].isdigit() or not r['away_score'].isdigit():continue
        a,b=r['home_team'],r['away_team']
        for k in (a,b):
            if k not in teams:continue
            site='N' if r['neutral']=='TRUE' else 'H' if k==a else 'A'
            women.append([r['date'],k,b if a==k else a,site,(int(r['home_score'])-int(r['away_score']))*(1 if k==a else -1)])
    write(folder,37,'day team opponent venue margin',sorted(women))
    matches={(r['date'],r['home_team'],r['away_team']):(int(r['home_score']),int(r['away_score'])) for r in load(src/'men.csv') if '1990'<=r['date']<'2023' and r['tournament']=='FIFA World Cup' and r['home_score'].isdigit() and r['away_score'].isdigit()}
    goals=co.defaultdict(list)
    for r in load(src/'mgoals.csv'):
        k=r['date'],r['home_team'],r['away_team']
        if k not in matches:continue
        assert r['team'] in k[1:]
        t=int(r['minute']) if r['minute'].isdigit() else -1
        goals[k].append((t,int(r['team']==k[1])))
    result=[]
    for idx,(key,(x,y)) in enumerate(sorted(matches.items()),1):
        g=sorted(goals[key])
        if not g or g[0][0]<1 or g[-1][0]>90 or len({t for t,z in g})<len(g):continue
        if sum(z for _,z in g)!=x or len(g)!=x+y:continue
        result.extend((f'G{idx:03d}',t,z) for t,z in g)
    print('Tournament fixture universe',len(matches))
    write(folder,38,'match minute home_scored',result)

def build(folder,selected=None):
    for task in (grants,districts,hours,populations,sport,bikes):
        if not selected or task.__name__ in selected:task(folder)
if __name__=='__main__':build(ROOT/'tests/other',sys.argv[1:])
