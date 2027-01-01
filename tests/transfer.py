"""Additional technical comparisons. See extension-design.md for the decision rules."""
from bridge import run,ROOT,output
from collections import Counter,defaultdict
from itertools import combinations
from statistics import median,mean
import numpy as np
from scipy.optimize import linprog
from scipy.spatial.distance import cdist
from scipy.sparse.csgraph import connected_components
from scipy.sparse import csr_matrix
from pathlib import Path
import math,csv,sys,random,json,datetime as dt

def sample(id):
    with open(ROOT/f'tests/other/check{id}.csv',encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))

def groups(rows,key):
    g=defaultdict(list)
    for r in rows:g[r[key]].append(r)
    return g

def grant_mix():
    values={(int(r['year']),r['stream']):(int(r['n']),int(r['yes'])) for r in sample(22)}
    out={};errors=[];streams=sorted({k for y,k in values})
    for a,b in combinations([2023,2024,2025],2):
        names=[k for k in streams if all(values.get((y,k),(0,0))[0]>=10 for y in (a,b))]
        s=len(names)
        rows=[dict(stream=k,early_n=values[a,k][0],early_yes=values[a,k][1],late_n=values[b,k][0],late_yes=values[b,k][1]) for k in names]
        def weights(y):
            n=np.array([values[y,k][0] for k in names],dtype=float)
            return n/n.sum()
        w=(weights(a)+weights(b))/2
        d=np.array([r['late_yes']/r['late_n']-r['early_yes']/r['early_n'] for r in rows])*100
        I=np.eye(s);zero=np.zeros(s)
        for pct in (0,50,100):
            L=pct/100*np.minimum(weights(a),weights(b))
            for move in (0,5,15,25,50,100):
                r=run(22,rows,protect=pct,budget=move)
                for sign,key in [(1,'low'),(-1,'high')]:
                    sol=linprog(np.r_[d*sign,zero],A_ub=np.r_[np.c_[I,-I],np.c_[-I,-I],np.r_[zero,np.ones(s)][None,:]],
                        b_ub=np.r_[w,-w,2*move/100],A_eq=np.r_[np.ones(s),zero][None,:],b_eq=[1],
                        bounds=[(z,None) for z in np.r_[L,zero]],method='highs')
                    assert sol.success
                    errors.append(abs(sol.fun*sign-r[key]))
        out[str(a)+'-'+str(b)]={'n':s,**run(22,rows)}
        if (a,b)==(2023,2025):
            moved=np.abs(weights(2024)-w).sum()/2
            protection=weights(2024)/np.minimum(weights(a),weights(b))
            out['held2024']=dict(movePercent=100*moved,smallestRatio=float(protection.min()),inside=bool(moved<=.15 and protection.min()>=.5))
    assert max(errors)<.001
    return dict(programs=len(errors),maxError=max(errors),pairs=out)

def coordinates(rows):return np.array([(float(r['x']),float(r['y'])) for r in rows])
def pitches():
    results={}
    for code in (91,837,853,564,297):
        with open(ROOT/f'tests/other/city{code}.csv',encoding='utf8') as f:raw=list(csv.DictReader(f))
        homes=[r for r in raw if r['kind']=='home'];sites=sorted([r for r in raw if r['kind']=='site'],key=lambda x:x['id'])
        p=np.array([int(h['people']) for h in homes],dtype=np.int64)
        xy=coordinates(sites);dist=cdist(coordinates(homes),xy);out={}
        for cluster in (0,150):
            if cluster:k,labels=connected_components(csr_matrix(cdist(xy,xy)<=cluster/1000),directed=False)
            else:k=len(xy);labels=np.arange(k)
            names=[' / '.join(sites[i]['id'] for i in np.flatnonzero(labels==j)) for j in range(k)]
            covered=np.column_stack([np.any(dist[:,labels==j]<=2,axis=1) for j in range(k)])
            before=covered.sum(1);active=before>0
            singles=np.sum(p[:,None]*((before[:,None]-covered==0)&active[:,None]),axis=0)
            obs=run(26,raw,cluster=cluster,keep=['audit','table'])
            # The UI prints breadth-first components. The checker uses site-code order.
            canonical=lambda key:tuple(sorted(' / '.join(sorted(s.split(' / '))) for s in key))
            bykey={canonical(q[:2]):q[2:] for q in obs['table']['rows']}
            total_pairs=positive=0;worst=0
            for i in range(k-1):
                # Remove each candidate pair and count centres left with no pitch.
                remaining=before[:,None]-covered[:,[i]]-covered[:,i+1:]
                lost=((remaining==0)&active[:,None]).T@p
                joint=lost-singles[i]-singles[i+1:]
                for j,extra in enumerate(joint,i+1):
                    total_pairs+=1;key=tuple(sorted((names[i],names[j])))
                    actual,lo,hi,all_lost=bykey.get(key,[0,0,0,0])
                    assert extra==actual and lo<=extra<=hi,(code,cluster,key,extra,actual,lo,hi)
                    if key in bykey:assert all_lost==lost[j-i-1]
                    positive+=int(extra>0);worst=max(worst,int(extra))
            assert worst==obs['audit']['pairLoss']
            leaders=obs['table']['rows']
            out[cluster]=dict(places=k,pairs=total_pairs,affectedPairs=positive,peak=worst,
                leader=leaders[0][:2] if leaders else [],ties=sum(r[2]==worst for r in leaders))
        raw_leader=set(out[0]['leader'])
        merged=[set(x.split(' / ')) for x in out[150]['leader']]
        same=bool(raw_leader and len(merged)==2 and all(r&raw_leader for r in merged))
        results[code]=dict(scenarios=out,sameTwoInLeadingClusters=same)
    return results

EPS=.71
theta=np.arange(32)*2*np.pi/32
disk=np.vstack((np.zeros((1,2)),np.c_[np.cos(theta),np.sin(theta)]*EPS,np.c_[np.cos(theta),np.sin(theta)]*.5*EPS))
def quota(samples,weights,k):
    total=0
    for i in np.argsort(-samples):
        if samples[i]<=1e-10:break
        people=min(weights[i],k);total+=people*samples[i];k-=people
        if not k:break
    return total

def boundaries():
    out=[]
    for region in [837,853]:
        rows=[r for r in sample('27-28-'+str(region)) if r['kind'] in ('site','home')]
        cities=groups(rows,'city');obs=run(27,rows,keep=['table'])['table']['rows']
        for left,right,k,ga,gb,unconstrained,basic in obs:
            capacity=[];margin=[];verified=[]
            for a,b,guaranteed in [(left,right,ga),(right,left,gb)]:
                homes=[r for r in cities[a] if r['kind']=='home']
                w=np.array([int(h['people']) for h in homes])
                local=coordinates([r for r in cities[a] if r['kind']=='site'])
                away=coordinates([r for r in cities[b] if r['kind']=='site'])
                pts=(coordinates(homes)[:,None,:]+disk[None,:,:]).reshape(-1,2)
                diff=(cdist(pts,local).min(1)-cdist(pts,away).min(1)).reshape(len(homes),-1)
                simple=int(w[diff[:,0]>2*EPS].sum())
                cap=int(w[diff.min(1)>1e-10].sum())
                ceiling=quota(diff.min(1),w,k)
                assert k<=cap and guaranteed<=ceiling+.00006
                capacity.append(cap);verified.append(simple);margin.append(round(float(ceiling-guaranteed),5))
            assert min(500,*verified)==basic and basic<=k
            out.append(dict(pair=[left,right],both=k,simple=basic,sampleUpper=min(500,*capacity),gainPct=(100*(k/basic-1) if basic else None),gainMargin=margin))
    return dict(pairs=out,atLeastFive=sum(q['gainPct'] is not None and q['gainPct']>=5-1e-9 for q in out),points=len(disk))

def circuits():
    out={}
    for region in [837,853]:
        rows=[r for r in sample('27-28-'+str(region)) if r['kind']!='site']
        groups1=groups(rows,'kind');A=coordinates(groups1['swim']);B=coordinates(groups1['gym'])
        h=groups1['home'];xs=coordinates(h);ab=cdist(A,B)
        sites=groups1['swim']+groups1['gym']
        batch=20000000//(len(A)*len(B));aggregate=Counter();reports={}
        for j in range(0,len(h),batch):
            result=run(28,h[j:j+batch]+sites,keep=['audit','table'])
            aggregate.update(result['audit']);reports.update({r[0]:r for r in result['table']['rows']})
        akeys=[r['id'] for r in groups1['swim']];bkeys=[r['id'] for r in groups1['gym']]
        errors=[]
        for i,r in enumerate(h):
            pts=xs[i]+disk;d=cdist(pts,A)[:,:,None]+ab[None,:,:]+cdist(pts,B)[:,None,:]
            shortest=d.min((1,2));actual=reports[r['id']]
            errors.extend([abs(actual[2]-shortest[0]),abs(shortest[0]-d[0,akeys.index(actual[3]),bkeys.index(actual[4])])])
            assigned=d[:,akeys.index(actual[9]),bkeys.index(actual[10])]
            assert shortest.min()>=actual[7]-.000051 and assigned.max()<=actual[8]+.000051
        assert max(errors)<.000051
        coarse=aggregate['looseHigh']-aggregate['looseLow'];fine=aggregate['maybe']-aggregate['certain']
        out[region]=dict(aggregate,cells=len(h),samples=len(h)*len(disk),pairs=int(ab.size),maxErrorKm=float(max(errors)),
            coarse=coarse,fine=fine,improvement=100*(1-fine/coarse) if coarse else None)
    return out

def time_shift():
    def optimum(x,y,w):
        arcs=[(i,j) for i in range(24) for j in range(24) if abs(i-j)<=w]
        A=np.zeros((48,len(arcs)))
        for k,(i,j) in enumerate(arcs):A[i,k]=1;A[24+j,k]=1
        r=linprog(-np.ones(len(arcs)),A_ub=A,b_ub=np.r_[x,y],method='highs')
        assert r.success
        return float(-r.fun)
    g=groups(sample(30),'day')
    errors=[];scales=[];full=[];smaller=[]
    for day,raw in g.items():
        x=np.array([float(r['reference']) for r in raw])
        for shift in range(4):
            y=np.zeros(24)
            for i,v in enumerate(x):y[min(i+shift,23)]+=v
            for w in range(4):
                make=lambda factor:[dict(hour=i,reference=float(a),observed=float(b)*factor) for i,(a,b) in enumerate(zip(x,y))]
                q=run(30,make(1),window=w);t=run(30,make(1.7),window=w)
                errors.extend([abs(q['flow']-optimum(x,y,w)),abs(t['flow']-optimum(x,y*1.7,w))])
                scales.append(abs(q['shape']-t['shape']))
                if w==shift:
                    full.append(q['shape'])
                    smaller.append(q['radius']<shift)
    assert max(errors)<1e-6 and max(scales)<1e-6 and min(full)>99.99999
    return dict(days=len(g),programs=len(errors),maxError=max(errors),maxScaleDelta=max(scales),shiftCases=len(full),smaller=sum(smaller))

def evening():
    data=sample(32);rng=np.random.default_rng(12815);res={}
    for month in ('2021-07','2021-08'):
        g=[r for r in data if r['day'].startswith(month)]
        observed=run(32,g,withinMonth=1)
        dates=sorted(groups(g,'day'));keys=sorted(groups(g,'route'))
        x=np.zeros((len(dates),len(keys)));y=x.copy()
        for r in g:
            i,j=dates.index(r['day']),keys.index(r['route'])
            x[i,j]=int(r['morning']);y[i,j]=int(r['evening'])
        keep=(x.sum(1)>0)&(y.sum(1)>0)
        x=x[keep];y=y[keep];x*=100/x.sum(1,keepdims=True);y*=100/y.sum(1,keepdims=True)
        dow=np.array([dt.date.fromisoformat(k).weekday() for k in dates])[keep]
        sim=np.minimum(x[:,None,:],y[None,:,:]).sum(2)
        assert abs(sim.diagonal().mean()-observed['same'])<1e-8
        permutations=1999
        draws=np.zeros(permutations+1)
        for d in np.unique(dow):
            idx=np.flatnonzero(dow==d);n=len(idx);assert n>1
            q=np.r_[idx[None,:],np.array([rng.permutation(idx) for _ in range(permutations)])]
            match=sim[idx,q].sum(1)
            other=(sim[np.ix_(idx,idx)].sum()-match)/(n-1)
            draws+=(match-other)/len(dow)
        assert abs(draws[0]-observed['gain'])<1e-9
        p=float(np.sum(draws>=draws[0]-1e-10)/len(draws))
        res[month]=dict(observed,p=p,permutations=permutations,passes=bool(p<.05 and draws[0]>1))
    return res

def bikestock():
    data=groups(sample(33),'day');report=[];rng=np.random.default_rng(34481)
    def events(records,key):
        return np.repeat([int(r['minute']) for r in records],[int(r[key]) for r in records])
    def need(d,a):
        return max(0,int(np.max(np.arange(1,len(d)+1)-np.searchsorted(np.sort(a),np.sort(d),side='right')))) if len(d) else 0
    sim=0;direct=0;violations=0
    for date,rr in data.items():
        query=run(33,rr,keep=['audit','table'])
        by_station={r[0]:r[1:] for r in query['table']['rows']}
        for k,events_k in groups(rr,'station').items():
            low,normal,high,instant,net,time,clock=by_station[k]
            d=events(events_k,'leaves');a=events(events_k,'arrives')
            assert [low,normal,instant,clock]==[need(d,a+u) for u in (8,10,0,12)]
            # Enumerate a single additional delay at each possible return.
            worst=clock
            if len(d) and len(a):
                prefix=np.arange(1,len(d)+1)-np.searchsorted(a+12,d,side='right')
                before=(a[None,:]+12<=d[:,None])
                delayed=(d[:,None]<a[None,:]+42)
                worst=max(clock,int((prefix[:,None]+(before&delayed)).max()))
            direct+=len(a)
            assert high==worst,(date,k,high,worst)
            for _ in range(50):
                dep=d+rng.integers(-1,2,len(d))
                arr=a+10+rng.integers(-1,2,len(a))
                if len(a) and rng.random()<.8:arr[rng.integers(0,len(a))]+=30
                demand=need(dep,arr)
                sim+=1
                if not low<=demand<=high:violations+=1
        report.append(dict(date=date,stations=len(by_station),**query['audit']))
    assert len(report)==20 and violations==0
    return dict(days=len(report),stations=sum(r['stations'] for r in report),examples=sim,violations=violations,
        direct=direct,medianTypical=median(r['typical'] for r in report),medianMax=median(r['max'] for r in report),
        medianExtra=median(r['max']-r['clockOnly'] for r in report),traces=report)

def masking():
    with open(ROOT/'examples/35.csv',encoding='utf8') as f:raw=list(csv.DictReader(f))
    populations={r['area']:int(r['population']) for r in sample(35)}
    data=groups([r for r in raw if r['year'] in ('2023','2025') and r['percent']],'area')
    complete={a:v for a,v in data.items() if len(v)==2}
    diff={a:float(v[1]['percent'])-float(v[0]['percent']) for a,v in complete.items()}
    keys=sorted(complete,key=lambda a:(populations[a],a))
    valid=[a for a in keys if abs(diff[a])<=10+1e-10]
    truth=mean(diff.values());rng=random.Random(21592);out=[]
    for pct in [5,10,15,20,25]:
        k=math.ceil(len(keys)*pct/100)
        for group in ('uniform','smallest','obeysCap'):
            n=1 if group=='smallest' else 100
            covered=conditional=passed=0;widths=[]
            for _ in range(n):
                subset=set(keys[:k] if group=='smallest' else rng.sample(valid if group=='obeysCap' else keys,k))
                masked=[dict(r,percent='' if a in subset and r['year']=='2025' else r['percent']) for a,items in complete.items() for r in items]
                m=run(35,masked,step=10)
                within=m['lower']-1e-8<=truth<=m['upper']+1e-8
                covered+=int(within);widths.append(m['upper']-m['lower'])
                if all(abs(diff[a])<=10+1e-10 for a in subset):
                    conditional+=1;passed+=int(within)
            assert conditional==passed
            out.append(dict(portion=pct,k=k,scheme=group,n=n,covered=covered,conditional=conditional,passed=passed,width=mean(widths)))
    return dict(n=len(keys),outside=len(keys)-len(valid),violationPct=100*(len(keys)-len(valid))/len(keys),change=truth,
        tests=sum(r['n'] for r in out),conditional=sum(r['conditional'] for r in out),cases=out)

def matched_teams():
    fixtures=sample(37);out={};rng=random.Random(12037)
    other_teams=sorted({r['team'] for r in fixtures}-{'Finland'})
    for other in other_teams:
        sides=sorted(['Finland',other])
        a=[r for r in fixtures if r['team'] in sides and r['opponent'] not in sides]
        observed=run(37,a)
        strata=defaultdict(list)
        for r in a:strata[r['opponent'],r['venue']].append(r)
        edges=[]
        for block in strata.values():
            x,y=[sorted(dt.date.fromisoformat(r['day']) for r in block if r['team']==k) for k in sides]
            arcs=[(i,j) for i,a0 in enumerate(x) for j,b0 in enumerate(y) if abs((a0-b0).days)<=360]
            if arcs:edges.append(arcs)
        def greedy():
            n=0
            for arcs in edges:
                cand=list(arcs);rng.shuffle(cand);chosen=[]
                for i,j in cand:
                    if all((i-u)*(j-v)>0 for u,v in chosen):chosen.append((i,j))
                n+=len(chosen)
            return n
        counts=[greedy() for _ in range(100)]
        assert max(counts)<=observed['n']
        allowed=observed['coverage']>=.30
        sign=1 if sides[0]=='Finland' else -1
        out[other]=dict(games=len(a),matched=observed['n'],coverage=observed['coverage'],eligible=allowed,
            averageGreedy=mean(counts),bestGreedy=max(counts),finlandMinusOther=sign*observed['value'] if allowed else None,
            range=sorted([sign*observed['lo'],sign*observed['hi']]) if allowed else None)
    return dict(comparisons=len(out),eligible=sum(r['eligible'] for r in out.values()),cases=out)

def finals():
    bygame=groups(sample(38),'match');obs=[];pergame=[];total_orders=0
    for key,rows in bygame.items():
        t=[int(r['minute']) for r in rows];home=[int(r['home_scored']) for r in rows]
        m=len(rows);observation=np.zeros(4)
        assert sorted(set(t))==t
        def score(order):
            delta=opportunities=success=0
            for i,scored in enumerate(order):
                if not delta and not scored and t[i]+15<=90:
                    opportunities+=1
                    success+=int(i+1<m and t[i+1]-t[i]<=15 and order[i+1])
                delta+=1 if scored else -1
            return np.array([opportunities,success])
        for mirror in (0,1):
            flags=[x^mirror for x in home]
            obs.extend(dict(game=key+'-'+str(mirror),minute=j,own=k) for j,k in zip(t,flags))
            observation[:2]+=score(flags)
            enumerated=[score([int(i in ones) for i in range(m)]) for ones in combinations(range(m),sum(flags))]
            observation[2:]+=np.mean(enumerated,axis=0);total_orders+=len(enumerated)
        pergame.append(observation)
    x=np.array(pergame);result=run(38,obs,window=15)
    target=[result[k] for k in ['n','s','expected','expectedS']]
    error=np.max(np.abs(x.sum(0)-target));assert error<1e-8
    out=dict(matches=len(bygame),sides=len(bygame)*2,orders=total_orders,opportunities=result['n'],maxError=float(error))
    if result['n']>=200:
        rng=np.random.default_rng(12838)
        vals=np.vstack([x[rng.integers(0,len(x),size=(100,len(x)))].sum(1) for _ in range(50)])
        effect=100*(vals[:,1]/vals[:,0]-vals[:,3]/vals[:,2])
        out.update(success=result['s'],observed=result['rate'],control=result['control'],difference=result['rate']-result['control'],
            bootstrap=len(vals),interval=np.quantile(effect,[.025,.975]).tolist())
    return out

if __name__=='__main__':
    methods={22:grant_mix,26:pitches,27:boundaries,28:circuits,30:time_shift,32:evening,33:bikestock,35:masking,37:matched_teams,38:finals}
    results={}
    for id,method in methods.items():
        if len(sys.argv)>1 and str(id) not in sys.argv[1:]:continue
        v=method();results[id]=v
        print(id,method.__name__,str(v)[:190],flush=True)
    if len(results)==len(methods):output('transfer',results)
