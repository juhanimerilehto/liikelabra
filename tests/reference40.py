"""Blinded reference-pulse tests on the shared timing model."""
from interval40 import sample,run,ROOT,output,performance,add
import copy,itertools,json,random,collections as co,hashlib
OPT=dict(external=1,episodes=1,rho=.7,instrument=70)
def result(data,detail=False):
    if detail:
        z=run(40,data,keep=['table','audit'],**OPT)
        return z['audit']['shared'],[(r[0],r[1],r[6])for r in z['table']['rows']]
    return run(40,data,**OPT)['shared']
def pulse(data,noise,flip=False):
    out=[]
    for row in data:
        cue=row['cue']
        shift=180 if 13<=cue<=17 else 0
        out.append({**row,'observed':row['observed']+shift})
        if noise is not None:
            out[-1]['clock_ms']=(-shift if flip else shift)+noise[cue-1]
    return out
def one(size):
    modes=['none','exact','10','25','50','reverse']
    stat=co.defaultdict(co.Counter);false=co.Counter();number=co.Counter()
    checks=0
    for i in range(120):
        data,truth=sample(1043000+i,size,180,70,'correlated')
        baseline,values=result(data,True)
        rng=random.Random(1044000+i)
        z=[rng.gauss(0,1)for _ in range(36)]
        for label in modes:
            noise=None if label=='none'else [round(v*int(label))for v in z] if label.isdigit()else [0]*36
            corr=pulse(data,noise,label=='reverse')
            if label=='exact':
                alt,actual=result(corr,True)
                assert alt==baseline and actual==values
                checks+=1
            else:alt=result(corr)
            add(stat[label],alt['marked'],truth)
            number[label]+=len(alt['groups'])
            false[label]+=int(any(not any((p,cue)in truth for p in row['ids'] for cue in range(row['start'],row['end']+1)) for row in alt['groups']))
    return dict(size=size,n=120,recovered=checks,by_mode={k:{**performance(stat[k]),'programmes_with_false_interval':false[k],'intervals':number[k]}for k in modes})

def invalid():
    data,_=sample(1043000,0,180,70,'correlated')
    v=pulse(data,[0]*36);w=copy.deepcopy(v)
    for r in v:
        if r['cue']==1:r.pop('clock_ms')
    w[0]['clock_ms']+=1
    for a in (v,w):
        try:result(a)
        except ValueError as exc:assert 'shared clock error'in str(exc)
        else:raise AssertionError
    return 2
if __name__=='__main__':
    digest=hashlib.sha256((ROOT/'tests/reference40-design.md').read_bytes()).hexdigest()
    assert digest=='7f685c33b4c5c79bcefa09f955912a79060cba9af5cac804187f98bcdcf53c2c'
    failures=invalid()
    r=[one(s) for s in (0,8,12)]
    no=r[0]['by_mode']['10']['programmes_with_false_interval']
    y=r[1]['by_mode']
    delta=y['exact']['f1']-y['10']['f1']
    scores=dict(design_sha256=digest,measurement='synthetic common clock +180 ms, 5 cues; independent calibration pulses at each cue',
           omitted_or_conflicting_rejected=failures,groups=r,primary=dict(controls=no,drop=delta,met=no<=6 and delta<=.05))
    for label in r[0]['by_mode']:
        print(label,r[0]['by_mode'][label]['programmes_with_false_interval'],[round(z['by_mode'][label]['f1'],4)for z in r[1:]],flush=True)
    print(scores['primary'])
    output('reference40',scores)
