"""Assemble the local no-dependency Node package and Python adapter wheel."""
from pathlib import Path
import base64,csv,hashlib,io,gzip,json,sys,tarfile,zipfile
HOME=Path(__file__).resolve().parents[1]
OUT=HOME/'jakelu'/'kirjastot'
VERSION=json.loads((HOME/'package.json').read_bytes())['version']
DIST='liikelabra-'+VERSION
METADIR=DIST+'.dist-info/'
NAMES=['LICENSE','cli.cjs','index.js','ui/chart.js','src/core.js','src/specs.json','src/notes.json',
       'src/cases.json','src/literature.json','src/scenarios.json','src/rank39.json','research/LICENSE-tapping.txt']
def files():
    for name in NAMES:
        yield name,(HOME/name).read_bytes()
    for pat in ('src/methods/*.js','examples/*.csv'):
        for f in sorted(HOME.glob(pat)):yield f.relative_to(HOME).as_posix(),f.read_bytes()

def documentation():
    return """# Liikelabra """+VERSION+"""

Twenty local sports, community, wellbeing and active travel tools. English and Finnish.
Maintained by Juhani Merilehto. All calculation runs locally. Node.js 20+
on PATH is required for JavaScript, the CLI and the Python adapter. The browser
application is a separate, standalone file. No uploads or analytics.

## Asennus / Local installation

Kopioi haluamasi paketti oman projektisi kansioon. Käytä Pythonille omaa
virtuaaliympäristöä. Node.js 20+ vaaditaan myös Python-sovittimeen.
Varmista komennolla `node --version`, että Node löytyy hakupolusta.

Copy the selected package to your project directory. For Python, activate a
virtual environment with Python 3.9 or newer. Run the matching command below
from the directory containing the copied file. Both packages run offline.

"""+"\x60"*3+"""text
python -m pip install --no-index --no-deps ./liikelabra-"""+VERSION+"""-py3-none-any.whl
npm install --offline --ignore-scripts --no-audit --no-fund ./liikelabra-"""+VERSION+""".tgz
"""+"\x60"*3+"""

Run the examples in a separate project, outside the unpacked source tree.
The Python module name and the npm package name are both `liikelabra`.
The Python example saves the mapped input to a new unencrypted file.
Choose a fresh filename before running it.

## Python
"""+"\x60"*3+"""python
import liikelabra as lab
print(lab.tools()[0]["question"])
print(lab.cases(39))
print(lab.run(36, lang="en", marginal=0.5)["summary"])
print(lab.run_case(40, 1, lang="en")["reports"][-2]["rows"])
from pathlib import Path
Path("timing.json").write_text(lab.save_work(40, case_number=1), encoding="utf-8")
"""+"\x60"*3+"""

## Node.js
"""+"\x60"*3+"""js
const lab = require('liikelabra')
console.log(lab.cases(39))
const report = lab.run(36, lab.exampleCSV(36), {marginal: 0.5}, 'en')
console.log(report.summary)
const demo = lab.runCase(39, 1, {review: 8}, 'en')
console.log(demo.reports.at(-1).rows)
"""+"\x60"*3+"""

## Using your data

Python accepts a pathlib.Path, UTF-8 CSV/TSV text, records (one dict per row) or a
DataFrame with plain text and numeric columns. Node accepts a UTF-8 string or an array
of records. See src/specs.json for fields and valid parameter ranges. Pass lang="fi"
or lang="en" in Python. Use the same version and tool to open saved work. Work files
contain the mapped input and options in plain text. Use non-identifying codes.

Case numbers start at 1 for the alternative datasets. The main example has no number.
The command-line equivalents are 'liikelabra list', 'liikelabra describe 39',
'liikelabra run 39 --case 1 --en --format report3' for npm users. For scripting,
use the numeric results in report.metrics, table, reports and audit. For interpretation,
read the method-specific notes, uncertainty and comparison results in src/notes.json.
Scores for 39 and 40 depend on simulated errors. Verify the source records manually.

## Credits and terms

MIT covers software code. Data producers, terms and selections are listed in
DATA.md and src/notes.json. Retain the original attribution when distributing
outputs. No claim of independent field validation or worldwide priority.

Liikelabra · https://github.com/juhanimerilehto/liikelabra
"""
def credits():
    obj=json.loads((HOME/'src/notes.json').read_bytes())
    allcases=json.loads((HOME/'src/cases.json').read_bytes())
    lines=['# Data attribution','Data selections and transformations by Liikelabra. Retain source credits, original terms and descriptions of modifications. Some sources were used only to compare methods.','[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · [Unlicense](https://unlicense.org/)']
    for id,n in obj['notes'].items():
        lines+=['## '+id,id+'.csv · '+n['data'][1]]
        for x in allcases[id]:lines.append(x['file']+' · '+x['data'][1])
        for k in n['sources']:
            e=obj['sources'][k]
            lines.append(('[%s](%s)'%(e['name'],e['url'])if 'url'in e else e['name'])+' · '+e.get('license','CC BY 4.0'))
    return '\n\n'.join(lines+['For the timing comparison see research/LICENSE-tapping.txt. Bååth, R. & Madison, G. (2012). The subjective difficulty of tapping to a slow beat. ICMPC, 82–85.'])+'\n'

def digest(b):
    return 'sha256='+base64.urlsafe_b64encode(hashlib.sha256(b).digest()).decode('ascii').rstrip('=')

def python_package(common):
    # A pure Python adapter with local JS data assets. Node itself is not bundled.
    dest=OUT/(DIST+'-py3-none-any.whl')
    meta=('Metadata-Version: 2.1\nName: liikelabra\nVersion: '+VERSION+'\n'
      'Summary: Local sports and wellbeing analysis with a Node.js 20+ backend\n'
      'Author: Juhani Merilehto\nLicense: MIT\n'
      'Requires-Python: >=3.9\nRequires-External: node (>=20)\n'
      'Description-Content-Type: text/markdown\n\n'+documentation())
    content={'liikelabra/__init__.py':(HOME/'liikelabra.py').read_bytes()}
    content.update({'liikelabra/'+k:v for k,v in common.items()})
    content.update({METADIR+'METADATA':meta.encode(),METADIR+'WHEEL':b'Wheel-Version: 1.0\nGenerator: Liikelabra libraries.py\nRoot-Is-Purelib: true\nTag: py3-none-any\n',
      METADIR+'LICENSE':common['LICENSE'],METADIR+'top_level.txt':b'liikelabra\n'})
    rows=io.StringIO(newline='');w=csv.writer(rows,lineterminator='\n')
    for k,v in content.items():w.writerow([k,digest(v),len(v)])
    w.writerow([METADIR+'RECORD','','']);content[METADIR+'RECORD']=rows.getvalue().encode()
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED)as z:
        for name,value in content.items():
            f=zipfile.ZipInfo(name,(2026,12,29,0,0,0));f.create_system=3;f.external_attr=0o100644<<16
            z.writestr(f,value,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    print(dest.name,dest.stat().st_size)
def javascript_package(common):
    dest=OUT/(DIST+'.tgz')
    pkg=json.loads((HOME/'package.json').read_bytes())
    pkg.pop('scripts',None)
    pkg.update(bin={'liikelabra':'cli.cjs'},author='Juhani Merilehto')
    content={'package.json':(json.dumps(pkg,indent=2)+'\n').encode(),**common}
    with dest.open('wb')as raw,gzip.GzipFile(fileobj=raw,mode='wb',mtime=0,filename='')as gz,tarfile.open(fileobj=gz,mode='w',format=tarfile.USTAR_FORMAT)as t:
        for name,value in content.items():
            f=tarfile.TarInfo('package/'+name);f.mode=0o755 if name=='cli.cjs'else 0o644
            f.size=len(value);t.addfile(f,io.BytesIO(value))
    print(dest.name,dest.stat().st_size)
if __name__=='__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    common=dict(files());common.update({'README.md':documentation().encode(),'DATA.md':credits().encode()})
    python_package(common);javascript_package(common)
    (OUT/'README.md').write_text(documentation(),encoding='utf8')
