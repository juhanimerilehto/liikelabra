"""Independent exact check of the conditional decision swaps problem."""
import csv,itertools as it,math,random,json,hashlib,sys
from fractions import Fraction as F
from bridge import run,ROOT,rows,output
KEY='stream early_n early_yes late_n late_yes'
def use(a,budget):
    w=run(22,a,budget=budget)['swaps']
    return w
def common(a,b):
    e,u,l,v=[[r[k]for r in a] for k in KEY.split()[1:]]
    p,q=[F(n,sum(e))for n in e],[F(n,sum(l))for n in l]
    dist=sum(abs(x-y)for x,y in zip(p,q))/2
    radius=min(F(1,2),F(b,100)/dist) if dist else F(1,2)
    mid=F(1,2)
    t=[mid-radius,mid,mid+radius]
    weights=[[(1-z)*x+z*y for x,y in zip(p,q)]for z in t]
    def vals(u1,v1):
        d=[F(j,n)-F(i,m) for i,j,m,n in zip(u1,v1,e,l)]
        return [100*sum(x*y for x,y in zip(w,d))for w in weights]
    return e,u,l,v,t,vals
def candidates(x,y):
    # All label counts that obey the observed yearly count and all stratum sizes.
    out=[]
    for z in it.product(*(range(v+1)for v in x)):
        if sum(z)!=sum(y):continue
        out.append((z,sum(max(0,i-j)for i,j in zip(z,y))))
    return out
def scores(v,sgn):
    l,c,r=[x*sgn for x in v]
    return [min(l,r),c,max(l,r)]
def validate(a,b,enumerate_all):
    e,u,l,v,t,vals=common(a,b)
    actual=use(a,b)
    init=vals(u,v)
    direction=(init[1]>0)-(init[1]<0)
    assert direction==actual['direction']
    for x,y in zip(actual['interval'],[t[0],t[2]]):assert abs(x-100*float(y))<1e-10
    for x,y in zip(init,actual['initial']):assert abs(float(x)-y)<1e-10
    if not direction:
        assert actual['plans']==[]
        return 0,None
    methods=[(k,d)for k in range(3)for d in [False,True]]
    gold=[math.inf]*6;checked=0
    if enumerate_all:
       for (a0,u0),(a1,v0) in it.product(candidates(e,u),candidates(l,v)):
          comp=scores(vals(a0,a1),direction);checked+=1
          for j,(k,strict)in enumerate(methods):
             if(comp[k]<0 if strict else comp[k]<=0):gold[j]=min(gold[j],u0+v0)
    found=[]
    assert len(actual['plans'])==len(methods)
    for j,obj in enumerate(actual['plans']):
        k,strict=methods[j];assert (obj['kind'],obj['strict'])==(k,strict)
        count=obj['count'];found.append(count)
        if enumerate_all:
            assert count==(gold[j] if math.isfinite(gold[j])else None),(j,a,b,actual,gold)
        if count is None:continue
        w={n:(z1,z2) for n,z1,z2 in obj['changed']}
        assert len(w)==len(obj['changed']) and set(w)<={r['stream']for r in a}
        p,q=zip(*(w.get(r['stream'],(r['early_yes'],r['late_yes']))for r in a))
        assert sum(p)==sum(u) and sum(q)==sum(v)
        assert all(isinstance(z,int)and 0<=z<=zmax for z,zmax in zip(p+q,e+l))
        cost=lambda x,y:sum(abs(r-s)for r,s in zip(x,y))//2
        assert cost(p,u)==obj['early'] and cost(q,v)==obj['late']
        assert obj['early']+obj['late']==count
        values=vals(p,q);cmp=scores(values,direction)[k]
        assert cmp<0 if strict else cmp<=0
        assert max(abs(p-float(t))for p,t in zip(obj['values'],values))<1e-10
    assert all((found[0]if found[0]!=None else math.inf)<= (x if x!=None else math.inf)for x in found)
    return checked,found
def verify():
    rng=random.Random(3102208)
    total=0;ties=0;zero=0;flat=0;one=0;both=0;strict_diff=0;strong=0;processed=0
    for m in range(550):
        n=2+m%3
        a=[]
        for i in range(n):
            x=rng.randint(1,4);y=x if m%8==0 else rng.randint(1,4)
            r=rng.randint(0,x);q=r if m%16==0 else rng.randint(0,y)
            a.append([str(i),x,r,y,q])
        zero+=any(not r[2]or not r[4]for r in a)
        flat+=all(r[1]==r[3]for r in a)
        data=rows(KEY,a);b=[0,1,7,10,15,20,50,100][(m//3)%8]
        tested,values=validate(data,b,True);total+=tested
        if values is None:ties+=1;continue
        processed+=1
        one+=values[1]!=None
        both+=values[-1]!=None
        strict_diff+=any(values[k]!=values[k+1]for k in (0,2,4))
        strong+=values[1]!=values[5]
        if m%10==0:
            s=run(22,data,budget=b,protect=0)['swaps']
            assert s==run(22,list(reversed(data)),budget=b,protect=100)['swaps']
    assert processed>=350 and total>5000 and min(zero,flat,one,both,strict_diff,strong)>0
    e=100000000
    base=rows(KEY,[('A',e//2,0,e,e),('B',e,e*3//4,e//2,0)])
    _,large=validate(base,15,False)
    small=rows(KEY,[('A',2,0,4,4),('B',4,3,2,0)])
    reference=validate(small,15,True)[1]
    assert reference==[0,0,1,2,2,2] and large==[0,0,25000000,25000001,40789474,40789474]
    high=rows(KEY,[(str(k),e-7*k,e//2-10*k,90000000+13*k,45000001+k) for k in range(300)])
    _,many=validate(high,1,False)
    return dict(cases=550,compared_non_tied=processed,tie=ties,zero_approvals=zero,same_size=flat,full_tables=total,at_least_one=one,
      every=both,different_rules=strong,strict_different=strict_diff,large=large,large300=many)
def helsinki():
    with (ROOT/'tests/other/check22.csv').open(encoding='utf-8-sig',newline='')as f:
        tbl={(int(r['year']),r['stream']):(int(r['n']),int(r['yes']))for r in csv.DictReader(f)}
    out=[]
    for x,y in it.combinations(range(2023,2026),2):
      for low in (10,1):
        a=rows(KEY,[(s,*tbl[x,s],*tbl[y,s])for t,s in sorted(tbl)if t==x and (y,s)in tbl and min(tbl[x,s][0],tbl[y,s][0])>=low])
        for budget in (0,1,5,15):
            values=validate(a,budget,False)[1]
            alt=use(a,budget)
            out.append(dict(first=x,second=y,minimum=low,budget=budget,streams=len(a),observed=alt['initial'],later_weight=alt['interval'],swaps=values))
    primary=[r for r in out if r['minimum']==10 and r['budget']==15]
    assert len(primary)==3
    return dict(different=sum(r['swaps'][1]!=r['swaps'][5]for r in primary),compared=len(primary),values=out)
if __name__=='__main__':
    check=verify();print('PASS',check)
    if '--local' not in sys.argv:
        H=helsinki()
        info=dict(design=hashlib.sha256((ROOT/'tests/robust-design.md').read_bytes()).hexdigest(),enumeration=check,Helsinki=H)
        for r in H['values']:
            if r['budget']==15:print('Helsinki',r['first'],r['second'],r['minimum'],r['swaps'])
        output('swaps22',info)
