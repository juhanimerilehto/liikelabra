"""Reproduce the empirical quantiles used as noise. No original subject IDs exported."""
from pathlib import Path
import math,csv,hashlib,requests,io
from acquire import ROOT
url='https://raw.githubusercontent.com/rasmusab/bayes_timing/master/tapping_data_baath_madison_2012.csv'
oid='d0a0b2966eb057cbb6b3f971b2e22c85b9cfd527'
def verify(raw):
    assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==oid
    a=list(csv.DictReader(io.StringIO(raw.decode('utf8'))))
    out=[['interval_ms','quantile','value_ms','n']]
    for k in (600,1200,1800,2400,3000):
        v=sorted(int(r['asynch'])for r in a if int(r['isi'])==k)
        out.extend([k,i,v[math.floor((len(v)-1)*i/100)],len(v)]for i in range(101))
    data='\n'.join(','.join(map(str,v))for v in out)+'\n'
    assert data==(ROOT/'research/data/tapping40.csv').read_text('utf8')
    print('Checked 101 quantiles at five tempos.')
if __name__=='__main__':
    response=requests.get(url,timeout=35);response.raise_for_status()
    verify(response.content)
