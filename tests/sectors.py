"""Independent geometric certificates for the optional Lajilenkki subarea check."""
from bridge import run,ROOT,output
import csv,math,numpy as np
from scipy.spatial.distance import cdist

def verify(data):
    homes=[r for r in data if r['kind']=='home']
    a=[r for r in data if r['kind']=='swim']
    b=[r for r in data if r['kind']=='gym']
    pos=lambda q:np.asarray([float(q['x']),float(q['y'])])
    sites={r['id']:pos(r) for r in a+b}
    X=np.stack([pos(r) for r in a])
    Y=np.stack([pos(r) for r in b])
    between=cdist(X,Y)
    r=run(28,data,keep=['audit','table','certificates'],sectors=1)
    prior=run(28,data,keep=['audit','table'])
    base=prior['audit'];cur=r['audit'];cert=r['certificates']
    count=cert['sides'];rho=cert['outerRadius']
    assert count==24 and rho*math.cos(math.pi/count)>=.71
    assert cur['maybe']==base['maybe'] and cur['certain']>=base['certain']
    assert cur['mid']==base['mid'] and cur['mid']>=cur['certain']
    assert cur['certain']==base['certain']+cur['fixedExtra']+cur['switchExtra']
    proof={p['id']:p for p in cert['proofs']}
    priorlabels={row[0]:row[11] for row in prior['table']['rows']}
    labels={row[0]:row[11] for row in r['table']['rows']}
    assert set(proof)=={k for k in labels if labels[k]!=priorlabels[k]}
    assert len(proof)==len(cert['proofs'])
    theta=np.arange(count)*math.tau/count
    polygon=rho*np.column_stack([np.cos(theta),np.sin(theta)])
    random=np.random.default_rng(6253)
    examined=0;worst=0;max_fixed=0;random_scenarios=0;forced=0;weight=0
    for home in homes:
        if home['id'] not in proof:continue
        point=pos(home)
        rec=proof[home['id']]
        def check(pair,x):
            nonlocal examined,worst
            s,t=map(sites.__getitem__,pair)
            assert pair[0] in {item['id'] for item in a}
            assert pair[1] in {item['id'] for item in b}
            z=np.linalg.norm(x-s,axis=1)+np.linalg.norm(s-t)+np.linalg.norm(x-t,axis=1)
            assert z.max()<=6+1e-10
            worst=max(worst,z.max());examined+=len(x)
        if 'constant' in rec:check(rec['constant'],polygon+point)
        else:
            assert len(rec['inner'])==len(rec['outer'])==count
            for i in range(count):
                v=polygon[[i,(i+1)%count]]
                check(rec['inner'][i],np.vstack([np.zeros((1,2)),v/2])+point)
                check(rec['outer'][i],np.vstack([v/2,v])+point)
        rad=.71*np.r_[np.ones(256),np.sqrt(random.random(256))]
        ang=np.r_[(np.arange(256)+.314)*math.tau/256,math.tau*random.random(256)]
        probes=point+rad[:,None]*np.column_stack([np.cos(ang),np.sin(ang)])
        length=cdist(probes,X)[:,:,None]+between[None,:,:]+cdist(probes,Y)[:,None,:]
        assert length.min(axis=(1,2)).max()<6+1e-9
        # If every possible pair fails at a sampled point, a universal pair is impossible.
        # This is a finite counterexample for each pair, not a random lower-bound estimate.
        fixed=length.max(axis=0).min()
        if 'constant' in rec:assert fixed<6+1e-9
        if fixed>6+1e-8:
            forced+=1;weight+=int(home['people'])
        max_fixed=max(fixed,max_fixed);random_scenarios+=len(probes)
    old=base['maybe']-base['certain'];new=cur['maybe']-cur['certain']
    return dict(cells=len(homes),population=base['pop'],oldCertain=base['certain'],newCertain=cur['certain'],
                maybe=cur['maybe'],oldGap=old,newGap=new,relativeReduction=1-new/old if old else 0,
                extraFixed=cur['fixedExtra'],extraSeveral=cur['switchExtra'],newCells=len(proof),
                certifiedVertices=examined,worstWitnessKm=worst,probedLocations=random_scenarios,
                largestSinglePairLowerBoundKm=max_fixed,provenSwitchCells=forced,provenSwitchPeople=weight)

def study():
    result={}
    for city,path in [('Jyväskylä','examples/28.csv'),('Tampere','tests/other/check27-28-837.csv'),('Turku','tests/other/check27-28-853.csv')]:
        with open(ROOT/path,encoding='utf8') as f:data=[r for r in csv.DictReader(f) if r['kind']!='site']
        r=verify(data)
        print(city,r)
        result[city]=r
    return result
if __name__=='__main__':output('sectors',study())
