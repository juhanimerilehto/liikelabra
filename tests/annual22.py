"""Independent annual-weight check. Full integer labels, continuous weights."""
import math, json, random, itertools as it, hashlib, sys, collections as co
from fractions import Fraction as F
from bridge import run,rows,ROOT,output
from swaps22 import candidates,common,KEY
def covers(lines,strict):
    # For every t in [0,1] some line must be below zero (or zero for
    # a weak test). With affine functions, a usable region touches an end.
    def ok(x):return x<0 if strict else x<=0
    left=None;right=None
    for p,q in lines:
        if ok(p) and ok(q):return True
        if ok(p):
            x=-p/(q-p)
            left=x if left is None else max(left,x)
        if ok(q):
            x=-p/(q-p)
            right=x if right is None else min(right,x)
    if left is None or right is None:return False
    return left>right if strict else left>=right
def upper(e,l,yes):
    j=sorted(range(len(e)),key=lambda i:F(l[i],e[i]),reverse=True)
    s=F(0)
    for i in j:
       t=min(yes,e[i]);yes-=t;s+=F(t*l[i],e[i])
    return s/sum(l)
def check(data,budget,runs,examples):
    e,u,l,v,t,apply=common(data,budget)
    s=apply(u,v)[1]
    obs=run(22,data,budget=budget)['swaps']
    if not s:
        assert not obs['plans'];runs['tied']+=1;return
    direction=1 if s>0 else -1
    early=sum(u)if s>0 else sum(e)-sum(u)
    later=sum(v)if s>0 else sum(l)-sum(v)
    # Complementing approvals reverses a negative starting sign.
    bound=F(later,sum(l))-upper(e,l,early)
    actual=[]
    for (x,a),(y,b) in it.product(candidates(e,u),candidates(l,v)):
        m,_,n=apply(x,y)
        actual.append((a+b,direction*m,direction*n))
    actual.sort()
    extreme=obs['extreme']
    out={n:(x,y)for n,x,y in extreme['changed']}
    b0,b1=zip(*(out.get(r['stream'],(r['early_yes'],r['late_yes']))for r in data))
    assert sum(b0)==sum(u) and sum(b1)==sum(v)
    assert all(0<=z<=cap for z,cap in zip(b0+b1,e+l))
    q=apply(b0,b1)
    assert sum(abs(p-q)for p,q in zip(b0+b1,u+v))==2*extreme['n']
    assert max(abs(p-float(t))for p,t in zip(extreme['values'],q))<1e-10
    assert min(p for _,p,_ in actual)==direction*q[0]
    assert min(p for _,_,p in actual)==direction*q[2]
    assert (q[0]>0)-(q[0]<0)==(q[2]>0)-(q[2]<0)
    runs['tables']+=len(actual);runs['tests']+=1
    for strict in (False,True):
        common_cost=next((k for k,p,q in actual if(max(p,q)<0 if strict else max(p,q)<=0)),None)
        possible=next((k for k,p,q in actual if(min(p,q)<0 if strict else min(p,q)<=0)),None)
        weights_cost=None
        for k in sorted(set(k for k,_,_ in actual)):
            if covers([(p,q)for cost,p,q in actual if cost<=k],strict):
                weights_cost=k;break
        assert (possible is not None)==(common_cost is not None)==(bound<0 if strict else bound<=0)
        plan=obs['timing'][int(strict)]
        assert plan['common']==common_cost and plan['after']==weights_cost,(data,budget,strict,common_cost,weights_cost,plan)
        assert obs['plans'][int(strict)]['count']==possible
        if common_cost is None:
            runs['impossible']+=1;continue
        example=[]
        for key in ['lowMix','highMix']:
            q=plan[key]
            edit={n:(x,y) for n,x,y in q['changed']}
            A,B=zip(*(edit.get(r['stream'],(r['early_yes'],r['late_yes']))for r in data))
            assert all(0<=x<=cap for x,cap in zip(A+B,e+l))
            assert sum(A)==sum(u) and sum(B)==sum(v)
            assert sum(abs(p-q)for p,q in zip(A+B,u+v))==2*weights_cost
            x,_,y=apply(A,B)
            example.append((direction*x,direction*y))
        assert covers(example,strict)
        gap=common_cost-weights_cost
        assert gap in (0,1)
        if gap:
            runs['saved']+=1
            if len(examples)<2 or strict and 'strict' not in examples:
                label='strict' if strict else 'weak'
                if label not in examples:examples[label]=dict(rows=data,budget=budget,counts=[common_cost,weights_cost],lines=[[str(p),str(q)]for p,q in example])
        else:runs['equal']+=1
def verify():
    res=co.Counter();examples={}
    labels=[(n,j)for n in range(1,4)for j in range(n+1)]
    for (e,u),(l,v),(b,s),(h,t) in it.product(labels,repeat=4):
        data=rows(KEY,[('A',e,u,l,v),('B',b,s,h,t)])
        for k in (100,3):check(data,k,res,examples)
    print('PASS 2 streams',dict(res),flush=True)
    rng=random.Random(3102224)
    for j in range(180):
        r=[]
        for k in range(3):
            n=rng.randrange(1,6);m=rng.randrange(1,6)
            r.append((str(k),n,rng.randint(0,n),m,rng.randint(0,m)))
        for b in [100,7]:check(rows(KEY,r),b,res,examples)
    assert res['tests']+res['tied']==2*(9**4+180) and len(examples)==2
    print('PASS 2 and 3 streams',dict(res),flush=True)
    return dict(counts=dict(res),proofs=examples)
def hel():
    import csv
    with (ROOT/'examples/22-swaps.csv').open(encoding='utf-8-sig',newline='')as f:
        data=[{k:(x if k=='stream'else int(x))for k,x in r.items()} for r in csv.DictReader(f)]
    e,u,l,v,t,apply=common(data,15)
    out={}
    a=run(22,data,budget=15)['swaps']
    for strict in [False,True]:
        plans=a['timing'][int(strict)]
        assert plans['common']==36 and plans['after']==35
        lines=[]
        for key in ('lowMix','highMix'):
            plan=plans[key]
            edit={n:(x,y) for n,x,y in plan['changed']}
            A,B=zip(*(edit.get(r['stream'],(r['early_yes'],r['late_yes']))for r in data))
            assert sum(A)==sum(u) and sum(B)==sum(v)
            assert sum(abs(p-q)for p,q in zip(A+B,u+v))==70
            x,_,y=apply(A,B)
            lines.append((x,y))
        assert covers(lines,strict)
        out['strict' if strict else 'weak']=dict(common=36,after=35,details=plans,lines=[[str(x),str(y)]for x,y in lines])
    # Any plan meeting all weights must meet both endpoint inequalities.
    # All individual best and worst moves are computed without the product.
    for later,cap,before,offset in [(False,e,u,1),(True,l,v,0)]:
        src=sorted((F(k,n) for k,n,b in zip(l if not later else e,cap,before) for _ in range(b)),reverse=later)
        rec=sorted((F(k,n) for k,n,b in zip(l if not later else e,cap,before) for _ in range(n-b)),reverse=not later)
        budget=sum(e) if later else sum(l)
        x=apply(u,v)[offset*2]
        cumulative=[x]
        for c,d in zip(src,rec):
            if (c-d if later else d-c)<=0:break
            x-=100*abs(c-d)/budget;cumulative.append(x)
        out['later'if later else 'earlier']=[str(r)for r in cumulative]
    ref=[(k+j,x,y)for k,v0 in enumerate(out['earlier'])for j,v1 in enumerate(out['later'])for x,y in [(F(v1),F(v0))]if k+j<=36]
    for strict in [False,True]:
        assert not covers([(x,y) for k,x,y in ref if k<=34],strict)
        assert all(max(x,y)>0 for k,x,y in ref if k<=35)
        assert any(max(x,y)<0 for k,x,y in ref if k==36)
    return out
if __name__=='__main__':
    data=verify();data['Helsinki']=hel()
    print('PASS Helsinki',data['Helsinki']['strict']['lines'],data['proofs'],flush=True)
    data['plan_sha256']=hashlib.sha256((ROOT/'tests/annual22-design.md').read_bytes()).hexdigest()
    if '--local' not in sys.argv:output('annual22',data)
