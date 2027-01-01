"""Stress-check the visible diagnostics independently of flag calculation."""
from interval40 import *
def diagnostics():
    rows=[]
    for noise in (40,70):
        for mode in ('iid','correlated','calibration'):
            for width in (0,8):
                out=[]
                for i in range(80):
                    data,truth=sample(951500+i,width,180 if width else 0,noise,mode)
                    a=run(40,data,external=True,episodes=1)
                    out.append([a['offsets']>0,a['dependent'],a['association']])
                q=dict(noise=noise,mode=mode,width=width,n=len(out),offset=sum(r[0]for r in out),dependent=sum(r[1]for r in out),assoc=st.mean(r[2]for r in out))
                print(q,flush=True)
                rows.append(q)
    output('clock40',rows)
if __name__=='__main__':diagnostics()
