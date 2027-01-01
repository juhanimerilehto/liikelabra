"""Exploratory stress tests. Python 3.10+ and Node 20+. No third-party packages."""
from bridge import run,rows,output
from prepare_data import splits,skating,attendance
from collections import defaultdict,Counter
from statistics import mean
import random,json
N=100
seeds=range(14001,14001+N)
def score(counter,events,truth,n):
    pred=set(map(tuple,events))
    counter.update(tp=len(pred&truth),fp=len(pred-truth),fn=len(truth-pred),n=n)
def combine(results):
    totals={}
    for name,q in results.items():
        tp,fp,fn=q['tp'],q['fp'],q['fn']
        totals[name]=dict(q,recall=tp/(tp+fn) if tp+fn else None,precision=tp/(tp+fp) if tp+fp else None,
                            f1=2*tp/(2*tp+fp+fn) if tp+fn else None,fp1000=1000*fp/(q['n']-tp-fn))
    return totals
def simulation(id):
    cases=([(0.041,True),(.08,True),(.12,True),(.041,False),(.08,False)] if id==39
           else [(16,185,3),(40,185,3),(16,100,3),(16,185,8),(16,0,3)])
    batch={}
    for params in cases:
        results=defaultdict(Counter)
        for seed in seeds:
            if id==39:
                raw,target=splits(seed,False,*params)
                truth={(k,v[0]) for k,v in target.items() if v[1]=='shift'}
                pred=run(id,rows('runner leg seconds',raw),keep=['audit','table'])
                out=pred['audit']
                # Competitive heuristic, opposite signs and both >=30, using rounded residuals.
                opp=[r[:2] for r in pred['table']['rows'] if r[2]*r[3]<0 and min(abs(r[2]),abs(r[3]))>=30]
                score(results['opposite'],opp,truth,out['n'])
            else:
                raw,target=skating(seed,False,*params)
                truth=set(target)
                out=run(id,rows('skater cue scheduled observed',raw))
                score(results['isolated'],out['isolated'],truth,out['n'])
            for version in ('found','plain'):score(results[version],out[version],truth,out['n'])
        batch[str(params)]=combine(results)
        print(id,params,[(k,round(v['f1'] or 0,3),round(v['fp1000'],3)) for k,v in batch[str(params)].items()],flush=True)
    return batch
def sessions():
    study={}
    for placebo in [False,True]:
        scores=[run(25,rows('day open members visits',attendance(s,False,control=placebo))) for s in seeds]
        out={k:mean(r[k] for r in scores) for k in ('mae','baseline','noGap','longMAE') if all(r[k]!=None for r in scores)}
        out['wins']=sum(r['mae']<r['noGap'] for r in scores)
        study['placebo' if placebo else 'gap']=out
    print(25,study,flush=True)
    return study
def slots():
    out=[]
    for seed in seeds:
        rng=random.Random(seed)
        options=[(w,t) for w in range(1,13) for t in sorted(rng.sample(list(range(960,1201,30)),rng.choice([3,4,5])))]
        r=run(24,rows('week minute',options))
        assert r['regular']>=r['base'] and r['worst']<=r['baseWorst']
        out.append(r['baseWorst']-r['worst'])
    return dict(gains=sum(d>0 for d in out),mean_gain=mean(out),max_gain=max(out),ties=out.count(0))
def traces():
    names=['Auroransilta','Huopalahti (asema)','Kuusisaarentie','Kaivokatu','Kaisaniemi/Eläintarhanlahti']
    return {name:run(31,station=j if j>1 else None) for j,name in enumerate(names,1)}
if __name__=='__main__':
    data={'seeds':[seeds.start,seeds.stop-1],'24':slots(),'25':sessions(),'31':traces()}
    print('24',data['24'],flush=True)
    for k in (39,40):data[str(k)]=simulation(k)
    output('stress',data)
