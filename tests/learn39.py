"""Train an optional, local ranking model on made-up courses only, then freeze before transfer."""
from bridge import run,rows,output,ROOT
from pathlib import Path
import math,random,json,collections as co,statistics as st,hashlib,time
from typing import NamedTuple
import numpy as np
MODEL=ROOT/'src/rank39.json'
F=['first_error','second_error','first_z','second_z','sum_z','contrast_z','cancellation','signal','opposite_shift','noise','first_noise','second_noise','typical_z','ratio','cost_gain','stop_gain','postfit','typical_time','mean_change','pair_weight','min_z','mean_noise','first_length','second_length','drift']
def make_course(seed,challenge='mix'):
    rng=random.Random(seed)
    n=rng.randint(10,32);people=rng.randint(13,27)
    normal=[math.exp(rng.uniform(math.log(27),math.log(620))) for i in range(n)]
    scale=rng.uniform(.035,.19)
    scatter=[min(.28,max(.02,scale*rng.uniform(.4,1.8)))for j in range(n)]
    data=[];truth=set()
    for person in range(people):
        speed=rng.uniform(.78,1.35);slope=rng.gauss(.003,.003)
        pace=[max(2,t*speed*math.exp(j*slope+rng.gauss(0,w)))for j,(t,w)in enumerate(zip(normal,scatter))]
        if challenge=='trend':
            cut=rng.randrange(2,n-2);extra=rng.uniform(.12,.32)
            pace=[z*math.exp((i>cut)*extra*(i-cut)/(n-cut))for i,z in enumerate(pace)]
            pace[cut]*=1.38;pace[cut+1]*=1.43
        sign=rng.choice([-1,1]);side=int(sign>0)
        allowed=[j for j in range(n-1)if pace[j+side]>=46]
        if allowed:
            k=rng.choice(allowed)
            u=rng.random()
            if challenge=='stops' or u<.26:
                pace[k]+=rng.uniform(23,140)
            elif u<.61:
                change=min(rng.uniform(27,104),pace[k+side]*rng.uniform(.24,.65))
                if change>20:
                    pace[k]+=sign*change;pace[k+1]-=sign*change
                    truth.add((str(person),k+1))
        data.extend((str(person),i+1,round(v,2))for i,v in enumerate(pace))
    return rows('runner leg seconds',data),truth
def stats(pred,truth):
    tp=len(pred & truth);fp=len(pred-truth);fn=len(truth-pred)
    return co.Counter(tp=tp,fp=fp,fn=fn)
def rates(c):
    tp,fp,fn=[c[k]for k in ('tp','fp','fn')]
    return dict(tp=tp,fp=fp,fn=fn,recall=tp/max(1,tp+fn),precision=tp/max(1,tp+fp),f1=2*tp/max(1,2*tp+fp+fn))
def generator(seeds):
    for seed in seeds:
        data,truth=make_course(seed)
        features=run(39,data,keep=['features'])['features']
        yield features,truth
def select(keys,probs,cut):
    group=co.defaultdict(dict)
    for (p,j),z in zip(keys,probs):
        if z>=cut:group[p][j]=z
    out=set()
    for p,scores in group.items():
        best=[0,0]
        for j in range(1,max(scores)+1):
            best.append(max(best[-1],best[-2]+scores.get(j,0)))
        v=len(best)-1
        while v>=2:
            if best[v]>best[v-1]:out.add((p,v-1));v-=2
            else:v-=1
    return out
def fit():
    from sklearn.ensemble import GradientBoostingClassifier
    from sklearn import __version__
    examples=[];labels=[]
    for i,(cand,truth)in enumerate(generator(range(830000,830360))):
        for p,j,f,b in cand:
            examples.append(f);labels.append(int((p,j)in truth))
        if i%60==59:print('training courses',i+1,'candidates',len(labels),flush=True)
    X=np.asarray(examples,dtype=np.float32);y=np.asarray(labels)
    assert X.shape[1]==len(F)
    model=GradientBoostingClassifier(n_estimators=70,learning_rate=.1,max_depth=3,min_samples_leaf=35,random_state=830390)
    model.fit(X,y)
    base=co.Counter();grid=[.001,.002,.003,.004,.005,.0075,.01,.015,.02,.025,.03,.04,.05,.06,.07,.08,.09,.10,.12,.15,.18,.20,.25,.30,.35,.40,.45,.5,.55,.6,.7,.8,.9]
    by={p:co.Counter()for p in grid}
    for cand,truth in generator(range(831000,831090)):
        keys=[(p,j)for p,j,f,b in cand]
        scores=model.predict_proba([f for p,j,f,b in cand])[:,1]
        base+=stats(set((p,j)for p,j,f,b in cand if b),truth)
        for cut in grid:by[cut]+=stats(select(keys,scores,cut),truth)
    fixed=rates(base)
    valid=[cut for cut in grid if rates(by[cut])['recall']>=fixed['recall']]
    threshold=min(valid,key=lambda x:(by[x]['fp'],-by[x]['tp'],x)) if valid else min(grid)
    trees=[]
    for e in model.estimators_[:,0]:
        t=e.tree_;out=[]
        for i,k in enumerate(t.feature):
            if k<0:out.append([t.value[i,0,0]*model.learning_rate])
            else:out.append([int(k),float(t.threshold[i]),int(t.children_left[i]),int(t.children_right[i])])
        trees.append(out)
    bias=math.log(sum(labels)/(len(labels)-sum(labels)))
    product=dict(method='gradient boosting · 39 · 1',features=F,cut=threshold,bias=bias,trees=trees)
    # Verify the exported representation on a fresh course before writing.
    def check(f):
        score=bias
        for tree in trees:
            v=tree[0]
            while len(v)>1:v=tree[v[2]if np.float32(f[v[0]])<=v[1]else v[3]]
            score+=v[0]
        return 1/(1+math.exp(-score))
    cand,_=next(generator([832000]))
    matrix=[f for p,j,f,b in cand];err=np.max(np.abs([check(f)for f in matrix]-model.predict_proba(matrix)[:,1]))
    assert err<1e-10
    payload=(json.dumps(product,ensure_ascii=False,separators=(',',':'))+'\n').encode()
    import sys
    if '--fit' in sys.argv:
        MODEL.write_bytes(payload)
    else:
        assert payload==MODEL.read_bytes(),'Reproduced model differs. Check pinned dependencies. Use --fit only in a development copy.'
    report=dict(data='random synthetic courses only',implementation='sklearn '+__version__,train_courses=360,dev_courses=90,examples=len(labels),positives=sum(labels),trained_trees=len(trees),cut=threshold,reference=fixed,selected=rates(by[threshold]),eligible=bool(valid),candidates={str(k):rates(c)for k,c in by.items()},max_export_error=err,importance={k:v for k,v in zip(F,model.feature_importances_)},sha256=hashlib.sha256(MODEL.read_bytes()).hexdigest())
    print('model',report['reference'],report['selected'],'cut',threshold,'training n',len(labels),'export error',err,flush=True)
    output('train39',report)
if __name__=='__main__':fit()
