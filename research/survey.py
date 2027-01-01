"""Anonymous aggregate validation table from the 2023 public US national YRBS.
Only four columns are counted in memory. No individual records are written.
No survey inference, no weights. See CDC guide, pp. 49, 51, 103–104.
"""
import requests,collections as co,hashlib,itertools as it,datetime as dt
from prepare import write,meta
url='https://www.cdc.gov/yrbs/files/2023/XXH2023_YRBS_Data.dat'
def main():
    c=co.Counter();raw=co.Counter();valid=0;total=0
    with requests.get(url,timeout=60)as resp:
        resp.raise_for_status()
        sha=hashlib.sha256(resp.content).hexdigest()
        for row in resp.content.decode('ascii').splitlines():
            if not row.strip():continue
            total+=1
            g=row[18]
            # QNPA7DAY, QN85 and QN78. An absent indicator is never a negative.
            xyz=row[376]+row[261]+row[254]
            for j,x in enumerate(xyz):raw[j,x]+=1
            if g not in '1234' or any(x not in '12'for x in xyz):continue
            c[int(g)+8,tuple(int(x=='2') for x in xyz)]+=1
            valid+=1
    assert total==20103 and raw[1,'1']==4006 and raw[2,'1']==6697
    z=[(g,*t,c[g,t])for g in range(9,13)for t in it.product([0,1],repeat=3)]
    assert min(r[-1]for r in z)>10
    write('joint36','grade not_active_daily sleep_under8 no_team count',z)
    meta('joint36',dict(rows=total,same_set=valid,excluded=total-valid,source=url,sha256=sha,aggregation='Unweighted complete responses in grades 9 to 12, 8 cells per grade. No population estimates.'))
    print('Complete group responses',valid,'of',total)
if __name__=='__main__':main()
