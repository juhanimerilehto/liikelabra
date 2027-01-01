"""Verify the single-area reduction and a multicell counterexample in docs/proofs.md."""
from bridge import run,output
import itertools as it,math,random,json
from statistics import mean
def gap(a,b,c):
    lo=max(0,a+b-100);hi=min(a,b)
    clamp=lambda x:max(lo,min(x,hi))
    return abs(clamp((a+b+c-100)/2)-clamp((a+b-c)/2))
def closed(a,b,c):
    A,B,C=[abs(x-50)for x in (a,b,c)]
    return max(0,min(C,50-max(A,B),(50-A-B+C)/2))
def table(x):
    return [dict(area=str(j),below_hour=a,short_sleep=b,lonely=c)for j,(a,b,c) in enumerate(x)]
def solve(x,err):
    g=[[gap(row[(i+1)%3],row[(i+2)%3],row[i])for i in range(3)]for row in x]
    free=[[50-max(abs(row[(i+1)%3]-50),abs(row[(i+2)%3]-50))for i in range(3)]for row in x]
    gain=[mean(max(0,x-2*err)for x in col)for col in zip(*g)]
    easy=[mean(z)for z in zip(*free)]
    return gain,easy
if __name__=='__main__':
    tested=0;single=0;bench=0;ties=0;examples=[]
    for margins in it.product(range(0,101,5),repeat=3):
        m=[abs(z-50)for z in margins];values=[]
        for i in range(3):
            seq=margins[(i+1)%3],margins[(i+2)%3],margins[i]
            exact=gap(*seq);assert exact==closed(*seq)
            values.append(exact);tested+=1
        assert all(values[i]==max(values) for i in range(3) if m[i]==max(m))
        for err in (0,.5,1,5,10,25):
            p,e=solve([margins],err)
            assert any(p[i]==max(p)for i in range(3)if e[i]==max(e))
            if not all(p[i]==max(p) for i in range(3) if e[i]==max(e)):
                assert e.count(max(e))>1
                ties+=1
                if len(examples)<1:examples.append([margins,err,p,e])
            single+=1
    # Search for a small strict counterexample, not an estimate of frequency.
    rng=random.Random(31036);cases=[]
    for trial in range(20000):
        x=[rng.choices(range(5,100,5),k=3) for _ in range(2)]
        gain,alt=solve(x,1)
        if alt.count(max(alt))!=1 or gain.count(max(gain))!=1:continue
        choice=gain.index(max(gain));other=alt.index(max(alt))
        if choice!=other:
            cases.append((gain[choice]-gain[other],x,gain,alt))
    gapdiff,x,gain,alt=max(cases)
    info=run(36,table(x),rounding=1)
    assert abs(info['avgWidth']-info['best']-max(gain))<1e-8
    for j in range(120):
        sample=[[rng.random()*100 for k in range(3)]for i in range(rng.randint(1,8))]
        err=rng.randrange(51)/2
        q=run(36,table(sample),rounding=err)
        g,_=solve(sample,err)
        for k,value in enumerate(q['widths']):
            assert abs(q['avgWidth']-value-g[k])<1e-7
            bench+=1
    results=dict(identities=tested,choices=single,simple_ambiguous=ties,one_tie=examples,product_comparisons=bench,margins=x,guaranteed_reductions=gain,frechet_widths=alt,difference=gapdiff,actual_widths=info['widths'])
    print(results)
    output('product-identity',results)
