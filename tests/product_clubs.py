"""Independent product checks for scenario planning and attendance. Seeded and offline."""
import itertools as it,math,random,csv,statistics as st,collections as co,datetime as dt
import numpy as np
from scipy.optimize import linprog
from bridge import run,rows,ROOT,output
def grant():
    rng=random.Random(31021)
    checked=0;feasible=0
    for _ in range(160):
        n=rng.randrange(2,6);members=rng.randrange(2,9);k=rng.randrange(1,5)
        step=[0,1,100,10000,100000][k]
        x=[[rng.randint(0,8)*step for j in range(n)] for i in range(members)]
        for i in range(max(n,members)):x[i%members][i%n]+=step
        cut=rng.randrange(4,36);loss=rng.randrange(5,91,5)
        a=rows('org stream amount',[(str(i),'U'+str(j),x[i][j]/100)for i,j in it.product(range(members),range(n)) if x[i][j]])
        tot=list(map(sum,zip(*x)))
        goal=(sum(tot)*cut+50*step)//(100*step)
        if goal==0:continue
        ref={}
        def num(i,j,v):
            return sum(100*step*(v*r[i]*tot[j]+(goal-v)*r[j]*tot[i])>=loss*sum(r)*tot[j]*tot[i] for r in x)
        for i,j in it.combinations_with_replacement(range(n),2):
            lo,hi=(goal,min(goal,tot[i]//step))if i==j else (max(0,goal-tot[j]//step),min(goal,tot[i]//step))
            if lo>hi:continue
            u=[num(i,j,v)for v in range(lo,hi+1)]
            longest=max(len(list(s))for v,s in it.groupby(u)if v==max(u))
            ref['U'+str(i),'U'+str(j)if i!=j else '']=(min(u),max(u),(longest-1)*step/100)
            checked+=len(u)
        if not ref:continue
        r=run(21,a,cut=cut,loss=loss,grid=k,keep=['table','audit','reports'])
        exact={(v[0],v[1]):(v[2],v[3],v[8])for v in r['table']['rows']}
        assert exact==ref
        for label,u,v,l,h,cnt in r['reports'][0]['rows']:
            i=int(u[1:]);j=int(v[1:]) if v else i
            assert num(i,j,round(100*l/step))==cnt and abs(l+h-goal*step/100)<1e-6
        feasible+=1
    rounds=[]
    for yr in [2023,2024,2025]:
        path=f'tests/other/grants{yr}.csv' if yr<2025 else 'examples/21.csv'
        for grid in range(5):
            r=run(21,(ROOT/path).read_text('utf8'),grid=grid)
            rounds.append(dict(year=yr,**{k:r[k]for k in ['target','best','worst','spanEUR','unitEUR']}))
    return dict(cases=feasible,enumerated=checked,helsinki=rounds)
def mix():
    rng=np.random.default_rng(31022);possible=0;worst=0;zeros=0
    for seed in range(160):
        k=int(rng.integers(2,22));x=rng.integers(1,4500,(k,2))
        if seed%3==0:x[0,:]=1
        y=rng.binomial(x,rng.uniform(0,1,x.shape))
        if seed%8==0:y[:]=0
        zeros+=int(np.min(y)==0)
        q=x/x.sum(0);w=q.mean(1);d=(y[:,1]/x[:,1]-y[:,0]/x[:,0])*100
        p=int(rng.integers(0,21))*5;b=int(rng.integers(0,101))
        floor=q.min(1)*p/100
        a=rows('stream early_n early_yes late_n late_yes',[(str(i),int(x[i,0]),int(y[i,0]),int(x[i,1]),int(y[i,1]))for i in range(k)])
        z=run(22,a,budget=b,protect=p)
        # Variables w, |w-w0|. No reliance on sort or monotonicity.
        I=np.eye(k);Z=np.zeros(k);O=np.ones(k)
        A=np.block([[I,-I],[-I,-I]]);h=np.r_[w,-w]
        bounds=[(f,1)for f in floor]+[(0,1)]*k
        for sign,key in [(1,'low'),(-1,'high')]:
            sol=linprog(np.r_[d*sign,Z],A_ub=np.vstack((A,np.r_[Z,O])),b_ub=np.r_[h,b/50],A_eq=[np.r_[O,Z]],b_eq=[1],bounds=bounds,method='highs')
            assert sol.success
            worst=max(worst,abs(sign*sol.fun-z[key]))
        flip=linprog(np.r_[Z,O*50],A_ub=A,b_ub=h,A_eq=[np.r_[O,Z],np.r_[d,Z]],b_eq=[1,0],bounds=bounds,method='highs')
        assert flip.success==(z['flip'] is not None)
        if flip.success:
            possible+=1
            v=np.array([dict(z['witness'])[str(i)]for i in range(k)])
            worst=max(worst,abs(flip.fun-z['flip']),abs(v@d),abs(abs(w-v).sum()*50-flip.fun))
            assert abs(v.sum()-1)<1e-8 and min(v-floor)>-1e-8
    assert worst<.001
    return dict(cases=160,with_zero_positives=zeros,with_tie=possible,max_error_pp=worst)
def shifts():
    rng=random.Random(31023);cases=0;covered=0;count=0
    for trial in range(85):
        pop=[str(i)for i in range(rng.randint(4,8))]
        roles='ABCDE'[:rng.randint(2,5)]
        need={r:rng.choice([1,1,1,2])for r in roles}
        graph={(i,rng.choice(roles))for i in pop}|{(rng.choice(pop),r)for r in roles}|{(i,r)for i,r in it.product(pop,roles) if rng.random()<.25}
        given=rows('person role need',[(i,r,need[r])for i,r in sorted(graph)])
        slots=[r for r in roles for k in range(need[r])]
        for absent in [1,2]:
            r=run(23,given,absent=absent,keep=['reports','audit'])
            skill=r['audit']['skill']
            entries=r['reports'][1]['rows']
            rowcounts=r['reports'][0]['rows']
            assert len(entries)==math.comb(len(pop),absent)*len(slots)
            for pos,(p,q,before,after) in enumerate(rowcounts):
                out={p,q}-{''}
                assignment=entries[pos*len(slots):(pos+1)*len(slots)]
                assert co.Counter(x[3]for x in assignment)==co.Counter(slots)
                for j,allowed in enumerate([graph,graph|({tuple(skill)}if skill else set())]):
                    ids=[x[4+j]for x in assignment if x[4+j]]
                    assert not out.intersection(ids) and len(ids)==len(set(ids))
                    assert all((r[4+j],r[3])in allowed for r in assignment if r[4+j])
                    masks={0}
                    for person in set(pop)-out:
                        masks|={m|1<<t for m in masks for t,role in enumerate(slots)if not m&(1<<t) and (person,role)in allowed}
                    assert max(m.bit_count()for m in masks)==len(ids)==len(slots)-[before,after][j]
                    count+=1
                covered+=int(after<before)
            cases+=1
    return dict(cases=cases,assignments=count,improved=covered)
def scheduling():
    rng=random.Random(31024)
    def cost(seq,pref,w):return sum(abs(x-pref)for x in seq)+w*sum(abs(x-y)for x,y in zip(seq,seq[1:]))
    measured=[];nplan=0
    for trial in range(260):
        n=rng.randint(2,5)if trial<100 else rng.randint(8,22)
        p=rng.choice([1050,1080,1110]);w=rng.randrange(1,9)/2
        a=[sorted(rng.sample(range(900,1231,30),rng.randint(2,3 if trial<100 else 5)))for i in range(n)]
        data=rows('week minute',[(j+1,t)for j,z in enumerate(a)for t in z])
        results=[]
        for flex in (0,1):
            z=run(24,data,preferred=p,change=w,nextWeek=flex,keep=['table','audit'])
            values=z['audit']
            def clock(t):return int(t[:2])*60+int(t[-2:])
            plan=tuple(clock(r[1]) for r in z['table']['rows'])
            assert all(x in y for x,y in zip(plan,a))
            for i,r in enumerate(z['table']['rows']):
                fix=list(plan);fix[i]=clock(r[2]);assert fix[i]!=plan[i] and fix[i]in a[i]
                if r[5]:
                    fix[i+1]=clock(r[5]);assert fix[i+1]in a[i+1] and (flex or fix[i+1]==plan[i+1])
                assert cost(fix,p,w)==r[6]<=values['worst']
            if trial<100:
                def check(z):
                    base=cost(z,p,w);worst=base
                    for i in range(n):
                        size=1+int(flex and i+1<n)
                        best=min(cost(z[:i]+alt+z[i+size:],p,w)for alt in it.product(*a[i:i+size])if alt[0]!=z[i])
                        worst=max(worst,best)
                    return (worst,base)
                costs=[check(z)for z in it.product(*a)]
                nplan+=len(costs)
                assert min(costs)==(values['worst'],values['regular'])
                assert min((y,x)for x,y in costs)==(values['base'],values['baseWorst'])
            results.append(values)
        x,y=results
        assert y['worst']<=x['worst'] and y['base']==x['base']
        measured.append([x['baseWorst'],x['worst'],y['worst'],x['regular']-x['base'],y['regular']-y['base'],y['baseWorst']])
    def freq(a,b):return sum(v[b]>0 and v[a]<=v[b]*.95 for v in measured)
    return dict(simulated=len(measured),full_search=200,plans=nplan,one_better_5pct=freq(1,0),flex_better_5pct=freq(2,5),flex_vs_one_5pct=freq(2,1),extra_normal_mean=[st.mean(z[i]for z in measured) for i in [3,4]])
def attendance():
    scores={}
    for mode in ('gap','none','reverse','members','seasonal'):
        results=[]
        for seed in range(60):
            rng=random.Random(310250+seed);a=[];since=0;previous=.6
            for i in range(480):
                d=dt.date(2022,1,1)+dt.timedelta(days=i)
                members=40 if mode!='members'else 20+((i//80)%3)*25
                session=int(d.weekday()in[0,2,4,5]and rng.random()<.79 and not 150<=i%365<168)
                visits=0
                if session:
                    q=.60+.16*(previous-.6)+.06*(d.weekday()==4)
                    if mode=='seasonal':q+=.2*math.cos(2*math.pi*i/365)
                    q+=(-1 if mode in ('gap','members') else 1 if mode=='reverse' else 0)*.24*min(1,since/5)
                    visits=sum(rng.random()<q for k in range(members))
                    previous=visits/members;since=0
                else:since+=1
                a.append((str(d),session,members,visits))
            results.append(run(25,rows('day open members visits',a)))
        scores[mode]=dict(sims=len(results),selection=dict(co.Counter(r['chosen']for r in results)),**{k:st.mean(r[k]for r in results)for k in ('selected','mae','baseline','noGap','coverage','band')})
    return scores
if __name__=='__main__':
    report={}
    for j,f in enumerate((grant,mix,shifts,scheduling,attendance),21):
        report[str(j)]=f()
        print(j,str(report[str(j)])[:260],flush=True)
    output('product-clubs',report)
