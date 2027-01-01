"""Independent enumeration and blinded simulation for the interval detector."""
from product_sports import *
def brute():
    rng=random.Random(840000)
    cases=0;worst=0;checked=0
    for _ in range(90):
        T=rng.randint(5,9);span=rng.randint(1,4);sigma=rng.randint(15,100);threshold=rng.randrange(50,181,10)
        values=[[rng.randint(-240,220)for _ in range(T)]for p in range(5)]
        b=rows('skater cue scheduled observed offset_ms',[(str(p),j+1,2000+j*1500,2000+j*1500+t,0)for p,g in enumerate(values)for j,t in enumerate(g)])
        r=run(40,b,span=span,threshold=threshold,episodes=1,external=1,instrument=sigma)
        cost=math.log(len(b)*200)
        def walk(v):
            nonlocal checked
            if len(v)<span:
                checked+=1
                yield 0
                return
            yield from walk(v[1:])
            for k in range(span,len(v)+1):
                avg=st.mean(v[:k]);shift=math.copysign(max(threshold,abs(avg)),avg)
                gain=k*(avg*avg-(avg-shift)**2)/2/sigma**2-cost
                for extra in walk(v[k:]):yield gain+extra
        expected=sum(max(walk(v))for v in values)
        worst=max(worst,abs(expected-r['totalGain']));cases+=1
        assigned=[(i,k)for i,x,y,n,mean,net in r['intervals'] for k in range(x,y+1)]
        assert len(set(assigned))==len(assigned)and set(assigned)==set(map(tuple,r['found']))
    assert worst<1e-6
    return dict(cases=cases,assignments=checked,max_error=worst)
def sample(seed,width,delay,noise,mode):
    rng=random.Random(seed)
    known=[rng.randint(-145,145)for j in range(12)]
    a=[];truth=set();past=[rng.gauss(0,noise)for _ in known]
    for cue in range(1,37):
        for j in range(12):
            affected=j<width and 13<=cue<=17
            z=rng.gauss(0,noise)
            if mode=='correlated':z=.7*past[j]+math.sqrt(.51)*z
            past[j]=z
            if rng.random()<.05:continue
            if affected:truth.add((str(j),cue))
            ref=1500*cue+j*40*(7<=cue<=9)
            observed=round(ref+z+known[j]+delay*affected)
            measured=known[j]+(60 if j%2 else -60) if mode=='calibration'else known[j]
            a.append((str(j),cue,ref,observed,measured))
    return rows('skater cue scheduled observed offset_ms',a),truth
def compare(width,delay,noise,mode='iid'):
    stat=co.defaultdict(co.Counter);false=co.defaultdict(list);sig=[]
    for seed in range(100):
        data,truth=sample(940000+seed,width,delay,noise,mode)
        for name,options in [('base',{}),('fit',dict(episodes=1)),('known',dict(episodes=1,instrument=noise))]:
            r=run(40,data,external=True,**options)
            add(stat[name],r['found'],truth)
            if name=='fit':sig.append(r['sigma'])
            if name=='base':
                runs=[]
                for p,g in it.groupby(sorted(r['found']),key=lambda z:z[0]):
                    for k,sub in it.groupby(enumerate(g),key=lambda u:u[1][1]-u[0]):
                        runs.append([(p,t)for j,(p,t)in sub])
            else:runs=[[(p,t)for t in range(x,y+1)]for p,x,y,*_ in r['intervals']]
            false[name].append(sum(not any(t in truth for t in s)for s in runs))
    rates={}
    for name,q in stat.items():
        v=performance(q);extras=false[name]
        v.update(max_extra=max(extras),mean_extra=st.mean(extras),exceeded=sum(z>1 for z in extras))
        v['met']=max(extras)<=1 and (delay==0 or v['f1']>=.8)
        rates[name]=v
    print(width,delay,noise,mode,round(st.mean(sig),1),[(z,round(v['f1'],3),v['max_extra'])for z,v in rates.items()],flush=True)
    return dict(width=width,delay=delay,stdev=noise,mode=mode,programs=100,estimated=st.mean(sig),**rates)
if __name__=='__main__':
    check=brute()
    print(check,flush=True)
    cases=[compare(n,d,s)for s in (18,40,70)for n,d in ((3,180),(8,180),(12,180),(8,100),(0,0))]
    stress=[compare(n,d,s,m)for s in (40,70)for n,d in ((8,180),(0,0))for m in ('correlated','calibration')]
    output('interval40',dict(enumeration=check,cases=cases,stress=stress))
