"""New 2022 season, five withheld counters, LP and event simulations."""
from bridge import run,ROOT,output,rows
import datetime as dt,csv,itertools as it,math,random,json,statistics as st,collections as co
import numpy as np
from scipy.optimize import linprog
D=ROOT/'research/data'
def read(p):
    with (D/(p+'.csv')).open(encoding='utf-8-sig',newline='')as f:return list(csv.DictReader(f))
def grouped(a,k):
    b=co.defaultdict(list)
    for r in a:b[r[k]].append(r)
    return b
def shift():
    rng=np.random.default_rng(31030);err=0
    for s in range(125):
        w=int(rng.integers(0,13));x=rng.integers(0,130,24);y=rng.integers(0,100,24)
        if s==0:x[:]=y[:]=0;x[23]=5;y[0]=10;w=1
        data=rows('hour reference observed',[(j,int(a),int(b))for j,(a,b)in enumerate(zip(x,y))])
        r=run(30,data,wrap=1,window=w,keep=['audit','reports'])
        allowed=[(i,j)for i,j in it.product(range(24),repeat=2) if min(abs(i-j),24-abs(i-j))<=w]
        A=np.zeros((48,len(allowed)))
        for k,(i,j)in enumerate(allowed):A[i,k]=A[24+j,k]=1
        for num,(name,limits) in enumerate([('flow',np.r_[x,y]),('shape',np.r_[100*x/x.sum(),100*y/y.sum()])]):
            res=linprog(-np.ones(len(allowed)),A_ub=A,b_ub=limits,bounds=(0,None),method='highs')
            assert res.success
            tab=r['reports'][0]['rows'];planned=np.zeros(48)
            for cell in tab:
                i,j,d,u,v=cell
                assert (i,j)in allowed and d==min(abs(i-j),24-abs(i-j)) and min(u,v)>=0
                planned[i]+=cell[3+num];planned[24+j]+=cell[3+num]
            err=max(err,abs(-res.fun-r['audit'][name]),abs(-res.fun-planned.sum()/2),max(planned-limits))
        for t in data:t['observed']*=3
        assert abs(r['audit']['shape']-run(30,data,wrap=True,window=w)['shape'])<1e-6
    assert err<1e-5
    counters=[]
    for i in [1,2]:
        days=grouped(read('profile'+str(i)),'day')
        ref=[]
        for d in sorted(days):
            nextday=str(dt.date.fromisoformat(d)+dt.timedelta(days=1))
            if nextday not in days:continue
            a=rows('hour reference observed',[(int(r['hour']),int(r['reference']),int(z['reference']))for r,z in zip(days[d],days[nextday])])
            x=run(30,a);y=run(30,a,wrap=True)
            assert x['flow']<=y['flow']+1e-6 and x['shape']<=y['shape']+1e-6
            ref.append(y['shape']-x['shape'])
        counters.append(dict(counter=i,transitions=len(ref),improved=sum(v>1e-8 for v in ref),mean_improvement_pp=st.mean(ref),largest=max(ref)))
    return dict(lp_pairs=125,max_abs_error=err,study=counters)
def snow():
    stations=[s for s in json.loads((D/'counters.json').read_text('utf8'))if s['chosen']]
    data=[]
    for j,k in enumerate(stations,1):
        a=read('counter'+str(j))
        r=run(31,a,keep=['audit','table']);q=r['audit']
        assert q['val']==2024 and q['test']==2025
        obscured=run(31,[dict(v,count='17') if v['day'].startswith('2025')and v['count'] else v for v in a],keep=['table'])
        assert all(t[2:]==s[2:]for t,s in zip(r['table']['rows'],obscured['table']['rows']))
        gain=1-q['mae']/q['lag']['mae']
        data.append(dict(name=k['name'],gain=gain,met=gain>=.03,**q))
    return dict(reached=sum(v['met']for v in data),threshold=3,stations=data)
def evening():
    raw=read('hsl32');out=[]
    for month in ('05','06','07','08'):
        a=[v for v in raw if v['day'][5:7]==month]
        result=run(32,a,withinMonth=1,minDays=10)
        # 9,999 independent shuffles. Contrast diagonal minus mean off diagonal.
        groups=co.defaultdict(list);x=grouped(a,'day')
        for d in sorted(x):
            z=np.array([[float(r['morning']),float(r['evening'])]for r in sorted(x[d],key=lambda r:r['route'])])
            if min(z.sum(0))==0:continue
            groups[dt.date.fromisoformat(d).weekday()].append(100*z/z.sum(0))
        rng=np.random.default_rng(31032+int(month))
        gain=0;perm=np.zeros(9999);n=0
        for b in groups.values():
            k=len(b);assert k>1
            X=np.array(b)
            m=np.minimum(X[:,None,:,0],X[None,:,:,1]).sum(2)
            v=np.argsort(rng.normal(size=(len(perm),k)),axis=1)
            perm+=(k*m[np.arange(k),v].sum(1)-m.sum())/(k-1)
            gain+=(k*np.trace(m)-m.sum())/(k-1)
            n+=k
        p=(1+int((perm>=gain-1e-9).sum()))/(len(perm)+1)
        assert abs(gain/n-result['gain'])<1e-8
        assert abs(p-result['pValue'])<.055
        out.append(dict(month=month,independent_p=p,passed=gain/n>1 and result['pValue']<.05,**result))
    return dict(passed=sum(x['passed']for x in out),months=out)
def stock():
    rng=random.Random(31033);cases=0;paths=0
    def need(events):
        peak=bal=0
        for _,sign in sorted(events):bal+=sign;peak=max(peak,bal)
        return peak
    for _ in range(100):
        p=rng.sample(range(3,60),6)
        dep=p[:2];arr=p[2:4];add=[p[4]];remove=[p[5]]
        err=rng.randrange(1,4);lag=rng.randrange(0,16);r=10;k=rng.randrange(3)
        cap=rng.randint(1,6)
        a=rows('station minute leaves arrives add remove docks',[('s',t,int(t in dep),int(t in arr),int(t in add),int(t in remove),cap)for t in sorted(p)])
        out=run(33,a,delay=lag,clock=err,faults=k,repair=r,keep=['audit','reports'])
        stocks=[];free=[]
        for shift in it.product([-err,err],repeat=len(p)):
            b=[t+d for t,d in zip(p,shift)]
            # Incoming physical stock occupies the dock before outgoing stock frees it.
            fill=0;unused=0
            for t,priority in sorted((b[i],int(i in (0,1,5)))for i in range(6)):
                fill+=-1 if priority else 1;unused=max(unused,fill)
            free.append(unused)
            for m in range(k+1):
                for late in it.combinations([2,3],m):
                    events=[(b[i],1)for i in (0,1,5)]+[(b[4],-1)]+[(b[i]+lag+r*(i in late),-1)for i in [2,3]]
                    stocks.append(need(events));paths+=1
        doc=out['reports'][0]['rows'][0]
        assert [out['audit']['min'],doc[2],doc[3],doc[4],doc[5],doc[6]]==[min(stocks),max(stocks),max(free),max(stocks)+max(free),cap-max(free),max(0,max(stocks)+max(free)-cap)]
        cases+=1
    days=grouped(read('hsl33'),'day')
    periods=0;result=[];trials=0
    for d,events in sorted(days.items()):
        r=run(33,events,keep=['audit','reports'])
        q={row[0]:row[1:]for row in r['reports'][0]['rows']}
        for s,grp in grouped(events,'station').items():
            periods+=1
            dep=[int(x['minute'])for x in grp for j in range(int(x['leaves']))]
            arr=[int(x['minute'])for x in grp for j in range(int(x['arrives']))]
            for i in range(30):
                trials+=1
                dd=[x+rng.randint(-1,1)for x in dep];aa=[x+rng.randint(-1,1)for x in arr]
                k=rng.randrange(len(aa))if aa else None
                stock=need([(t,1)for t in dd]+[(t+10+30*(k==j),-1)for j,t in enumerate(aa)])
                used=0;peak=0
                for _,b in sorted([(v,1) for v in dd]+[(v,0)for v in aa]):
                    used+=1 if b==0 else -1;peak=max(peak,used)
                assert stock<=q[s][1]and peak<=q[s][2]
        result.append(dict(day=d,**r['audit']))
    return dict(small=cases,fully_enumerated_paths=paths,station_days=periods,simulated=trials,violations=0,days=result)
if __name__=='__main__':
    report={}
    for i,f in enumerate((shift,snow,evening,stock),30):
        report[str(i)]=f()
        print(i,str(report[str(i)])[:220],flush=True)
    output('product-travel',report)
