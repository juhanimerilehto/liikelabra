"""Independent 2027-preserving forecast test, incomplete transitions and survey LP."""
from bridge import run,ROOT,output
import numpy as np
from scipy.optimize import linprog,minimize
from pathlib import Path
import csv,json,hashlib,collections as co,random,itertools as it,statistics as st
D=ROOT/'research/data'
def read(p):
    with p.open(encoding='utf-8-sig',newline='')as f:return list(csv.DictReader(f))
def movement():
    snap=ROOT/'tests/results/ikaviive-2027.csv'
    digest=hashlib.sha256(snap.read_bytes()).hexdigest().upper()
    assert digest=='FD9D4C2196783DEBB73444BFE02C18349ABED34EF3438C35422CC8DB3B94EC26'
    a=read(D/'move34.csv');r=run(34,a,keep=['audit','reports'])
    t=r['audit'];rows=[]
    data={(x['area'],int(x['year'])):[float(x['grade8']or'NaN'),float(x['grade5']or'NaN')]for x in a}
    cities=sorted(set(k for k,y in data))
    for z in range(2024,2028):
        origin=z-3;years=list(range(2018,origin+1))
        eligible=[k for k in cities if all(np.isfinite(data.get((k,y),[np.nan])).all()for y in years)]
        matrix=np.array([[data[k,y]for k in eligible]for y in years])
        med=np.median(matrix,axis=1);x=matrix-med[:,None,:]
        d=x[:-3].reshape(-1,2);v=x[3:,:,0].reshape(-1)
        opt=minimize(lambda w:np.mean((d@w-v)**2)+8.00000001*w@w,[.33,.33],bounds=[(0,1),(0,1)],constraints=[{'type':'ineq','fun':lambda w:1-sum(w)}],tol=1e-12)
        assert opt.success
        pred=np.clip(med[-1,0]+x[-1]@opt.x,0,100)
        baseline=np.clip(med[-1,0]+x[-1].sum(axis=1)/3,0,100)
        if z==2027:
            estimates={x[0]:x[3]for x in r['reports'][0]['rows']}
            assert max(abs(estimates[k]-v)for k,v in zip(eligible,baseline))<1e-5
            continue
        truth=np.array([data.get((k,z),[np.nan])[0]for k in eligible])
        q=np.nanmean(np.abs(pred-truth));f=np.nanmean(np.abs(baseline-truth))
        assert abs(q-t['byYear'][z-2024][1])<1e-5 and abs(f-t['byYear'][z-2024][11])<1e-8
        m=sum(int(np.isnan(u))for u in truth)
        assert t['eligible'][z-2024]==[z,origin,len(eligible),len(eligible)-m,m]
        rows.append(dict(target=z,eligible=len(eligible),scored=len(eligible)-m,missing=m,model=float(q),fixed=float(f)))
        changed=[dict(x,grade8=98,grade5=8)if int(x['year'])>origin else x for x in a]
        w=run(34,changed)['byYear'][z-2024]
        assert t['byYear'][z-2024][4:8]==w[4:8]
    small=run(34,keep=['reports','outlook'])
    import io
    with io.StringIO(newline='') as f:
        writer=csv.writer(f,delimiter=';');writer.writerow(['area','origin','year','fixed_thirds'])
        writer.writerows(x[:4]for x in small['reports'][0]['rows'])
        assert f.getvalue().encode('utf-8-sig')==(ROOT/'tests/results/ikaviive-2027-fixed.csv').read_bytes()
    return dict(sha256=digest,alternate_cohort=rows,mean_model=t['mae'],mean_fixed=t['fixed'],grade8=t['base'],outcomes=t['n'],forecast_complete=192,forecast_with_missing=len(eligible))
def gaps():
    rng=random.Random(31035);n=0;worst=0
    for _ in range(140):
        count=9;z=[[rng.randint(0,100),rng.randint(0,100)] for i in range(count)]
        for i in range(2,9):
            z[i][rng.randint(0,1)]=None
            if rng.random()<.25:z[i]=[None,None]
        q=rng.randrange(0,51)
        a=[dict(area=str(j),year=2020+i,percent=x)for j,p in enumerate(z)for i,x in enumerate(p)]
        results=[]
        for i in range(8):
            ref=run(35,a,step=q,exceptions=i)
            options=[]
            for subset in it.combinations(range(2,9),i):
                lo=hi=0
                for j,(u,v)in enumerate(z):
                    if u is not None and v is not None:lo+=v-u;hi+=v-u;continue
                    cap=100 if j in subset else q
                    lo+=max(-cap,(v or 0)-(100 if u is None else u));hi+=min(cap,(100 if v is None else v)-(u or 0))
                options.append((lo/count,hi/count))
            lower=min(k[0]for k in options);upper=max(k[1]for k in options)
            worst=max(worst,abs(lower-ref['lower']),abs(upper-ref['upper']))
            results.append([lower<=0<=upper,ref['exceptions']])
            n+=len(options)
        for k,r in enumerate(results):
            assert r[1]==next((i for i,(ok,b)in enumerate(results[k:])if ok),None)
    assert worst<1e-7
    a=read(ROOT/'examples/35.csv')
    data={(r['area'],int(r['year'])):float(r['percent'])for r in a if r['percent']}
    scores=[]
    for year in range(2017,2025,2):
        v={k:data[k,year+2]-u for (k,y),u in data.items()if y==year and(k,year+2)in data}
        exact=st.mean(v.values());hide=sorted(v,key=lambda k:(-abs(v[k]),k))[:int(.2*len(v))]
        rows=[dict(area=k,year=t,percent=None if t!=year and k in hide else data[k,t])for k in v for t in(year,year+2)]
        exc=sum(abs(v[k])>10+1e-9 for k in hide)
        one=run(35,rows,step=10);two=run(35,rows,step=10,exceptions=exc)
        assert two['lower']-1e-8<=exact<=two['upper']+1e-8
        scores.append(dict(origin=year,observed=len(v),hidden=len(hide),exceeded=exc,true_change=exact,covered_without=one['lower']-1e-9<=exact<=one['upper']+1e-9,without=[one['lower'],one['upper']],with_oracle_exceptions=[two['lower'],two['upper']]))
    return dict(cases=140,budgets=1120,subsets=n,worst_error=worst,extreme_mask=scores)
def survey():
    rng=np.random.default_rng(31036)
    cells=np.array(list(it.product([0,1],repeat=3)))
    goal=(cells.sum(1)>=2).astype(float);A=np.vstack((np.ones(8),cells.T))
    joints=np.stack([np.prod(np.delete(cells,i,axis=1),axis=1) for i in range(3)])
    keys=np.array(['bc','ca','ab'])
    sums=co.defaultdict(list)
    for r in read(D/'joint36.csv'):sums[r['grade']].append(int(r['count']))
    def calc(weights,err,mask,name):
        m=A@weights;t=joints@weights;true=goal@weights
        row=dict(area=name,below_hour=m[1],short_sleep=m[2],lonely=m[3],label_a='A',label_b='B',label_c='C')
        J=[];b=[]
        for j in range(3):
            if mask&(1<<j):
                value=round(float(t[j]))if err>=.5 else t[j]
                row[keys[j]]=value
                J.extend([joints[j],-joints[j]]);b.extend([value+err,-value+err])
        bounds=[]
        for sign in [1,-1]:
            sol=linprog(sign*goal,A_eq=A,b_eq=m,A_ub=J,b_ub=b,bounds=(0,None),method='highs')
            assert sol.success
            bounds.append(float(sign*sol.fun))
        result=run(36,[row],rounding=err,keep=['table','audit'])
        low,high=result['table']['rows'][0][4:6]
        assert low-1e-5<=true<=high+1e-5
        errors=max(abs(low-bounds[0]),abs(high-bounds[1]))
        assert errors<1e-5
        return high-low,errors,result['audit'],float(true)
    errors=[]
    for i in range(240):
        w=rng.dirichlet(np.ones(8))*100
        if not i%3:
            w[rng.integers(0,8,size=4)]=0;w=w/w.sum()*100
        errors.append(calc(w,[0,.5,1,2,5][i%5],i%7+1,'z')[1])
    log=[]
    for g,c in sorted(sums.items()):
        w=np.array(c)/sum(c)*100
        outcomes=[calc(w,.5,1<<i,'grade'+g)for i in range(3)]
        widths=[r[0]for r in outcomes];q=outcomes[0][2]
        x=A@w;mx=[]
        for i in range(3):
            a,b=np.delete(x[1:],i)
            mx.append(min(a,b)-max(0,a+b-100))
        k=int(np.argmax(mx));who=int(q['choice'])
        log.append(dict(grade=g,n=sum(c),initial=q['avgWidth'],actual=outcomes[0][-1],best_query=keys[who],guaranteed_max=q['best'],known_width=widths[who],wide_query=keys[k],wide_rule=widths[k],random_mean=st.mean(widths),all_three=calc(w,.5,7,'all')[0]))
    assert all(r['known_width']<=r['guaranteed_max']+1e-5 for r in log)
    bad=[dict(area='x',below_hour=20,short_sleep=20,lonely=20,ab=20,bc=20,ca=0)]
    try:run(36,bad,rounding=0)
    except ValueError:pass
    else:raise AssertionError
    return dict(cases=240,programs=480,maximum_error=max(errors),observed=log,mean_width={k:st.mean(r[k]for r in log)for k in ['initial','known_width','wide_rule','random_mean','all_three']})
if __name__=='__main__':
    report={}
    for i,f in enumerate((movement,gaps,survey),34):
        report[str(i)]=f()
        print(i,str(report[str(i)])[:420],flush=True)
    output('product-health',report)
