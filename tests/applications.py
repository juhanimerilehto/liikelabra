"""Check published time slots, reported daily visits and synthetic movement with empirical noise."""
from product_sports import *
from interval40 import performance,add
def sessions():
    slots=co.defaultdict(list)
    with (ROOT/'examples/24-espoo.csv').open(encoding='utf8')as f:
        for r in csv.DictReader(f):slots[int(r['week'])].append(int(r['minute']))
    short=[slots[k]for k in (1,2,5,6)]
    full=[slots[k]for k in range(1,9)]
    # Independent exhaustive enumeration with the exact recovery contract.
    def cost(v,pref,wt):return sum(abs(x-pref)for x in v)+wt*sum(abs(x-y)for x,y in zip(v,v[1:]))
    numbers=[]
    tests=0
    for wt in (.5,1.5,3):
        for pref in range(540,1201,30):
            def check(z,m):
                return run(24,rows('week minute',[(j,t)for j,l in enumerate(z,1)for t in l]),preferred=pref,change=wt,nextWeek=m)
            results=[check(full,m)for m in [0,1]];assert results[0]['worst']>=results[1]['worst']
            numbers.append([pref,wt,*[x[k]for x in results for k in ('baseWorst','worst')]])
            if pref in (540,840,1200):
                for m in (0,1):
                    direct={v:cost(v,pref,wt)for v in it.product(*short)}
                    best=math.inf
                    for plan,c in direct.items():
                        worst=c
                        if worst>=best:continue
                        for j in range(len(short)):
                            alt=math.inf
                            for q in short[j]:
                                if q==plan[j]:continue
                                for t in (short[j+1] if m and j+1<len(short)else [None]):
                                    v=list(plan);v[j]=q
                                    if t!=None:v[j+1]=t
                                    alt=min(alt,direct[tuple(v)])
                            worst=max(worst,alt)
                        best=min(best,worst)
                    assert best==check(short,m)['worst']
                    tests+=len(direct)
    return dict(combos=len(numbers),tested_plans=tests,regular_improved=sum(x[3]<x[2]for x in numbers),flex_improved=sum(x[5]<x[4]for x in numbers),flex_vs_single=sum(x[5]<x[3]for x in numbers),table=numbers)
def dc():
    sites=co.defaultdict(list)
    for row in read('washington25'):sites[row.pop('site')].append(row)
    report={}
    for mode in ('recorded','zero'):
        outcomes=[]
        for k,r in sites.items():
            a=r if mode=='recorded' else [v if v['open']else dict(v,open=1,visits=0)for v in r]
            base=run(25,a);cons=run(25,a,margin=.5)
            assert base['counts'] and base['incomplete']==(sum(not v['open']for v in r)if mode=='recorded'else 0)
            outcomes.append(dict(site=k,**{j:base[j]for j in ('incomplete','n','mae','baseline','noGap','selected','chosen','coverage')},conservative=cons['selected'],regularized=cons['chosen']))
            # Changing the last observed visit must not change its prediction.
            y=run(25,a,keep=['table'])['table']['rows'][-1]
            alt=[dict(v,visits=20000)if v['day']==y[0]else v for v in a]
            y2=run(25,alt,keep=['table'])['table']['rows'][-1]
            assert y[3:]==y2[3:]
        scores={j:st.mean(x[j]for x in outcomes)for j in ('mae','baseline','noGap','selected','conservative','coverage')}
        report[mode]=dict(sites=len(sites),summary=scores,n=sum(q['n']for q in outcomes),wins=sum(x['mae']<min(x['noGap'],x['baseline'])for x in outcomes),by_site=outcomes)
    return report
def tapping():
    table=co.defaultdict(list);counts={}
    for r in read('tapping40'):
        s=int(r['interval_ms']);table[s].append(int(r['value_ms']));counts[s]=int(r['n'])
    assert sum(counts.values())==17356
    out=[]
    for isi,v in sorted(table.items()):
        assert len(v)==101
        for width in (0,8):
            stat=co.defaultdict(co.Counter);false=co.defaultdict(list);sig=[]
            for seed in range(80):
                rng=random.Random(952400+seed)
                known=[rng.randint(-145,145)for j in range(12)]
                a=[];truth=set()
                for cue in range(1,37):
                    for j in range(12):
                        affected=j<width and 13<=cue<=17
                        if rng.random()<.05:continue
                        if affected:truth.add((str(j),cue))
                        ref=isi*cue+2000+j*40*(7<=cue<=9)
                        ix=rng.uniform(0,100);lo=min(99,int(ix));prop=ix-lo
                        error=v[lo]*(1-prop)+v[lo+1]*prop-v[50]
                        obs=round(ref+error+known[j]+180*affected)
                        a.append((str(j),cue,ref,obs,known[j]))
                data=rows('skater cue scheduled observed offset_ms',a)
                for name,options in [('base',{}),('fit',dict(episodes=1))]:
                    r=run(40,data,external=True,**options)
                    if name=='fit':sig.append(r['sigma'])
                    add(stat[name],r['found'],truth)
                    false[name].append(sum(tuple(v)not in truth for v in r['found']))
            scores={k:dict(**performance(g),mean_false=st.mean(false[k]),max_false=max(false[k]))for k,g in stat.items()}
            out.append(dict(isi=isi,n=counts[isi],width=width,programs=80,estimated_sigma=st.mean(sig),**scores))
            print(isi,width,st.mean(sig),scores['base']['f1'],scores['fit']['f1'],scores['fit']['mean_false'],flush=True)
    return out
if __name__=='__main__':
    x=sessions();print({k:v for k,v in x.items()if k!='table'},flush=True)
    y=dc();print([{k:v for k,v in x.items()if k!='by_site'}for x in y.values()],flush=True)
    z=tapping()
    output('applications',{'24':x,'25':y,'40':z})
