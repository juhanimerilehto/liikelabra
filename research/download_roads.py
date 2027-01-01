"""Download the public Digiroad K Central Finland links, source docs and terms."""
from acquire import save,BASE
def download(kind='DR_LINKKI_K'):
    for part in (1,2):
        for suffix in ('cpg','prj','shx','dbf','shp'):
            fname=f'{kind}.{suffix}'
            save(str(part)+'-'+fname,BASE+f'Digiroad_K/shp/KESKI-SUOMI_{part}/'+fname,4*1024**2)
if __name__=='__main__':
    for s in ('LICENCE.TXT','FI_Tietolajien_kuvaus_3_2025.pdf','FI_Lueminut_3_2025.pdf'):save(s,BASE+s)
    download('DR_AJONEUVOKOHTAINEN_RAJOITUS_K')
    download()
