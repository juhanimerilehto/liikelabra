"""Evaluate the frozen 192-area Ikäviive set on incoming 2027 grade-8 outcomes.
Only use a comparable aggregate series. This helper never updates the estimates.
Run with --self-test or with a UTF-8 CSV containing area,year,grade8.
"""
import argparse
import csv
import hashlib
import io
import json
import math
from pathlib import Path
from statistics import mean, median

ROOT = Path(__file__).resolve().parents[1]
PREDICTIONS = ROOT / 'tests/results/ikaviive-2027.csv'
DIGEST = 'fd9d4c2196783debb73444bfe02c18349abed34ef3438c35422cc8db3b94ec26'
MODELS = ['two_grades', 'grade8', 'grade5', 'origin_level', 'grade5_shifted']
LIMIT = 0.05

def percent(value):
    try:
        p = float(str(value).strip().replace(',', '.'))
    except (ValueError,TypeError):
        raise ValueError('Each included area needs a numeric grade8 value in percentage points.') from None
    if not math.isfinite(p) or not 0 <= p <= 100:
        raise ValueError('Shares must be finite numbers from 0 to 100.')
    return p

def read_estimates():
    b = PREDICTIONS.read_bytes()
    if hashlib.sha256(b).hexdigest() != DIGEST:
        raise ValueError('Estimates differ from the 2026-12-29 snapshot. Check the original file and line endings.')
    rows = csv.reader(io.StringIO(b.decode('utf-8-sig')), delimiter=';')
    next(rows)
    out = {}
    for area, start, end, *values in rows:
        if area in out or (start,end)!=('2024','2027') or len(values)!=5:
            raise ValueError('Unexpected frozen forecast format.')
        out[area] = tuple(percent(v) for v in values)
    if len(out)!=192:
        raise ValueError('Expected exactly 192 predictions.')
    return out

def fixed_thirds():
    # Defined separately after development. Does not alter the original four controls.
    raw=(ROOT/'examples/34.csv').read_bytes()
    if hashlib.sha256(raw).hexdigest()!='17679e2e9f94fd54d69e264bf51e73269c75c54960792ba8f4d06157f0024019':
        raise ValueError('The reference panel differs from the original frozen input.')
    rows=[r for r in csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))) if r['year']=='2024']
    y=median(float(r['grade8']) for r in rows)
    x=median(float(r['grade5']) for r in rows)
    return {r['area']:round(min(100,max(0,y+(float(r['grade8'])-y+float(r['grade5'])-x)/3)),2) for r in rows}

def evaluate(predictions, content):
    lines = content.lstrip('\ufeff').splitlines()
    if not lines:
        raise ValueError('No observations.')
    sep = max((';',',','\t'), key=lambda c:lines[0].count(c))
    data = csv.DictReader(lines,delimiter=sep)
    fields = data.fieldnames or []
    if len(set(fields))!=len(fields) or not {'area','year','grade8'}.issubset(fields):
        raise ValueError('Expected unique columns including area, year and grade8.')
    truth = {}
    skipped = set()
    for r in data:
        if None in r or (r.get('year') or '').strip()!='2027':
            raise ValueError('Expected exactly one column per field and year 2027 throughout.')
        name = (r.get('area') or '').strip()
        if not name or name in truth or name in skipped:
            raise ValueError('Blank or duplicate municipality. Check file labels.')
        if name not in predictions:
            skipped.add(name)
            continue
        truth[name]=percent(r['grade8'])
    missing=set(predictions)-set(truth)
    if missing:
        raise ValueError(f'No evaluation with missing outcomes. Missing {len(missing)} of 192, e.g. '+', '.join(sorted(missing)[:5]))
    mae = {key:mean(abs(row[j]-truth[name]) for name,row in predictions.items())
           for j,key in enumerate(MODELS)}
    equal=fixed_thirds()
    fixed_score=mean(abs(equal[name]-truth[name]) for name in predictions)
    baseline = min(MODELS[1:],key=mae.get)
    gain = 1-mae[MODELS[0]]/mae[baseline] if mae[baseline]>0 else None
    return dict(year=2027, origin=2024, n=len(truth), ignored_extra_areas=len(skipped),
                mae_pp=mae, strongest_of_four=baseline, relative_error_reduction=gain,
                improvement_required=LIMIT, passed=gain is not None and gain>=LIMIT-1e-12,
                supplemental_fixed_thirds_mae_pp=fixed_score,
                improves_on_fixed_thirds=mae['two_grades']<fixed_score,
                estimates_sha256=DIGEST,
                scope='One future wave. Does not isolate the effect of constraints.')

def test(p):
    def synthetic(j):
        return 'area;year;grade8\n' + ''.join(f'{key};2027;{row[j]}\n' for key,row in p.items())
    z = synthetic(0)
    assert evaluate(p,z)['passed']
    assert evaluate(p,'\ufeff'+z+'Extra;2027;0\n')['ignored_extra_areas']==1
    assert evaluate(p,z.replace('.',','))['mae_pp']['two_grades']==0
    assert evaluate(p,z.replace(';',','))['mae_pp']['two_grades']==0
    for j in range(1,5):
        d=evaluate(p,synthetic(j))
        assert not d['passed'] and d['relative_error_reduction'] is None
    for bad in [z[:-35],z.replace('2027','2028'),z+z.splitlines()[1],z.replace('grade8','grade5'),
                z.replace('2027;','2027;NaN;',1),z.replace('2027;','2027;9',1),z+';2027;1']:
        try:evaluate(p,bad)
        except ValueError:continue
        raise AssertionError('Malformed file accepted.')
    print('PASS. Frozen forecasts verified. All score tests used artificial outcomes.')

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('outcomes',nargs='?',type=Path)
    ap.add_argument('--self-test',action='store_true')
    args=ap.parse_args()
    if bool(args.outcomes)==bool(args.self_test):
        ap.error('Supply an observed CSV or --self-test.')
    try:
        frozen=read_estimates()
        if args.self_test:test(frozen)
        else:print(json.dumps(evaluate(frozen,args.outcomes.read_text(encoding='utf-8-sig')),indent=2))
    except (OSError,ValueError,csv.Error) as err:
        ap.error(str(err))
