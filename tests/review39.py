"""Check threshold before global queue selection, using new simulated events."""
from queue39 import candidates,valid,make_course,dataset,run,rows,stats,rates,ROOT,output,model
import math,random,hashlib,itertools as it,collections as co,json
CUTS=(0,15,30,50,75)
def enumerate_small():
    rng=random.Random(1047800)
    largest=0;total=0
    for i in range(75):
        c=rows('runner leg seconds',[(str(p),j,round(rng.uniform(60,300),3))for p in range(5)for j in range(1,8)])
        q=rng.randrange(1,5);scores=candidates(c)
        for t in CUTS:
            out=run(39,c,review=q,reviewMin=t)['review']
            pool=[k for k in scores if scores[k][0]>=t/100]
            best=0
            for n in range(q+1):
                for ks in it.combinations(pool,n):
                    if valid(ks):
                        total+=1
                        best=max(best,sum(scores[k][0]for k in ks))
            largest=max(largest,abs(best-out['total']))
    assert largest<1e-8
    return dict(cases=75*len(CUTS),combinations=total,worst_error=largest)
def measure(data,truth,totals):
    for t in CUTS:
        q=run(39,data,review=8,reviewMin=t,ranked=1)['review']
        s={(p,j)for p,j,*_ in q['chosen']}
        assert len(s)==len(q['chosen'])<=8 and valid(s) and all(z[2]>=t/100 for z in q['chosen'])
        assert abs(sum(z[2]for z in q['chosen'])-q['total'])<1e-8
        totals[t].update(stats(s,truth));totals[t].update(used=len(s),empty=int(not s),courses=1)
def results(x):
    return {str(k):{**rates(v),**{i:v[i]for i in ('used','empty','courses')}}for k,v in x.items()}
def experiment():
    base=co.defaultdict(co.Counter);few=co.defaultdict(co.Counter);clean=co.defaultdict(co.Counter)
    profiles=json.loads((ROOT/'research/data/profiles39.json').read_bytes())
    for i,(p,scale)in enumerate(it.product(profiles,(.7,1.4))):
        for j in range(50):
            seed=1041000+100*i+j
            d1,t1=dataset(p,seed,scale)
            d2,t2=dataset(p,seed,scale,1)
            assert len(t1)==8 and len(t2)==1 and t2<t1
            measure(d1,t1,base);measure(d2,t2,few)
        print('Profile and scale',i+1,flush=True)
    for i in range(160):
        d,t=make_course(1042000+i,'stops')
        assert not t
        measure(d,t,clean)
    x,y,z=map(results,[base,few,clean])
    drop=x['0']['recall']-x['30']['recall']
    diff=1-z['30']['used']/z['0']['used']
    return dict(main=x,sparse=y,control=z,primary=dict(recall_drop=drop,control_reduction=diff,met=drop<=.05 and diff>=.5))
if __name__=='__main__':
    digest=hashlib.sha256((ROOT/'tests/review39-design.md').read_bytes()).hexdigest()
    assert digest=='693e195c736229972f15422e213b90b624ef9df971cafe60d1f3aef4f9ab8f56'
    assert model['cut']==.3
    x=enumerate_small()
    print(x,flush=True)
    r=experiment()
    for k in ('main','sparse','control'):print(k,[(t,v['tp'],v['fp'],v['empty']) for t,v in r[k].items()])
    print(r['primary'])
    output('review39',dict(plan_sha256=digest,enumeration=x,**r))
