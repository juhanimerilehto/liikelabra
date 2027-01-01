"""Download public sources for the 1.0 experiments. Does not run in the product."""
from pathlib import Path
import requests,json,time,hashlib,sys,re
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'_work/inputs'
CITIES={49:'Espoo',92:'Vantaa',398:'Lahti',609:'Pori',286:'Kouvola',167:'Joensuu',405:'Lappeenranta',109:'Hämeenlinna',905:'Vaasa',285:'Kotka',491:'Mikkeli',858:'Tuusula',186:'Järvenpää',245:'Kerava',753:'Sipoo',980:'Ylöjärvi'}
BASE='https://www.nic.funet.fi/index/geodata/vayla/digiroad/2025/'
def save(name,url,chunk=0,limit=300_000_000):
    D.mkdir(parents=True,exist_ok=True)
    file=D/name
    meta=D/(name+'.source')
    if file.exists() and meta.exists():
        rec=json.loads(meta.read_text('utf-8'))
        assert rec['url']==url and rec['sha256']==hashlib.sha256(file.read_bytes()).hexdigest()
        return file
    pos=0
    size=None
    tag=None
    tmp=D/(name+'.part')
    with tmp.open('wb') as out:
        while size is None or pos<size:
            headers={'Accept-Encoding':'identity','User-Agent':'Liikelabra/1.0 open-data research'}
            end=min(pos+chunk-1,(size or limit)-1)
            if chunk:
                headers['Range']=f'bytes={pos}-{end}'
            for step in range(4):
                try:
                    with requests.get(url,headers=headers,stream=True,timeout=60) as r:
                        r.raise_for_status()
                        if r.status_code==206:
                            a,b,n=map(int,re.fullmatch(r'bytes (\d+)-(\d+)/(\d+)',r.headers['Content-Range']).groups())
                            if pos!=a or b>end or n>limit or (size and n!=size):raise ValueError('bad range')
                            size=n
                            expect=b-a+1
                        elif r.status_code==200 and pos==0:
                            expect=int(r.headers.get('Content-Length',0))
                            if expect>limit:raise ValueError('response too large')
                        else: raise ValueError('unsupported response')
                        if tag and r.headers.get('ETag')!=tag:raise ValueError('etag changed')
                        tag=r.headers.get('ETag')
                        part=r.content
                        if expect and len(part)!=expect or not len(part):raise ValueError('bad size')
                        if not size:size=len(part)
                        if size>limit:raise ValueError('response too large')
                        out.write(part)
                        pos+=len(part)
                        break
                except requests.RequestException as e:
                    if step==3 or getattr(e.response,'status_code',0)==404:raise
                    time.sleep(2**step)
            if pos<size:time.sleep(.12)
    assert tmp.stat().st_size==size
    if name.endswith('.json'):json.loads(tmp.read_bytes())
    if name.endswith('.zip'):assert tmp.open('rb').read(2)==b'PK'
    if name.startswith('hsl-'):assert b'Departure' in tmp.open('rb').read(190)
    tmp.replace(file)
    rec={'url':url,'retrieved':time.strftime('%Y-%m-%d'),'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'bytes':size,'etag':tag}
    meta.write_text(json.dumps(rec,ensure_ascii=False),encoding='utf-8')
    print(name,size,flush=True)
    return file
def citydata():
    for k in CITIES:
        try:
            file=save(f'grid-{k}.json','https://geo.stat.fi/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=vaestoruutu:vaki2025_1km_kp&srsName=EPSG:3067&outputFormat=application/json&CQL_FILTER=kunta%3D%27'+str(k).zfill(3)+'%27')
            assert json.loads(file.read_bytes())['features']
            for page in range(1,30):
                file=save(f'lipas-{k}-{page}.json',f'https://api.lipas.fi/v2/sports-sites?city-codes={k}&page={page}&page-size=100&statuses=active&type-codes=1340&type-codes=2150&type-codes=1130&type-codes=3220&type-codes=3230')
                obj=json.loads(file.read_bytes())
                if page>=obj['pagination']['total-pages']:break
                time.sleep(.28)
        except Exception as e:print(k,'error',str(e)[:165])
def hsl():
    for j in (4,5,6,7,8):
        save(f'hsl-2022-0{j}.csv',f'https://dev.hsl.fi/citybikes/od-trips-2022/2022-0{j}.csv',4*1024**2)
if __name__=='__main__':
    if 'cities' in sys.argv:citydata()
    if 'hsl' in sys.argv:hsl()
