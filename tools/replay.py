"""Regenerate samples in an isolated directory and check against the distributed file hashes.
Usage: python tools/replay.py [--all]. Without --all tests only artificial datasets.
"""
import json,sys,tempfile
from pathlib import Path
from manifest import HOME,digest
import prepare_data as build
def regenerate():
    snapshot=json.loads((HOME/'docs/sources.json').read_text(encoding='utf8'))['derived']
    all_data='--all' in sys.argv
    extra=json.loads((HOME/'docs/product-sources.json').read_text(encoding='utf8'))['derived']
    work=HOME/'_work'
    work.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=work,prefix='replay-') as name:
        target=Path(name)
        (target/'_work').mkdir();(target/'tests').mkdir();build.base=target
        for routine in (build.teams,build.splits,build.skating):routine()
        if all_data:
            for task in [build.grants,build.facilities,build.wellness,build.soccer,build.cycling,build.bikes]:task()
        ids=[23,24,25,39,40] if not all_data else list(range(21,41))
        expected=[f'examples/{k}.csv' for k in ids]+['tests/truth39.json','tests/truth40.json']
        if all_data:
            expected+=[f'tests/other/station{j}.csv' for j in range(2,6)]
            sys.path.insert(0,str(HOME/'tests'))
            import prepare_extension,prepare_holdout,prepare_grants
            for other in (prepare_extension,prepare_holdout,prepare_grants):
                other.build(target/'tests/other')
            expected+=[name for name in snapshot if name.startswith(('tests/other/check','tests/other/city','tests/other/grants'))]
            assert set(expected)==set(snapshot),'Uncovered input in manifest'
        failed=[n for n in expected if digest(target/n)!=snapshot[n]['sha256']]
        if failed:raise ValueError('Check differences in '+str(failed))
        print(len(expected),'files regenerated and verified against original example hashes')
        import alternatives
        alternatives.OUT=target/'examples'
        alternatives.build()
        cases=[k for k in extra if k.startswith('examples/') and k!='examples/28-network.csv']
        assert len(cases)==26
        for n in cases:assert digest(target/n)==extra[n]['sha256'],n
        print(len(cases),'extra cases regenerated. The network case requires the optional road snapshot.')
if __name__=='__main__':regenerate()
