"""Sharp regret of the maximum-width heuristic for EXACT input margins only.
Integer grid, adversarial dynamic program, constructions and independent paired-table LPs.
The loss measures percentage points of worst-case interval width, not outcome error.
"""
from bridge import run, ROOT, output
from rounding36 import planned, row
import hashlib, itertools as it, json, statistics as st
from fractions import Fraction
import numpy as np

def cap(n, t, unique=False):
    # t = twice the allowed joint reporting error, on the 0--50 percent-point scale.
    terms = [min(2*m*(50-t), m*(50-2*t)+(n-m)*t) for m in range(0,n+1-int(unique))]
    m = terms.index(max(terms))
    return Fraction(terms[m], 2*n), m

def grid():
    # Solve the two piecewise linear bounding curves by projection of their breakpoints.
    # All quantities, including the pairwise span, are stored in half-points.
    triples = np.array(list(it.product(range(0,101,5),repeat=3)),dtype=np.int64)
    spans=[];gaps=[]
    for j in range(3):
        a,b,c = (triples[:,k%3] for k in (j+1,j+2,j))
        l = 2*np.maximum(0,a+b-100)
        h = 2*np.minimum(a,b)
        mid1=np.clip(a+b+c-100,l,h)
        mid2=np.clip(a+b-c,l,h)
        gaps.append(np.abs(mid1-mid2))
        spans.append(h-l)
    intervals=0; ordered=0; upper=0
    for t in range(51):
        reduce=np.maximum(0,np.array(gaps)-2*t)
        for j,k in it.permutations(range(3),2):
            D=reduce[k]-reduce[j]
            delta=spans[k]-spans[j]
            pos=D>0
            assert np.all(delta[pos]>=0)
            assert np.all(D[pos]<=2*(50-t))
            assert np.all(2*D[pos]<=2*(50-2*t)+delta[pos])
            assert np.all(-delta[~pos]<=2*t-D[~pos])
            ordered+=len(D)
        # Exact DP for a relaxed problem: X=bc need beat only Y=ca in width.
        choices={}
        for delta,D in zip(spans[1]-spans[0],reduce[1]-reduce[0]):
            h,v=int(delta),int(D)
            choices[h]=max(choices.get(h,-10**6),v)
        dp={0:0}
        for n in range(1,13):
            nxt={}
            for d0,v0 in dp.items():
                for h,v in choices.items():
                    nxt[d0+h]=max(nxt.get(d0+h,-10**8),v0+v)
            dp=nxt
            for unique in (False,True):
                bound=cap(n,t,unique)[0]
                optimum=max(v for d,v in dp.items() if d<0 or (d==0 and not unique))
                got=Fraction(optimum,2*n)
                assert got<=bound,(n,t,unique,got,bound)
                intervals+=1
                upper+=int(got==bound)
    return dict(triples=len(triples), half_point_tolerances=51, ordered_row_checks=ordered,
                dynamic_programs=intervals, grid_matches_bound=upper)

def construct(n,t,unique):
    bound,m=cap(n,t,unique)
    if not m:
        return [[50+t if t else 50.0001,50,50]]*n
    w=min(50.,(n-m)*t/m)
    A=float(t)
    if unique:
        if w>0:
            w-=min(w*.5,0.0001)
        else:
            A+=0.0001
    return [[50,75+w/2,75-w/2]]*m+[[50+A,50,50]]*(n-m)

def one(data,t):
    return run(36,[row(x,str(k+1)) for k,x in enumerate(data)],rounding=t/2,marginal=0)
def reduced(r):
    return {k:r[k]for k in ('simple','choice','ranges','widths','gapBest','gapWorst')}
def check():
    worst=0.;peak=0.;cases=0;unique_cases=0;counts=[1,2,3,4,5,8,12,16,19,32]
    for n,t,unique in it.product(counts,range(51),(0,1)):
        bound,m=cap(n,t,unique)
        data=construct(n,t,unique)
        r=one(data,t)
        assert abs(float(cap(n,t)[0])-r['regretLimit'])<1e-8
        assert abs(float(cap(n,t,True)[0])-r['uniqueRegretLimit'])<1e-8
        assert r['gapWorst']<=float(bound)+1e-7,(t,n,unique,m,r,bound)
        if unique:
            assert r['simple']==[0],(n,t,m,r)
            assert r['gapBest']==r['gapWorst']
            unique_cases+=1
        diff=abs(float(bound)-r['gapWorst'])
        assert diff<=(.000101 if unique else 1e-7),(t,n,unique,m,diff,r)
        worst=max(worst,diff if not unique else 0.)
        peak=max(peak,diff if unique else 0.)
        cases+=1
    tie=one([[50,75,75]],2)
    assert tie['simple']==[0,1,2] and tie['gapWorst']==23 and tie['gapBest']==0
    assert tie['widths']==[50,27,27]
    strict=one([[50,75.999,74.001],[52,50,50]],2)
    assert strict['simple']==[0] and abs(strict['gapBest']-11.9995)<1e-8
    for n in (1,2,19,1000):
        for t in (0,1,2,16,17,24,25,33,49,50):
            for unique in (False,True):
                r=one(construct(n,t,unique),t)
                assert abs(float(cap(n,t,unique)[0])-r['gapWorst'])<=.000101
                assert not unique or r['simple']==[0]
    uncertain=run(36,[row([50,75,75])],rounding=1,marginal=.5)
    assert uncertain['regretLimit'] is None and uncertain['uniqueRegretLimit'] is None
    return dict(primary_examples=cases, strict_examples=unique_cases, max_tied_construction_error=worst,
                max_strict_shortfall=peak, additional_edges=80,one_row=reduced(tie),two_rows=reduced(strict))

def linear():
    rng=np.random.default_rng(814036)
    total=0;worst=0.;nset=0;strictsets=0
    for j in range(180):
        t=(j*19)%51;n=(j%7)+1
        if j%3==0:
            data=construct(n,t,(j//3)%2==0)
        elif j%3==1:
            data=rng.uniform(0,100,(n,3)).tolist()
        else:
            data=rng.choice([0,5,25,44,50,56,75,95,100],size=(n,3)).tolist()
        r=one(data,t)
        for p in range(3):
            value=st.mean(planned(x,0,t/2,p) for x in data)
            worst=max(worst,abs(value-r['widths'][p]))
            assert abs(value-r['widths'][p])<1e-6
            total+=n
        strict=len(r['simple'])==1
        ceiling=float(cap(n,t,strict)[0])
        assert r['gapWorst']<=ceiling+1e-6
        nset+=1;strictsets+=int(strict)
    return dict(datasets=nset,unique=strictsets,paired_table_LPs=total,max_abs_error=worst)

if __name__=='__main__':
    plan=ROOT/'tests/regret36-design.md'
    result=dict(plan_sha256=hashlib.sha256(plan.read_bytes()).hexdigest())
    result['grid']=grid()
    print(result['grid'],flush=True)
    result['construct']=check()
    print(result['construct'],flush=True)
    result['independent']=linear()
    result['caps']={str(n):[dict(e=t/2,any_choice=float(cap(n,t)[0]),unique=float(cap(n,t,True)[0]))
                     for t in (0,1,2,10,16,17,20,25,30,40,50)] for n in (1,2,4,16,19,1000)}
    print(result['independent'],flush=True)
    output('regret36',result)
