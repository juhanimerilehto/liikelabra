"""Build the 20 reusable CSV examples locally. No network activity."""
from pathlib import Path
import collections as co, csv, json, statistics as stats, math, sys, random, re, hashlib, datetime as dt, itertools, argparse
base=Path(__file__).resolve().parents[1]
import os
src=Path(os.environ.get('LIIKELABRA_SOURCES',base/'_work'/'sources'))
cache=Path(os.environ.get('LIIKELABRA_CACHE',src))
def external_file(name):
    # Optional separate cache for the original HSL and city counter snapshots.
    return src/name if (src/name).exists() else cache/name
sys.path.insert(0,str(base/'_work'/'vendor'))
def read(n):
    return json.loads((src/(n+'.json')).read_text(encoding="utf-8-sig"))
def save(n,cols,rows,*,path=None):
    if path is None: path=base/'examples'/f'{n}.csv'
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('w',encoding='utf-8',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(cols.split())
        out.writerows(rows)
    print(path.name,len(path.read_bytes().splitlines())-1, 'rows')
def entry(d):
    return dt.date.fromisoformat(d[:10])
def grants():
    import openpyxl
    book=openpyxl.load_workbook(src/'avustukset.xlsx',data_only=True,read_only=True)
    grants=co.Counter()
    apps=co.defaultdict(list)
    for name,_,typ,kind,yr,amount in list(book.active.values)[1:]:
        if not str(typ).startswith('Liikunta:') or 'Laitosavustus' in typ:continue
        assert name and kind and type(amount) in [int,float] and amount>=0
        if int(yr)==2025 and amount>0:grants[name.strip(),kind.strip()]+=amount
        apps[int(yr),kind.strip()].append(int(amount>0))
    labels=sorted(set(a for a,k in grants))
    random.Random(2179).shuffle(labels)
    code={v:f'Y{n+1:03d}' for n,v in enumerate(labels)}
    save(21,'org stream amount',sorted((code[a],k,round(v,2)) for (a,k),v in grants.items()))
    groups=[k for y,k in list(apps) if y==2023 and min(len(apps[2023,k]),len(apps[2025,k]))>=10]
    save(22,'stream early_n early_yes late_n late_yes',[(k,len(apps[2023,k]),sum(apps[2023,k]),len(apps[2025,k]),sum(apps[2025,k])) for k in sorted(groups)])
def teams(seed=2179,path=None):
    rng=random.Random(seed)
    roles={'A':2,'B':2,'C':1,'D':1,'E':2,'F':1,'G':1}
    skills=['ABC','AC','AC','DE','DE','EF','FG','G','BC','BF','EG','EG']
    save(23,'person role need',((f'V{i+1:02d}',r,roles[r]) for i,s in enumerate(skills) for r in s))
    schedule=[]
    for week in range(1,13):
        for opt in sorted(rng.sample([16*60,16*60+30,17*60,17*60+30,18*60,18*60+30,19*60,19*60+30,20*60],rng.choice([3,4,5]))):
            schedule.append((week,opt))
    save(24,'week minute',schedule)
    attendance(seed)
def attendance(seed,path=None,control=False):
    rng=random.Random(seed)
    rows=[];prev=.64;gap=0
    for d in range(440):
        day=dt.date(2024,1,1)+dt.timedelta(days=d)
        op=int(day.weekday() in [0,2,4,5] and (d%97)>9 and d%63>3 and rng.random()>.06)
        if not op:
            gap+=1;rows.append((day,0,45,0));continue
        p=.55+.47*(prev-.55)+[.11,0,.03,0,-.045,.095,0][day.weekday()]
        if not control:p-=.24*min(1,max(gap-2,0)/4)
        present=sum(rng.random()<max(.03,min(.97,p)) for _ in range(45))
        rows.append((day,op,45,present));prev=present/45;gap=0
    if path is False:return rows
    save(25,'day open members visits',rows,path=path)
def facilities():
    from pyproj import Transformer
    transform=Transformer.from_crs(4326,3067,always_xy=True).transform
    people=[]
    names={179:'Jyväskylä',410:'Laukaa',500:'Muurame'}
    for ft in read('gridwide')['features']:
        q=ft['properties']; c=int(q['kunta'])
        if c in names and q['vaesto']>0:
            x,y=ft['geometry']['coordinates']
            people.append((q['grd_id'],x/1000,y/1000,q['vaesto'],'home',names[c],''))
    venues={}
    for file in sorted(src.glob('city*-*.json')):
        for v in read(file.stem)['items']:
            code=v['type']['type-code'];loc=v['location'];name=v['name'];c=loc['city']['city-code']
            if code not in {1340,2150,3220,3230,1130,1120,1520,1530}:continue
            geo=loc['geometries']['features']
            if not geo or geo[0]['geometry']['type']!='Point':continue
            x,y=transform(*geo[0]['geometry']['coordinates'])
            free={True:'yes',False:'no',None:'unknown'}[v.get('properties',{}).get('free-use?')]
            key='L'+str(v['lipas-id'])+' · '+name.strip()
            assert key not in venues and v['status']=='active'
            venues[key]=(key,round(x/1000,4),round(y/1000,4),0,code,names[c],free)
    for n,codebook in [(26,{1340:'site'}),(27,{2150:'site'}),(28,{3220:'swim',3230:'swim',1130:'gym'}),(29,{1340:'site'})]:
        data=sorted(people)+sorted((k,x,y,0,codebook[code],city,free) for k,x,y,p,code,city,free in venues.values() if code in codebook)
        save(n,'id x y people kind'+(' city' if n==27 else ' free' if n==29 else ''),[r[:5]+(r[5:6] if n==27 else r[6:7] if n==29 else ()) for r in data])
def cycling():
    import openpyxl
    wrk=base/'_work'/'days.json'
    if wrk.exists():raw=json.loads(wrk.read_text(encoding='utf-8'))
    else:
        wb=openpyxl.load_workbook(external_file('Helsingin_pyorailijamaarat.xlsx'),read_only=True,data_only=True)
        it=wb.active.values
        heads=list(next(it))
        ids=[heads.index(x) for x in ('Auroransilta','Huopalahti (asema)','Kuusisaarentie','Kaivokatu','Kaisaniemi/Eläintarhanlahti')]
        raw=co.defaultdict(list)
        for row in it:
            t=row[0]
            if isinstance(t,dt.datetime) and 2019<=t.year<=2025:
                raw[str(t.date())].append([t.hour]+[row[i] if isinstance(row[i],(float,int)) and row[i]>=0 else None for i in ids])
        wrk.write_text(json.dumps(raw),encoding="utf-8")
    weather=co.defaultdict(dict)
    for file in sorted(src.glob('weather*.xml')):
        txt=file.read_text(encoding='utf8')
        for d,k,v in re.findall(r'<BsWfs:Time>([\d-]+)T[^<]*</BsWfs:Time>\s*<BsWfs:ParameterName>([^<]+)</BsWfs:ParameterName>\s*<BsWfs:ParameterValue>([^<]+)</BsWfs:ParameterValue>',txt):
            if k in ['snow','rrday','tday'] and math.isfinite(float(v)):weather[d][k]=float(v)
    print('Helsinki weather',len(weather))
    for j in range(1,6):
        days={}
        for d,h in sorted(raw.items()):
            if len(h)!=24 or len(set(r[0] for r in h))!=24 or any(r[j] is None for r in h):continue
            vals=[r[j] for r in sorted(h)]
            if sum(vals)>0:days[d]=vals
        print('station',j,len(days))
        if j==1:
            pools=[[v for d,v in days.items() if '2025-05'<=d<'2025-09' and entry(d).weekday() in ws] for ws in ((1,2,3),(5,))]
            print('spring/summer',list(map(len,pools)))
            save(30,'hour reference observed',[(h,*(round(stats.mean(z[h] for z in v),3) for v in pools)) for h in range(24)])
        series=[]
        for d,z in sorted(weather.items()):
            if len(z)<3:continue
            series.append((d,z['tday'],max(z['rrday'],0),max(0,z['snow']),sum(days[d]) if d in days else ''))
        save(31,'day temp rain snow count',series,path=base/('examples/31.csv' if j==1 else f'tests/other/station{j}.csv'))
def bikes():
    rank,byord,events,stations=co.Counter(),co.Counter(),co.Counter(),co.Counter()
    date='2021-06-08'
    for m in [4,5,6]:
        with external_file(f'hsl{m}.csv').open(encoding='utf-8-sig') as f:
            it=csv.reader(f);next(it)
            for dep,arr,a,an,b,bn,dist,dur,*rest in it:
                if len(dep)<16 or len(arr)<16 or not dep[:4].isdigit() or not arr[:4].isdigit() or not an or not bn:continue
                if not a or not b or not dist or not dur or float(dur)<60 or float(dist)<100 or arr<=dep:continue
                h=int(dep[11:13]);d=dep[:10]; wd=entry(d).weekday()
                if wd<5 and m==4:
                    if 6<=h<10 and a!=b:rank[an,bn]+=1
                    stations[an]+=1;stations[bn]+=1
                if m in [5,6] and wd<5:
                    if 6<=h<10:byord[d,(an,bn),'am']+=1
                    if 15<=h<19:byord[d,(bn,an),'pm']+=1
                for t,s,e in ((dep,an,0),(arr,bn,1)):
                    if t[:10]==date:events[s,int(t[11:13])*60+int(t[14:16]),e]+=1
    dates=sorted(set(k[0] for k in byord))
    routes=sorted(rank,key=lambda k:(-rank[k],k))[:24]
    save(32,'day route morning evening',[(d,' → '.join(r),byord[d,r,'am'],byord[d,r,'pm']) for r in routes for d in dates])
    choices=[i for i,n in stations.most_common(24)]
    save(33,'station minute leaves arrives',[(s,t,events[s,t,0],events[s,t,1]) for s,t in sorted(set(k[:2] for k in events)) if s in choices])
def wellness():
    cities={r['id']:r['title']['fi'] for r in read('areas') if r['category']=='KUNTA'}
    regions={r['id']:r['title']['fi'] for r in read('areas') if r['category']=='MAAKUNTA'}
    def obs(key):return {(r['region'],int(r['year'])):r['value'] for r in read('thl'+str(key)) if r['gender']=='total' and r['value'] is not None}
    a=obs('5477all');b=obs('5478all')
    yrs=list(range(2018,2027))
    ok=[i for i in cities if all((i,y) in a and (i,y) in b for y in yrs)]
    save(34,'area year grade5 grade8',sorted((cities[i],y,a[i,y],b[i,y]) for i in ok for y in yrs))
    m=obs(4727);yrs=list(range(2017,2026,2))
    save(35,'area year percent',sorted((cities[i],y,m.get((i,y),'')) for i in cities if any((i,y) in m for y in yrs) for y in yrs))
    s=obs(3725);l=obs(4712)
    save(36,'area below_hour short_sleep lonely',sorted((regions[i],round(100-m[i,2025],2),s[i,2025],l[i,2025]) for i in regions if all((i,2025) in x for x in [m,s,l])))
def soccer():
    def data(name): return list(csv.DictReader((src/(name+'.csv')).open(encoding='utf-8-sig')))
    lines=[]
    for k in data('women'):
        a,b=k['home_team'],k['away_team']
        if not '2000'<=k['date']<'2026' or not k['home_score'].isdigit() or not k['away_score'].isdigit():continue
        if len(set((a,b))&{'Finland','Sweden'})!=1:continue
        team=a if a in {'Finland','Sweden'} else b
        venue='N' if k['neutral']=='TRUE' else 'H' if team==a else 'A'
        margin=(int(k['home_score'])-int(k['away_score']))*(1 if team==a else -1)
        lines.append((k['date'],team,b if team==a else a,venue,margin))
    save(37,'day team opponent venue margin',sorted(lines))
    goals=co.defaultdict(list)
    for k in data('mgoals'):
        if 'Finland' in [k['home_team'],k['away_team']]:
            goals[k['date'],k['home_team'],k['away_team']].append((int(float(k['minute'])) if k['minute'].isdigit() else -1,1 if k['team']=='Finland' else 0))
    events=[];game_count=0;total=0
    for k in data('men'):
        a,b=k['home_team'],k['away_team']
        if not '1990'<=k['date']<'2026' or 'Finland' not in (a,b) or not k['home_score'].isdigit() or not k['away_score'].isdigit():continue
        total+=1
        g=sorted(goals.get((k['date'],a,b),[]))
        if not g or g[0][0]<1 or g[-1][0]>90 or len(set(t for t,_ in g))!=len(g):continue
        x,y=int(k['home_score']),int(k['away_score'])
        if sum(z for _,z in g)!=(x if a=='Finland' else y) or len(g)!=x+y:continue
        game_count+=1
        events.extend((k['date']+' '+(b if a=='Finland' else a),t,z) for t,z in g)
    save(38,'game minute own',events);print('goal-game coverage',game_count,total)
def splits(seed=2179,path=None,noise=.041,shifts=True):
    rng=random.Random(seed);difficulties=[rng.uniform(120,380) for _ in range(18)]
    truth={};rows=[]
    for i in range(30):
        pace=rng.uniform(.85,1.35);slope=rng.gauss(.08,.04);player=f'R{i+1:02d}'
        raw=[d*pace*(1+slope*j/17)*math.exp(rng.gauss(0,noise)) for j,d in enumerate(difficulties)]
        j=rng.randrange(2,15)
        if i%3==0:
            delay=min(rng.randint(35,90),raw[j+1]*.55)
            if shifts:
                raw[j]+=delay;raw[j+1]-=delay;truth[player]=[j+1,'shift']
            else:truth[player]=[0,'none']
        elif i%3==1:
            raw[j]+=rng.randint(40,100);truth[player]=[j+1,'stop']
        else:truth[player]=[0,'none']
        rows.extend((player,j+1,round(v,2)) for j,v in enumerate(raw))
    if path is False:return rows,truth
    save(39,'runner leg seconds',rows,path=path)
    (base/'tests'/'truth39.json').write_text(json.dumps(truth),encoding='utf8')
def skating(seed=2179,path=None,noise=16,delay=185,width=3):
    rng=random.Random(seed); rows=[];truth=[];offset={i:rng.randint(-48,60) for i in range(12)}
    for cue in range(1,33):
        group=round(120*math.sin(cue/6))+rng.gauss(0,9)
        for i in range(12):
            plan=cue*1700+(i*64 if cue in (5,6,7,18,19,20) else 0)
            slip=(1<=i<=width and 12<=cue<=14) or (i==10 and 24<=cue<=26)
            key=f'L{i+1:02d}'
            if rng.random()<.033 and not slip:continue
            rows.append((key,cue,plan,round(plan+offset[i]+group+rng.gauss(0,noise)+(delay if slip else 0))))
            if slip and delay:truth.append((key,cue))
    if path is False:return rows,truth
    save(40,'skater cue scheduled observed',rows,path=path)
    (base/'tests'/'truth40.json').write_text(json.dumps(truth),encoding='utf8')
if __name__=="__main__":
    for task in [grants,teams,facilities,wellness,soccer,splits,skating,cycling,bikes]:
        if len(sys.argv)<2 or task.__name__ in sys.argv[1:]:task()
