"""Execute the bilingual README examples from the release archives in disposable folders.
This is a release test. Like running npm test, it executes the local project code.
Run only on trusted, locally built archives, after tools/verify_release.py.
"""
from pathlib import Path
import tempfile, os, re, json, zipfile, subprocess as sp, shutil, sys, collections
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'jakelu'
TMP=ROOT/'_work'
VER=json.loads((ROOT/'package.json').read_bytes())['version']
NAME='Liikelabra-'+'.'.join(VER.split('.')[:2])
counts=collections.Counter()
def invoke(folder,env,cmd):
    result=sp.run(cmd,env=env,cwd=folder,encoding='utf-8',errors='replace',capture_output=True,timeout=140)
    if result.returncode:
        raise RuntimeError((str(folder.name),cmd[:2],result.returncode,result.stderr[-730:],result.stdout[-320:]))
    return result.stdout

def unpack(source,folder,stem):
    with zipfile.ZipFile(source) as z:
        for i in z.namelist():
            assert i.startswith(stem+'/') and (folder/i).resolve().is_relative_to((folder/stem).resolve())
        z.extractall(folder)
    return folder/stem

def snippets(md):
    parts=md.read_text(encoding='utf-8').split(chr(96)*3)
    assert len(parts)==7,md
    blocks=[code.partition('\n') for code in parts[1::2]]
    return {k:v for k,_,v in blocks}

def checkreadme(dest,lang,env):
    parts=snippets(dest/('README.en.md' if lang=='en' else 'README.md'))
    assert set(parts)=={'text','javascript','python'}
    for item in parts['text'].strip().splitlines():
        c=item.strip().split()
        assert c[0]=='node' and c[1] in ('cli.cjs','--test','build.cjs')
        out=invoke(dest,env,c)
        if c[1]=='--test':
            assert '# fail 0' in out
        if 'report3' in c:
            assert len(out.strip().splitlines())==(7 if 'reviewMin=30' in c else 9)
        if 'json' in c or ('run' in c and '--format' not in c):
            assert json.loads(out)['n']>0
        assert out.strip()
        counts['CLI, build and test commands']+=1
    js=invoke(dest,env,['node','-e',parts['javascript']])
    py=invoke(dest,env,[sys.executable,'-c',parts['python']])
    assert js.strip() and py.strip()
    counts['JavaScript examples']+=1
    counts['Python examples']+=1
    assert js.splitlines()[:2]==['9','Roolivara']
    path=dest/('work.json' if lang=='en' else 'tyo.json')
    assert json.loads(path.read_bytes())
    counts['work files']+=1
    counts['READMEs']+=1

def library_check(dest,env):
    with tempfile.TemporaryDirectory(dir=TMP,prefix='docs-code-')as tmp:
        folder=Path(tmp)
        local=dest/'jakelu/kirjastot'
        parts=snippets(local/'README.md')
        for f in [*local.glob('*.tgz'),*local.glob('*.whl')]:
            shutil.copyfile(f,folder/f.name)
        (folder/'package.json').write_text('{"name":"readme-example","private":true}',encoding='ascii')
        invoke(folder,env,[sys.executable,'-m','venv','venv'])
        python=folder/('venv/Scripts/python.exe' if os.name=='nt' else 'venv/bin/python')
        commands=parts['text'].strip().splitlines()
        assert len(commands)==2
        for line in commands:
            p=line.split()
            assert p[0] in ('python','npm')
            p[0]=str(python) if p[0]=='python' else shutil.which('npm.cmd') or shutil.which('npm')
            invoke(folder,env,p)
            counts['offline installations']+=1
        assert invoke(folder,env,[str(python),'-c',parts['python']]).strip()
        assert json.loads((folder/'timing.json').read_bytes())
        assert invoke(folder,env,['node','-e',parts['js']]).strip()
        counts['Python examples']+=1
        counts['JavaScript examples']+=1
        counts['work files']+=1
        counts['READMEs']+=1

def main():
    if not __debug__:
        raise RuntimeError('Enable Python assertions')
    TMP.mkdir(exist_ok=True)
    env=dict(os.environ,PYTHONIOENCODING='utf8',PYTHONDONTWRITEBYTECODE='1',
             OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1',PIP_DISABLE_PIP_VERSION_CHECK='1',
             PIP_NO_INDEX='1',npm_config_offline='true',npm_config_ignore_scripts='true',
             npm_config_update_notifier='false')
    for key in ['NODE_PATH','PYTHONPATH','VIRTUAL_ENV']:
        env.pop(key,None)
    with tempfile.TemporaryDirectory(dir=TMP,prefix='docs-suite-')as tmp:
        env['npm_config_cache']=str(Path(tmp)/'test-npm')
        src=unpack(DIST/(NAME+'.zip'),Path(tmp),NAME)
        for lang in ['fi','en']:
            checkreadme(src,lang,env)
        library_check(src,env)
        print('PASS suite and local library examples',flush=True)
    assert counts['READMEs']==3 and counts['work files']==3
    print(dict(counts))
    (ROOT/'tests/results/readme.json').write_bytes((json.dumps(counts,indent=2)+'\n').encode())
if __name__=='__main__':
    main()
