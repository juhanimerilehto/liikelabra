"""Lightweight JSON bridge for independent regression tests, no network."""
from pathlib import Path
import subprocess as sp,json,sys,atexit
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'))
_node=sp.Popen(['node',str(ROOT/'tests/pipe.cjs')],stdin=sp.PIPE,stdout=sp.PIPE,cwd=ROOT,text=True,encoding='utf8')
def run(id,rows=None,keep=None,station=None,**opts):
    payload=dict(id=id,rows=rows,keep=keep,opts=opts,station=station)
    _node.stdin.write(json.dumps(payload,default=str)+'\n')
    _node.stdin.flush()
    rec=json.loads(_node.stdout.readline())
    if 'err' in rec:raise ValueError(rec['err'])
    return rec
@atexit.register
def done():
    _node.stdin.close()
    _node.wait(timeout=10)
def rows(fields,values):return [dict(zip(fields.split(),r)) for r in values]
def output(name,document):
    import os
    out=Path(os.environ.get('LIIKELABRA_RESULTS',ROOT/'tests'/'results'))
    out.mkdir(parents=True,exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(document,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
