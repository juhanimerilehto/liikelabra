"""Install both local files without network access into a new test project and compare the engines."""
from pathlib import Path
import tempfile,subprocess as sp,sys,os,shutil,json
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'jakelu'/'kirjastot'
VERSION=json.loads((ROOT/'package.json').read_bytes())['version']
WORK=ROOT/'_work'
def main():
    WORK.mkdir(exist_ok=True)
    name='liikelabra-'+VERSION
    with tempfile.TemporaryDirectory(prefix='package-check-',dir=WORK)as folder:
        folder=Path(folder)
        env=dict(os.environ,PYTHONIOENCODING='utf8',npm_config_cache=str(folder/'npm-cache'),PIP_DISABLE_PIP_VERSION_CHECK='1',PIP_NO_INDEX='1',npm_config_offline='true',npm_config_update_notifier='false',npm_config_ignore_scripts='true')
        for k in ['NODE_PATH','PYTHONPATH']:env.pop(k,None)
        def run(*cmd):
            res=sp.run(list(cmd),cwd=folder,env=env,capture_output=True,text=True,encoding='utf8',errors='replace',timeout=240)
            if res.returncode:
                raise RuntimeError(res.stderr[-1400:]+res.stdout[-240:])
            return res.stdout
        (folder/'package.json').write_text('{"name":"local-check","private":true}',encoding='utf8')
        npm=shutil.which('npm.cmd')or shutil.which('npm')
        assert npm
        run(npm,'install','--prefix',str(folder),'--no-audit','--ignore-scripts','--no-fund','--offline','--no-package-lock',str(OUT/(name+'.tgz')))
        run(sys.executable,'-m','pip','install','--no-index','--no-deps','--no-compile','--no-cache-dir','--target',str(folder/'py'),str(OUT/(name+'-py3-none-any.whl')))
        result=dict(version=VERSION)
        check=folder/'check.cjs'
        check.write_text("""
const lab=require('liikelabra'),fs=require('fs'),assert=require('node:assert/strict');
const results={};
for(const s of lab.tools){
 const id=s.id;
 const result=r=>[r.n,r.metrics,r.options,r.table.rows.length,r.summary];
 results[id]=[result(lab.run(id,lab.exampleCSV(id),{},'fi'))];
 for(const item of lab.cases(s.name)){
   const r=lab.runCase(s.key,item.number,{},'en');
   results[id].push(result(r));
   const x=lab.caseInput(id,item.number);
   fs.writeFileSync(id+'-'+item.number+'.json',lab.saveWork(id,x.data,x.options,'en',x.source));
 }
}
assert.throws(()=>lab.caseInput(23,0));assert.throws(()=>lab.caseInput(40,3));
assert.equal(Object.keys(results).length,20);console.log(JSON.stringify(results));
""",encoding='utf8')
        reports=json.loads(run(shutil.which('node'),check))
        (folder/'reference.json').write_text(json.dumps(reports),encoding='utf8')
        binpath=folder/'node_modules'/'.bin'/('liikelabra.cmd' if os.name=='nt'else 'liikelabra')
        checkrow=run(str(binpath),'run','39','--case','1','--format','report3','--en').splitlines()
        assert len(checkrow)==9
        result.update(node=sum(len(s)for s in reports.values()),cli_review=len(checkrow)-1)
        py=folder/'check.py'
        py.write_text("""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/'py'))
import liikelabra as lab
assert Path(lab.__file__).resolve().is_relative_to((Path.cwd()/'py').resolve())
def check(r):return [r['n'],r['metrics'],r['options'],len(r['table']['rows']),r['summary']]
reference=json.loads(Path('reference.json').read_bytes());count=restored=0
for s in lab.tools():
    id=s['id'];target=reference[str(id)]
    assert check(lab.run(s['key']))==target[0];count+=1
    for case in lab.cases(s['name']):
        j=case['number'];assert check(lab.run_case(id,j,lang='en'))==target[j];count+=1
        assert check(lab.run(id,Path(f'{id}-{j}.json'),lang='en'))==target[j];restored+=1
for i in [-1,0,9,True,1.5]:
    try:lab.run_case(21,i)
    except ValueError:pass
    else:raise AssertionError(i)
assert lab.run(36,lab.save_work(36,case_number=2))['audit']['gapBest']==9
print(json.dumps(dict(python=count,work=restored,version=lab.__version__)))
""",encoding='utf8')
        info=json.loads(run(sys.executable,py));assert info['version']==VERSION
        result.update(info)
        assert result['python']==result['node']==47 and result['work']==27
        print(result)
        (ROOT/'tests/results/libraries.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
if __name__=='__main__':main()
