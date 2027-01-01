"""Run release checks with a local, offline, headless Firefox and an isolated profile.
Python 3.10+, Firefox (FIREFOX_PATH), Node.js 20+. No third-party test packages.
Protocol: https://firefox-source-docs.mozilla.org/remote/marionette/Protocol.html
"""
from pathlib import Path
import base64, json, os, re, shutil, socket, subprocess as sp, tempfile, time
from contextlib import contextmanager

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT / '_work'
FF = os.environ.get('FIREFOX_PATH') or shutil.which('firefox') or 'C:/Program Files/Mozilla Firefox/firefox.exe'

class Driver:
    def __init__(self, stream):
        self.stream = stream
        self.seq = 0
        assert self.read()['applicationType'] == 'gecko'
        self.capabilities = self.call("NewSession", capabilities={'alwaysMatch':{}})['capabilities']

    def read(self):
        digits = bytearray()
        while True:
            char = self.stream.read(1)
            if char == b':':
                break
            if not char.isdigit() or len(digits) > 10:
                raise RuntimeError("Invalid WebDriver response")
            digits.extend(char)
        return json.loads(self.stream.read(int(digits)))

    def call(self, cmd, **kwargs):
        self.seq += 1
        method = cmd if ":" in cmd else "WebDriver:" + cmd
        body = json.dumps([0, self.seq, method, kwargs]).encode()
        self.stream.write(str(len(body)).encode() + b':' + body)
        self.stream.flush()
        kind, i, error, result = self.read()
        if error or kind != 1 or i != self.seq:
            raise RuntimeError((cmd, i, str(error)[:600]))
        return result

    def js(self, script, *args):
        return self.call("ExecuteScript", script=script, args=list(args), newSandbox=True,
                         sandbox=None, line=1, filename='release-check.js')['value']

    def go(self, path, fragment=''):
        self.call("Navigate", url=(ROOT / path).resolve().as_uri() + fragment)

    def wait(self, js, *args):
        deadline = time.monotonic() + 14
        while time.monotonic() < deadline:
            if self.js("return Boolean(" + js + ")", *args):
                return
            time.sleep(.04)
        raise TimeoutError((js, self.js("return document.body.innerText.slice(0,420)")))

    def click(self, selector):
        self.js("document.querySelector(arguments[0]).click()", selector)

@contextmanager
def firefox():
    if not __debug__:
        raise RuntimeError("Enable Python assertions")
    TMP.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=TMP, prefix='ff-') as name:
        profile = Path(name)
        (profile / 'files').mkdir()
        settings = {
            'marionette.port': 0, 'browser.shell.checkDefaultBrowser': False,
            'browser.startup.page': 0, 'browser.startup.homepage': 'about:blank',
            'browser.newtabpage.enabled': False, 'browser.startup.firstrunSkipsHomepage': True,
            'network.captive-portal-service.enabled': False, 'network.connectivity-service.enabled': False,
            'browser.download.folderList': 2, 'browser.download.dir': str(profile/'files'),
            'browser.download.useDownloadDir': True,'browser.download.alwaysOpenPanel':False,
        }
        (profile/'user.js').write_text(''.join(f'user_pref("{k}", {json.dumps(v)});\n' for k,v in settings.items()),encoding='ascii')
        cmd = [FF, '-headless', '-no-remote', '-offline', '-profile', name, '-marionette', 'about:blank']
        flags = sp.CREATE_NO_WINDOW if os.name == 'nt' else 0
        with (profile/'driver.log').open('wb') as log:
            proc = sp.Popen(cmd, stdout=log, stderr=sp.STDOUT, creationflags=flags,
                            env=dict(os.environ, MOZ_HEADLESS_WIDTH='1180', MOZ_HEADLESS_HEIGHT='970'))
            try:
                for _ in range(500):
                    msg = (profile/'driver.log').read_text(encoding='utf8', errors='replace')
                    match = re.search(r'Marionette.*Listening on port (\d+)', msg)
                    if match:
                        break
                    if proc.poll() is not None:
                        raise RuntimeError(msg[-1000:])
                    time.sleep(.05)
                if not match:
                    raise RuntimeError(msg[-1000:])
                with socket.create_connection(('127.0.0.1', int(match[1])), timeout=30) as sock:
                    with sock.makefile('rwb') as stream:
                        driver = Driver(stream)
                        try:
                            yield driver,profile/'files'
                        finally:
                            try:
                                driver.call("Marionette:Quit", flags=['eForceQuit'])
                            except (OSError,ValueError,RuntimeError):
                                pass
            finally:
                try:
                    proc.wait(10)
                except sp.TimeoutExpired:
                    proc.terminate()
                    proc.wait(10)

def browser_checks():
    inputs = sp.check_output(['node','-e',"""
        const lab = require('./');
        const result = lab.tools.map(s=>({
          id:s.id,name:s.name,key:s.key,
          checks:['fi','en'].map(lang=>[
            lab.run(s.id,lab.exampleCSV(s.id),{},lang).summary,
            ...lab.cases(s.id).map(item=>lab.runCase(s.id,item.number,{},lang).summary)
          ])
        }));
        process.stdout.write(JSON.stringify(result))
    """], cwd=ROOT)
    cases = json.loads(inputs)
    xlsx = base64.b64encode((ROOT/'jakelu/Liikelabra-esimerkit.xlsx').read_bytes()).decode()
    def canon(s):
        return ' '.join(s.split())
    with firefox() as (d,files):
        record = dict(version=d.capabilities['browserVersion'], standalone=0, suite=0, fi=0, en=0,
                      xlsx=0, png=0, layout=0, network=[])
        def check(value):
            actual = d.js("return document.querySelector('.takeaway')?.textContent")
            assert actual and canon(actual) == canon(value), (case['id'], actual, value)
            overflow = d.js("""
                const bad = Array.from(document.querySelectorAll('body,.panel,.notice,.takeaway,.caseButton,.metric,.modalBody,.tooltitle'))
                    .filter(n => n.clientWidth && n.scrollWidth > n.clientWidth + 3).map(n=>n.className||n.tagName);
                for(const n of document.querySelectorAll('#plot text')){
                    const g=n.getBoundingClientRect(),box=n.closest('svg').getBoundingClientRect();
                    if(g.left<box.left-3||g.right>box.right+3||g.top<box.top-2||g.bottom>box.bottom+3) bad.push(n.textContent)
                }
                return bad;
            """)
            assert not overflow, (case['id'],overflow)
            record['layout'] += 1
        def enter(path,fragment=''):
            d.go(path,fragment)
            d.wait("document.querySelector('#plot svg') && document.querySelector('h1')?.textContent===arguments[0]",case['name'])
        def resources():
            record['network'].extend(d.js("""return performance.getEntriesByType('resource').map(e=>e.name).filter(s=>/^https?:/.test(s))"""))
        def picture():
            d.click('[data-action="png"]')
            for _ in range(160):
                ready = [f for f in files.glob('*.png') if f.stat().st_size>3000]
                if len(ready)>record['png'] and not list(files.glob('*.part')):
                    assert all(p.read_bytes().startswith(b'\x89PNG\r\n\x1a\n') for p in ready)
                    record['png'] += 1
                    return
                time.sleep(.05)
            raise RuntimeError([p.name for p in files.iterdir()])
        print('Firefox',record['version'],flush=True)
        for case in cases:
            i = case['id']
            fi, en = case['checks']
            enter(f"tyokalut/{i}-{case['key']}.html")
            check(fi[0])
            record['standalone'] += 1
            record['fi'] += 1
            d.click('button[lang=en]')
            check(en[0])
            record['en'] += 1
            for j,value in enumerate(en[1:]):
                d.click(f'[data-action="alternative"][data-arg="{j}"]')
                check(value)
                record['en'] += 1
            if i%4 == 0:
                picture()
            resources()
            enter('jakelu/Liikelabra.html', '#'+str(i))
            record['suite'] += 1
            d.click('[data-action="import"]')
            d.js("""
                const data = Uint8Array.from(atob(arguments[0]),s=>s.charCodeAt(0));
                const bag = new DataTransfer(), node = document.querySelector('#fileinput');
                bag.items.add(new File([data],'Liikelabra-esimerkit.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
                node.files=bag.files;
                node.dispatchEvent(new Event('change',{bubbles:true}));
            """,xlsx)
            d.wait("""document.querySelector('dialog [data-action="apply"]:enabled')""")
            assert d.js("return document.querySelector('#sheetPick option:checked').innerText") == str(i)+' '+case['name']
            d.click('[data-action="apply"]')
            check(fi[0])
            record['xlsx'] += 1
            for j,value in enumerate(fi[1:]):
                d.click(f'[data-action="alternative"][data-arg="{j}"]')
                check(value)
                record['fi'] += 1
            resources()
            print('PASS', i,flush=True)
    assert record['fi']==record['en']==47 and record['xlsx']==record['standalone']==record['suite']==20
    assert record['png']==5 and record['layout']==114 and not record['network']
    print(record)
    (ROOT/'tests/results/firefox.json').write_bytes((json.dumps(record,indent=2)+'\n').encode())

if __name__ == '__main__':
    browser_checks()
