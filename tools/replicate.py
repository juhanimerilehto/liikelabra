"""Reproduce the numeric results offline in an isolated folder.
Use --extended for the old and new suites, --fit-check to train a fresh model
in memory, --raw for local snapshot transformations. No network activity.
"""
from pathlib import Path
import argparse,sys,tempfile,json,time,subprocess,os,math,shutil,hashlib
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'tests/results'
baseline='reference:reference study:stress holdout:holdout transfer:transfer priority:priority stability:stability sectors:sectors inverse:inverse roles.cjs:roles'
v1='product_clubs:product-clubs product_places:product-places product_travel:product-travel product_health:product-health product_identity:product-identity product_sports:product-sports product_followup:product-followup selection25:selection25 transfer39:transfer39 interval40:interval40 clock40:clock40 applications:applications queue39:queue39 rounding36:rounding36 pairs_clock:pairs-clock group40:group40 cohorts36:cohorts36 review39:review39 reference40:reference40 regret36:regret36 geometry26:geometry26 dependence29:dependence29 swaps22:swaps22 annual22:annual22 drift30:drift30'
def load(p):return json.loads(p.read_bytes())
def compare(a,b,k='',timed=False):
    if type(a)==type(b)and a==b:return
    if isinstance(a,dict)and isinstance(b,dict):
        assert a.keys()==b.keys(),(k,a.keys()^b.keys())
        for i in a:
            if timed and i in ('speedup','exactMs','recomputeMs','proposal','recompute','node'):continue
            compare(a[i],b[i],k+'/'+i,timed)
    elif isinstance(a,list)and isinstance(b,list):
        assert len(a)==len(b),(k,len(a),len(b))
        for i,(l,r)in enumerate(zip(a,b)):compare(l,r,k+'/'+str(i),timed)
    elif type(a)in (float,int)and type(b)in (float,int):
        assert math.isclose(a,b,abs_tol=1e-7,rel_tol=1e-8),(k,a,b)
    else:raise AssertionError((k,str(a)[:85],str(b)[:85]))
def main():
    if not __debug__:raise SystemExit('Run tests without python -O')
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--extended',action='store_true')
    ap.add_argument('--fit-check',action='store_true')
    ap.add_argument('--raw',action='store_true')
    ap.add_argument('--only',nargs='+',help='Names of JSON reports without .json')
    opts=ap.parse_args()
    base=ROOT/'_work'
    base.mkdir(exist_ok=True)
    env=dict(os.environ,PYTHONIOENCODING='utf8',OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1')
    work=Path(tempfile.mkdtemp(prefix='reproduction-',dir=base))
    env.update(LIIKELABRA_RESULTS=str(work))
    print('Run',work.name,flush=True)
    results={}
    def invoke(tag,cmd):
        now=time.monotonic()
        with (work/(tag+'.txt')).open('wb')as log:
            result=subprocess.run(cmd,cwd=ROOT,env=env,stdout=log,stderr=subprocess.STDOUT,check=False)
        if result.returncode:
            print((work/(tag+'.txt')).read_text('utf8',errors='replace')[-660:],flush=True)
            raise RuntimeError(f'{tag} failed (exit {result.returncode})')
        return round(time.monotonic()-now,2)
    raw=['--raw']if opts.raw else []
    tasks=[('sources','manifest.py',raw),('examples','replay.py',['--all'] if raw else []),('excel-data','check_workbook.py',[]),('forecast','score2027.py',['--self-test']),('planes','certificates36.py',[])]
    if raw:tasks.append(('expanded-sources','replay_inputs.py',[]))
    for k,f,args in tasks:
        invoke(k,[sys.executable,'tools/'+f,*args]);print('PASS',k,flush=True)
    specs=baseline.split()+v1.split()+['learn39:train39']
    if opts.only:
        targets=[x for x in specs if x.split(':')[1]in opts.only]
        if len(targets)!=len(set(opts.only)):raise ValueError('Unknown report')
    else:
        targets=(baseline.split() if opts.extended else [])+(['learn39:train39'] if opts.fit_check else [])+v1.split()
    for item in targets:
        script,k=item.split(':')
        cmd=['node','tests/'+script]if script.endswith('.cjs')else[sys.executable,'-u','tests/'+script+'.py']
        elapsed=invoke(k,cmd)
        target=k+'.json'
        found=load(work/target)
        compare(load(OUT/target),found,k,k=='roles')
        results[k]=dict(seconds=elapsed,passed=True)
        print('PASS',k,elapsed,flush=True)
    report=dict(Python=sys.version.split(' ')[0],node=subprocess.check_output(['node','--version']).decode().strip(),
        assertions='compare integers, keys and tables, floating values abs 1e-7 rel 1e-8, excluding machine times and Node version in roles',
        checks=[t[0]for t in tasks],results=results)
    (work/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
    print('All',len(results),'numeric reports agree with the release snapshot.',flush=True)
if __name__=='__main__':main()
