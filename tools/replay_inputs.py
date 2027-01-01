"""Verify optional raw-data transformations without replacing distributed data or using the web."""
from pathlib import Path
import tempfile,sys,json,hashlib,collections
from manifest import HOME,digest
sys.path[:0]=[str(HOME/'research'),str(HOME/'tests')]
import prepare,washington,roads
from replicate import compare

def verify():
    manifest=json.loads((HOME/'docs/product-sources.json').read_bytes())
    for name,r in manifest['sources'].items():
        f=HOME/'_work/inputs'/name
        assert f.is_file()and f.stat().st_size==r['bytes']and digest(f)==r['sha256'],name
    with tempfile.TemporaryDirectory(dir=HOME/'_work',prefix='rawcheck-')as tmp:
        target=Path(tmp)
        prepare.OUT=target/'research/data'
        for method in (prepare.places,prepare.counters,prepare.bikes,prepare.wellness,prepare.football):
            method()
        raw=[]
        for i in range(11):
            page=json.loads((HOME/f'_work/inputs/dc{i:02}.json').read_bytes())
            raw.extend(x['attributes']for x in page['features'])
        assert len(raw)==10012
        washington.ROOT=target
        washington.prepare(washington.inspect(raw))
        verified=0
        for p in sorted(prepare.OUT.glob('*')):
            dest=HOME/'research/data'/p.name
            if p.suffix=='.json':
                compare(json.loads(dest.read_bytes()),json.loads(p.read_bytes()),p.name)
            else:
                assert digest(p)==digest(dest),p.name
            verified+=1
        assert verified==36,verified
        print(verified,'secondary research inputs reproduced, not counting external aggregate-only checks.',flush=True)
        for folder in ('examples','tests/results'):(target/folder).mkdir(parents=True)
        roads.ROOT=target
        report=[]
        for private in (True,False):
            net,snap,stats=roads.roadgraph(private)
            for c in ([200,100,400]if private else[200]):
                m=roads.calc(net,snap,c,c==200 and private)
                report.append(dict(private_included=private,**stats,**m))
                print('Network',private,c,m['percent'],m['both'],flush=True)
        compare(json.loads((HOME/'tests/results/digiroad.json').read_bytes()),json.loads(json.dumps(report)),'digiroad')
        for f in ('examples/28-network.csv','tests/results/network28.csv'):
            assert digest(target/f)==manifest['derived'][f]['sha256'],f
        print('Network case and all four network stress conditions reproduced.')
if __name__=='__main__':verify()
