"""Verify the shipped research PDF offline against live examples and the reference catalogue.

Optional dependency: PyMuPDF. No Internet connection or PDF authoring tools required.
Run from the root as python tools/check_report.py [file.pdf].
"""
from pathlib import Path
import collections, json, re, subprocess as sp, sys
import fitz

ROOT = Path(__file__).resolve().parents[1]
file = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "jakelu/Liikelabra-tutkimus.pdf"
if not __debug__:
    raise RuntimeError("Enable Python assertions")
def read(name):
    return json.loads((ROOT / name).read_bytes())
def norm(s):
    return ' '.join(s.translate(str.maketrans('–—−‑’', "----'")).split())
def number(v, unit):
    k = len(unit.rstrip('%').partition('.')[2])
    pct = '%' in unit
    return (format(v*(100 if pct else 1), f',.{k}f').replace(',', ' ').replace('.', ',')
            + (' %' if pct else ''))
def destination(link):
    if 'page' in link and link['page'] >= 0:
        return link['page'] + 1
    match = re.search(r'(?:^|[&])page=(\d+)', link.get('name', ''))
    assert match, link
    return int(match[1])

def statements():
    """Recover the numeric claims on the 20 method pages from test outputs."""
    stats={}
    for key in ('clubs','places','travel','health','sports'):
        stats.update(read('tests/results/product-'+key+'.json'))
    u={int(k):v for k,v in stats.items() if k.isdecimal()}
    apps=read('tests/results/applications.json')
    j=apps['25']['recorded']
    simulations=read('tests/results/selection25.json')['tests']['none']['alt']
    w=read('tests/results/geometry26.json')['cities'][0]
    h=read('tests/results/drift30.json')
    a=read('tests/results/dependence29.json')['observed']
    z=a['mean_objective_totals']
    d=read('tests/results/cohorts36.json')['primary']
    r=read('tests/results/review39.json')
    t=read('tests/results/reference40.json')['groups'][0]
    def integer(x):return number(x,'0')
    def decimal(x):return number(x,'0.00')
    def mark(row):return row['programmes_with_false_interval']
    cents={v['unitEUR']:v['worst'] for v in u[21]['helsinki'] if v['year']==2025}
    assert apps['24']['flex_vs_single']==0 and apps['24']['regular_improved']==9
    assert u[22]['max_error_pp'] < .001
    assert w['totals']['first_better']==6
    assert len(u[27])==6 and sum(v['robust_pairs']>0 for v in u[27])==2
    roads=read('tests/results/digiroad.json')
    assert len(roads)==4 and max(v['percent'] for v in roads)<90
    assert sum(c['eligible'] for c in a['cities'])==10 and z['robust']<z['independent']
    sites=[v for v in h['Helsinki']['sites'] if v['wrap']==0]
    assert len(sites)==2
    assert len(u[31]['stations'])==5 and u[31]['reached']==1 and u[31]['threshold']==3
    assert len(u[32]['months'])==4 and all(v['n']==24 and v['gain']>1 and v['pValue']<.05 for v in u[32]['months'])
    assert u[33]['violations']==0
    assert all(v['choice']==v['simple'] for v in d['years'])
    assert len(d['years'])==4
    o=u[37]['observed']
    assert all(v['coverage']==1 for v in o if v['days']==360)
    coverage=float(sp.check_output(['node','-e',"let l=require('./');console.log(l.run(37,l.exampleCSV(37)).audit.coverage)"],cwd=ROOT))
    claims={
      21:[cents[.01],cents[1000],u[21]['enumerated'],u[21]['cases']],
      22:[u[22]['cases'],u[22]['with_tie']],
      23:[u[23]['cases'],u[23]['assignments'],u[23]['improved']],
      24:[u[24]['simulated'],u[24]['flex_vs_one_5pct'],apps['24']['combos']],
      25:[j['sites'],j['n'],j['wins'],decimal(j['summary']['mae']),decimal(j['summary']['noGap']),simulations['gap'],simulations['n']],
      26:[w['n'],u[26]['pairs'],w['totals']['excluded'],w['totals']['initial']],
      27:[next(v['places']for v in u[27] if v['region']=='Jyväskylä')],
      28:[u[28]['geometric_safe'],u[28]['both'],decimal(u[28]['percent'])],
      29:[z['masks'],z['larger_floor'],number(100*(1-z['robust']/z['independent']),'0.0')],
      30:[x for v in sites for x in (next(q['maybe']for q in v['curve'] if q['rate']==10),v['days'])]+[h['checks']['witnesses']],
      31:[str(u[31]['stations'][0]['test']),'3 %'],
      32:[u[32]['months'][0]['n']]+[decimal(v['gain'])for v in u[32]['months']],
      33:[u[33]['fully_enumerated_paths'],u[33]['station_days'],u[33]['simulated']],
      34:[sum(v['scored']for v in u[34]['alternate_cohort'])]+[decimal(u[34][key])for key in ('mean_model','mean_fixed','grade8')],
      35:[u[35]['budgets'],u[35]['subsets'],u[35]['extreme_mask'][-1]['exceeded'],u[35]['extreme_mask'][-1]['observed']],
      36:[sum(v['complete'] for v in d['years']),decimal(d['mean']['initial']),decimal(d['mean']['actual_selected'])],
      37:[sum(v['pairs'] for v in o if v['days']==360),sum(v['usable'] for v in o if v['days']==30),number(100*coverage,'0.0')],
      38:[u[38]['universe'],u[38]['used'],u[38]['s'],u[38]['n'],decimal(u[38]['rate']),decimal(u[38]['control']),decimal(u[38]['interval'][0]),'+'+decimal(u[38]['interval'][1])],
      39:[r['control']['0']['fp'],r['control']['30']['fp'],r['control']['0']['courses'],r['main']['0']['courses'],r['main']['30']['tp'],r['main']['0']['used'],r['main']['0']['tp']],
      40:[t['n'],mark(t['by_mode']['25']),mark(t['by_mode']['50'])],
    }
    assert mark(t['by_mode']['10'])==0 and mark(t['by_mode']['none'])==t['n']
    return {i:[integer(v) if type(v) is int else v for v in values]for i,values in claims.items()}

claims=statements()

guide = json.loads(sp.check_output(['node','tools/guide.cjs','fi'], cwd=ROOT))
spec = read('src/specs.json')['tools']
lit = read('src/literature.json')
origins = [o['url'] for o in read('src/notes.json')['sources'].values() if 'url' in o]
assert len(guide) == len(spec) == 20 and len(lit) == 85 and len(origins) == 18
refs = {28: range(21,26), 29: range(26,32), 30: range(32,37), 31: range(37,41)}
contacts = [
    'https://github.com/juhanimerilehto/liikelabra',
    'https://github.com/juhanimerilehto/sports-data-pilots',
]
counts = collections.Counter()
with fitz.open(file) as pdf:
    assert len(pdf) == 32
    assert [row[2] for row in pdf.get_toc()] == list(range(1,33))
    for page in pdf:
        p = page.number + 1
        counts['pages'] += 1
        text = norm(page.get_text())
        assert '\ufffd' not in text and '■' not in text
        for x,y,r,b,word,*_ in page.get_text('words'):
            assert 40 <= x < r <= page.rect.width-40 and 12 <= y < b <= page.rect.height-12, (p,word,x,y,r,b)
        links = page.get_links()
        for link in links:
            assert page.rect.contains(link['from'])
        internal = [destination(z) for z in links if not z.get('uri')]
        external = [z['uri'] for z in links if z.get('uri')]
        expected = [2]
        outgoing = []
        if p == 2:
            expected += [3,24,25,26,27,28,*range(4,24)]
        if 4 <= p <= 23:
            g, s = guide[p-4], spec[p-4]
            i = p + 17
            assert g['id'] == s['id'] == i
            expected.append(next(n for n,ids in refs.items() if i in ids))
            if i in (22,30):expected.append(27)
            if i in (26,29):expected.append(26)
            if i in (36,39,40):
                expected.append(24 if i == 36 else 25)
            for item in [s['name'],g['title'],g['finding'],g['measure'],g['credit'],*g['labels']]:
                assert norm(item) in text, (p,item)
            spans = [s for b in page.get_text('dict',flags=0)['blocks'] for l in b['lines'] for s in l['spans']]
            numbers = [norm(s['text']) for s in spans if 228 <= s['origin'][1] < 336 and
                       s['size'] in (11,13) and 'Bold' in s['font']]
            desired = [number(v,g['fmt']) for v in g['values']]
            assert numbers == desired, (i,numbers,desired)
            counts['chart values'] += len(desired)
            test_text=text.split('Mitä tarkistettiin?',1)[1].split('Mihin tulos ei riitä?',1)[0]
            for v in claims[i]:
                match=re.search(r'(?<![\d,])'+re.escape(v)+r'(?!\d|,\d)',test_text)
                assert match,(i,v,test_text)
                test_text=test_text[match.end():]
                counts['method claims']+=1
        if p == 24:
            outgoing = ['https://www.cdc.gov/yrbs/data/national-yrbs-datasets-documentation.html']
            sample=read('tests/results/cohorts36.json')['primary']
            for row in sample['years']:
                fields=[str(row['year']),number(row['complete'],'0'),row['choice'].upper(),number(row['initial'],'0.00'),number(row['actual_selected'],'0.00')]
                assert ' '.join(fields) in text, fields
                counts['survey table values']+=len(fields)
            assert 'Keskiarvo '+number(sample['mean']['initial'],'0.00')+' '+number(sample['mean']['actual_selected'],'0.00') in text
            counts['survey table values']+=2
        if p == 25:
            study=read('tests/results/review39.json')
            for case,key in [('main','tp'),('main','fp'),('sparse','tp'),('sparse','fp'),('control','fp')]:
                assert ' '.join(number(study[case][k][key],'0')for k in ('0','30')) in text
                counts['timing table values']+=2
            groups=read('tests/results/reference40.json')['groups']
            for k in ('none','exact','10','25','50','reverse'):
                times=[z['by_mode'][k] for z in groups]
                false=times[0]['programmes_with_false_interval']
                assert f"{false} / {groups[0]['n']} "+' '.join(number(q['f1'],'0.000')for q in times[1:]) in text
                counts['timing table values']+=4
        if p == 5:
            import csv
            with (ROOT/'examples/22-extra.csv').open(encoding='utf-8-sig',newline='')as f:
                change={r['stream']:100*(int(r['late_yes'])/int(r['late_n'])-int(r['early_yes'])/int(r['early_n'])) for r in csv.DictReader(f)}
            assert len(change)==5 and sum(v>0 for v in change.values())==4 and change['Toiminta-avustus']<0
            assert 'neljässä lajissa viidestä' in text and 'laski '+number(-change['Toiminta-avustus'],'0.00') in text
        if p == 26:
            expected += [9,12]
            data=read("tests/results/geometry26.json")
            for r in [data['main'],*[x for x in data['cities'][0]['details'] if x['city'] in ('Joensuu','Järvenpää','Vantaa')]]:
                a=[r['centre_regret'][0],r['minimax_regret'][0],r['minimax_regret'][2]]
                assert ' '.join(number(v,'0')for v in a)in text
                counts['place table values']+=len(a)
            data=read("tests/results/dependence29.json")['observed']['mean_objective_totals']
            for names in [('fixed','fixedRobust'),('independent','robust')]:
                assert ' '.join(number(data[n]/data['masks'],'0.0')for n in names)in text
                counts['place table values']+=2
        if p == 27:
            expected += [5,13]
            z=read("tests/results/swaps22.json")['Helsinki']['values']
            a=next(r for r in z if (r['first'],r['second'],r['minimum'],r['budget'])==(2023,2024,10,15))
            b=read("tests/results/annual22.json")['Helsinki']['strict']
            for title,n in zip(('Jokin sallittu vuosipaino riittää','Vuosia painotetaan yhtä paljon','Suunnitelma valitaan, kun paino tiedetään','Saman suunnitelman on riitettävä kaikilla painoilla'),(a['swaps'][1],a['swaps'][3],b['after'],b['common'])):
                assert title+' '+str(n) in text, title
                counts['sensitivity values']+=1
            for site in read("tests/results/drift30.json")['Helsinki']['sites']:
                if site['wrap']:continue
                q=next(r for r in site['curve']if r['rate']==10)
                assert ' '.join(map(str,[site['days'],q['always'],q['maybe'],q['never']])) in text
                assert number(q['share']*100,'0.00') in text
                counts['sensitivity values']+=5
        if p in refs:
            expected.extend(i-17 for i in refs[p])
            for item in lit:
                if item['id'] in refs[p]:
                    assert norm(item['title']) in text, (p,item['title'])
                    outgoing.append(item['url'])
                    counts['cited works'] += 1
        if p == 1:
            outgoing = contacts[:1]
        if p == 32:
            outgoing = origins + contacts
        assert internal == expected, (p,internal,expected)
        assert external == outgoing, (p,set(external)^set(outgoing))
        counts['internal links'] += len(internal)
        counts['outgoing links'] += len(external)
assert counts['sensitivity values'] == 14 and counts['chart values'] == 61 and counts['cited works'] == 85
print("PASS", file.name, dict(counts))
