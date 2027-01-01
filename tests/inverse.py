"""Independent LP and synthetic common-pool checks for Kyselykolmio.
No survey microdata or production calculation routines are used by the reference.
"""
from bridge import run, ROOT, output
from itertools import product
import csv
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import lil_matrix, block_diag

cells = np.array(list(product([0,1],repeat=3)),dtype=float)
margins = np.vstack([np.ones(8), cells.T])
criterion = (cells.sum(1)>=2).astype(float)
effect = np.r_[criterion,-criterion]
pairs = [np.prod(np.delete(cells,j,axis=1),axis=1) for j in range(3)]

def reference(m, G, j):
    # Two distinct 8-cell worlds per region. We maximise the difference in
    # their target shares subject to exactly matched margins in each region.
    n=len(m)
    A=block_diag([margins]*(2*n),format='csr')
    b=np.repeat(np.column_stack([np.full(n,100.),m]),2,axis=0).ravel()
    f=np.tile(effect,n)
    def opt(cost,ncols,**kwargs):
        r=linprog(cost,A_eq=A if ncols==16*n else with_extra(A),b_eq=b,
                  bounds=(0,None),method='highs',**kwargs)
        if not r.success: raise ValueError(r.message)
        return float(r.fun)
    def with_extra(A):
        from scipy.sparse import hstack
        return hstack([A,np.zeros((8*n,1))],format='csr')
    before=-opt(-f,len(f))
    diff=np.r_[pairs[j],-pairs[j]]
    B=lil_matrix((2*n+1,16*n+1))
    for k in range(n):
        B[2*k,16*k:16*k+16]=diff
        B[2*k+1,16*k:16*k+16]=-diff
        B[2*k:2*k+2,-1]=-2
    B[-1,:-1]=-f
    perfect=-opt(-f,len(f),A_ub=B[:-1,:-1].tocsr(),b_ub=np.zeros(2*n))
    if before-perfect < n*G-1e-8:return None
    # Minimise the common error radius e at which the adversary recovers
    # width >= W0-G. The primal has 16n+1 variables. No sorting or gap formula.
    return opt(np.r_[np.zeros(16*n),1.],16*n+1,A_ub=B.tocsr(),
               b_ub=np.r_[np.zeros(2*n),-before+n*G])

def check():
    rng=np.random.default_rng(81462)
    keys=('below_hour','short_sleep','lonely')
    with open(ROOT/'examples/36.csv',encoding='utf8') as f:
        real=np.array([[float(r[k]) for k in keys] for r in csv.DictReader(f)])
    cases=[(real,z) for z in (.5,1,10,20,45,50)]
    cases += [(np.array(x),y) for x,y in [
        ([[0,0,0],[100,100,100]],1), ([[50,50,50]],.5),
        ([[25,25,25]],25), ([[1,50,99]],1), ([[50,50,0],[0,50,50]],25)]]
    checked=0
    for _ in range(100):
        n=int(rng.integers(1,10))
        joint=rng.dirichlet(np.full(8,rng.choice([.2,1.,5.])),size=n)*100
        m=joint@cells
        # Tiny floating point overshoots along the simplices are numerical.
        m=np.clip(m,0,100)
        cases.append((m,float(rng.integers(1,51))/2))
        for p,row in zip(joint,m):
            true=p@criterion
            e=float(rng.integers(0,51))/2
            test=run(36,[dict(area='one',**dict(zip(keys,row)))],rounding=e)
            for j in range(3):
                z=p@pairs[j]; report=np.clip(z+rng.uniform(-e,e),0,100)
                v=pairs[j]
                u=np.array([report+e,e-report])
                def solve(cost):
                    r=linprog(cost,A_eq=margins,b_eq=np.r_[100,row],A_ub=[v,-v],b_ub=u,
                              bounds=(0,None),method='highs')
                    assert r.success
                    return float(r.fun)
                low,high=solve(criterion),-solve(-criterion)
                assert low-1e-6<=true<=high+1e-6
                assert high-low<=test['widths'][j]+1e-6
                checked+=1
    errors=[];nones=0
    for m,G in cases:
        inp=[dict(area=str(i),**dict(zip(keys,row))) for i,row in enumerate(m)]
        s=run(36,inp,goal=G)
        ref=[reference(m,G,j) for j in range(3)]
        for t,r in zip(s['tolerances'],ref):
            if r is None:
                assert t is None,(G,r,t,m)
                nones+=1
            else:
                assert t is not None,(G,r,t,m)
                errors.append(abs(t-r))
        best=max([r for r in ref if r is not None],default=None)
        if best is None:assert s['targetMax'] is None and not s['targetChoice']
        else:
            assert abs(s['targetMax']-best)<1e-6
            assert all(ref[j] is not None and abs(ref[j]-best)<1e-6 for j in s['targetChoice'])
    assert max(errors)<1e-6
    base=run(36)
    return dict(seed=81462,sets=len(cases),pairs=3*len(cases),feasible=len(errors),infeasible=nones,
                maxAbsError=max(errors),simulatedReports=checked,failures=0,toleranceAt10=base['tolerances'],
                bestPairAt10='Activity + Sleep')
if __name__=='__main__':
    result=check()
    output('inverse',result)
    print(result)
