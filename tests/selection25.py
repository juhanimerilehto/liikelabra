"""Independent seeds test a conservative gap selection option."""
from bridge import run,rows,output
import random,datetime as dt,math,statistics as st,collections as co
def attendance(seed,mode):
    rng=random.Random(seed);a=[];since=0;previous=.6
    for i in range(480):
        d=dt.date(2022,1,1)+dt.timedelta(days=i)
        members=40 if mode!='members'else 20+((i//80)%3)*25
        session=int(d.weekday()in[0,2,4,5]and rng.random()<.79 and not 150<=i%365<168)
        visits=0
        if session:
            q=.60+.16*(previous-.6)+.06*(d.weekday()==4)
            if mode=='seasonal':q+=.2*math.cos(2*math.pi*i/365)
            if mode=='holidays':q-=.26*(145<=i%365<181 or 346<=i%365 or i%365<18)
            q+=(-.24 if mode in ('gap','members') else .24 if mode=='reverse' else -.09 if mode=='weak' else 0)*min(1,since/5)
            visits=sum(rng.random()<q for k in range(members))
            previous=visits/members;since=0
        else:since+=1
        a.append((str(d),session,members,visits))
    return rows('day open members visits',a)
def choose(z,m):
    return 'gap'if z['gain']>m*z['blockError']+1e-10 else 'weekday'if z['validation'][1]<=z['validation'][2]else 'noGap'
def fit():
    cases=['gap','none','reverse','members','seasonal']
    vote={m:0 for m in (0,.5,1,1.5,2)}
    for mode in cases:
        for i in range(40):
            z=run(25,attendance(850250+i,mode))
            for margin in vote:
                vote[margin]+=int((choose(z,margin)=='gap')==(mode in ('gap','members','reverse')))
    return vote,max(vote,key=vote.get)
def test(margin,mode,n):
    out=[]
    for i in range(n):
        d=attendance(950250+i,mode)
        b=run(25,d);v=run(25,d,margin=margin)
        assert v['chosen']==choose(b,margin)
        assert all(abs(v[key]-b[key])<1e-10 for key in ('baseline','mae','noGap','gain','blockError'))
        out.append((b,v))
    def info(c):
        return dict(n=len(out),gap=sum(r[c]['chosen']=='gap'for r in out),mae=st.mean(r[c]['selected']for r in out),coverage=st.mean(r[c]['coverage'] for r in out),counts=dict(co.Counter(r[c]['chosen']for r in out)))
    base,alt=info(0),info(1)
    return dict(base=base,alt=alt,delta=alt['mae']-base['mae'])
if __name__=='__main__':
    vote,m=fit()
    print('margin',m,vote,flush=True)
    t={}
    for mode in ['gap','none','reverse','members','seasonal','weak','holidays']:
        t[mode]=test(m,mode,60 if mode in ['weak','holidays']else 120)
        print(mode,t[mode]['base']['gap'],t[mode]['alt']['gap'],t[mode]['delta'],flush=True)
    ok=t['gap']['alt']['gap']>=96 and t['none']['alt']['gap']<=12 and max(x['delta']for x in t.values())<=.25
    output('selection25',dict(training=vote,margin=m,tests=t,passed=ok))
    print('passed',ok)
