"""Recreate only course aggregates from the two XML files in the cited O-Splits repository."""
from pathlib import Path
import math,statistics as st,xml.etree.ElementTree as ET,json,hashlib
from acquire import ROOT,D
def build(path):
    ref=json.loads((ROOT/'research/data/profiles39.json').read_text('utf8'))
    result=[]
    for event in ('middle','long'):
        f=path/f'results_2025_woc{event}_1.xml'
        data=f.read_bytes()
        sha=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
        assert sha==next(x['sha'] for x in ref if x['name'].startswith(event))
        for group in ET.fromstring(data).findall('EventClass'):
            entrants=group.findall('Competitor')
            if not entrants:continue
            def circuit(z):return [s.text for s in z.findall('SplitTimes/Control/CCode')]
            codes=circuit(entrants[0])
            rows=[]
            for competitor in entrants:
                if competitor.findtext('Status') or circuit(competitor)!=codes:continue
                time=[0]+[int(s.text)for s in competitor.findall('SplitTimes/Control/CTSecs')]+[int(competitor.findtext('TSecs'))]
                legs=[v-u for u,v in zip(time,time[1:])]
                if len(legs)==len(codes)+1 and min(legs)>0:rows.append(legs)
            med=list(map(st.median,zip(*rows)))
            paces=[st.median(v/m for v,m in zip(t,med))for t in rows]
            mad=[round(st.median(abs(t[j]/p-x)for t,p in zip(rows,paces)),4)for j,x in enumerate(med)]
            result.append(dict(name=event+'-'+group.findtext('ClassName'),source='https://github.com/Mariana2000/O-Splits/blob/main/'+f.name,sha=sha,entrants=len(entrants),complete=len(rows),medians=med,mad=mad))
    assert result==ref
    return result
if __name__=='__main__':print('Verified',len(build(D)),'aggregate profiles. No person rows are exported.')
