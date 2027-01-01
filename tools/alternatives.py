"""Assemble the second, runnable case for each tool without a network connection."""
import csv,datetime as dt,json,random,math,sys,statistics as st,collections as co
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'src')]
from prepare_data import attendance
OUT=ROOT/'examples'
def get(k):
    with (ROOT/k).open('r',encoding='utf-8-sig',newline='')as f:return list(csv.DictReader(f))
def dat(name):return get('research/data/'+name+'.csv')
def save(n,cols,values):
    keys=cols.split()
    with (OUT/f'{n}-extra.csv').open('w',encoding='utf8',newline='')as f:
        w=csv.writer(f,lineterminator='\n');w.writerow(keys)
        for v in values:
            if isinstance(v,dict):v=[v.get(k,'') for k in keys]
            assert len(v)==len(keys)
            w.writerow(v)
def build():
    save(21,'org stream amount',get('tests/other/grants2024.csv'))
    by={(r['year'],r['stream']):r for r in get('tests/other/check22.csv')if int(r['n'])>=10}
    save(22,'stream early_n early_yes late_n late_yes',[(s,by[y,s]['n'],by[y,s]['yes'],by['2025',s]['n'],by['2025',s]['yes']) for y,s in sorted(by)if y=='2024' and ('2025',s)in by])
    roles=['Info','Kioski','Lähtö','Maali','Reitti','Tavarat']
    need=[1,2,1,1,2,1]
    save(23,'person role need',[(f'T{i:02d}',roles[j],need[j])for i,g in enumerate([[0,1],[0,2],[4],[4,2],[1,3],[2,5],[0,2],[2,3],[1,0],[0,1],[2,5]],1)for j in g])
    opts=[[1050,1170],[990,1080,1200],[960,1080],[1080,1140],[1020,1080,1200],[1110,1170],[990,1020,1080],[1050,1200],[990,1140],[990,1080,1110]]
    save(24,'week minute',[(j,t)for j,z in enumerate(opts,1)for t in z])
    # Espoonlahti public Wednesday sessions after 09:00. Repeat each edition four times.
    times=[[560,595,t,1085,1135,1165,1215]for t in ([880]*4+[820]*4)]
    with (OUT/'24-espoo.csv').open('w',encoding='utf8',newline='')as f:
        out=csv.writer(f,lineterminator='\n');out.writerow(['week','minute'])
        out.writerows((i,t)for i,week in enumerate(times,1)for t in week)
    save(25,'day open members visits',attendance(15211,False,True))
    with (OUT/'25-dc.csv').open('w',encoding='utf8',newline='')as f:
        out=csv.writer(f,lineterminator='\n');out.writerow(['day','open','visits'])
        dc=dat('washington25')
        out.writerows((v['day'],v['open'],v['visits'])for v in dc if v['site']==dc[0]['site'])
    for n,k in [(26,49),(29,905)]:
        vals=[dict(r,kind='site'if r['kind']=='pitch'else'home')for r in dat('area-'+str(k))if r['kind']in('home','pitch')]
        save(n,'id x y people kind'+(' free'if n==29 else ''),vals)
    save(27,'id x y people kind city',[dict(r,kind='site'if r['kind']=='hall'else'home')for k in (858,186,245,753,92) for r in dat('area-'+str(k))if r['kind']in('home','hall')])
    p=dat('profile1')
    def avg(h,weekday):
        return round(st.mean(float(x['reference']) for x in p if int(x['hour'])==h and dt.date.fromisoformat(x['day']).weekday()==weekday),3)
    save(30,'hour reference observed',[(j,avg(j,1),avg(j,5))for j in range(24)])
    save(31,'day temp rain snow count',dat('counter2'))
    save(32,'day route morning evening',dat('hsl32'))
    bike=dat('hsl33');one=[dict(r,station='S'+r['station'],docks=26,add='',remove='')for r in bike if r['day']=='2022-05-04']
    for i,k in enumerate(sorted(set(r['station']for r in one))):
        rr=[r for r in one if r['station']==k]
        rr[len(rr)//2]['remove'if i%2 else 'add']=4
    save(33,'station minute leaves arrives docks add remove',one)
    save(34,'area year grade5 grade8',dat('move34'))
    a=get('examples/35.csv')
    save(35,'area year percent',[r for r in a if r['year']in('2019','2021')])
    survey=dat('joint36');j=[]
    for g in sorted(set(r['grade']for r in survey),key=int):
        rows=[r for r in survey if r['grade']==g]
        fields=['not_active_daily','sleep_under8','no_team']
        def pct(cols):return 100*sum(int(r['count'])for r in rows if all(int(r[k])for k in cols))/sum(int(r['count'])for r in rows)
        j.append((g,*[round(pct([k]),7)for k in fields],round(pct([fields[0],fields[2]])),*fields))
    save(36,'area below_hour short_sleep lonely ca label_a label_b label_c',j)
    with (OUT/'36-counterexample.csv').open('w',encoding='utf8',newline='\r\n')as f:
        f.write('area,below_hour,short_sleep,lonely,label_a,label_b,label_c\nI,90,5,35,A,B,C\nII,25,50,75,A,B,C\n')
    league=dat('league2024');names=sorted({r['team']for r in league})
    pair=[next(k for k in names if k.startswith(head))for head in ['HJK','Ilves']]
    save(37,'day team opponent venue margin',[r for r in league if r['team']in pair and r['opponent']not in pair])
    save(38,'game minute own fixture',[(r['match']+'-'+str(x),r['minute'],int(r['home_scored'])^x,r['match'])for r in dat('euro38')for x in (0,1)])
    prof=json.loads((ROOT/'research/data/profiles39.json').read_text('utf8'))[0]
    rng=random.Random(310399);a=[]
    for i in range(28):
        pace=rng.uniform(.85,1.3)
        legs=[round(max(2,pace*(v+rng.gauss(0,w))),2)for v,w in zip(prof['medians'],prof['mad'])]
        if i%4==0:legs[4]+=50;legs[5]-=50
        if i%4==1:legs[2]+=50
        assert min(legs)>=1
        a.extend((f'S{i+1:02d}',j,round(z,2))for j,z in enumerate(legs,1))
    save(39,'runner leg seconds',a)
    a=[]
    for j in range(12):
        delta=rng.randint(-130,130)
        for c in range(1,33):
            ref=1600*c+(j*40 if 15<=c<=18 else 0)
            a.append((f'L{j+1:02d}',c,ref,round(ref+delta+rng.gauss(0,20)+180*(12<=c<=16 and j<8)),delta))
    save(40,'skater cue scheduled observed offset_ms',a)
    extra_cases(a)
def extra_cases(skating=None):
    if skating is None:
        skating=[tuple(int(r[k]) if k!='skater' else r[k] for k in ('skater','cue','scheduled','observed','offset_ms'))for r in get('examples/40-extra.csv')]
    fields=['not_active_daily','sleep_under8','no_team']
    records=dat('cohorts36');c=[]
    for year,grade in sorted({(int(r['year']),int(r['grade']))for r in records}):
        rr=[r for r in records if int(r['year'])==year and int(r['grade'])==grade]
        total=sum(int(r['count'])for r in rr)
        values=[round(100*sum(int(r['count'])for r in rr if r[k]=='1')/total,8) for k in fields]
        c.append((str(year)+' / '+str(grade),*values,*fields))
    def export(name,cols,v):
        with (OUT/name).open('w',encoding='utf8',newline='')as f:
            w=csv.writer(f,lineterminator='\n');w.writerow(cols.split());w.writerows(v)
    by={(r['year'],r['stream']):r for r in get('tests/other/check22.csv')if int(r['n'])>=10}
    export('22-swaps.csv','stream early_n early_yes late_n late_yes',[(s,by[y,s]['n'],by[y,s]['yes'],by['2024',s]['n'],by['2024',s]['yes']) for y,s in sorted(by)if y=='2023' and ('2024',s)in by])
    export('36-cohorts.csv','area below_hour short_sleep lonely label_a label_b label_c',c)
    rng=random.Random(938018)
    legs=[rng.randint(65,510)for _ in range(18)]
    course=[]
    for p in range(28):
        pace=rng.uniform(.75,1.35)
        halt=rng.randrange(18)
        for j,t in enumerate(legs):
            base=t*pace*math.exp(.004*j+rng.gauss(0,.075))
            if p%2==0 and j==halt:base+=rng.randrange(45,106)
            course.append((f'R{p+1:02d}',j+1,round(base,2)))
    export('39-clean.csv','runner leg seconds',course)
    pulse=[]
    for code,cue,scheduled,observed,offset in skating:
        tick=180 if 20<=cue<=24 else 0
        pulse.append((code,cue,scheduled,observed+tick,offset,tick))
    export('40-pulses.csv','skater cue scheduled observed offset_ms clock_ms',pulse)
if __name__=='__main__':build()
