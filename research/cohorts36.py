"""Reproduce the aggregate validation tables. Explicit network use only if run as a script.

Only grade, daily activity, sleep, school/community team participation are tallied.
The national CDC text files are not written to disk. No per-person output.
This is a numerical verification of unweighted tables, not a prevalence analysis.
"""
from pathlib import Path
from collections import Counter
import argparse, csv, io, json, hashlib, re, itertools
import requests

HOME = Path(__file__).resolve().parents[1]
OUT = HOME/'research'/'data'
SOURCES = [
    "https://www.cdc.gov/yrbs/files/2021/XXH2021_YRBS_Data.dat",
    "https://www.cdc.gov/yrbs/files/2021/2021XXH-SPSS.sps",
    "https://www.cdc.gov/yrbs/files/2021/pdf/2021_YRBS_Data_Users_Guide_508.pdf",
    "https://www.cdc.gov/yrbs/files/2019/XXH2019_YRBS_Data.dat",
    "https://www.cdc.gov/yrbs/files/2019/2019XXH-SPSS.sps",
    "https://www.cdc.gov/yrbs/files/2019/pdf/2019_National_YRBS_Data_Users_Guide.pdf",
    "https://www.cdc.gov/yrbs/files/2017/XXH2017_YRBS_Data.dat",
    "https://www.cdc.gov/yrbs/files/2017/2017XXH_SPSS.sps",
    "https://www.cdc.gov/yrbs/files/2017/pdf/2017_YRBS_Data_Users_Guide.pdf",
    "https://www.cdc.gov/yrbs/files/2015/yrbs2015.dat",
    "https://www.cdc.gov/yrbs/files/2015/YRBS_2015_SPSS_Syntax.sps",
    "https://www.cdc.gov/yrbs/files/2015/pdf/2015_yrbs-data-users_guide_smy_combined.pdf"
]
# Data locations are 1-based inclusive as in the CDC SPSS program.
# Cross-check all four unweighted yes/frequency counts against the PDF codebooks.
# 2019 has a one-column disagreement between the codebook position and SPSS.
EXPECTED = {
    2015: (15624, 'QN88', 'QN84', (19,380,265,261), (4003,3893,4086,7019)),
    2017: (14765, 'QN88', 'QN83', (19,376,265,260), (3921,3442,2923,6413)),
    2019: (13677, 'QN88', 'QN82', (19,375,265,259), (3637,2954,2930,5545)),
    2021: (17232, 'QN86', 'QN80', (19,379,263,257), (4646,4145,3219,5134)),
}
def sha(b):
    return hashlib.sha256(b).hexdigest()

def extract(year):
    data_url,syntax,book=(x for x in SOURCES if f'/{year}/' in x)
    expected_n,sleep,team,loc,expected_counts = EXPECTED[year]
    with requests.get(syntax,timeout=60)as resp:
        resp.raise_for_status()
        meta=resp.content
        fields={k.upper():int(p) for k,p in re.findall(r'(?i)\b(Q\w+)\s+([0-9]+)-\2\b',meta.decode('latin1'))}
        items=('Q3','QNPA7DAY',sleep,team)
        assert tuple(fields[x]for x in items)==loc,year
    counts,table=Counter(),Counter()
    n=0
    digest=hashlib.sha256()
    with requests.get(data_url,timeout=70,stream=True)as resp:
        resp.raise_for_status()
        pending=b''
        for payload in itertools.chain(resp.iter_content(65536),[None]):
            # split on line feeds, including files with no final line feed
            if payload is not None:digest.update(payload)
            block=b'\n' if payload is None else payload
            lines=(pending+block).split(b'\n')
            pending=lines.pop()
            for line in lines:
                if not line.strip():continue
                n+=1
                values=[chr(line[p-1])for p in loc]
                for i,x in enumerate(values):counts[i,x]+=1
                g=values[0]
                if g not in '1234' or any(x not in '12'for x in values[1:]):continue
                table[int(g)+8,tuple(int(x=='2') for x in values[1:])]+=1
    actual=tuple(counts[i,'1']for i in range(4))
    if n!=expected_n or actual!=expected_counts:
        raise ValueError(f'Frequency check {year}: {n}, {actual}, expected {expected_n}, {expected_counts}')
    entries=[(year,g,*t,table[g,t])for g in range(9,13)for t in itertools.product((0,1),repeat=3)]
    if min(row[-1]for row in entries)<=10:raise ValueError(f'{year}: cell size restriction')
    complete=sum(r[-1]for r in entries)
    note=dict(source=data_url,sha256=digest.hexdigest(),syntax=syntax,syntax_sha256=sha(meta),guide=book,fields=list(items),
              locations_1based=list(loc),counts_code_1=list(actual),rows=n,complete=complete,excluded=n-complete)
    return entries,note

def main():
    if not __debug__:raise SystemExit('Run without -O')
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--create',action='store_true',help='write new aggregates in a separate research copy')
    args=ap.parse_args()
    years={};lines=[]
    for year in EXPECTED:
        rows,note=extract(year)
        lines.extend(rows);years[year]=note
        print(year,'verified',note['complete'],'complete of',note['rows'],flush=True)
    data=io.StringIO()
    w=csv.writer(data,lineterminator='\n')
    w.writerow(['year','grade','not_active_daily','sleep_under8','no_team','count'])
    w.writerows(lines)
    contents={'csv':data.getvalue(),'json':json.dumps(dict(about='Unweighted complete records, grade 9 through 12, 8 cells per grade. No population estimates.',years=years),indent=2)+'\n'}
    for ext,value in contents.items():
        dest=OUT/('cohorts36.'+ext)
        if args.create:
            with dest.open('xb')as f:f.write(value.encode('utf8'))
        elif dest.read_bytes()!=value.encode('utf8'):raise ValueError('Different snapshot '+dest.name)
    print('PASS',len(lines),'aggregate cells')
if __name__=='__main__':main()
