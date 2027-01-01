from pathlib import Path
import sys,json
ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'src'),str(ROOT/'_work/vendor')]
from prepare_data import read,save,src
from pyproj import Transformer
project=Transformer.from_crs(4326,3067,always_xy=True).transform
def build(folder):
    for city in [91,837,853,564,297]:
        lines=[]
        for f in read('extra-grid-'+str(city))['features']:
            q=f['properties']
            assert int(q['kunta'])==city
            if q['vaesto']<=0:continue
            x,y=f['geometry']['coordinates']
            lines.append([q['grd_id'],x/1000,y/1000,q['vaesto'],'home',''])
        for file in sorted(src.glob(f'extra-lipas-{city}-*.json')):
            for v in read(file.stem)['items']:
                assert v['type']['type-code']==1340 and v['status']=='active'
                assert v['location']['city']['city-code']==city
                ft=v['location']['geometries']['features']
                if not ft or ft[0]['geometry']['type']!='Point':continue
                label={True:'yes',False:'no',None:'unknown'}[v.get('properties',{}).get('free-use?')]
                x,y=project(*ft[0]['geometry']['coordinates'])
                lines.append(['L'+str(v['lipas-id']),round(x/1000,4),round(y/1000,4),0,'site',label])
        assert len(set(r[0] for r in lines))==len(lines)
        save(29,'id x y people kind free',sorted(lines),path=folder/f'city{city}.csv')

if __name__=='__main__':build(ROOT/'tests/other')
