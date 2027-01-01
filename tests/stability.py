"""Operational sensitivity on the existing data. The optional geometry is tested in sectors.py."""
from bridge import run,ROOT,output
from collections import defaultdict, Counter
from decimal import Decimal
from itertools import combinations_with_replacement,product
import csv
import numpy as np
from scipy.optimize import linprog

def read(path):
    with open(ROOT/path,encoding='utf8') as f:return list(csv.DictReader(f))

def discrete(vals,cut,unit):
    """Integer euro-cent computation. The stream and total cuts are on the same grid."""
    sums=Counter();orgs=defaultdict(Counter)
    for r in vals:
        amount=Decimal(r['amount'])*100
        assert int(amount)==amount
        orgs[r['org']][r['stream']]+=int(amount);sums[r['stream']]+=int(amount)
    target=(sum(sums.values())*cut+50*unit)//(100*unit)
    result={}
    for i,j in combinations_with_replacement(sorted(sums),2):
        a,b=sums[i],sums[j]
        lo=max(0,target-b//unit);hi=min(target,a//unit)
        if i==j:
            if target*unit>a:continue
            cnt=sum(5*x[i]*target*unit>=a*sum(x.values()) for x in orgs.values())
            result[i,'']=(cnt,cnt,1,1,1)
            continue
        if lo>hi:continue
        changes=Counter({lo:0,hi+1:0})
        for x in orgs.values():
            # 5 [A_i*z*g/A + B_i*(T-z)*g/B] >= sum(over all streams)
            slope=5*unit*(x[i]*b-x[j]*a)
            threshold=sum(x.values())*a*b-5*unit*x[j]*target*a
            left,right=lo,hi
            if slope>0:left=max(lo,-((-threshold)//slope))
            elif slope<0:right=min(hi,threshold//slope)
            elif threshold>0:continue
            if left<=right:changes[left]+=1;changes[right+1]-=1
        events=sorted(k for k in changes if changes[k] or k in (lo,hi+1))
        count=0;segments=[]
        for start,end in zip(events,events[1:]):
            count+=changes[start]
            segments.append((count,end-start))
        best=min(z[0] for z in segments);worst=max(z[0] for z in segments)
        widths=[w for c,w in segments if c==worst]
        result[i,j]=(best,worst,max(widths),sum(widths),hi-lo+1)
    return result,unit*target/100

def grants():
    out=[]
    for year in [2023,2024,2025]:
        rows=read(f'tests/other/grants{year}.csv' if year!=2025 else 'examples/21.csv')
        for cut in [5,10,15]:
            r=run(21,rows,cut=cut,keep=['table','audit'])
            old={(row[0],row[1]):row[2:4] for row in r['table']['rows']}
            for unit in [1,100,10000,100000]:
                numbers,target=discrete(rows,cut,unit)
                shared=set(numbers)&set(old)
                different=[key for key in shared if old[key]!=list(numbers[key][:2])]
                overall=max(q[1] for q in numbers.values())
                key=sorted([k for k,q in numbers.items() if q[1]==overall],key=lambda k:(-numbers[k][2],k))[0]
                first=numbers[key]
                out.append(dict(year=year,cutPercent=cut,stepEUR=unit/100,totalCutEUR=target,shared=len(shared),
                          missing=len(set(old)-shared),new=len(set(numbers)-shared),different=len(different),
                          wrongBy=max([abs(old[k][j]-numbers[k][j]) for k in different for j in [0,1]]+[0]),
                          overall=overall,continuousMax=r['audit']['worst'],leadingPair=key,
                          longestMaxSpanEUR=(first[2]-1)*unit/100,allMaxFraction=first[3]/first[4]))
    return out

def grades():
    rows=read('examples/34.csv')
    years=sorted({int(r['year']) for r in rows})
    cities=sorted({r['area'] for r in rows})
    lookup={(int(r['year']),r['area']):[float(r['grade8']),float(r['grade5'])] for r in rows}
    raw=np.array([[lookup[y,k] for k in cities] for y in years])
    med=np.median(raw,axis=1)
    deltas=raw-med[:,None,:]
    proposal=run(34)
    scores=[];benchmarks=[]
    for t in (2024,2025,2026):
        o=years.index(t-3)
        target=raw[o+3,:,0]
        anchor=med[o,0]
        mean_last3=raw[o-2:o+1,:,0].mean(axis=0)
        fixed=anchor+deltas[o].sum(axis=1)/3
        # The six-feature fit needs three consecutive years *and* three-year outcomes.
        # This is unavailable for target 2024/25, so keep its paired comparison separate.
        training=[u for u in range(2,o-2)]
        if training:
            stack=lambda i:deltas[i-2:i+1].transpose(1,0,2).reshape(len(cities),6)
            X=np.vstack([stack(u) for u in training])
            y=np.concatenate([deltas[u+3,:,0] for u in training])
            w=np.linalg.solve(X.T@X+np.eye(6)*len(y)*8,X.T@y)
            spans=anchor+stack(o)@w
            benchmarks.append(dict(target=t,pairs=len(y),proposal=proposal['byYear'][t-2024][1],
                                   sixFeatureRidge=float(np.mean(abs(np.clip(spans,0,100)-target)))))
        scores.append(dict(year=t,proposal=proposal['byYear'][t-2024][1],meanGrade8=float(abs(mean_last3-target).mean()),
                           equalThirds=float(abs(np.clip(fixed,0,100)-target).mean())))
    return dict(years=scores,mae={k:float(np.mean([s[k] for s in scores])) for k in scores[0] if k!='year'},longerFit=benchmarks)

def survey():
    rng=np.random.default_rng(41345)
    cells=np.array(list(product([0,1],repeat=3)))
    pair_matrix=np.stack([np.prod(np.delete(cells,i,axis=1),axis=1) for i in range(3)])
    zkeys=('below_hour','short_sleep','lonely')
    def assess(m):
        setup=[dict(area=str(j),**dict(zip(zkeys,r))) for j,r in enumerate(m)]
        r=run(36,setup)
        shares=[]
        for j in range(3):
            a,b=np.delete(m,j,axis=1).T
            shares.append(float((np.minimum(a,b)-np.maximum(0,a+b-100)).mean()))
        choice=int(np.argmax(shares))
        return dict(proposedPair=r['choice'],otherPair=choice,marginalGaps=shares,
                    worstProposal=r['best'],worstOther=r['widths'][choice])
    case=assess(np.array([[float(r[key]) for key in zkeys] for r in read('examples/36.csv')]))
    # Observe a plausible noisy joint share. Use a separate LP to evaluate
    # the actual residual width after this report, for both competing policies.
    goal=(cells.sum(axis=1)>=2).astype(float)
    ref=np.vstack([np.ones(8),cells.T])
    def given(m,j,r):
        v=pair_matrix[j]
        def linear(c):
            z=linprog(c,A_eq=ref,b_eq=[100,*m],A_ub=[v,-v],b_ub=[r+1,1-r],bounds=(0,None),method='highs')
            assert z.success
            return z.fun
        return float(-linear(-goal)-linear(goal))
    sims=[]
    for k in range(100):
        prob=rng.dirichlet(rng.uniform(.1,2,8),size=10)*100
        m=prob@cells;s=assess(m)
        reports=np.clip(prob@pair_matrix.T+rng.uniform(-1,1,(len(m),3)),0,100)
        width=lambda j:float(np.mean([given(row,j,reports[i,j]) for i,row in enumerate(m)]))
        a=s['proposedPair'];b=s['otherPair']
        x=width(a);y=width(b) if a!=b else x
        assert x<=s['worstProposal']+1e-6 and y<=s['worstOther']+1e-6
        sims.append([s['worstProposal'],s['worstOther'],x,y,int(a!=b),int(x>y+1e-7),int(y>x+1e-7)])
    r=np.array(sims)
    return dict(real=case,synthetic=dict(seed=41345,replications=len(sims),regionsPerCase=10,
                 meanWidths=r[:,:4].mean(0).tolist(),columns=['worstProposal','worstOther','realisedProposal','realisedOther'],
                 different=int(r[:,4].sum()),losesAfterReport=int(r[:,5].sum()),winsAfterReport=int(r[:,6].sum())))

if __name__=='__main__':
    data={'21':grants(),'34':grades(),'36':survey()}
    output('stability',data)
    for unit in (.01,1,100,1000):
        rows=[z for z in data['21'] if z['stepEUR']==unit]
        print('21',unit,'EUR, differences',sum(z['different'] for z in rows),'missing',sum(z['missing'] for z in rows),[r['overall'] for r in rows])
    print('21',data['21'][28])
    print('34',data['34'])
    print('36',data['36'])
