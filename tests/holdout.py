"""Apply the protocol in holdout-design.md. All example files are included."""
from bridge import run,ROOT,output
from collections import Counter
import csv,math,random,statistics as st
def geo(h,k):
    return math.hypot(float(h['x'])-float(k['x']),float(h['y'])-float(k['y']))<=2
def study(code):
    with open(ROOT/f'tests/other/city{code}.csv',encoding='utf8') as f:raw=list(csv.DictReader(f))
    sites=[r for r in raw if r['kind']=='site']
    known={r['id']:r for r in sites if r['free']!='unknown'}
    n=len(known);homes=[r for r in raw if r['kind']=='home']
    detail={'sites':len(sites),'reported':n,'free':sum(r['free']=='yes' for r in known.values()),'cells':len(homes)}
    if n<8:return dict(detail,status='missing')
    ids=sorted(known)
    neighbours=[({k for k in ids if geo(h,known[k])},int(h['people'])) for h in homes]
    free={k for k in ids if known[k]['free']=='yes'}
    rng=random.Random(31000+code)
    data=[]
    for trial in range(200):
        mask=set(rng.sample(ids,max(4,math.ceil(n/3))))
        a=homes+[dict(known[k],free='unknown') if k in mask else known[k] for k in ids]
        q=run(29,a)
        open_sets=[(S&mask,count) for S,count in neighbours if S&mask and not (S&free)-mask]
        assert sum(count for S,count in open_sets)==q['ambiguous']
        totals=Counter()
        for S,count in open_sets:
            for k in S:totals[k]+=count
        reach=sorted(mask,key=lambda x:(-totals[x],x))[:2]
        def resolve(checked):
            checked=set(checked)
            return sum(p for S,p in open_sets if (S&checked&free or S<=checked))
        adaptive=resolve([q['first'],q['ifFree'] if q['first'] in free else q['ifPaid']])
        static=resolve(q['fixedBest']['sites'])
        assert q['guarantee']==q['fixedBest']['guarantee']
        data.append(dict(ambiguous=q['ambiguous'],adaptive=adaptive,fixed=static,reach=resolve(reach),minimum=q['guarantee'],
                         violation=adaptive<q['guarantee'],changed=adaptive!=static,
                         advantage=adaptive>static,disadvantage=adaptive<static))
    means={k:st.mean(item[k] for item in data) for k in ('ambiguous','adaptive','fixed','reach','minimum')}
    reference=max(means['fixed'],means['reach'])
    avg_gain=means['adaptive']/reference-1 if reference else None
    return dict(detail,status='tested',reps=len(data),means=means,gain=avg_gain,
                violations=sum(x['violation'] for x in data),changed=sum(x['changed'] for x in data),
                wins=sum(x['advantage'] for x in data),losses=sum(x['disadvantage'] for x in data),
                success=avg_gain is not None and avg_gain>=.1-1e-8)
if __name__=='__main__':
    result={}
    for code,city in [(91,'Helsinki'),(837,'Tampere'),(853,'Turku'),(564,'Oulu'),(297,'Kuopio')]:
        result[city]=study(code)
        print(city,result[city],flush=True)
    tested=[r for r in result.values() if r['status']=='tested']
    output('holdout',dict(cities=result,runs=sum(r['reps'] for r in tested),passed=sum(r['success'] for r in tested),
       violations=sum(r['violations'] for r in tested),proceed=sum(r['success'] for r in tested)>=3 and not any(r['violations'] for r in tested)))
