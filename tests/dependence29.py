"""Verify the decisions in 29 using distributions over full simultaneous price lists."""
import collections as co, csv, hashlib, itertools as it, json, math, random, sys
from pathlib import Path
import numpy as np
from scipy.optimize import linprog
from bridge import run,ROOT,output

def plans(n):
    return [(i,j,k) for i in range(n)for j in range(n)for k in range(n)if j!=i and k!=i]
def resolved(S,T,price):
    return S<=T or any(price[x]for x in S&T)
def score(S,z,u):
    i,j,k=z
    return int(resolved(S,{i,j if u[i] else k},u))
def vectors(weights,n):
    prices=np.array(list(it.product((0,1),repeat=n)))
    trees=plans(n)
    v=np.array([[sum(count*score(S,z,u) for S,count in weights)for u in prices]for z in trees],float)
    return prices,trees,v
def homes(v,S):
    return [dict(id=str(k),x=x,y=y,kind='site',people=0,free='unknown')for k,(x,y) in enumerate(v)]+[dict(id='h'+str(k),x=x,y=y,kind='home',people=w,free='')for k,(x,y,w)in enumerate(S) if w]
def allplans():
    g=random.Random(30131)
    solves=trees=cases=0;worst=0;fixed=0;policies=0
    def close(x,y):
        nonlocal worst
        worst=max(worst,float(abs(x-y)))
        assert abs(x-y)<=1e-5,(x,y)
    for itn in range(32):
        n=3+itn%3
        v=[(g.uniform(0,5),g.uniform(0,5))for _ in range(n)]
        s=[(g.uniform(0,5),g.uniform(0,5),g.randint(1,30))for _ in range(10)]+[(*v[0],3)]
        data=homes(v,s)
        weights=[({k for k,P in enumerate(v)if math.dist(P,(x,y))<=2},w)for x,y,w in s]
        prices,Z,val=vectors([(S,w)for S,w in weights if S],n)
        cons=np.vstack((np.ones(len(prices)),prices.T))
        for rate in (0,5,31,50,73,99,100):
            p=rate/100
            indep=np.prod(np.where(prices,p,1-p),axis=1)
            lo=[];hi=[]
            for j,row in enumerate(val):
                def lp(c):
                    opt=linprog(c,A_eq=cons,b_eq=[1]+[p]*n,bounds=(0,None),method='highs')
                    assert opt.success
                    return opt.fun
                lo.append(lp(row));hi.append(-lp(-row));trees+=1;solves+=2
                fixed+=int(Z[j][1]==Z[j][2])
            M=np.column_stack([val.min(1),val@indep,lo,hi])
            for mode in (0,1):
                rec=run(29,data,expected=mode,freeRate=rate)
                r=rec['dependence'];cases+=1
                for item,idx,static in [('robust',2,False),('fixedRobust',2,True),('independent',1,False),('fixed',1,True)]:
                    a=r[item]
                    z=tuple(int(a[k]) for k in ('first','ifFree','ifPaid'))
                    h=Z.index(z);policies+=1
                    for y,k in zip(M[h],['minimum','mean','lower','upper']):close(a[k],y)
                    ok=[j for j,t in enumerate(Z) if not static or t[1]==t[2]]
                    if static:assert z[1]==z[2]
                    if not mode:
                        tol=max(M[j,0]for j in ok)
                        ok=[j for j in ok if M[j,0]==tol]
                        assert h in ok
                    close(M[h,idx],max(M[j,idx]for j in ok))
                if mode:
                    close(r['factorLimit'],1+p*(1-p))
                    for f,g1,m in [('fixed','independent','mean'),('fixedRobust','robust','lower')]:
                        assert r[g1][m]<=r['factorLimit']*r[f][m]+1e-6
                else:assert r['factorLimit']is None
    return dict(trees=trees,static=fixed,linear_programs=solves,settings=cases,policies=policies,max_error=round(worst,11))

def tight():
    ratios=[];exact=0;known=[];near=[];work=0
    options=[{i for i in range(4)if (1<<i)&m}for m in range(1,16)]
    prices=np.array(list(it.product((0,1),repeat=3)))
    pattern=[(0,1,1),(0,2,2),(1,2,2),(0,1,2)]
    scores=np.array([[[score(S,z,u)for S in options]for z in pattern]for u in prices])
    A=np.vstack((np.ones(8),prices.T))
    bases=[(list(B),np.linalg.inv(A[:,B]))for B in it.combinations(range(8),4) if abs(np.linalg.det(A[:,B]))>.01]
    for pc in range(101):
        p=pc/100;q=1-p
        probs=np.prod(np.where(prices,p,q),1)
        same=np.array([q]+[0]*6+[p])
        mixed=np.array([np.prod([p if u[0]else q,p if u[1]else q])*int(u[0]==u[2])for u in prices])
        indep=np.tensordot(probs,scores,1)
        common=np.tensordot(same,scores,1)
        hybrid=np.tensordot(mixed,scores,1)
        assert np.all(indep[3]<=p*indep[0]+(1-p*p)*indep[1]+1e-10)
        assert np.all(hybrid[3]<=p*common[0]+(1-p*p)*common[1]+1e-10)
        v=[(0,0),(7,0),(1,0)]
        a=run(29,homes(v,[(.5,0,100),(7,0,100-pc)]),freeRate=pc,expected=1)['dependence']
        for f,m,x in [('fixed','independent','mean'),('fixedRobust','robust','lower')]:
            assert a[f][x]==100
            assert abs(a[m][x]/100-1-p*q)<1e-9
            exact+=1
        ratios.append(a['robust']['lower']/100)
        if pc>0:
            allvert=set()
            for B,H in bases:
                b=H@[1,p,p,p]
                if min(b)>=-1e-9:
                    d=np.zeros(8);d[B]=b
                    allvert.add(tuple(np.round(d,12)))
            for d in allvert:
                fij,fik,fjk,adaptive=np.tensordot(d,scores,1)
                assert np.all(adaptive<=max(p,q)*fij+q*fik+min(p,q)*fjk+1e-9)
                work+=1
            X,trees,V=vectors([({0,2},pc),({1,3,4},100-pc)],5)
            allsame=np.array([q]+[0]*30+[p])
            independent=np.prod(np.where(X,p,q),axis=1)
            for lam,saved in [(0,known),(.001,near)]:
                f=V@((1-lam)*allsame+lam*independent)
                best=max(f);fixed=max(v for v,z in zip(f,trees)if z[1]==z[2])
                if lam==0:assert abs(best/fixed-(2-p))<1e-10
                assert best/fixed<=2-p+1e-8
                saved.append(float(best/fixed))
    return dict(sharp_examples=exact,per_set_checks=2*101*15,peak=max(ratios),known_vertices=work,known_per_set_checks=work*15,known_tests=len(known),five_site_trees=80,known_max_ratio=max(known),ratio_at_50=known[49],mixed_max_ratio=max(near),mixed_at_50=near[49])

def citytests():
    data=ROOT/'research/data'
    paths=sorted(data.glob('area-[0-9]*.csv'))
    if len(paths)!=16:raise ValueError('This benchmark needs all 16 prepared areas from the complete source release')
    stats=[];allz=co.Counter();passes=0
    for path in paths:
        k=int(path.stem.split('-')[1])
        with path.open(encoding='utf-8-sig')as f: raw=list(csv.DictReader(f))
        h=[x for x in raw if x['kind']=='home']
        x=sorted([dict(s,kind='site') for s in raw if s['kind']=='pitch'and s['free'] in ('yes','no')],key=lambda q:q['id'])
        if len(x)<8:
            stats.append(dict(code=k,eligible=False,reported=len(x)))
            continue
        def coord(x):return (float(x['x']),float(x['y']))
        V={r['id']:coord(r)for r in x}
        known={r['id']:r for r in x}
        yes={r['id']for r in x if r['free']=='yes'}
        ids=sorted(V);size=max(4,math.ceil(len(x)/3))
        neighbours=[(r,{s for s,v in V.items() if math.dist(coord(r),v)<=2}) for r in h]
        rng=random.Random(450290+k)
        fold=[]
        for method in ('random','nearby'):
            total=[co.Counter(),co.Counter()]
            for trial in range(100):
                if method=='random':mask=set(rng.sample(ids,size))
                else:
                    ref=rng.choice(ids)
                    mask=set(sorted(ids,key=lambda j:(math.dist(V[ref],V[j]),j))[:size])
                open_cells=[(r,S&mask)for r,S in neighbours if S&mask and not (S&yes)-mask]
                incomplete=[r for r,s in open_cells]+[dict(known[v],free='unknown')for v in sorted(mask)]
                if not open_cells:continue
                num=sum(int(r['people'])for r,s in open_cells)
                for goal,c in enumerate(total):
                    obs=run(29,incomplete,expected=goal)
                    assert obs['ambiguous']==num
                    a=obs['dependence'];x1=a['independent'];x2=a['robust']
                    c['active']+=1;c['ambiguous']+=num
                    c['larger_floor']+=int(x2['lower']>x1['lower']+1e-8)
                    c['spread']+=x1['upper']-x1['lower'];c['lower_gain']+=x2['lower']-x1['lower']
                    c['independent_mean_cost']+=x1['mean']-x2['mean']
                    if goal:
                        assert x2['lower']+1e-8>=x1['lower'] and x1['mean']+1e-8>=x2['mean']
                        assert x2['lower']<=1.25*a['fixedRobust']['lower']+1e-8
                    else:assert x2['minimum']==x1['minimum']==a['fixedRobust']['minimum']
                    values={}
                    for key in ('independent','robust','fixed','fixedRobust'):
                        opt=a[key]
                        q={opt['first'],opt['ifFree'] if opt['first']in yes else opt['ifPaid']}
                        realised=sum(int(r['people'])for r,S in open_cells if S<=q or S&q&yes)
                        assert len(q)==2 and realised>=opt['minimum']
                        c[key]+=realised
                        values[key]=realised
                    c['higher_observed']+=int(values['robust']>values['independent'])
                    c['lower_observed']+=int(values['robust']<values['independent'])
            for goal,c in enumerate(total):
                gain=(c['robust']/c['independent']-1) if c['independent']else None
                fold.append(dict(method=method,objective=('minimum','mean')[goal],masks=100,nonempty=c['active'],higher_floor=c['larger_floor'],
                       win=c['higher_observed'],loss=c['lower_observed'],tied=100-c['higher_observed']-c['lower_observed'],
                       average={z:round(c[z]/100,6)for z in ('ambiguous','independent','robust','fixed','fixedRobust','spread','lower_gain','independent_mean_cost')},gain=gain))
                if goal:
                    c['masks']+=100
                    allz.update(c)
        help2=all(e['gain']is not None and e['gain']>=.05-1e-12 for e in fold if e['objective']=='mean')
        passes+=int(help2)
        stats.append(dict(code=k,city=h[0]['city'],eligible=True,reported=len(x),free=len(yes),results=fold,passed=help2))
    print('Mean objective, all masks',dict(allz),'passed',passes)
    return dict(cities=stats,mean_objective_totals=allz,meets_criterion=passes,success=passes>=3)
if __name__=='__main__':
    digest=lambda file:hashlib.sha256((ROOT/'tests'/file).read_bytes().replace(b'\r\n',b'\n')).hexdigest()
    d=dict(plan=digest('dependence29-design.md'),extended_plan=digest('known29-design.md'),sharp=tight(),reference=allplans())
    print(d,flush=True)
    if '--local' not in sys.argv:
        d['observed']=citytests();output('dependence29',d)
