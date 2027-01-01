"""Enumerate affine bounds for the 3-bit majority and the shifted moment box.
Only standard library rational arithmetic. The output is stored in src/methods/36.js.
"""
from pathlib import Path
from fractions import Fraction as F
import itertools as it,json,sys
def solve(A):
    a=[[F(x)for x in r]for r in A]
    for j in range(len(a)):
        i=next((k for k in range(j,len(a))if a[k][j]),None)
        if i is None:return
        a[i],a[j]=a[j],a[i]
        h=a[j][j]
        a[j]=[x/h for x in a[j]]
        for k,r in enumerate(a):
            if k!=j and r[j]:a[k]=[x-r[j]*y for x,y in zip(r,a[j])]
    # Multiple right hand sides: target in column n followed by an identity.
    return list(zip(*(r[len(a):]for r in a)))
def generate():
    X=[(1,x,y,z,x*y,y*z,z*x) for x,y,z in it.product([0,1],repeat=3)]
    y=[int(sum(r[1:4])>=2)for r in X]
    result={k:set()for k in ('lower','upper','feasible')}
    for k in range(7):
        for s in it.combinations(range(1,7),k):
            b=(0,)+s
            for ids in it.combinations(range(8),k+1):
                ans=solve([[X[i][j]for j in b]+[y[i]]+[int(i==j)for j in ids] for i in ids])
                if ans is None:continue
                for pos,v in enumerate(ans):
                    c=tuple(v[b.index(j)]if j in b else 0 for j in range(7))
                    diff=[sum(t*w for t,w in zip(x,c))-(0 if pos else m)for x,m in zip(X,y)]
                    if not pos:
                        if max(diff)<=0:result['lower'].add(c)
                        if min(diff)>=0:result['upper'].add(c)
                    elif min(diff)>=0 and min(c)<0:
                        # Scale positive multiples to an identical primitive vector.
                        scale=min(abs(t)for t in c if t)
                        result['feasible'].add(tuple(t/scale for t in c))
    return {k:[[float(t)if int(t)!=t else int(t)for t in r]for r in sorted(v)]for k,v in result.items()}
if __name__=='__main__':
    planes=generate()
    for k,v in planes.items():print(k,len(v),sorted({i for r in v for i in r}))
    payload=json.dumps(planes,separators=(',',':'))
    base=Path(__file__).resolve().parents[1]
    if '--draft' in sys.argv:
        out=base/'_work/planes36.json'
        out.parent.mkdir(exist_ok=True)
        out.write_text(payload,encoding='utf-8')
    else:
        text=(base/'src/methods/36.js').read_text('utf8')
        assert 'const planes36='+payload+';' in text
        print('Reproduced exact supporting planes in 36.js.')
