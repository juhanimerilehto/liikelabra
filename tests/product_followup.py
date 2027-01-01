"""Exploratory runs on independent seeds. Does not replace the first product benchmarks."""
from product_sports import *
def dataset(profile,seed,nscale,cap=None):
    rng=random.Random(seed);a=[];truth=set()
    med=profile['medians'];n=len(med)
    for k in range(24):
        speed=rng.uniform(.85,1.28);slope=rng.gauss(.003,.002)
        raw=[max(2,t*speed*math.exp(j*slope+rng.gauss(0,nscale*min(.25,1.48*mad/t))))for j,(t,mad)in enumerate(zip(med,profile['mad']))]
        sign=rng.choice([-1,1]);side=int(sign>0)
        j=rng.choice([j for j in range(1,n-2)if raw[j+side]>=64])
        if k%3==0:
            dt0=min(rng.randint(35,90),raw[j+side]*.55)
            if cap is None or len(truth)<cap:
                raw[j]+=sign*dt0;raw[j+1]-=sign*dt0;truth.add((str(k),j+1))
        if k%3==1:raw[j]+=rng.randint(40,105)
        a.extend((str(k),i+1,round(v,2))for i,v in enumerate(raw))
    return rows('runner leg seconds',a),truth
def detect():
    profiles=json.loads((D/'profiles39.json').read_text('utf8'))
    tune=co.defaultdict(co.Counter)
    for g,p in enumerate(profiles):
        for scale in [.7,1.4]:
            for seed in range(4):
                a,truth=dataset(p,610390+seed+100*g,scale)
                for k in (0,1.0,1.5,2.0,2.5):
                    z=run(39,a,weighted=1,noise=k)
                    add(tune[str(k)],z['found'],truth)
    scores={k:performance(v)for k,v in tune.items()}
    mult=float(max(scores,key=lambda k:scores[k]['f1']))
    out=[]
    print('development',scores,'fixed multiple',mult,flush=True)
    for g,p in enumerate(profiles):
        for scale in [.7,1.4]:
            totals=co.defaultdict(co.Counter)
            for seed in range(30):
                a,truth=dataset(p,710390+seed+100*g,scale)
                x=run(39,a);y=run(39,a,weighted=1,noise=mult)
                for k,v in [('simple',x['opposite']),('default',x['found']),('weighted',y['found'])]:
                    add(totals[k],v,truth)
            r={k:performance(v)for k,v in totals.items()}
            for k in ['default','weighted']:
                f=r[k];base=r['simple']
                f['loss']=base['recall']-f['recall']
                f['reduction']=1-f['fp']/max(1,base['fp'])
                f['pass']=f['loss']<=.02+1e-10 and f['reduction']>=.2-1e-10 and base['fp']>0
            print(p['name'],scale,r['weighted']['pass'],round(r['weighted']['loss'],3),round(r['weighted']['reduction'],3),flush=True)
            out.append(dict(profile=p['name'],noise=scale,sets=30,**r))
    return dict(training=scores,parameter=mult,test=out,passes=sum(v['weighted']['pass']for v in out))
def phase():
    result=[]
    for noise in [40,70]:
        for width,delay in [(8,180),(12,180),(8,100),(0,0)]:
            stat=co.defaultdict(co.Counter);false=co.defaultdict(list)
            for seed in range(70):
                rng=random.Random(741900+seed);known=[rng.randint(-145,145)for j in range(12)]
                a=[];truth=set()
                for cue in range(1,37):
                    for j in range(12):
                        affected=j<width and 13<=cue<=17
                        if rng.random()<.05:continue
                        if affected:truth.add((str(j),cue))
                        ref=1500*cue+j*40*(7<=cue<=9)
                        observed=round(ref+rng.gauss(0,noise)+known[j]+delay*affected)
                        a.append((str(j),cue,ref,observed,known[j]))
                data=rows('skater cue scheduled observed offset_ms',a)
                for smooth,key in [(0,'raw'),(1,'median')]:
                    z=run(40,data,external=True,smooth=smooth)
                    add(stat[key],z['found'],truth)
                    series=co.defaultdict(list)
                    for p,t in z['found']:series[p].append(t)
                    extra=0
                    for p,v in series.items():
                        for _,q in it.groupby(enumerate(sorted(v)),lambda q:q[1]-q[0]):
                            extra+=int(not any((p,t) in truth for i,t in q))
                    false[key].append(extra)
            z={k:dict(**performance(v),mean_extra=st.mean(false[k]),max_extra=max(false[k]))for k,v in stat.items()}
            result.append(dict(width=width,delay=delay,stdev=noise,reps=70,**z))
            print(noise,width,delay,z['median']['f1'],z['median']['max_extra'],flush=True)
    return result
if __name__=='__main__':output('product-followup',{'39':detect(),'40':phase()})
