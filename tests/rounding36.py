"""Independent LPs for bounded marginal reports, bounded pair reports and prospective information."""
from bridge import run,ROOT,output
from pathlib import Path
import numpy as np
from scipy.optimize import linprog
import itertools as it,math,random,json,collections as co,statistics as st,csv
cells=np.array(list(it.product((0,1),repeat=3)))
X=np.vstack((cells.T,*[np.prod(cells[:,[j,(j+1)%3]],axis=1)for j in range(3)]))
target=(cells.sum(axis=1)>=2).astype(float)
fields=['below_hour','short_sleep','lonely','ab','bc','ca']
def row(x,area='x'):
    return {**{k:float(v)for k,v in zip(fields,x)if v is not None},'area':area}
def specs(x,d,e):
    M=[];b=[]
    for i,g in enumerate(x):
        if g is None:continue
        tol=d if i<3 else e
        M.extend((X[i],-X[i]));b.extend([g+tol,-g+tol])
    return np.array(M),np.array(b)
def lp(x,d,e):
    M,b=specs(x,d,e)
    bounds=[]
    for sign in (1,-1):
        p=linprog(sign*target,A_ub=M,b_ub=b,A_eq=[np.ones(8)],b_eq=[100],method='highs')
        if p.status==2:return None
        assert p.success,(p.status,x)
        bounds.append(sign*p.fun)
    return bounds
def planned(x,d,e,j):
    # Independent tables below and above, sharing a possible response.
    M,b=specs(x[:3],d,e)
    M=np.kron(np.eye(2),M);b=np.r_[b,b,2*e,2*e]
    q=X[3+(j+1)%3]
    M=np.vstack((M,np.r_[q,-q],np.r_[-q,q]))
    p=linprog(np.r_[target,-target],A_ub=M,b_ub=b,A_eq=np.kron(np.eye(2),np.ones(8)),b_eq=[100,100],method='highs')
    assert p.success
    return -p.fun
def continuous():
    rng=np.random.default_rng(973600)
    largest=0;n=0;bad=0;extreme=0;unsuitable=0;tasks=0
    for index in range(700):
        d=(0,.5,1,1.5,2,5,10)[index%7];e=(0,.5,1,1.5,2,5,25)[index//7%7]
        z=rng.dirichlet(np.ones(8))*100
        if index%3==0:
            z[rng.choice(8,5,replace=False)]=0;z=z/z.sum()*100;extreme+=1
        if index%11==0:
            z=np.eye(8)[index%8]*100
        if index<490:
            y=np.clip(X@z+rng.uniform(-1,1,6)*np.array([d,d,d,0.,0.,0.])+np.r_[np.zeros(3),rng.uniform(-1,1,3)*e],0,100)
        else:y=rng.uniform(0,100,6)
        mask=((index//49+index%7)%7)+1
        x=[v if i<3 or mask&(1<<(i-3)) else None for i,v in enumerate(y)]
        bounds=lp(x,d,e);lab={'rounding':e,'marginal':d}
        if bounds is not None:
            info=run(36,[row(x)],keep=['table','audit'],**lab)
            lo,hi=info['table']['rows'][0][4:6]
            assert lo<=hi+1e-8
            if index<490:assert lo-1e-5<=target@z<=hi+1e-5
            err=max(abs(lo-bounds[0]),abs(hi-bounds[1]))
            assert err<=1e-5,(index,x,d,e,bounds,lo,hi)
            largest=max(largest,err);n+=1
        else:
            assert index>=490
            try:run(36,[row(x)],**lab)
            except ValueError as ex:assert 'Infeasible'in str(ex)
            else:raise AssertionError((index,x,d,e))
            bad+=1
        if index%2==0:
            info=run(36,[row(x[:3])],**lab)
            lo,hi=lp(x[:3],d,e)
            expected=[hi-lo]+[planned(x,d,e,j)for j in range(3)]
            delta=max(abs(a-b)for a,b in zip([info['avgWidth']]+info['widths'],expected))
            assert delta<=1e-5,(index,x,d,e,delta,info,expected)
            largest=max(largest,delta);tasks+=1
            if abs(info['avgWidth']-info['best'])<1e-8:unsuitable+=1
    assert n>=350 and bad>0
    return dict(possible=n,infeasible=bad,prospective=tasks,prospective_pairs=tasks*3,no_gain=unsuitable,worst_error=largest)
def experiments():
    def read(f):
        with f.open(encoding='utf-8-sig',newline='')as r:return list(csv.DictReader(r))
    fi=read(ROOT/'examples/36.csv')
    data=co.defaultdict(list)
    for r in read(ROOT/'research/data/joint36.csv'):data[r['grade']].append(int(r['count']))
    examples={'Finland':[],'YRBS':[]}
    for d in (0,.5,1,2):
        r=run(36,fi,marginal=d,rounding=1)
        examples['Finland'].append(dict(marginal=d,initial=r['avgWidth'],worst=r['best'],tolerance=r['targetMax'],pair=r['choice']))
        checks=[]
        for area,values in data.items():
            w=np.asarray(values)*100/sum(values)
            x=X@w
            if d:x[:3]=np.round(x[:3])
            z=run(36,[row(x[:3])],rounding=.5,marginal=d)
            key=3+(z['choice']+1)%3
            table=row(x[:3]);table[fields[key]]=round(x[key])
            calc=run(36,[table],rounding=.5,marginal=d,keep=['table','audit'])
            lo,hi=calc['table']['rows'][0][4:6]
            assert lo-1e-5<=w@target<=hi+1e-5 and hi-lo<=z['best']+1e-5
            checks.append(dict(area=area,initial=z['avgWidth'],worst=z['best'],result=hi-lo,actual=float(w@target)))
        examples['YRBS'].append(dict(marginal=d,observed=checks,mean=st.mean(r['result']for r in checks)))
    out=[]
    for d in (.5,2):
        rng=random.Random(973600);g=[];ties=0;rootchecks=0
        for i in range(1000):
            a=[row([rng.randint(0,100)for _ in range(3)],str(i))for i in range(5)]
            u=run(36,a,marginal=d,rounding=1)
            g.append(u['gapBest'])
            if len(u['simple'])>1:ties+=1
            if i<25 and u['targetMax'] is not None:
                for j in u['targetChoice']:
                    delta=st.mean(planned([r[k]for k in fields[:3]],d,u['targetMax'],j)for r in a)
                    assert abs(u['avgWidth']-delta-10)<1e-6
                    rootchecks+=1
        out.append(dict(d=d,n=len(g),strict=sum(z>1e-8 for z in g),ties=sum(z<=1e-8 for z in g),simple_ties=ties,
                    mean=st.mean(g),median=st.median(g),max=max(g),inverse=rootchecks))
    return dict(applications=examples,regions=out)
if __name__=='__main__':
    check=continuous();print(check,flush=True)
    results=experiments();print(results['regions'],results['applications']['Finland'],flush=True)
    output('rounding36',dict(reference=check,**results))
