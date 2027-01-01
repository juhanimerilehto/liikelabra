"""Independent city holdouts, geometry bounds and all 2-question trees."""
from bridge import run,ROOT,output
import csv,math,itertools as it,statistics as st,random,json,collections as co
import numpy as np
from scipy.spatial.distance import cdist
D=ROOT/'research/data'
def read(p):
    with p.open(encoding='utf-8-sig')as f:return list(csv.DictReader(f))
cities=json.loads((D/'areas.json').read_text('utf8'))
locations={r['code']:read(D/('area-'+str(r['code'])+'.csv'))for r in cities}
def inputs(k,kind):
    return [dict(v,kind='site'if v['kind']==kind else 'home')for v in locations[k]if v['kind']in('home',kind)]
def split(a):
    h=[v for v in a if v['kind']=='home'];sites=[v for v in a if v['kind']=='site']
    def coords(X):return np.array([(float(r['x']),float(r['y']))for r in X])
    p=np.array([int(x['people'])for x in h],np.int64)
    return h,sites,coords(h),coords(sites),p
def double():
    results=[]
    for k in locations:
        a=inputs(k,'pitch');h,v,H,V,p=split(a)
        if len(v)<2:continue
        obs=run(26,a,keep=['audit','table'])
        q=obs['audit']
        X=cdist(H,V)<=2;count=X.sum(1)
        singles=np.array([p[(count==1)&X[:,j]].sum()for j in range(len(V))])
        good=p[count>0].sum()
        # Directly subtract closed pitches at every home, without compressing by neighbourhood.
        ref={(x[0],x[1]):x[2:]for x in obs['table']['rows']}
        total=joint=cases=0
        for i,j in it.combinations(range(len(V)),2):
            left=count-X[:,i]-X[:,j]
            loss=good-p[left>0].sum();extra=loss-singles[i]-singles[j]
            ident=tuple(sorted([v[i]['id'],v[j]['id']]))
            if ident in ref:
                mid,lo,hi,both=ref[ident]
                assert lo<=extra==mid<=hi and both==loss
            else:assert extra==0
            total=max(total,int(loss));joint=max(joint,int(extra));cases+=1
        assert q['totalPair']==total and q['pairLoss']==joint and q['maxSingle']==max(singles)
        for t in range(24):
            d=(math.cos(t*math.pi/12)*.71,math.sin(t*math.pi/12)*.71)
            y=cdist(H+d,V)<=2
            pairs=co.Counter()
            for u in np.flatnonzero(y.sum(1)==2):
                names=tuple(sorted(v[i]['id']for i in np.flatnonzero(y[u])))
                pairs[names]+=int(p[u])
            assert set(pairs)<=set(ref)
            assert all(x[1]<=pairs[key]<=x[2]for key,x in ref.items())
        results.append(dict(code=k,pop=int(p.sum()),pitches=len(v),pairs=cases,joint=joint,total=total,single=q['maxSingle']))
    sparse=[dict(id=str(j),x=x,y=0,kind=kind,people=p)for j,(x,kind,p)in enumerate([(0,'home',100),(7,'home',78),(0,'site',0),(7,'site',0),(15,'site',0)])]
    b=run(26,sparse);assert b['pairLoss']==0 and b['totalPair']==178 and b['maxSingle']==100
    return dict(cities=results,pairs=sum(v['pairs']for v in results),directions=24,sparse_pass=True)
def exchange():
    results=[]
    def test(name,area):
        obs=run(27,area,keep=['table','reports','audit'])
        city=sorted(set(r['city']for r in area));distances={}
        for i,j in it.permutations(city,2):
            h,_,H,A,p=split([v for v in area if v['city']==i])
            _,_,_,B,_=split([v for v in area if v['city']==j])
            # normalised signed distance from centre to every pairwise bisector
            x=cdist(H,A);y=cdist(H,B);sep=cdist(A,B)
            sep[sep<1e-10]=np.inf
            mx=0;avail=0
            for z in range(len(H)):
                radius=((x[z,:,None]**2-y[z,None,:]**2)/(2*sep)).min(axis=0).max()
                mx=max(mx,float(radius));avail+=int(radius>.710000001)*int(p[z])
            distances[i,j]=(mx,min(500,avail))
        for i,j,a,b,x,c in obs['reports'][0]['rows']:
            assert abs(distances[i,j][0]-x)<1e-6 and distances[i,j][1]==a,(i,j,a,x,distances[i,j])
            assert abs(min(distances[i,j][0],distances[j,i][0])-c)<1e-6
        results.append(dict(region=name,pairs=len(distances)//2,robust_pairs=sum(row[2]>0 for row in obs['table']['rows']),positive_directions=sum(s[1]>0 for s in distances.values()),cutoff=obs['audit']['bestCutoff'],places=obs['audit']['quota']))
    test('Jyväskylä',read(ROOT/'examples/27.csv'))
    for k in (837,853):test(str(k),[r for r in read(ROOT/f'tests/other/check27-28-{k}.csv') if r['kind']in('home','site')])
    for ids in ((49,92),(858,186,245,753,92),(858,186,245)):
        test(' + '.join(str(x)for x in ids),sum([inputs(k,'hall')for k in ids],[]))
    return results
def loop():
    report=json.loads((ROOT/'tests/results/digiroad.json').read_text('utf8'))[0]
    net=(ROOT/'examples/28-network.csv').read_text('utf8')
    obs=run(28,net,sectors=1,keep=['table','audit'])
    q=obs['audit']
    assert [q['networkWithin'],q['common'],q['networkChange']]==[report[k] for k in ('graph_mid','both','improved_by_switch')]
    expected={r['id']:r for r in read(ROOT/'tests/results/network28.csv')}
    for r in obs['table']['rows']:
        e=expected[r[0]];assert int(e['within6'])==r[7] and int(e['geometry_safe'])==r[3]
        if e['network_km_up_to_30']:assert abs(float(e['network_km_up_to_30'])-r[4])<2e-6
    assert len(expected)==len(obs['table']['rows'])
    return dict(rows=len(expected),**report)
def exact():
    rng=random.Random(31029);count=0
    for _ in range(45):
        n=rng.randrange(3,7)
        a=[dict(id='s'+str(j),x=rng.random()*5,y=rng.random()*5,kind='site',people=0,free='unknown')for j in range(n)]
        h=[dict(id='h'+str(j),x=rng.random()*5,y=rng.random()*5,kind='home',people=rng.randrange(1,100),free='')for j in range(11)]
        ids=[r['id']for r in a];sets=[({r['id']for r in a if math.hypot(r['x']-k['x'],r['y']-k['y'])<=2},k['people'])for k in h]
        for rate in [0,5,50,82,100]:
            p=rate/100
            def score(i,j,k):
                ans=[]
                for b,c in it.product([True,False],repeat=2):
                    q={i:b,(j if b else k):c}
                    ans.append(sum(w for S,w in sets if S and (S<=q.keys()or any(q.get(x)for x in S))))
                return (min(ans),round(p*p*ans[0]+p*(1-p)*(ans[1]+ans[2])+(1-p)**2*ans[3],7))
            allplans=[score(i,j,k)for i,j,k in it.product(ids,repeat=3) if j!=i and k!=i]
            for mode in [0,1]:
                v=run(29,a+h,freeRate=rate,expected=mode)
                want=max(allplans,key=lambda t:(t[mode],t[1-mode]))
                assert abs(v['mean']-want[1])<1e-5 and (mode or v['guarantee']==want[0]),(rate,mode,v,want)
                count+=1
    return count
def fees():
    summary=[]
    for k in locations:
        given=inputs(k,'pitch');h,v,H,V,p=split(given)
        known=sorted((r for r in v if r['free']!='unknown'),key=lambda x:x['id'])
        if len(known)<8:
            summary.append(dict(city=k,eligible=False,reported=len(known)))
            continue
        randomiser=random.Random(310290+k)
        sites={r['id']:r for r in known}
        ids=list(sites);F={v['id']for v in known if v['free']=='yes'}
        dist=cdist(H,[(float(v['x']),float(v['y']))for v in known])
        pairs=[({ids[j]for j in np.flatnonzero(row<=2)},int(w))for row,w in zip(dist,p)]
        totals=co.Counter();different=0
        for i in range(200):
            mask=set(randomiser.sample(ids,max(4,math.ceil(len(ids)/3))))
            open_cells=[(S&mask,w) for S,w in pairs if S&mask and not (S&F)-mask]
            seen=co.Counter()
            for S,w in open_cells:
                for s in S:seen[s]+=w
            def resolved(query):
                query=set(query);return sum(w for S,w in open_cells if S&query&F or S<=query)
            totals['reach']+=resolved(sorted(mask,key=lambda x:(-seen[x],x))[:2])
            totals['ambiguous']+=sum(w for S,w in open_cells)
            # Collapse centre-equivalent locations with no known free site.
            # Keep all known nonfree sites in the input, do not impute unknown fees.
            a=[r for r,S in zip(h,pairs)if S[0]&mask and not(S[0]&F)-mask]+[dict(sites[v],free='unknown')for v in sorted(mask)]
            if len(a)==len(mask):continue
            if len(a)==0:continue
            for mode in (0,1):
                q=run(29,a,freeRate=50,expected=mode)
                assert q['ambiguous']==sum(w for S,w in open_cells)
                adaptive=resolved([q['first'],q['ifFree'] if q['first']in F else q['ifPaid']])
                fixed=resolved(q['fixedBest']['sites'])
                assert adaptive>=q['guarantee'] and fixed>=q['fixedBest']['guarantee']
                if not mode:
                    assert q['guarantee']==q['fixedBest']['guarantee']
                    different+=int(adaptive!=fixed)
                    totals['adaptive']+=adaptive;totals['fixed']+=fixed;totals['guarantee']+=q['guarantee']
                else:totals['expected']+=adaptive;totals['expected_fixed']+=fixed
        denom=max(totals['fixed'],totals['reach'])
        summary.append(dict(city=k,reported=len(ids),free=len(F),eligible=True,masks=200,changed=different,advantage=totals['adaptive']/denom-1 if denom else None,means={z:totals[z]/200 for z in ['reach','ambiguous','adaptive','fixed','guarantee','expected','expected_fixed']}))
        print(k,summary[-1]['advantage'],flush=True)
    return summary
if __name__=='__main__':
    data={}
    for k,f in enumerate((double,exchange,loop,exact,fees),26):
        data[str(k)if k<30 else '29holdout']=f()
        print(k,str(data[str(k)if k<30 else '29holdout'])[:195],flush=True)
    output('product-places',data)
