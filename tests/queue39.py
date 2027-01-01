"""Fixed inspection budgets. Frozen train39 scores, new seeds, common candidate pool."""
from learn39 import *
from product_followup import dataset
import itertools as it
model=json.loads(MODEL.read_bytes())
def predict(f):
    y=model['bias']
    v=np.asarray(f,dtype='float32')
    for tree in model['trees']:
        node=tree[0]
        while len(node)>1:node=tree[node[2]if v[node[0]]<=node[1]else node[3]]
        y+=node[0]
    return 1/(1+math.exp(-y))
def candidates(data):
    features=run(39,data,keep=['features'])['features']
    return {(p,j):[predict(f),f[8],f[8]*f[6],f[20],f[20]*f[6]]for p,j,f,b in features}
def valid(keys):
    return not any((p,j-1)in keys for p,j in keys)
def brute():
    rng=random.Random(968900)
    tested=choices=0;worst=0
    for _ in range(90):
        data=rows('runner leg seconds',[(str(i),j,round(rng.uniform(60,300),3))for i in range(5)for j in range(1,8)])
        q=rng.randrange(1,6)
        c=candidates(data)
        got=run(39,data,review=q)['review']
        best=0
        for n in range(q+1):
            for ids in it.combinations(c,n):
                if valid(ids):
                    best=max(best,sum(c[k][0]for k in ids));choices+=1
        worst=max(worst,abs(best-got['total']))
        chosen={(x[0],x[1])for x in got['chosen']}
        assert len(chosen)==len(got['chosen'])<=q and valid(chosen)
        assert abs(sum(c[k][0]for k in chosen)-got['total'])<1e-8
        tested+=1
    assert worst<1e-8
    return dict(cases=tested,choices=choices,worst_error=worst)
def at_most(c,q,col):
    # Independent reference schedule. Resolve ties by keeping the earlier candidates.
    from bisect import bisect_right
    starts=[];edges=[];offset=-100;last=None
    for p,j in sorted(c):
        if p!=last:last=p;offset+=100
        edges.append((p,j));starts.append(offset+j)
    predecessors=[bisect_right(starts,s-2)for s in starts]
    tables=[[0.]*(len(c)+1)]
    for _ in range(q):
        prev=tables[-1]
        a=[0.]
        for i,k in enumerate(edges):a.append(max(a[-1],prev[predecessors[i]]+c[k][col]))
        tables.append(a)
    n=len(edges);chosen=set()
    while n and q:
        if tables[q][n]>tables[q][n-1]:
            chosen.add(edges[n-1]);n=predecessors[n-1];q-=1
        else:n-=1
    return chosen
def evaluate(data,truth,qs):
    c=candidates(data);result={}
    for q in qs:
        queue=run(39,data,review=q,ranked=1)['review']
        check={(x[0],x[1]) for x in queue['chosen']}
        assert valid(check)and len(check)==len(queue['chosen'])<=q
        assert abs(sum(c[k][0]for k in at_most(c,q,0))-queue['total'])<1e-8
        greedy=set()
        for p,j in sorted(c,key=lambda z:(-c[z][0],z)):
            if (p,j-1)not in greedy and (p,j+1)not in greedy:greedy.add((p,j))
            if len(greedy)==q:break
        other={name:at_most(c,q,i+1)for i,name in enumerate(('min','cancel','z','z_cancel'))}
        entries={'model':check,'greedy':greedy,**other}
        assert all(len(s)<=q and valid(s)for s in entries.values())
        diff=queue['total']-sum(c[k][0]for k in greedy)
        assert diff>=-1e-9
        result[q]=dict(gain=diff,other=check!=greedy,below=sum(x[2]<model['cut']for x in queue['chosen']),
          scores={m:stats(s,truth)for m,s in entries.items()})
    return result
def reduce(rows):
    totals={k:rates(sum([v['scores'][k] for v in rows],co.Counter()))for k in rows[0]['scores']}
    return dict(n=len(rows),different=sum(r['other']for r in rows),improved=sum(r['gain']>1e-9 for r in rows),
        extra_score=round(sum(r['gain']for r in rows),6),under_cut=sum(r['below']for r in rows),scores=totals)
def experiment():
    checks=brute()
    print('Enumeration',checks,flush=True)
    profiles=json.loads((ROOT/'research/data/profiles39.json').read_bytes())
    grouped=[];qs=(4,8,16);allcases=[]
    for i,(p,scale)in enumerate(it.product(profiles,(.7,1.4))):
        rows=[evaluate(*dataset(p,967000+100*i+j,scale),qs)for j in range(50)]
        allcases.append(rows)
        rec={q:reduce([r[q]for r in rows])for q in qs}
        grouped.append(dict(profile=p['name'],scale=scale,cases=rec))
        print(i,[v['tp']for v in rec[8]['scores'].values()],flush=True)
    agg={q:reduce([r[q]for g in allcases for r in g])for q in qs}
    cols=agg[8]['scores'];best=max(('min','cancel','z','z_cancel'),key=lambda k:cols[k]['tp'])
    delta=np.array([[r[8]['scores']['model']['tp']-r[8]['scores'][best]['tp'] for r in g]for g in allcases])
    rng=np.random.default_rng(968701)
    draws=sum(rng.choice(v,(5000,len(v)),replace=True).mean(axis=1)/len(delta)for v in delta)
    interval=list(np.quantile(draws,[.025,.975]))
    wins=int((delta.mean(axis=1)>0).sum())
    primary=dict(best=best,difference=float(delta.mean()),interval=interval,groups=wins,prominent=bool(wins>=6 and interval[0]>0))
    print('Primary',primary,flush=True)
    clean=reduce([evaluate(*make_course(968100+i,'stops'),[8])[8]for i in range(80)])
    print('Clean',clean['scores']['model'],flush=True)
    output('queue39',dict(model_hash=hashlib.sha256(MODEL.read_bytes()).hexdigest(),enumeration=checks,by_group=grouped,aggregate=agg,main=primary,control=clean))
if __name__=='__main__':experiment()
