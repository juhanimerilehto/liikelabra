"""Acquire public training timetables to verify the applied case. No source PDFs are redistributed."""
from acquire import save,D
SOURCES=[
 "https://admin.espoo.fi/sites/default/files/2025-11/Hydrohex%20viikkokalenteri%20syksy%202025%20Matinkyl%C3%A4.pdf",
 "https://admin.espoo.fi/sites/default/files/2025-09/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf",
 "https://admin.espoo.fi/sites/default/files/2025-11/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf"
]
if __name__=='__main__':
    for i,url in enumerate(SOURCES):
        save(f'espoo{i}.pdf',url,limit=8000000)
