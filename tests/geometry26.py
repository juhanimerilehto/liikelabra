"""Independent vertical circle decomposition, exhaustive location assignments and Finnish grid replay."""
import math,collections as co,itertools as it,random,csv,hashlib,sys
from decimal import Decimal as D,getcontext
from bridge import run,ROOT,output
getcontext().prec=60
eps=D('1e-43')
def unique(values):
    out=[]
    for a in sorted(values):
        if not out or a>out[-1]+eps:out.append(a)
    return out
def span(values):
    a=unique(values)
    yield from a
    for x,y in zip(a,a[1:]):yield (x+y)/2

def location_states(H,pts,ids,r,e):
    # Vertical x-events: extrema, and both x coordinates of every intersection.
    # Evaluate each boundary and a representative of every slab with 60 decimals.
    x0,y0=H
    C=[(*H,e)]+[(*p,r)for p in pts]
    cuts=[x0,x0-e,x0+e]
    for x,y,a in C:cuts.extend((x-a,x+a))
    for (x,y,a),(u,v,b) in it.combinations(C,2):
        X,Y=u-x,v-y;d=X*X+Y*Y
        if d==0:continue
        w=(a*a-b*b+d)/(2*d)
        t=a*a/d-w*w
        if t>=-eps:
            z=max(D(0),t).sqrt()
            cuts.extend((x+w*X+Y*z,x+w*X-Y*z))
    def state(x,y):
        I=tuple(sorted({label for label,(s,t)in zip(ids,pts) if (s-x)**2+(t-y)**2<=r*r+eps}))
        return I if len(I)==2 else None
    centre=state(x0,y0)
    witnesses={}
    for x in span(c for c in cuts if x0-e-eps<=c<=x0+e+eps):
        cols=[y0]
        for s,t,a in C:
            h=a*a-(s-x)**2
            if h>=-eps:
                v=max(D(0),h).sqrt()
                cols.extend([t-v,t+v])
        for y in span(t for t in cols if y0-e-eps<=t<=y0+e+eps):
            if (x-x0)**2+(y-y0)**2<=e*e+eps:
                witnesses[state(x,y)]=(x,y)
    assert centre in witnesses
    if len(witnesses)>1:assert None in witnesses
    return centre,witnesses
def runmap(homes,sites,r=2,e=.71,cluster=0):
    vals=lambda t:[tuple(D(str(c))for c in loc[:2])for loc in t]
    A=vals(homes);B=vals(sites);weights=[a[2]for a in homes]
    rows=[dict(id='s'+str(j),x=x,y=y,people=0,kind='site')for j,(x,y) in enumerate(sites)]+[dict(id='h'+str(j),x=x,y=y,people=w,kind='home')for j,(x,y,w)in enumerate(homes)]
    marks=list(range(len(B)))
    if cluster:
        for i,j in it.combinations(range(len(B)),2):
            if sum((a-b)**2 for a,b in zip(B[i],B[j]))*1000000<=cluster**2:
                p,q=marks[i],marks[j]
                marks=[p if v==q else v for v in marks]
    labels=[tuple(j for j,k in enumerate(marks)if k==i)for i in marks]
    if len(set(labels))<2:return None
    decode=lambda s:tuple(sorted(int(i[1:]) for i in s.split(' / ')))
    pair=lambda key:tuple(sorted(decode(s)for s in key))
    states=[location_states(h,B,labels,D(str(r)),D(str(e)))for h in A]
    result=run(26,rows,radius=r,error=e,cluster=cluster,keep=['audit','reports'])
    g=result['audit']['geometry']
    assert g['exact']
    raw=result['reports'][-1]
    obs={pair(row[:2]):row[2:] for row in raw['rows']} if raw['title']=='Shared location'else {}
    choices={k for m,x in states for k in x if k is not None}
    assert {k for k,z in obs.items()if z[2]>0}==choices,(obs,choices)
    for k in choices:
        counts=[sum(w for (centre,states),w in zip(states,weights)if method(k,centre,states))for method in
                (lambda i,m,t:list(t)==[i],lambda i,m,t:i==m,lambda i,m,t:i in t)]
        assert counts==obs[k][:3]
        assert obs[k][3]<=counts[0]<=counts[1]<=counts[2]<=obs[k][4]
    candidates=list(choices);all_values=[]
    for possible in it.product(*(z for m,z in states)):
        losses=co.Counter()
        for w,selected in zip(weights,possible):
            if selected is not None:losses[selected]+=w
        assert sum(losses.values())<=sum(weights)
        all_values.append(losses)
    def worst(items):
        return max(max(t.values(),default=0)-max((t[z]for z in items),default=0)for t in all_values)
    combos=0
    for k in (1,2,3):
        for ans in [g['lists'][k-1],g['byCentre'][k-1]]:
            chosen=set(pair(j)for j in ans['selected'])
            assert len(chosen)==min(k,len(candidates))
            assert worst(chosen)==ans['regret'],(chosen,ans,all_values[:2])
        full=[worst(L)for L in it.combinations(candidates,min(k,len(candidates)))]
        combos+=len(full)
        assert min(full)==g['lists'][k-1]['regret']
    return dict(cells=len(A),states=sum(len(t)for c,t in states),combinations=len(all_values),lists=combos,possible=len(candidates),ruled_out=g['eliminated'],lower_added=g['lowerAdded'])
def tests():
    tests=[
      ([(0,0,49)],[(0,0)]+[(round(.5*math.cos(j*math.pi/6),4),round(.5*math.sin(j*math.pi/6),4)) for j in range(12)],1,1,400),
      ([(0,0,49)],[(-2.2,0),(2.2,0)],2,.71,0),
      ([(0,0,49)],[(-1.5,0),(2.5,0)],2,.5,0),
      ([(0,0,49)],[(-2,0),(2,0)],2,.71,0),
      ([(0,0,49)],[(0,0),(0,0),(2,0)],2,.71,0),
      ([(0,0,49)],[(-1,0),(1,0),(0,0)],1,1,0),
      ([(0,0,49)],[(-1,0),(1,0),(0,0)],1,1.3,0),
      ([(0,0,49)],[(-1,0),(1,0)],1,0,0),
      ([(0,0,49)],[(-2.000000000001,0),(2,0)],2,.71,0),
      ([(0,0,49)],[(-1.999999999999,0),(2,0)],2,.71,0),
      ([(0,0,49)],[(0,0),(.1,0),(.2,0),(1.5,0)],2,.71,100),
      ([(0,0,49)],[(0,0),(1,0),(1,0),(0,1)],1,1,0),
      ([(0,0,49)],[(0,0),(0,0),(0,0)],1,1,0),
      ([(0,0,49)],[(.05,-.05),(.05,.05),(-.05,0)],1,1,100),
      ([(0,0,49)],[(.029,0),(-.035,.069),(.039,-.069),(.101,0),(.098,.023),(.087,-.044),(-.1,-.04),(-.062,.07)],1,1,150),
      ([(0,0,49)],[(.02,0),(-.02,0),(0,.02),(0,-.02),(.99,.1)],1,1,50),
      ([(0,0,49)],[(0,0),(0,0)],.5,.5,0),
      ([(0,0,49)],[(-.5,0),(.5,0),(0,.5)],.5,1.5,0),
      ([(0,0,7),(4,0,7)],[(-1,0),(1,0),(3,0),(5,0)],1.5,.2,0),
      ([(0,0,8)],[(1,0),(0,1),(-1,0),(0,-1)],1,1,0)]
    rng=random.Random(826011)
    extra=[]
    for t in range(232):
        f=8 if t%2 else 1000
        coord=lambda:rng.randint(-2*f,2*f)/f
        s=[(coord(),coord())for i in range(2+t%6)]
        h=[(coord()/2,coord()/2,rng.randint(1,13))for j in range(1+t%4)]
        extra.append((h,s,rng.choice([.5,1,1.5,2]),rng.choice([0,.27,.5,.71,1,1.5]),rng.choice([0,0,100,250,400])))
    totals=co.Counter();corner=0
    for i,rec in enumerate(tests+extra):
        f=runmap(*rec)
        if f is None:continue
        corner+=int(i<len(tests))
        totals.update(f);totals['maps']+=1
    assert totals['maps']>=230 and totals['lower_added']>0
    dense=[dict(id=str(j),x=2,y=(j-45)/100,people=0,kind='site')for j in range(90)]+[dict(id='H',x=0,y=0,people=50,kind='home')]
    q=run(26,dense)['geometry']
    assert not q['exact'] and q['skipped']==1 and q['eliminated']==0 and q['refinedSum']==q['coarseSum']
    return dict(totals,corner_cases=corner,fallback=True)

def report(rows,**opts):
    q=run(26,rows,keep=['audit','reports'],**opts)
    v=q['audit'];g=v['geometry'];A=q['reports'][-1]
    obs=A['rows']if A['title']=='Shared location'else []
    assert all(0<=w<=l<=m<=u<=t for a,b,l,m,u,w,t in obs)
    assert sum(row[4]for row in obs)==g['refinedSum']
    assert sum(row[6]for row in obs)==g['coarseSum']
    before=[z['regret']for z in g['byCentre']]
    after=[z['regret']for z in g['lists']]
    assert all(x>=y for x,y in zip(before,after)) and sorted(after,reverse=True)==after
    return dict(pairs=v['candidates'],possible=g['possiblePairs'],cells=g['assessed'],initial=g['cellPairs'],excluded=g['eliminated'],raised=g['lowerAdded'],
                exact=g['exact'],skipped=g['skipped'],sum_initial=g['coarseSum'],sum_refined=g['refinedSum'],centre_top=v['pairLoss'],
                centre_regret=before,minimax_regret=after,first_better=before[0]>0 and 10*after[0]<=9*before[0])
def cities():
    folder=ROOT/'research/data';files=sorted(folder.glob('area-[0-9]*.csv'))
    if len(files)!=16:raise ValueError('This benchmark needs all 16 prepared areas from the complete source release')
    group=[]
    for r,m in [(2,0),(1,0),(3,0),(2,100)]:
        results=[]
        for path in files:
            with path.open(encoding='utf-8-sig')as f:
                rows=[dict(v,kind='site'if v['kind']=='pitch'else 'home')for v in csv.DictReader(f)if v['kind']in('pitch','home')]
            if len([v for v in rows if v['kind']=='site'])<2:continue
            rec=report(rows,radius=r,cluster=m,error=.71)
            results.append(dict(code=int(path.stem.split('-')[1]),city=rows[0]['city'],**rec))
        totals={k:sum(v[k]for v in results)for k in ('initial','excluded','raised','pairs','possible','sum_initial','sum_refined','skipped','first_better')}
        print(r,m,len(results),totals,flush=True)
        group.append(dict(radius=r,cluster=m,n=len(results),totals=totals,passed=totals['first_better']>=3,details=results))
    return group
if __name__=='__main__':
    digest=hashlib.sha256((ROOT/'tests/geometry26-design.md').read_bytes().replace(b'\r\n',b'\n')).hexdigest()
    d=dict(plan_sha256=digest,exact=tests())
    print(d,flush=True)
    if '--local'not in sys.argv:
        d['main']=report((ROOT/'examples/26.csv').read_text(encoding='utf-8'))
        d['cities']=cities()
        output('geometry26',d)
