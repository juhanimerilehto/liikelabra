"""League pairings, match bootstrap and constrained multi-person timing checks."""
from bridge import run,ROOT,output,rows
import datetime as dt,csv,itertools as it,math,random,json,statistics as st,collections as co,sys
import numpy as np
D=ROOT/'research/data'
def read(p):
    with (D/(p+'.csv')).open(encoding='utf-8-sig',newline='')as f:return list(csv.DictReader(f))
def league():
    report=[]
    for yr in (2023,2024):
        fixtures=read('league'+str(yr))
        teams=sorted(set(x['team']for x in fixtures));assert len(teams)==12
        for limit in [360,30,60,90,180]:
            values=[]
            for x,y in it.combinations(teams,2):
                a=[r for r in fixtures if r['team']in(x,y) and r['opponent']not in(x,y)]
                assert len(a)==40
                d={(r['team'],r['opponent'],r['venue']):r for r in a}
                vals=[]
                for opp,venue in it.product([z for z in teams if z not in(x,y)],'HA'):
                    left=d[x,opp,venue];right=d[y,opp,venue]
                    gap=abs((dt.date.fromisoformat(left['day'])-dt.date.fromisoformat(right['day'])).days)
                    cap=lambda r:max(-4,min(int(r['margin']),4))
                    if gap<=limit:vals.append(cap(left)-cap(right))
                try:q=run(37,a,days=limit,keep=['audit','reports'])
                except ValueError as exc:
                    assert not vals and 'No pairs' in str(exc)
                    values.append(dict(coverage=0,usable=False,n=0,unstable=False))
                    continue
                z=q['audit'];assert z['n']==len(vals) and abs(z['value']-st.mean(vals))<1e-8
                assert z['lo']==z['hi'] and len(q['reports'][0]['rows'])==len(vals)*3
                values.append(dict(coverage=z['coverage'],usable=z['coverage']>=.30,n=z['n'],unstable=z['unstable']))
            report.append(dict(year=yr,days=limit,pairs=len(values),pairings=sum(z['n']for z in values),coverage=st.mean(z['coverage']for z in values),zero=sum(z['n']==0 for z in values),usable=sum(z['usable']for z in values),unstable=sum(z['unstable']for z in values)))
    # Unbalanced multi-game strata with genuine multiple maxima.
    rng=random.Random(31037);checked=amb=0
    for _ in range(120):
        x=[dict(day=str(dt.date(2020,1,1)+dt.timedelta(days=t)),team=k,opponent='C',venue='N',margin=rng.randint(-6,6))for k in 'AB'for t in rng.sample(range(130),rng.randint(2,7))]
        try:q=run(37,x,days=60,keep=['audit','reports'])
        except ValueError:continue
        z=q['audit'];amb+=int(z['unstable'])
        for j,key in enumerate(['value','lo','hi']):
            p=[r for r in q['reports'][0]['rows']if r[0]==['Closest','Minimum','Maximum'][j]]
            assert len(p)==len(set(r[3]for r in p))==len(set(r[4]for r in p))==z['n']
            assert all(y[3]<x[3] and y[4]<x[4] for x,y in zip(p,p[1:]))
            assert abs(st.mean(r[-1]for r in p)-z[key])<1e-7
            if j==0:assert abs(st.mean(r[5]for r in p)-z['gap'])<1e-8
        checked+=1
    return dict(observed=report,random_cases=checked,sensitive=amb)
def euro():
    grouped=co.defaultdict(list);obs=[];matrix=[];orders=0
    for r in read('euro38'):grouped[r['match']].append(r)
    for game,v in grouped.items():
        mins=[int(t['minute'])for t in v];n=len(v)
        def events(own):
            goals=0;chances=0;wins=0
            for i,t in enumerate(mins):
                if goals==0 and not own[i] and t<=75:
                    chances+=1
                    if i+1<n and own[i+1] and mins[i+1]-t<=15:wins+=1
                goals+=1 if own[i]else -1
            return np.array([chances,wins])
        data=np.zeros(4)
        for side in [0,1]:
            x=[int(r['home_scored'])^side for r in v]
            obs.extend(dict(game=game+'-'+str(side),fixture=game,minute=t,own=flag)for t,flag in zip(mins,x))
            dist=[events([j in candidate for j in range(n)])for candidate in it.combinations(range(n),sum(x))]
            orders+=len(dist)
            data[:2]+=events(x);data[2:]+=np.mean(dist,axis=0)
        matrix.append(data)
    r=run(38,obs)
    z=np.array(matrix)
    assert np.max(np.abs(z.sum(0)-[r[k]for k in ('n','s','expected','expectedS')]))<1e-8
    rng=np.random.default_rng(31038)
    sample=np.vstack([z[rng.integers(0,len(z),(100,len(z)))].sum(1)for i in range(100)])
    effect=100*(sample[:,1]/sample[:,0]-sample[:,3]/sample[:,2])
    ref=np.quantile(effect,[.025,.975])
    assert np.max(np.abs(ref-r['interval']))<.85 and r['matches']==len(z)
    return dict(**r,**{k:v for k,v in json.loads((D/'euro38.json').read_text('utf8')).items()},orders=orders,opportunity_minimum_met=r['n']>=200,independent_draws=10000,independent_interval=ref.tolist())
def performance(c):
    t,p,n=c['tp'],c['fp'],c['fn']
    return dict(c,recall=t/max(1,t+n),precision=t/max(1,t+p),f1=2*t/max(1,2*t+p+n))
def add(c,pred,truth):
    found=set(map(tuple,pred));c.update(tp=len(found&truth),fp=len(found-truth),fn=len(truth-found))
def splits():
    profiles=json.loads((D/'profiles39.json').read_text('utf8'))
    result=[]
    for g,profile in enumerate(profiles):
        med=profile['medians'];n=len(med)
        for factor in [.7,1.4]:
            stats=co.defaultdict(co.Counter);runs=0
            for trial in range(24):
                rng=random.Random(310390+trial+1000*g)
                data=[];truth=set()
                for k in range(24):
                    speed=rng.uniform(.85,1.28);slope=rng.gauss(.003,.002)
                    durations=[max(2,t*speed*math.exp(j*slope+rng.gauss(0,factor*min(.25,1.48*mad/t))))for j,(t,mad)in enumerate(zip(med,profile['mad']))]
                    permitted=[j for j in range(1,n-2)if durations[j+1]>62]
                    j=rng.choice(permitted)
                    if k%3==0:
                        change=min(rng.randint(35,90),durations[j+1]*.55)
                        durations[j]+=change;durations[j+1]-=change;truth.add((str(k),j+1))
                    if k%3==1:durations[j]+=rng.randint(40,105)
                    data.extend((str(k),i+1,round(v,2))for i,v in enumerate(durations))
                rows0=rows('runner leg seconds',data)
                q=run(39,rows0)
                for name in ['found','opposite','plain']:add(stats[name],q[name],truth)
                alt=run(39,rows0,noise=1.5)
                add(stats['noise1.5'],alt['found'],truth)
                runs+=1
            out={k:performance(v)for k,v in stats.items()}
            for name in ['found','noise1.5']:
                x=out[name];y=out['opposite']
                x['fpReduction']=1-x['fp']/max(y['fp'],1);x['recallLoss']=y['recall']-x['recall']
                x['pass']=y['fp']>0 and x['fpReduction']>=.20-1e-10 and x['recallLoss']<=.02+1e-10
            result.append(dict(profile=profile['name'],complete=profile['complete'],noise=factor,reps=runs,runners=runs*24,**out))
            print(profile['name'],factor,out['found']['fpReduction'],out['found']['recallLoss'],out['found']['pass'],flush=True)
    return result
def skating():
    result=[]
    for noise in [18,40,70]:
        for condition,width,late in [('minority',3,180),('majority',8,180),('all',12,180),('drift',0,0),('near',8,100)]:
            stat=co.defaultdict(co.Counter);excess=[];drops=0
            for seed in range(60):
                rng=random.Random(310400+seed)
                known=[rng.randint(-145,145)for j in range(12)]
                a=[];truth=set()
                for cue in range(1,37):
                    for j in range(12):
                        affected=j<width and 13<=cue<=17
                        if rng.random()<.05:drops+=1;continue
                        if affected:truth.add((str(j),cue))
                        ref=1500*cue+j*40*(7<=cue<=9)
                        observed=round(ref+rng.gauss(0,noise)+known[j]+late*affected)
                        a.append((str(j),cue,ref,observed,known[j]))
                data=rows('skater cue scheduled observed offset_ms',a)
                direct=run(40,data,external=True);relative=run(40,data)
                add(stat['calibrated'],direct['found'],truth);add(stat['relative'],relative['found'],truth)
                add(stat['uncalibrated'],direct['plain'],truth)
                # Number of entire marked streaks with no overlap with an injected event.
                extra=0
                by=co.defaultdict(list)
                for p,t in direct['found']:by[p].append(t)
                for p,v in by.items():
                    for _,z in it.groupby(enumerate(sorted(v)),lambda q:q[1]-q[0]):
                        if not any((p,t)in truth for i,t in z):extra+=1
                excess.append(extra)
            z={k:performance(v)for k,v in stat.items()}
            result.append(dict(condition=condition,width=width,delay=late,stdev=noise,missing=drops,reps=60,max_extra=max(excess),mean_extra=st.mean(excess),met=(z['calibrated']['f1']>=.80 if late else True)and max(excess)<=1,**z))
    return result
if __name__=='__main__':
    data={}
    for i,f in enumerate((league,euro,splits,skating),37):
        if len(sys.argv)>1 and str(i)not in sys.argv[1:]:continue
        data[str(i)]=f()
        print(i,str(data[str(i)])[:280],flush=True)
    if len(data)==4:output('product-sports',data)
