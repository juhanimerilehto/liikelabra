"""Checks for Tukilovi, Ikäviive and Kyselykolmio. Lajilenkki uses transfer.py and sectors.py."""
from bridge import run,ROOT,output
from collections import Counter,defaultdict
from itertools import product,combinations_with_replacement
from statistics import median,mean
import csv,math,numpy as np
from scipy.optimize import linprog,minimize
def read(name):
    with open(ROOT/name,encoding='utf8') as f:return list(csv.DictReader(f))
def grants():
    report={}
    for year in [2023,2024,2025]:
        data=read(f'tests/other/grants{year}.csv' if year!=2025 else 'examples/21.csv')
        orgs=sorted({r['org'] for r in data});streams=sorted({r['stream'] for r in data})
        amounts=np.zeros((len(orgs),len(streams)))
        for r in data:amounts[orgs.index(r['org']),streams.index(r['stream'])]+=float(r['amount'])
        sh=amounts/amounts.sum(1)[:,None];totals=amounts.sum(0);report[year]=[]
        for pct in [5,10,15]:
            solution=run(21,data,cut=pct,loss=20,keep=['audit','table'])
            target=totals.sum()*pct/100
            exact=[];grid=[];misses=0;worst_gap=0
            observed={(r[0],r[1]):r[2:4] for r in solution['table']['rows']}
            spans={(r[0],r[1]):r[6:9] for r in solution['table']['rows']}
            span_error=0.
            for i,j in combinations_with_replacement(range(len(streams)),2):
                start=max(0,1-totals[j]/target);end=min(1,totals[i]/target)
                if i==j:
                    if totals[i]<target:continue
                    start=end=1.
                if start>end:continue
                intercept=sh[:,j]*target/totals[j]
                slope=sh[:,i]*target/totals[i]-intercept
                cross=(.2-intercept[np.abs(slope)>1e-12])/slope[np.abs(slope)>1e-12]
                brk=np.unique(np.r_[start,end,cross[(cross>=start)&(cross<=end)]])
                candidates=np.r_[brk,(brk[1:]+brk[:-1])/2]
                mesh=np.arange(0,1.001,.01);mesh=np.r_[start,end,mesh[(mesh>=start)&(mesh<=end)]]
                def evaluate(points):
                    c=((intercept+slope*points[:,None])>=.2-1e-10).sum(1)
                    return [int(c.min()),int(c.max())]
                e=evaluate(candidates);g=evaluate(mesh)
                key=streams[i],streams[j] if j!=i else ''
                assert e==observed[key],(year,pct,key,e,observed[key])
                # Independent full re-score of every interval and its endpoints.
                # The public table exports rounded boundaries, so compare to 0.0001 euros.
                scores=((intercept+slope*candidates[:,None])>=.2-1e-10).sum(1)
                spacing=np.diff(brk)*target
                lengths=spacing[scores[len(brk):]==e[1]]
                reference=float(max(lengths,default=0.))
                x0,x1,length=spans[key]
                assert abs(x1-x0-length)<.00016
                gap=abs(length-reference)
                assert gap<.00011,(key,x0,x1,length,reference)
                span_error=max(span_error,gap)
                if e!=g:misses+=1
                worst_gap=max(worst_gap,g[0]-e[0],e[1]-g[1])
                exact.append(e);grid.append(g)
            domain=lambda L:[min(r[0] for r in L),max(r[1] for r in L)]
            report[year].append(dict(cut=pct,recipients=len(orgs),streams=len(streams),target=round(target,2),pairs=len(exact),exact=domain(exact),grid=domain(grid),different=misses,largestDifference=worst_gap,
              spanErrorEUR=span_error,top=[s for s in solution['table']['rows'][0][:2] if s]))
    return report
def wellbeing():
    data=read('examples/34.csv')
    years=sorted({int(r['year']) for r in data});areas=sorted({r['area'] for r in data})
    a={(int(r['year']),r['area']):[float(r['grade8']),float(r['grade5'])] for r in data}
    values=np.array([[a[year,k] for k in areas] for year in years]);means=np.median(values,axis=1)
    centered=values-means[:,None,:]
    fitted=run(34,keep=['audit','outlook'])
    errors=[];yearsReport=[]
    # Independent optimisation plus a competitive unconstrained alternative using identical features.
    for year in [2024,2025,2026,2027]:
        i=years.index(year-3)
        X=centered[:i-2].reshape(-1,2);y=centered[3:i+1,:,0].reshape(-1)
        cost=lambda w:np.mean((X@w-y)**2)+8*(w@w)
        res=minimize(cost,np.array([.25,.25]),method='SLSQP',bounds=[(0,1),(0,1)],constraints=[{'type':'ineq','fun':lambda w:1-sum(w)}],tol=1e-12)
        assert res.success
        w=res.x
        raw=np.linalg.solve(X.T@X+np.eye(2)*len(y)*8,X.T@y)
        solo=np.clip((X.T@y)/((X**2).sum(0)+len(y)*8),0,1)
        now=centered[i];lvl=means[i,0]
        shift=lvl+w[0]*now[:,0]+w[1]*centered[i-1,:,1]
        pred=np.column_stack([lvl+now@w,lvl+now@raw,lvl+now[:,0]*solo[0],lvl+now[:,1]*solo[1],lvl+now[:,0],np.full(len(now),lvl),shift])
        pred=np.clip(pred,0,100)
        if year==2027:
            # Numeric agreement with the distributed forecast, rounded to 0.01 points.
            forecast={r[0]:r[3] for r in fitted['outlook']['rows']}
            assert max(abs(p-forecast[k]) for k,p in zip(areas,pred[:,0]))<=.0051
            continue
        error=np.abs(pred-values[i+3,:,0,None])
        assert abs(error[:,0].mean()-fitted['audit']['byYear'][year-2024][1])<1e-5
        errors.append(error)
        yearsReport.append(dict(target=year,origin=year-3,w=w.tolist(),freeWeights=raw.tolist(),errors=error.mean(0).tolist()))
    matrix=np.stack(errors).mean(0)
    rng=np.random.default_rng(12837)
    indices=rng.integers(0,len(areas),size=(10000,len(areas)))
    gains=[]
    for j in range(1,7):
        d=matrix[:,j]-matrix[:,0]
        if np.max(np.abs(d))<1e-5:d=np.zeros_like(d)
        gains.append(dict(mean=float(d.mean()),interval=np.quantile(d[indices].mean(1),[.025,.975]).tolist(),better=int((d>1e-5).sum())))
    out=ROOT/'tests/results/ikaviive-2027.csv'
    import io
    with io.StringIO(newline='') as f:
        csvwriter=csv.writer(f,delimiter=';')
        csvwriter.writerow(fitted['outlook']['headers'])
        csvwriter.writerows([[str(x).replace('.',',') if isinstance(x,float) else x for x in row] for row in fitted['outlook']['rows']])
        assert f.getvalue().encode('utf-8-sig')==out.read_bytes(),'Original forecast changed'
    assert abs(matrix[:,6].mean()-fitted['audit']['shifted'])<1e-5
    return dict(years=yearsReport,models=['proposal','freeRidge','grade8','grade5','prior','median','shifted'],errors=matrix.mean(0).tolist(),gains=gains,forecast=fitted['audit']['coefficients'])
def surveys():
    # Two independent joint distributions with identical margins and an answer
    # to the same query which could lie within e of either true intersection.
    cells=np.array(list(product([0,1],repeat=3)))
    outcome=(cells.sum(1)>=2).astype(float)
    one=np.vstack([np.ones(8),cells.T])
    Aeq=np.kron(np.eye(2),one);objective=np.r_[-outcome,outcome]
    def width(m,i,e):
        b=np.tile([100,*m],2);kw={}
        if i>=0:
            indicator=np.prod(np.delete(cells,i,axis=1),axis=1)
            row=np.r_[indicator,-indicator];kw={'A_ub':[row,-row],'b_ub':[2*e,2*e]}
        result=linprog(objective,A_eq=Aeq,b_eq=b,bounds=(0,None),method='highs',**kw)
        assert result.success
        return float(-result.fun)
    data=read('examples/36.csv');rng=np.random.default_rng(5330)
    trials=[([float(r[k]) for k in ('below_hour','short_sleep','lonely')],1) for r in data]
    trials+=[(rng.uniform(0,100,3),float(rng.integers(0,21))/2) for _ in range(100)]
    errors=[]
    for m,e in trials:
        test=run(36,[dict(area='one',below_hour=m[0],short_sleep=m[1],lonely=m[2])],rounding=e)
        ref=[width(m,j,e) for j in range(-1,3)]
        errors.extend(np.abs(np.array([test['avgWidth'],*test['widths']])-ref).tolist())
    assert max(errors)<1e-7
    a=run(36)
    return dict(cases=len(trials),programs=len(errors),maxError=max(errors),best=a['best'],widths=a['widths'],before=a['avgWidth'],uniform=mean(a['widths']),relative=1-a['best']/mean(a['widths']))
if __name__=='__main__':
    data={'21':grants(),'34':wellbeing(),'36':surveys()}
    output('priority',data)
    for y,vals in data['21'].items():print(y,[(r['exact'],r['different'],r['largestDifference']) for r in vals])
    print('34',data['34']['errors'],data['34']['gains'][:3]);print('36',data['36'])
