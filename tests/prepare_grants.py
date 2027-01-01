"""Additional validation splits. Needs the Helsinki workbook, not used by the app."""
from pathlib import Path
import sys,collections,random,openpyxl
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'))
from prepare_data import src,save
def build(folder):
    book=openpyxl.load_workbook(src/'avustukset.xlsx',data_only=True,read_only=True)
    records=list(book.active.values)[1:]
    for year in [2023,2024]:
        award=collections.Counter()
        for name,_,typ,kind,yr,amount in records:
            if str(typ).startswith('Liikunta:') and 'Laitosavustus' not in typ and int(yr)==year and amount>0:
                award[name.strip(),kind.strip()]+=amount
        names=sorted(set(a for a,k in award));random.Random(73000+year).shuffle(names)
        codes={v:f'Y{year}-{n:03d}' for n,v in enumerate(names,1)}
        save(21,'org stream amount',sorted((codes[a],k,round(v,2)) for (a,k),v in award.items()),path=folder/f'grants{year}.csv')

if __name__=='__main__':build(ROOT/'tests/other')
