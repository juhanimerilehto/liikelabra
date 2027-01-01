"""Public recreation-centre daily totals: no facility-user records."""
from acquire import save,D,ROOT
from collections import defaultdict,Counter
from urllib.parse import urlencode
from datetime import datetime,timezone
from pathlib import Path
import json,csv
SERVER='https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Recreation_WebMercator/MapServer/16/query'
def download():
    all=[]
    for i in range(0,11000,1000):
        q={'where':'1=1','outFields':'DATE_,SITE,ATTENDANCE,FISCAL_YEAR','returnGeometry':'false','resultRecordCount':1000,'resultOffset':i,'orderByFields':'OBJECTID ASC','f':'json'}
        f=save(f'dc{i//1000:02}.json',SERVER+'?'+urlencode(q),limit=3000000)
        data=json.loads(f.read_bytes())
        assert 'features'in data and data['features']
        all.extend(r['attributes']for r in data['features'])
        if not data.get('exceededTransferLimit'):break
    return all
def inspect(values):
    series=defaultdict(list)
    for x in values:
        date=datetime.fromtimestamp(x['DATE_']/1000,tz=timezone.utc)
        series[x['SITE']].append((date.date(),x['ATTENDANCE']))
    print('records',len(values),'sites',len(series),'start',min(d for k,v in series.items()for d,z in v),'end',max(d for k,v in series.items()for d,z in v))
    for k,v in sorted(series.items())[:6]:
        v.sort(key=lambda r:r[0])
        print(k,len(v),len(set(d for d,t in v)),v[0],v[-1],sum(t==0 for d,t in v),sum(t is None for d,t in v),Counter(d.weekday()for d,t in v),flush=True)
    return series
def prepare(series):
    folder=ROOT/'research/data'
    output=folder/'washington25.csv'
    with output.open('w',encoding='utf8',newline='')as f:
        w=csv.writer(f,lineterminator='\n');w.writerow(['site','day','open','visits'])
        selection=Counter()
        for title,days in sorted(series.items()):
            v=[(d,x)for d,x in days if str(d)>='2019-10-01']
            if len(v)!=92 or len({d for d,x in v})!=92:
                selection['duplicate_or_missing_date']+=1
                continue
            if sum(bool(x)for d,x in v[:30])<10:
                selection['limited_start']+=1
                continue
            if sum(x is not None for d,x in v)<23:
                selection['too_short']+=1
                continue
            selection['included']+=1
            w.writerows((title,d,'','')if x is None else (title,d,1,int(x))for d,x in v)
    print(selection)
    (folder/'washington25.json').write_text(json.dumps(selection,indent=2)+'\n',encoding='utf8')
if __name__=='__main__':prepare(inspect(download()))
