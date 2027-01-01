"""Independent LP and binary cut tests for adjacent-hour uncertainty.
The product uses a gap recurrence, a short Markov recursion and a direct
flow over layers. No product implementation is used in the solvers here.
"""
from pathlib import Path
import collections as co, csv, hashlib, math, sys
import numpy as np
from scipy.optimize import linprog,milp,Bounds,LinearConstraint
from scipy.sparse import lil_matrix
from bridge import run,rows,ROOT,output
def norm(x):return np.array(x,dtype=float)*100/sum(x)
def dataset(x,y,offset=0):
    return rows('hour reference observed',[(j+offset,float(v),float(u)) for j,(v,u) in enumerate(zip(x,y))])
def distances(n,wrap):
    t=np.arange(n)
    d=np.abs(t[:,None]-t[None,:])
    return np.minimum(d,n-d)if wrap else d
def cut_coeffs(x,y,d,w):
    n=len(x)
    allowed=(d<=w)*1
    near=(d<=1)*1
    masks=np.arange(1<<n)[:,None]
    S=((masks&(1<<np.arange(n)[None,:]))>0)*1
    T=(S@allowed>0)*1
    a=S@x-T@y
    b=(S@near>0)@x-(T@near==near.sum(axis=0))@y
    return a,b
def pessimistic(x,y,d,w,f):
    # Four blocks. z = selected hour, t covers its neighbours, u can
    # reach z in one step and v is forced to land in t under every shift.
    n=len(x);c=np.r_[-(1-f)*x,(1-f)*y,-f*x,f*y]
    a=[];b=[]
    for i,j in zip(*np.where(d<=w)):
        z=np.zeros(4*n);z[i]=1;z[n+j]=-1
        a.append(z);b.append(0)
    for i in range(n):
        S=np.flatnonzero(d[i]<=1)
        z=np.zeros(4*n);z[2*n+i]=1;z[S]=-1
        a.append(z);b.append(0)
        z=np.zeros(4*n);z[3*n+i]=-1;z[n+S]=1
        a.append(z);b.append(len(S)-1)
    res=milp(c,integrality=np.r_[np.ones(n),np.zeros(3*n)],bounds=Bounds(0,1),
        constraints=LinearConstraint(np.array(a),-np.inf,np.array(b)),options=dict(mip_rel_gap=0))
    assert res.success,res.message
    return 100+res.fun
def optimistic(x,y,d,w,f,ends=None):
    # Every recorded bin is a separate supply node. Flow through the
    # adjusted bins can be only partly matched. Unmatched mass remains.
    n=len(x);move=list(zip(*np.where(d<=1)));pair=list(zip(*np.where(d<=w)))
    m=len(move);k=len(pair);size=2*m+k
    moves=lil_matrix((2*n,size))
    actual=lil_matrix((2*n,size))
    for j,(i,h)in enumerate(move):
        moves[i,j]=1;moves[n+i,m+j]=1
        actual[h,j]=1;actual[n+h,m+j]=1
    matched=lil_matrix((2*n,size));b=np.r_[x,y]
    for j,(i,h)in enumerate(pair):
        matched[i,j+2*m]=1;matched[n+h,j+2*m]=1
    costs=np.r_[np.zeros(2*m),-np.ones(k)]
    bounds=[((1-f)*data[i] if h==i else 0,None) for data in [x,y]for i,h in move]+[(0,None)]*k
    eq=moves.tocsr();rhs=b
    if ends is not None:
        from scipy.sparse import vstack
        eq=vstack([eq,actual.tocsr()])
        rhs=np.r_[rhs,ends['ref'],ends['obs']]
    res=linprog(costs,A_eq=eq,b_eq=rhs,A_ub=(matched-actual).tocsr(),b_ub=np.zeros(2*n),bounds=bounds,method='highs')
    assert res.success,res.message
    return -res.fun
def verify():
    rng=np.random.default_rng(2026123030)
    worst=0;lp=0;mip=0;enumerated=0;cutoffs=0;certificates=0
    wraps=co.Counter();zero=0;delta=0
    for j in range(330):
        small=j<216
        k=j if small else j-216
        n=2+k%9 if small else 24
        fold=0 if small else k%2
        w=([0,1,2,3,4,0,1,2,12][k//9%9] if small else [0,1,2,4,12,1,2,3,8,0,5,11,2][k//2%13])
        rate=[1,3,10,25,30,50,73,90,100][(j//5)%9]
        xx=rng.integers(0,55,n).astype(float);yy=rng.integers(0,55,n).astype(float)
        if j%3==0:xx*=0;xx[0]=1;yy*=0;yy[-1]=1
        if j%7==0:yy=xx.copy()
        if j%8==0:xx=np.array([v/1000 for v in xx])
        if not sum(xx):xx[-1]=10
        if not sum(yy):yy[0]=10
        off=int(rng.integers(0,25-n))
        r=run(30,dataset(xx,yy,off),window=w,wrap=fold,drift=rate)
        tr=r['drift'];x=norm(xx);y=norm(yy);d=distances(n,fold);f=rate/100
        low=tr['low'];high=tr['high'];u=low['value'];v=high['value']
        assert u-1e-8<=r['shape']<=v+1e-8 and -.000001<=u<=100.000001 and -.000001<=v<=100.000001
        wraps['small' if small else ('wrap'if fold else 'linear')]+=1
        zero+=w==0
        assert tr['rate']==rate
        seq=tr['curve']
        assert {k[0]for k in seq}=={0,5,10,25,100,rate}
        assert abs(seq[0][1]-r['shape'])<1e-7 and abs(seq[0][2]-r['shape'])<1e-7
        assert all(m[0]<n0[0] and m[1]+1e-8>=n0[1] and m[2]<=n0[2]+1e-8 for m,n0 in zip(seq,seq[1:]))
        S=[i-off for i in low['cut']]
        T=np.flatnonzero(np.any(d[S,:]<=w,axis=0))
        c=100-np.sum(np.array(low['ref'])[S])+np.sum(np.array(low['obs'])[T])
        worst=max(worst,abs(c-u))
        if small:
            a,b=cut_coeffs(x,y,d,w)
            enumerated+=len(a)
            for share,lo,hi in seq:
                want=100-max(a+share/100*(b-a))
                worst=max(worst,abs(lo-want))
            crit=tr['critical']
            if max(a)>5+1e-9:assert crit is None
            else:
                assert crit is not None and 0<=crit<=100
                z=round(100*crit)
                assert max(a+z/10000*(b-a))<5+1e-8
                if z<10000:assert max(a+(z+1)/10000*(b-a))>5-1e-9
            cutoffs+=1
        else:
            want=pessimistic(x,y,d,w,f)
            worst=max(worst,abs(u-want));mip+=1
            if j%5==0:
                crit=tr['critical']
                if crit is None:
                    assert pessimistic(x,y,d,w,0)<95+1e-7;mip+=1
                else:
                    assert pessimistic(x,y,d,w,crit/100)>95-1e-7;mip+=1
                    if crit<100:
                        assert pessimistic(x,y,d,w,(crit+.01)/100)<95+1e-7;mip+=1
                cutoffs+=1
        for target in [None,low,high]:
            want=optimistic(x,y,d,w,f,target);lp+=1
            worst=max(worst,abs(want-(u if target is low else v)))
            if target is not None:certificates+=1
        if j%7==0:
            alt=run(30,dataset(yy*7,xx*2,off),window=w,wrap=fold,drift=rate)['drift']
            delta+=1
            worst=max(worst,abs(u-alt['low']['value']),abs(v-alt['high']['value']))
            assert tr['critical']==alt['critical']
        assert worst<1e-5,(j,n,w,fold,u,v,worst)
    assert min(wraps.values())>=50
    return dict(cases=dict(wraps),linear_programs=lp,integer_programs=mip,direct_subsets=enumerated,zero_window=zero,
        threshold_checks=cutoffs,witnesses=certificates,scale_swaps=delta,max_error_pp=float(worst))
def field():
    import datetime as dt,statistics as st
    ds=[]
    for cnt in [1,2]:
        days=co.defaultdict(list)
        with (ROOT/f'research/data/profile{cnt}.csv').open(encoding='utf-8-sig',newline='')as f:
            for r in csv.DictReader(f):
                assert int(r['hour'])==len(days[r['day']])
                days[r['day']].append(int(r['reference']))
        for wrap in [0,1]:
            obs={i:[] for i in [0,5,10,25,100]}
            critical=[]
            for day in sorted(days):
                after=str(dt.date.fromisoformat(day)+dt.timedelta(days=1))
                if after not in days:continue
                a,b=days[day],days[after]
                assert len(a)==len(b)==24
                response=run(30,dataset(a,b),window=2,wrap=wrap,drift=10)['drift']
                for cut,lo,hi in response['curve']:obs[cut].append([lo,hi])
                critical.append(response['critical'])
            v=[]
            for rate,values in obs.items():
                lo=sum(l>=95-1e-9 for l,h in values);hi=sum(h>=95-1e-9 for l,h in values)
                N=len(values)
                v.append(dict(rate=rate,always=lo,maybe=hi-lo,never=N-hi,share=(hi-lo)/N,mean_width=st.mean(h-l for l,h in values),
                    mean_low=st.mean(l for l,h in values),mean_high=st.mean(h for l,h in values),
                    changed_from_above=sum(l<95-1e-9 and center>=95-1e-9 for (l,h),(center,_)in zip(values,obs[0]))))
            sound=[i for i in critical if i is not None]
            assert len(sound)==v[0]['always']
            assert sum(i>=10 for i in sound)==v[2]['always']
            ds.append(dict(counter=cnt,wrap=wrap,days=N,curve=v,median_f=st.median(sound) if sound else None,loose_width_difference=v[-1]['mean_width']-v[2]['mean_width']))
    primary=[r for r in ds if not r['wrap']]
    return dict(passed=sum(r['curve'][2]['share']>=.05 for r in primary),needed=2,sites=ds)
if __name__=='__main__':
    check=verify();print('PASS',check,flush=True)
    if '--local' not in sys.argv:
        H=field()
        info=dict(design=hashlib.sha256((ROOT/'tests/robust-design.md').read_bytes()).hexdigest(),checks=check,Helsinki=H,
            case=run(30,drift=10)['drift'])
        for r in H['sites']:
            print(r['counter'],r['wrap'],r['days'],r['curve'][2],r['loose_width_difference'],flush=True)
        output('drift30',info)
