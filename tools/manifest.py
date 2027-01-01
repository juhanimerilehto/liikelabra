"""Verify the source snapshot and list provenance. Inputs are never copied."""
from pathlib import Path
import sys,hashlib,json
HOME=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(HOME/'src'))
from prepare_data import external_file,src
def digest(file):
    h=hashlib.sha256()
    with file.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()
def raw_registry():
    reg={}
    for name in ['avustukset.xlsx','gridwide.json','types.json','areas.json','thl3725.json','thl4712.json','thl4727.json','thl5477all.json','thl5478all.json','men.csv','women.csv','mgoals.csv']:
        reg[name]=json.loads((src/(name+'.source')).read_text(encoding='utf8'))
    for pat in ['weather*.xml','city*.json','extra-*.json','thl*meta.json','check-*.json','check-*.csv']:
        for file in sorted(src.glob(pat)):
            if file.name.startswith('thl') and 'meta' in file.name and file.stem[3:7] not in ('5477','5478','3725','4712','4727'):continue
            reg[file.name]=json.loads((src/(file.name+'.source')).read_text(encoding='utf8'))
    for k in (4,5,6):
        reg[f'hsl{k}.csv']={'url':f'https://dev.hsl.fi/citybikes/od-trips-2021/2021-0{k}.csv','verified':'2026-12-29'}
    reg['Helsingin_pyorailijamaarat.xlsx']={'url':'https://www.hel.fi/static/avoindata/kymp/Helsingin_pyorailijamaarat.xlsx','verified':'2026-12-29'}
    for n,r in sorted(reg.items()):
        f=external_file(n);h=digest(f)
        if 'sha256' in r:assert h==r['sha256'],n
        if 'repo' in r:
            r['url']='https://raw.githubusercontent.com/'+r['repo']+'/master/'+r['path']
            r['blob_url']='https://api.github.com/repos/'+r['repo']+'/git/blobs/'+r['sha']
        r.update(sha256=h,bytes=f.stat().st_size)
    return reg
def derived():
    return {f.relative_to(HOME).as_posix():dict(sha256=digest(f),bytes=f.stat().st_size) for root,pattern in [('examples','[0-9][0-9].csv'),('tests/other','*.csv'),('tests','truth*.json')] for f in sorted((HOME/root).glob(pattern))}
def prepared_v1():
    pairs=[('examples','*-*.csv'),('research/data','*.csv'),('research/data','*.json'),
           ('research/football','*.txt'),('research/football','*.json'),('src','rank39.json'),
           ('tests/results','ikaviive*.csv'),('tests/results','network28.csv')]
    return {f.relative_to(HOME).as_posix():dict(sha256=digest(f),bytes=f.stat().st_size)
            for root,pattern in pairs for f in sorted((HOME/root).glob(pattern))}
def raw_v1():
    base=HOME/'_work/inputs'
    entries={}
    for meta in sorted(base.glob('*.source')):
        f=meta.with_suffix('')
        doc=json.loads(meta.read_text('utf8'))
        assert doc['sha256']==digest(f) and doc['bytes']==f.stat().st_size,f
        entries[f.name]={k:doc[k]for k in ('url','retrieved','sha256','bytes')if k in doc}
    assert len(entries)==89
    return entries
def product_check():
    dest=HOME/'docs/product-sources.json'
    if '--create-v1' in sys.argv:
        info=dict(snapshot='2026-12-29',sources=raw_v1(),
            separate_provenance={
                'survey':'research/data/joint36.json',
                'earlier_surveys':'research/data/cohorts36.json',
                'league':'research/football/origin.json',
                'splits':'research/data/profiles39.json',
                'tapping':'research/taps.py'},
            derived=prepared_v1())
        dest.write_text(json.dumps(info,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    data=json.loads(dest.read_text(encoding='utf8'))
    checks=prepared_v1()
    assert checks==data['derived'],[k for k in set(checks)|set(data['derived']) if checks.get(k)!=data['derived'].get(k)]
    cases=json.loads((HOME/'src/cases.json').read_text('utf8'))
    assert {r['file']for group in cases.values()for r in group}=={p.name for p in (HOME/'examples').glob('*-*.csv')}
    assert len(cases)==20 and sum(map(len,cases.values()))==27
    print('V1 additional source files',len(data['sources']),'and verified derived files',len(checks))
    if '--raw' in sys.argv:
        for name,details in data['sources'].items():
            f=HOME/'_work/inputs'/name
            assert digest(f)==details['sha256'] and f.stat().st_size==details['bytes'],name
if __name__=='__main__':
    dest=HOME/'docs/sources.json'
    if '--create' in sys.argv:
        sources=raw_registry()
        dest.write_text(json.dumps(dict(snapshot='2026-12-29',sources=sources,derived=derived()),indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    data=json.loads(dest.read_text(encoding='utf8'))
    assert derived()==data['derived'],'Derived examples do not match the recorded snapshot'
    print('Snapshot',data['snapshot'],len(data['sources']),'source files,',len(data['derived']),'prepared files verified')
    product_check()
    if '--raw' in sys.argv:
        for n,r in data['sources'].items():
            f=external_file(n);assert f.is_file() and digest(f)==r['sha256'],n
        print('Raw files verified')
