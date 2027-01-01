"""Follow-up checks from pairs-clock-design.md. Offline."""
from selection25 import attendance
from interval40 import sample,rows,run,ROOT,output,performance,add
from scipy.optimize import linear_sum_assignment
import numpy as np
import itertools as it,math,random,json,datetime as dt,statistics as st,collections as co,csv
def pairs():
    rng=random.Random(975001);total=0
    for i in range(120):
        x=attendance(975001+i,'gap')[:rng.randint(160,335)]
        for r in x:
            if rng.random()<.033:r.update(open=None,visits=None)
            elif r['open']and rng.random()<.03:r['visits']=0
        cutoff=rng.randint(1,9)
        got=run(25,x,breakDays=cutoff,keep=['audit','reports'])
        t=got['audit']['matched'];y=got['reports'][1]['rows']
        sessions=[j for j,r in enumerate(x) if r['open']]
        valid={j:j-k-1 for k,j in zip(sessions,sessions[1:])if all(r['open']!=None for r in x[k+1:j])}
        assert t['missing']==len(sessions)-1-len(valid)
        A=[j for j,v in valid.items() if v>=cutoff];B=[j for j,v in valid.items()if v<cutoff]
        cost=np.zeros((len(A),len(B)))
        for u,a in enumerate(A):
            for v,b in enumerate(B):
                if (a-b)%7==0 and abs(a-b)<=56:cost[u,v]=abs(a-b)-100000
        w=cost[linear_sum_assignment(cost)]
        assert t['n']==len(y)==sum(w<0)
        assert t['days']==sum(w[w<0]+100000)
        assert len({name for row in y for name in row[:2]})==len(y)*2
        days={r['day']:k for k,r in enumerate(x)}
        for aa,bb,u,v,d,p,q,delta in y:
            a=days[aa];b=days[bb]
            assert u==valid[a]>=cutoff>valid[b]==v and abs(a-b)==d<=56 and not d%7
            assert abs(delta-100*(x[a]['visits']/x[a]['members']-x[b]['visits']/x[b]['members']))<.00001
        total+=len(y)
    results={}
    for mode in ('gap','reverse','none','seasonal','holidays','members','weak'):
        a=[run(25,attendance(975100+k,mode))['matched']for k in range(100)]
        g=[x['delta']for x in a if x['n']>=6]
        results[mode]=dict(sims=len(a),eligible=len(g),mean_pairs=st.mean(r['n']for r in a),median=st.median(g)if g else None,
            negative=sum(x<0 for x in g),positive=sum(x>0 for x in g))
    a=co.defaultdict(list)
    with (ROOT/'research/data/washington25.csv').open(encoding='utf-8-sig',newline='')as f:
        for r in csv.DictReader(f):a[r.pop('site')].append(r)
    dc=[run(25,x)['matched']for x in a.values()]
    print('Calendar',total,results,flush=True)
    return dict(checks=120,matched=total,simulated=results,centres=len(dc),known_pairs=sum(z['n']for z in dc),
      target=all(results[k]['eligible']>0 and results[k][s]>=results[k]['eligible']*.9 for k,s in [('gap','negative'),('reverse','positive')])
          and results['none']['median']is not None and abs(results['none']['median'])<1)
def verify():
    rng=random.Random(976200);checked=0;worst=0
    for i in range(80):
        T=rng.randint(5,9);span=rng.randint(1,4);sigma=rng.randint(15,100);threshold=rng.randrange(50,181,10)
        values=[[rng.randint(-240,220)for _ in range(T)]for p in range(5)]
        b=rows('skater cue scheduled observed offset_ms',[(str(p),j+1,2000+j*1500,2000+j*1500+t,0)for p,g in enumerate(values)for j,t in enumerate(g)])
        rho=rng.randrange(19)/20
        r=run(40,b,span=span,episodes=1,instrument=sigma,threshold=threshold,rho=rho,external=1)
        cost=math.log(2*len(b)/.01)
        ix=np.arange(T);matrix=sigma**2*rho**np.abs(ix[:,None]-ix[None,:])
        var={k:float(matrix[:k,:k].mean())for k in range(1,T+1)}
        def walk(v):
            nonlocal checked
            if len(v)<span:
                checked+=1
                yield 0
                return
            yield from walk(v[1:])
            for k in range(span,len(v)+1):
                avg=st.mean(v[:k]);shift=math.copysign(max(threshold,abs(avg)),avg)
                gain=(avg*avg-(avg-shift)**2)/2/var[k]-cost
                for extra in walk(v[k:]):yield gain+extra
        expected=sum(max(walk(v))for v in values)
        worst=max(worst,abs(expected-r['totalGain']))
    assert worst<1e-6
    return dict(cases=80,assignments=checked,worst_error=worst)
def timing():
    out=[]
    for mode,noise,width in it.product(('iid','correlated'),(40,70),(0,8)):
        known=0 if mode=='iid'else .7
        scores=co.defaultdict(co.Counter);false=co.defaultdict(list)
        for k in range(120):
            a,y=sample(976400+k,width,180 if width else 0,noise,mode)
            for v in [0,.7]+([.4]if known else []):
                for auto in ([False,True]if v==known else [False]):
                    r=run(40,a,episodes=1,external=1,rho=v,instrument=0 if auto else noise)
                    key='auto' if auto else str(v)
                    add(scores[key],r['found'],y)
                    false[key].append(sum(not any((p,j)in y for j in range(u,b+1))for p,u,b,*_ in r['intervals']))
        result={k:dict(**performance(m),mean_extra=st.mean(false[k]),max_extra=max(false[k]),n_more=sum(q>1 for q in false[k]))for k,m in scores.items()}
        for z in result.values():z['met']=(not width or z['f1']>=.8)and z['max_extra']<=1
        print(mode,noise,width,[(k,round(v['f1'],3),round(v['mean_extra'],2))for k,v in result.items()],flush=True)
        out.append(dict(mode=mode,noise=noise,width=width,n=120,scores=result))
    neg,pos=out[-2]['scores'],out[-1]['scores']
    return dict(programmes=960,results=out,target=neg['0.7']['mean_extra']<=neg['0']['mean_extra']/2 and pos['0.7']['f1']>pos['0']['f1'])
if __name__=='__main__':
    a=pairs();print('Calendar target',a['target'],'real known',a['known_pairs'],flush=True)
    b=verify();print('Variance',b,flush=True)
    c=timing();print('Variance target',c['target'],flush=True)
    output('pairs-clock',dict(pairs=a,enumeration=b,timing=c))
