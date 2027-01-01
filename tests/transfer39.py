"""Frozen ranker on course profiles held out from fitting and threshold selection."""
from learn39 import *
from product_followup import dataset
def validate():
    model=json.loads(MODEL.read_bytes())
    rec=json.loads((ROOT/'tests/results/train39.json').read_bytes())
    assert hashlib.sha256(MODEL.read_bytes()).hexdigest()==rec['sha256']
    def score(f):
        s=model['bias']
        for tree in model['trees']:
            node=tree[0]
            while len(node)>1:node=tree[node[2]if np.float32(f[node[0]])<=node[1]else node[3]]
            s+=node[0]
        return 1/(1+math.exp(-s))
    verified=0;worst=0
    for seed in range(832100,832120):
        data,truth=make_course(seed)
        cand=run(39,data,keep=['features'])['features']
        result=run(39,data,ranked=True,keep=['reports','audit'])
        q={(p,j):score(f)for p,j,f,b in cand}
        expected=select(list(q),list(q.values()),model['cut'])
        assert expected==set(map(tuple,result['audit']['found']))
        for p,j,percent,*rest in result['reports'][1]['rows']:
            worst=max(worst,abs(100*q[p,j]-percent));verified+=1
    assert worst<.000051
    def evalSet(courses):
        totals={k:co.Counter()for k in ('basic','rule','ranked')}
        n=0
        for data,truth in courses:
            n+=1
            r=run(39,data,ranked=True)
            assert set(map(tuple,r['learned']))==set(map(tuple,r['found']))
            for name,key in [('basic','opposite'),('rule','rule'),('ranked','learned')]:
                totals[name]+=stats(set(map(tuple,r[key])),truth)
        allrates={k:rates(v)for k,v in totals.items()}
        y=allrates['basic']
        for name in ('rule','ranked'):
            x=allrates[name];x['reduction']=1-x['fp']/max(y['fp'],1);x['loss']=y['recall']-x['recall']
            x['pass']=x['reduction']>=.2-1e-10 and x['loss']<=.02+1e-10 and y['fp']>0
        return dict(courses=n,**allrates)
    profiles=json.loads((ROOT/'research/data/profiles39.json').read_bytes())
    tests=[]
    for i,p in enumerate(profiles):
        for j,scale in enumerate([.7,1.4]):
            result=evalSet(dataset(p,930000+i*1000+j*100+k,scale)for k in range(40))
            tests.append(dict(profile=p['name'],noise=scale,**result))
            print(p['name'],scale,'reference / ranked',*[round(result[k]['f1'],3)for k in ('basic','ranked')],result['ranked']['pass'],round(result['ranked']['reduction'],3),round(result['ranked']['loss'],3),flush=True)
    stress={k:evalSet(make_course(936000+idx*1000+i,k)for i in range(60))for idx,k in enumerate(['stops','trend'])}
    summary=lambda key:rates(sum([co.Counter({z:x[key][z]for z in ('tp','fp','fn')})for x in tests],co.Counter()))
    out=dict(sha256=rec['sha256'],threshold=model['cut'],independent_scores=verified,score_error=worst,tests=tests,passes=sum(x['ranked']['pass']for x in tests),aggregate={k:summary(k)for k in ('basic','rule','ranked')},stress=stress)
    print(out['aggregate'],'checks',verified,'passes',out['passes'])
    output('transfer39',out)
if __name__=='__main__':validate()
