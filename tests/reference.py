"""Independent, small-instance checks of all 20 algorithms (no network).
Run with python tests/reference.py. Uses exhaustive enumerations, geometry
witnesses, and invariance checks separate from JS implementations.
"""
from bridge import run,rows,output,ROOT
from itertools import combinations as choose, combinations_with_replacement as repeats,product,permutations
from collections import defaultdict,Counter
from statistics import median,mean
from math import hypot,cos,sin,pi,comb,ceil
from datetime import date,timedelta
from random import Random
import csv,math,json
rng=Random(17091)
counts=Counter()
def read(i):
    with open(ROOT/f'examples/{i}.csv',encoding='utf8') as f:return list(csv.DictReader(f))
def near(a,b,tol=1e-6):
    assert abs(a-b)<tol,(a,b)
def check21():
    # Evaluate exact threshold points and all interval interiors by direct scoring.
    for seed in range(121):
        if not seed:
            a=read(21);cut=10;loss=20
        else:
            a=rows('org stream amount',[(str(i),k,rng.randint(1,8)) for i in range(12) for k in 'ABCD' if rng.random()<.48])
            cut=rng.randrange(1,36);loss=rng.randrange(5,91,5)
        grants=defaultdict(Counter)
        for r in a:grants[r['org']][r['stream']]+=float(r['amount'])
        money=sum(grants.values(),Counter());target=sum(money.values())*cut/100
        result=[]
        for i,j in repeats(money,2):
            lo=max(0,target-money[j]);hi=min(target,money[i])
            if i==j:
                if money[i]<target:continue
                hi=lo=target
            if lo>hi:continue
            def deficit(row,x):return x*row[i]/money[i]+(target-x)*row[j]/money[j]-loss/100*sum(row.values())
            xx={hi,lo}
            for row in grants.values():
                d0,d1=deficit(row,lo),deficit(row,hi)
                if d0*d1<0:xx.add(lo+(hi-lo)*(-d0)/(d1-d0))
            grid=sorted(xx)
            for x in grid+[(u+v)/2 for u,v in zip(grid,grid[1:])]:
                result.append(sum(deficit(row,x)>=-1e-7 for row in grants.values()))
        calc=run(21,a,cut=cut,loss=loss)
        assert [min(result),max(result)]==[calc['best'],calc['worst']],(seed,calc,min(result),max(result))
        counts[21]+=1
def check22():
    # Exact lattice. All polytope vertices are on this lattice for the chosen fractions.
    for _ in range(50):
        totals=[rng.choice([1,2,3]) for k in range(2)]
        base=[totals[0],totals[1],10-sum(totals)]
        nxt=[base[1],base[2],base[0]]
        c=rows('stream early_n early_yes late_n late_yes',[(str(i),x,rng.randint(0,x),y,rng.randint(0,y)) for i,(x,y) in enumerate(zip(base,nxt))])
        p=[x+y for x,y in zip(base,nxt)]
        d=[100*(r['late_yes']/r['late_n']-r['early_yes']/r['early_n']) for r in c]
        keep=rng.choice([0,50,100]);cap=rng.randrange(0,101,5)
        floor=[keep*min(x,y)/50 for x,y in zip(base,nxt)]
        q=run(22,c,budget=cap,protect=keep)
        val=[]
        for x in range(21):
            for y in range(21-x):
                w=[x,y,20-x-y]
                if all(i>=f for i,f in zip(w,floor)) and sum(abs(i-j) for i,j in zip(w,p))<=cap*.4+1e-8:
                    val.append(sum(i*j/20 for i,j in zip(d,w)))
        near(min(val),q['low']);near(max(val),q['high']);counts[22]+=1
def check23():
    # Exhaustive achievable bit masks, independent of alternating forests.
    for i in range(38):
        people=['v'+str(j) for j in range(5)]
        roles=list('ABC'); need={r:rng.choice([1,1,2]) for r in roles}
        slots=[r for r in roles for k in range(need[r])]
        keys={(p,rng.choice(roles)) for p in people}|{(rng.choice(people),r) for r in roles}
        keys|={(p,r) for p,r in product(people,roles) if rng.random()<.23}
        a=rows('person role need',[(p,r,need[r]) for p,r in sorted(keys)])
        def deficit(e,absent):
            masks={0}
            for p in people:
                if p in absent:continue
                masks|={m|1<<j for m in masks for j,r in enumerate(slots) if (p,r) in e}
            return len(slots)-max(m.bit_count() for m in masks)
        for count in (1,2):
            outs=list(choose(people,count))
            q=run(23,a,absent=count,keep=['audit','table'])
            before=[deficit(keys,x) for x in outs]
            assert sum(before)==q['audit']['deficits']
            for p,r,g,fix,w in q['table']['rows']:
                after=[deficit(keys|{(p,r)},x) for x in outs]
                assert (sum(before)-sum(after),after.count(0)-before.count(0),max(after))==(g,fix,w)
            counts[23]+=1
def check24():
    for _ in range(100):
        a=[rng.sample(range(900,1250,30),rng.randint(2,3)) for w in range(rng.randint(2,6))]
        pref=rng.randrange(900,1201,10);weight=rng.randrange(9)/2
        def total(z):return sum(abs(x-pref) for x in z)+sum(weight*abs(x-y) for x,y in zip(z,z[1:]))
        values=[]
        for z in product(*a):
            costs=[min(total(z[:k]+(h,)+z[k+1:]) for h in choices if h!=z[k]) for k,choices in enumerate(a)]
            values.append((max([total(z)]+costs),total(z)))
        q=run(24,rows('week minute',[(j,t) for j,x in enumerate(a,1) for t in x]),preferred=pref,change=weight)
        assert min(values)==(q['worst'],q['regular'])
        assert min((y,x) for x,y in values)==(q['base'],q['baseWorst'])
        counts[24]+=1
def check25():
    data=read(25);q=run(25,data,keep=['table'])
    for k in range(-1,-30,-5):
        day=q['table']['rows'][k][0]
        other=[dict(x,visits=0) if x['day']>=day else x for x in data]
        r=run(25,other,keep=['table'])
        for i in range(len(r['table']['rows'])+k+1):assert q['table']['rows'][i][3:]==r['table']['rows'][i][3:]
        counts[25]+=1
def loc(key,x,y,kind='site',people=0,city='A',free='unknown'):
    return dict(id=str(key),x=x,y=y,kind=kind,people=people,city=city,free=free)
def distance(x,y):return hypot(x['x']-y['x'],x['y']-y['y'])
def offsets(h,e):
    return [dict(h,x=h['x']+e*cos(j*pi/64),y=h['y']+e*sin(j*pi/64)) for j in range(128)]+[h]
def check26():
    for _ in range(44):
        sites=[loc(j,rng.uniform(0,6),rng.uniform(0,6)) for j in range(7)]
        homes=[loc('z'+str(j),rng.uniform(0,6),rng.uniform(0,6),'home',j+1) for j in range(10)]
        q=run(26,homes+sites,keep=['table','audit'])
        report={(i,j):(c,l,u,n) for i,j,c,l,u,n in q['table']['rows']}
        exact=[]
        for i,j in choose(sites,2):
            def cover(removed):
                return sum(h['people'] for h in homes if any(s not in removed and distance(h,s)<=2 for s in sites))
            both=cover([])-cover([i,j]);net=both-2*cover([])+cover([i])+cover([j])
            exact.append(net)
            c,lo,hi,total=report.get((i['id'],j['id']),(0,0,0,both))
            assert lo<=c==net<=hi and total==both
        assert max(exact)==q['audit']['pairLoss']
        counts[26]+=1
def check27():
    for _ in range(100):
        ha,hb=loc('a',0,0,'home',10,'A'),loc('b',4,0,'home',10,'B')
        A=[loc(j,rng.uniform(1,6),rng.uniform(-1,1),city='A') for j in range(3)]
        B=[loc(j+3,rng.uniform(-2,3),rng.uniform(-1,1),city='B') for j in range(3)]
        q=run(27,A+B+[ha,hb])
        assert q['quota']>=q['simple']
        for u,v,h,field in [(A,B,ha,'left'),(B,A,hb,'right')]:
            def gain(x):return min(distance(x,i) for i in u)-min(distance(x,i) for i in v)
            if q['quota']:
                asserted=q[field]/q['quota']
                assert max(0,gain(h)-1.42)-1e-8<=asserted<=min(gain(z) for z in offsets(h,.71))+1e-8
        counts[27]+=1
def check28():
    for _ in range(90):
        h=loc('h',0,0,'home',5)
        A=[loc(j,rng.uniform(-3,3),rng.uniform(-3,3),'swim') for j in range(3)]
        B=[loc(j+4,rng.uniform(-3,3),rng.uniform(-3,3),'gym') for j in range(5)]
        q=run(28,A+B+[h],keep=['table','audit'])
        row=q['table']['rows'][0]
        def route(x):return min(distance(x,a)+distance(a,b)+distance(b,x) for a,b in product(A,B))
        near(route(h),row[2],.000051)
        assert all(row[7]-.000051<=route(z)<=row[8]+.000051 for z in offsets(h,.71))
        assert row[7]>=row[2]-1.42011 and row[8]<=row[2]+1.42011
        counts[28]+=1
def check29():
    # Every first question, both second questions and all answer paths.
    for trial in range(48):
        sites=[loc(j,rng.uniform(0,6),rng.uniform(0,6)) for j in range(5)]
        homes=[loc('h'+str(j),rng.uniform(0,6),rng.uniform(0,6),'home',j+1) for j in range(14)]
        sets=[({s['id'] for s in sites if distance(h,s)<=2},h['people']) for h in homes]
        def score(i,j,k):
            ans=[]
            for first,second in product([True,False],repeat=2):
                checks={i:first,(j if first else k):second}
                ans.append(sum(p for S,p in sets if S and (S<=checks.keys() or any(checks.get(x) for x in S))))
            return min(ans),mean(ans)
        tab=run(29,sites+homes,keep=['table'])['table']['rows']
        for i,j,k,g,v,_ in tab:
            pool=[s['id'] for s in sites if s['id']!=i]
            ref=max(score(i,b,c) for b,c in product(pool,repeat=2))
            assert score(i,j,k)==ref==(g,v)
        assert [(r[3],r[4]) for r in tab]==sorted([(r[3],r[4]) for r in tab],reverse=True)
        counts[29]+=1
def check30():
    # Exhaust Hall deficiencies over every possible reference subset.
    for _ in range(80):
        a=[rng.randrange(1,10) for _ in range(7)];b=[rng.randrange(1,10) for _ in range(7)]
        def direct(w,A,B):
            return max(sum(A[i] for i,x in enumerate(m) if x)-sum(B[i] for i in range(len(B)) if any(m[max(0,i-w):i+w+1])) for m in product([0,1],repeat=7))
        w=rng.randrange(4)
        q=run(30,rows('hour reference observed',[(j,x,y) for j,(x,y) in enumerate(zip(a,b))]),window=w)
        near(q['certificate'],direct(w,a,b));near(q['flow'],sum(a)-direct(w,a,b))
        near(q['shape'],100-direct(w,[v/sum(a)*100 for v in a],[v/sum(b)*100 for v in b]))
        counts[30]+=1
def check31():
    a=read(31);q=run(31,a,keep=['table','audit'])
    for replacement in [0,999,8900]:
        rows2=[dict(r,count=replacement) if r['count'] and r['day'].startswith('2025') else r for r in a]
        y=run(31,rows2,keep=['table','audit'])
        for key in ['cold','warm','loss']:near(q['audit'][key],y['audit'][key])
        assert all(x[2:]==z[2:] for x,z in zip(q['table']['rows'],y['table']['rows']))
        counts[31]+=1
def check32():
    # Directly enumerate every other evening of the same weekday.
    for days in [14,15,20,30,43]:
        a=read(32)
        usable=sorted({r['day'] for r in a})[:days];a=[r for r in a if r['day'] in usable]
        totals=Counter()
        for r in a:
            for k in ('morning','evening'):totals[r['day'],k]+=int(r[k])
        cols={(r['route'],r['day']):r for r in a}
        q=run(32,a,keep=['table'],minDays=5)
        for route,n,actual,null,delta,*_ in q['table']['rows']:
            v=[]
            for d in usable:
                other=[z for z in usable if d!=z and date.fromisoformat(d).weekday()==date.fromisoformat(z).weekday()]
                x=int(cols[route,d]['morning'])/totals[d,'morning']
                if other:v.append(mean([min(x,int(cols[route,z]['evening'])/totals[z,'evening']) for z in other]))
            near(null,mean(v)*100,.00001)
        counts[32]+=1
def check33():
    # Enumerate failed sets and shifts of each return and departure individually.
    for trial in range(40):
        leaves=rng.sample(range(15,100),4);returns=rng.sample(range(15,100),3)
        f=rng.choice([0,1,2]);e=2;d=10;lag=25
        a=rows('station minute leaves arrives',[('A',t,int(t in leaves),int(t in returns)) for t in sorted(set(leaves+returns))])
        q=run(33,a,delay=d,clock=e,faults=f,repair=lag)
        all_peaks=[]
        for m in range(f+1):
            for bad in choose(range(3),m):
                for shifts in product([-e,e],repeat=7):
                    events=sorted([(t+shifts[i],1) for i,t in enumerate(leaves)]+[(t+d+shifts[i+4]+lag*(i in bad),-1) for i,t in enumerate(returns)])
                    stock=0;peak=0
                    for _,z in events:
                        stock+=z;peak=max(peak,stock)
                    all_peaks.append(peak)
        assert [min(all_peaks),max(all_peaks)]==[q['min'],q['max']]
        counts[33]+=1
def check34():
    a=read(34);base=run(34,a)
    for yr in [2024,2025,2026]:
        alt=run(34,[dict(r,grade5=100,grade8=2) if int(r['year'])>=yr else r for r in a])
        for before,after in zip(base['byYear'],alt['byYear']):
            if before[0]<=yr:assert before[4:8]==after[4:8]
            if before[0]<yr:assert before==after
            assert min(before[4:7])>=-1e-8;near(sum(before[4:7]),1)
        counts[34]+=1
def check35():
    for trial in range(50):
        # Integer endpoints suffice for this integer step and integer inputs.
        d=rng.randrange(1,30)
        pairs=[(rng.randint(0,100),rng.randint(0,100)) for k in range(3)]+[(None,70),(20,None),(None,None),(None,5),(95,None)]
        a=[dict(area=str(j),year=2020+i,percent=x) for j,t in enumerate(pairs) for i,x in enumerate(t)]
        def support(u,v):
            if u!=None and v!=None:return [v-u]
            return [y-x for x in ([u] if u!=None else range(101)) for y in ([v] if v!=None else range(101))]
        changes=[support(x,y) for x,y in pairs]
        def caps(bad):
            v=[s if j in bad or len(s)==1 else [i for i in s if abs(i)<=d] for j,s in enumerate(changes)]
            return mean(map(min,v)),mean(map(max,v))
        L,U=caps([]);exception=None
        for nb in range(6):
            if any(lo<=0<=hi for lo,hi in (caps(ids) for ids in choose(range(3,8),nb))):
                exception=nb;break
        q=run(35,a,step=d)
        near(L,q['lower']);near(U,q['upper']);assert q['exceptions']==exception
        counts[35]+=1
def check36():
    # All exchangeable joint frequency tables of size eight. The analytical
    # hinge breakpoints are on the 1/8 grid when all margins are multiples of 1/4.
    groups=defaultdict(lambda:[defaultdict(list) for _ in range(3)])
    for data in repeats(range(8),8):
        margins=tuple(sum((i>>k)&1 for i in data) for k in range(3))
        if any(c%2 for c in margins):continue
        outcome=sum(v.bit_count()>=2 for v in data)
        for j in range(3):
            joint=sum((v & (7^(1<<j)))==(7^(1<<j)) for v in data)
            groups[margins][j][joint].append(outcome)
    for margins,by in groups.items():
        a=rows('area below_hour short_sleep lonely',[('region',*[x*12.5 for x in margins])])
        for err in (0,2.5,10):
            q=run(36,a,rounding=err)
            for k,values in enumerate(by):
                union=[x for v in values.values() for x in v]
                near(q['avgWidth'],12.5*(max(union)-min(union)))
                # Piecewise-linear extrema for continuous margins and noisy reports:
                # independently search support on a 0.5 pp grid for margins of the same table.
                c=12.5*margins[k];u=12.5*margins[(k+1)%3];v=12.5*margins[(k+2)%3]
                supports=[]
                for p in range(int(2*max(0,u+v-100)),int(2*min(u,v))+1):
                    z=p/2;one=(u-z)+(v-z);rest=100-one
                    supports.append((z+max(0,c-rest),z+min(one,c)))
                radius=int(4*err)
                width=max(hi-min(x for x,_ in supports[max(0,j-radius):j+1+radius]) for j,(_,hi) in enumerate(supports))
                near(q['widths'][k],width)
            counts[36]+=1
def check37():
    for trial in range(75):
        n1,n2=rng.randint(2,5),rng.randint(2,5)
        u=sorted(rng.sample(range(0,181),n1));v=sorted(rng.sample(range(0,181),n2))
        scores={('A',x):rng.randint(-5,5) for x in u};scores.update({('B',x):rng.randint(-5,5) for x in v})
        def capped(k,x):return min(4,max(-4,scores[k,x]))
        window=60
        a=[dict(day=str(date(2020,1,1)+timedelta(days=x)),team=k,venue='H',opponent='C',margin=scores[k,x]) for k,x in scores]
        for n in range(min(n1,n2),0,-1):
            matches=[(sum(abs(x-y) for x,y in zip(l,r)),mean(capped('A',x)-capped('B',y) for x,y in zip(l,r))) for l,r in product(choose(u,n),choose(v,n)) if all(abs(x-y)<=window for x,y in zip(l,r))]
            if matches:break
        if not matches:continue
        q=run(37,a,days=window)
        assert q['n']==n;near(q['lo'],min(z for t,z in matches));near(q['hi'],max(z for t,z in matches))
        near(q['gap'],min(t for t,z in matches)/n)
        assert any(abs(z-q['value'])<1e-8 and t==min(y for y,_ in matches) for t,z in matches)
        counts[37]+=1
def check38():
    for _ in range(80):
        w=rng.randint(3,35);mins=[2]+sorted(rng.sample(range(4,91),rng.randint(1,8)));n=len(mins)
        F=rng.randint(0,n-1)
        def events(our):
            opp=success=0;diff=0
            for j,t in enumerate(mins):
                if not diff and j not in our and t+w<=90:
                    opp+=1
                    if j+1 in our and mins[j+1]-t<=w:success+=1
                diff+=1 if j in our else -1
            return opp,success
        matches=[events(k) for k in choose(range(n),F)]
        q=run(38,rows('game minute own',[('g',t,int(j>=n-F)) for j,t in enumerate(mins)]),window=w)
        near(q['expected'],mean(x for x,y in matches));near(q['expectedS'],mean(y for x,y in matches))
        counts[38]+=1
def check39():
    data=read(39)
    truth=json.loads((ROOT/'tests/truth39.json').read_text(encoding='utf8'))
    q=run(39,data)
    assert len(q['found'])==9 and all(truth[x]==[j,'shift'] for x,j in q['found'])
    for factor in [.5,1.5,2]:
        alt=[dict(x,seconds=float(x['seconds'])*factor) for x in data];rng.shuffle(alt)
        r=run(39,alt,threshold=30*factor)
        assert r['found']==q['found']
        counts[39]+=1
    assert not run(39,[dict(x,seconds=210) for x in data])['found'];counts[39]+=1
def check40():
    data=read(40)
    truth=json.loads((ROOT/'tests/truth40.json').read_text(encoding='utf8'));q=run(40,data)
    assert sorted(truth)==sorted(q['found'])
    for k in range(8):
        z={i:rng.randint(-400,400) for i in range(1,33)}
        nuisance={r['skater']:rng.randint(-100,100) for r in data}
        a=[dict(r,observed=int(r['observed'])+z[int(r['cue'])]+nuisance[r['skater']]) for r in data];rng.shuffle(a)
        assert run(40,a)['found']==q['found'];counts[40]+=1
    assert not run(40,[dict(x,observed=x['scheduled']) for x in data])['found'];counts[40]+=1
if __name__=='__main__':
    for i in range(21,41):
        globals()['check'+str(i)]()
        print('PASS',i,counts[i],flush=True)
    output('reference',dict(seed=17091,total=sum(counts.values()),checks=counts))
    print(sum(counts.values()),'reference checks across 20 methods')
