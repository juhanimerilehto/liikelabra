"""Repeat the pre-specified four-year, same-grade comparison in cohorts36-design.md."""
from bridge import run, ROOT, output
from rounding36 import X, target, row, lp, planned
import csv, json, statistics as st, hashlib
import numpy as np

K=['bc','ca','ab']
EPS=1e-5
P=ROOT/'research/data'
def whole(count,n):
    return int(200*int(count)+int(n))//(2*int(n))

def tied(scores):
    return [i for i,x in enumerate(scores)if x<=min(scores)+1e-8]

def one(year,groups,d):
    # Stage 1. Only pass univariate quantities to the choice routine.
    design=[];solo=[];prior=[]
    for grade,counts in groups.items():
        n=int(counts.sum())
        base=(X[:3]@counts)
        x=[whole(v,n) if d else float(v*100/n) for v in base]
        entry=row(x,str(grade));design.append(entry);prior.append(x)
        single=run(36,[entry],rounding=.5,marginal=d)
        solo.append(tied(single['widths'])[0])
    before=run(36,design,rounding=.5,marginal=d)
    selected=tied(before['widths']);simple=before['simple']
    first=selected[0];other=simple[0]
    assert len(design)==4 and len(simple)>0
    assert min(before['widths'])<=before['widths'][other]+EPS
    # Stage 2. Compare all pairs to independent linear programs and the actual joint table.
    observed=[];worst=[];errors=[];details=[];covers=[]
    for i,(grade,counts)in enumerate(groups.items()):
        n=int(counts.sum())
        margin=prior[i]
        answer=100*float(target@counts)/n
        record=dict(grade=grade,complete=n,actual=answer,marginal=margin,pairs={})
        intervals=[];bounds=[]
        for j,k in enumerate(K):
            idx=3+(j+1)%3
            q=whole(X[idx]@counts,n)
            entry=dict(design[i]);entry[k]=q
            solved=run(36,[entry],rounding=.5,marginal=d,keep=['table','audit'])
            lo,hi=solved['table']['rows'][0][4:6]
            extra=margin+[None]*3;extra[idx]=q
            limits=lp(extra,d,.5)
            assert limits is not None
            expected=planned(margin,d,.5,j)
            num=solved['audit']['widths'][j]
            errors.extend([abs(num-expected),abs(lo-limits[0]),abs(hi-limits[1])])
            assert lo-EPS<=answer<=hi+EPS and hi-lo<=expected+EPS
            covers.append(1)
            intervals.append(hi-lo);bounds.append(expected)
            record['pairs'][k]=dict(report=q,lo=lo,hi=hi,width=hi-lo,worst=expected)
        record['individual_choice']=K[solo[i]]
        observed.append(intervals);worst.append(bounds);details.append(record)
    assert max(errors)<EPS
    means=[st.mean(z)for z in zip(*observed)]
    ref=[st.mean(z)for z in zip(*worst)]
    assert max(abs(p-q)for p,q in zip(ref,before['widths']))<EPS
    assert all(x<=y+EPS for x,y in zip(means,ref))
    return dict(year=year,complete=sum(q['complete'] for q in details),
        initial=before['avgWidth'],choice=K[first],tied=[K[i] for i in selected],
        simple=K[other],simple_tied=[K[i] for i in simple],worst_selected=ref[first],
        worst_simple=ref[other],actual_selected=means[first],actual_simple=means[other],
        gain_over_simple=means[other]-means[first],always_ca=means[1],
        separately=st.mean(r[j]for r,j in zip(observed,solo)),best_in_hindsight=min(means),
        hindsight_pairs=[K[i] for i in tied(means)],excess=means[first]-min(means),
        coverage=sum(covers),max_error=max(errors),details=details)

def load():
    groups={y:{g:np.zeros(8,dtype=np.int64)for g in range(9,13)}for y in [2015,2017,2019,2021]}
    with (P/'cohorts36.csv').open(encoding='utf-8',newline='')as f:
        for record in csv.DictReader(f):
            y=int(record['year']);g=int(record['grade'])
            j=sum(int(record[tag])*(4>>k)for k,tag in enumerate(['not_active_daily','sleep_under8','no_team']))
            assert groups[y][g][j]==0
            groups[y][g][j]=int(record['count'])
    metadata=json.loads((P/'cohorts36.json').read_bytes())['years']
    for y,m in groups.items():
        assert sum(int(d.sum())for d in m.values())==metadata[str(y)]['complete']
        assert min(int(d.min())for d in m.values())>10
    return groups

def compute(groups,d):
    ys=[one(y,data,d)for y,data in groups.items()]
    wins=sum(r['gain_over_simple']>=.5-1e-8 for r in ys)
    keys=('initial','worst_selected','worst_simple','actual_selected','actual_simple','gain_over_simple','always_ca','separately','best_in_hindsight','excess')
    return dict(years=ys,wins=wins,criterion_met=wins>=3,
          cells=sum(r['coverage']for r in ys),max_error=max(r['max_error'] for r in ys),
          mean={k:st.mean(q[k]for q in ys)for k in keys})

if __name__=='__main__':
    plan=ROOT/'tests/cohorts36-design.md'
    signature=hashlib.sha256(plan.read_bytes()).hexdigest()
    assert signature=='04fa969f593d81bb15b45a046f99ecfd443169a400268e3de57bee7c60d9d7e8'
    data=load()
    result=dict(plan_sha256=signature,primary=compute(data,0),sensitivity=compute(data,.5))
    for k in ('primary','sensitivity'):
        b=result[k]
        print(k,'coverage',b['cells'],'error',b['max_error'],'delta >= 0.5',b['wins'],flush=True)
        for q in b['years']:
            print(q['year'],q['complete'],q['choice'],q['simple'],[round(q[i],4)for i in ('initial','worst_selected','actual_selected','actual_simple','best_in_hindsight','separately')])
        print({i:round(v,5)for i,v in b['mean'].items()})
    output('cohorts36',result)
