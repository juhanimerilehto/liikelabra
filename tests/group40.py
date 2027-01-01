"""Group synchrony. Two calibration hypotheses, dense covariance check, grouped trial."""
from interval40 import sample,rows,run,ROOT,output,performance,add
import numpy as np
import itertools as it,math,random,json,datetime as dt,statistics as st,collections as co,csv
def both(rows,sig,rho,**opts):
    return run(40,rows,keep=['audit','bothScores'],episodes=1,external=1,rho=rho,instrument=sig,**opts)['audit']
def direct(data,T,rho,sigma,threshold,span,relative):
    # generalised least squares by dense inversion with optional intercept
    h=threshold*np.array([1.,1.25,1.5,1.75,2.,2.5,3.,4.])
    h=np.r_[h,-h];tables=[]
    for p in sorted({r['skater']for r in data}):
        rows=[r for r in data if r['skater']==p]
        t=np.array([r['cue'] for r in rows])
        z=np.array([r['observed']-r['scheduled']-r['offset_ms']for r in rows])
        K=np.linalg.inv(sigma*sigma*rho**np.abs(t[:,None]-t[None,:]))
        if relative:K-=np.outer(K.sum(axis=0),K.sum(axis=1))/K.sum()
        tables.append((t,z,K))
    a=co.defaultdict(list)
    for i in range(1,T+1):
        for j in range(i+span-1,min(T,i+19)+1):
            values=[]
            for t,z,K in tables:
                x=((t>=i)&(t<=j)).astype(float)
                if x.sum()<max(span,math.ceil(.6*(j+1-i)))or len(t)-x.sum()<3:continue
                e=z[None,:]-h[:,None]*x
                score=.5*(z@K@z-np.einsum('ij,jk,ik->i',e,K,e))-math.log(9)
                values.append(score)
            if len(values)<2:continue
            u=np.array(values);benefit=np.where((u>0).sum(axis=0)>=2,np.maximum(0,u).sum(axis=0)-math.log(320*T/.01),0)
            a[i].append((j+2,float(max(benefit))))
    count=0
    def walk(k):
        nonlocal count
        if k>T:
            count+=1
            yield 0
            return
        yield from walk(k+1)
        for j,b in a[k]:
            for z in walk(j):yield b+z
    return max(walk(1)),count
def brute():
    rng=random.Random(978610);worst=0;checked=0
    for _ in range(64):
        T=rng.randint(7,11);sig=rng.randrange(15,100);rho=rng.randrange(19)/20;span=rng.randint(1,4)
        threshold=rng.randrange(40,141,10)
        data=[]
        for i in range(6):
            offset=rng.randint(-60,60)
            skip=rng.sample(range(1,T+1),2)if i>=4 else []
            for t in range(1,T+1):
                if t in skip:continue
                ref=t*1200
                data.append((str(i),t,ref,ref+offset+rng.randint(-210,210),offset))
        x=rows('skater cue scheduled observed offset_ms',data)
        y=both(x,sig,rho,span=span,threshold=threshold)
        copy=[dict(r,observed=r['observed']+65,offset_ms=r['offset_ms']+65,skater='T'+r['skater'])for r in reversed(x)]
        v=both(copy,sig,rho,span=span,threshold=threshold)
        for k in ('shared','relativeGroup'):
            ref,c=direct(x,T,rho,sig,threshold,span,k=='relativeGroup');checked+=c
            worst=max(abs(ref-y[k]['best']),worst)
            assert abs(v[k]['best']-y[k]['best'])<1e-8
            ids={(r['skater'],r['cue'])for r in x}
            assert all(tuple(row)in ids for row in y[k]['marked'])
    assert worst<1e-5,worst
    return dict(cases=64,sets=checked,error=worst)
def generate(seed,size,sigma,mode,extra):
    y,_=sample(seed,0,0,sigma,mode)
    truth=set()
    for r in y:
        i,t=int(r['skater']),r['cue']
        shift=0
        if extra=='calibration':
            r['offset_ms']+=(60 if i%2 else -60)
        if extra=='common-clock':
            if 13<=t<=17:r['observed']+=180
        if i<size and 13<=t<=dict(short=14,long=24).get(extra,17):
            shift=-180 if extra=='early' or (extra=='opposite' and i>=4)else 180
            if extra=='mixed':shift=80+30*i
            truth.add((str(i),t))
        r['observed']+=shift
    return y,truth
def compare(size,sigma,mode='correlated',extra='main',reps=120):
    rho=.7 if mode=='correlated'else 0
    stat=co.defaultdict(co.Counter);false=co.defaultdict(list);start=co.Counter();members=co.Counter()
    for i in range(reps):
        seed=(977100 if extra=='main'else 978100)+i
        data,truth=generate(seed,size,sigma,mode,extra)
        y=both(data,sigma,rho)
        left=run(40,data,external=True,episodes=1,instrument=sigma)if rho else y
        add(stat['independent'],left['found'],truth)
        add(stat['individual'],y['found'],truth)
        selected=co.defaultdict(set)
        for r in data:
            u=r['observed']-r['offset_ms']-r['scheduled']
            if abs(u)>=100:selected[r['cue'],u>0].add((r['skater'],r['cue']))
        add(stat['simple'],[p for s in selected.values()if len(s)>=2 for p in s],truth)
        for k in ('shared','relativeGroup'):
            r=y[k];add(stat[k],r['marked'],truth)
            false[k].append(sum(not any((p,t)in truth for p in g['ids'] for t in range(g['start'],g['end']+1))for g in r['groups']))
            people={p for p,t in truth}
            if people:
                start[k]+=any(g['start']==13 for g in r['groups'])
                members[k]+=any(set(g['ids'])==people for g in r['groups'])
    rates={k:performance(v)for k,v in stat.items()}
    for k in ('shared','relativeGroup'):
        rates[k].update(mean_extra=st.mean(false[k]),max_extra=max(false[k]),correct_start=start[k],correct_set=members[k])
    print(size,sigma,mode,extra,[round(rates[k]['f1'],3)for k in rates],[round(rates[k]['mean_extra'],2)for k in false],flush=True)
    return dict(width=size,sigma=sigma,mode=mode,extra=extra,reps=reps,scores=rates)
def trial():
    check=brute()
    print(check,flush=True)
    r=both((ROOT/'examples/40-extra.csv').read_text('utf8'),20,0)
    example={k:r[k]['groups']for k in ('shared','relativeGroup')}
    main=[compare(width,noise,mode) for mode,noise,width in it.product(('iid','correlated'),(40,70),(0,3,8,12))]
    no=main[12]['scores'];yes=main[14]['scores']
    met={k:(yes[k]['f1']>.8 and yes[k]['max_extra']<=1 and no[k]['mean_extra']<.05 and
        len(example[k])==1 and example[k][0]['start']==12 and example[k][0]['end']==16 and len(example[k][0]['ids'])==8)
        for k in ('shared','relativeGroup')}
    print('Target',met,flush=True)
    stress=[compare(0 if k=='common-clock'else 1 if k=='single'else 8,noise,'correlated',k,60)for k,noise in it.product(
        ('early','short','long','opposite','mixed','calibration','single','common-clock'),(40,70))]
    output('group40',dict(enumeration=check,example=example,main=main,met=met,stress=stress))
if __name__=='__main__':trial()
