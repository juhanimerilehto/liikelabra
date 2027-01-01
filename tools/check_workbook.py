"""Read the distributed workbook and compare tables, units, links and values to CSV.
Only uses the Python standard library. This check never modifies the workbook.
"""
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import csv, json, math, datetime

ROOT=Path(__file__).resolve().parents[1]
def data(file):
    return json.loads((ROOT/'src'/file).read_text(encoding='utf8'))

def verify():
    spec=data('specs.json')['tools']
    source=data('notes.json')
    with ZipFile(ROOT/'jakelu/Liikelabra-esimerkit.xlsx') as book:
        assert book.testzip() is None
        assert not any(n.lower().endswith('vbaproject.bin') or n.startswith('xl/externalLinks/') for n in book.namelist())
        xml=lambda s:ET.fromstring(book.read(f'xl/{s}.xml'))
        shared=[''.join(t.text or '' for t in s.iterfind('.//{*}t')) for s in xml('sharedStrings')]
        def values(row):
            d={}
            for c in row.findall('{*}c'):
                idx=c.get('r')
                t=c.get('t')
                assert t!='e',idx
                x=c.findtext('{*}v','')
                if t=='s':x=shared[int(x)]
                if t=='inlineStr':x=''.join(v.text or '' for v in c.iterfind('.//{*}t'))
                d[idx[0]]=x
            return d
        names=[s.get('name') for s in xml('workbook').findall('.//{*}sheet')]
        assert names==['Aloita','Kentät']+[str(s['id'])+' '+s['name'] for s in spec]
        index,guide=[xml('worksheets/sheet'+str(n)) for n in [1,2]]
        for x in [index,guide]:
            for row in x.findall('.//{*}row'):values(row)
        f=[k.text for k in index.findall('.//{*}f')]
        links=[k.text.split('"')[1] for k in guide.findall('.//{*}f')]
        expected=[source['sources'][k]['url'] for s in spec for k in source['notes'][str(s['id'])]['primarySources'] if source['sources'][k].get('url')]
        assert links==expected
        guide_by_row={int(row.get('r')):values(row) for row in guide.findall('.//{*}row')}
        n=6
        linecount=valuecount=0
        for ix,s in enumerate(spec):
            key=s['id']
            name=names[ix+2]
            fields=s['fields']
            assert f[2*ix]==f'''HYPERLINK("#'{name}'!A1","{name}")'''
            assert f[2*ix+1]==f"COUNTA(Aineisto{key}[{fields[0][0]}])"
            for field,_,fi,en in fields:
                rec=guide_by_row[n]
                assert [rec[k] for k in 'BCDE']==[name,field,fi,en]
                n+=1
            sheet=xml(f'worksheets/sheet{ix+3}')
            assert sheet.find('.//{*}pane').get('state')=='frozen'
            rows=sheet.findall('.//{*}row')
            assert len(sheet.findall('.//{*}f'))==0
            with open(ROOT/f'examples/{key}.csv',encoding='utf8',newline='') as f0:
                table=list(csv.reader(f0))
            assert len(rows)==len(table)
            assert xml(f'tables/table{ix+1}').get('ref')=='A1:'+chr(64+len(fields))+str(len(table))
            linecount+=len(table)-1
            for i,(r,raw) in enumerate(zip(rows,table)):
                got=values(r)
                assert len(raw)==len(fields)
                for j,((col,kind,*_),want) in enumerate(zip(fields,raw)):
                    actual=got.get(chr(65+j),'')
                    if not i or not want or kind in ('s','s?'):
                        assert actual==want,(key,i,col,want,actual)
                    elif kind=='date' and 'T' in actual:
                        assert actual==want+'T00:00:00.000Z',(key,i,col,want,actual)
                    else:
                        value=(datetime.date.fromisoformat(want)-datetime.date(1899,12,30)).days if kind=='date' else float(want)
                        assert math.isclose(float(actual),value,rel_tol=0,abs_tol=1e-9),(key,i,col,want,actual)
                    if i:valuecount+=1
        assert n-6==sum(len(s['fields']) for s in spec)
        print(f'PASS. {len(names)} worksheets, {len(links)} source links, {linecount} rows and {valuecount} data cells match the CSV inputs.')
if __name__=='__main__':verify()
