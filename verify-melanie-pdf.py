"""Check both distributed Melanie PDFs against the canonical online content."""
from pathlib import Path
from pypdf import PdfReader
import json,re
R=Path(__file__).parent
norm=lambda s:re.sub(r'\s+',' ',s).strip()
data=json.loads((R/'melanie-verlauf.json').read_text(encoding='utf-8'))
long=PdfReader(R/'formulare/Melanie_Pflegetagebuch_Beispiel.pdf')
short=PdfReader(R/'formulare/Melanie_Pflegetagebuch_Kurzfassung.pdf')
assert len(long.pages)==17 and len(short.pages)==2
assert len(data)==14 and sum(len(d['entries']) for d in data)==97
for i,day in enumerate(data):
    text=norm(long.pages[i+2+(i>=7)].extract_text())
    for item in [day['quote'],day['review'], *(e['text'] for e in day['entries'])]:
        assert norm(item) in text, f'Tag {i+1}: {item[:100]} fehlt im PDF'
    assert f'{sum(e["minutes"] for e in day["entries"])} Minuten' in text
    assert f'{sum(e.get("ml",0) for e in day["entries"]):,}'.replace(',','.')+' ml' in text
section=(R/'melanie-template.html').read_text(encoding='utf-8').split('<details open id="melanie-kurz">',1)[1].split('</details>',1)[0]
rows=re.findall(r'<li><a href="#melanie-tag(\d+)">Tag \d+</a>: (.*?)</li>',section)
assert [int(i) for i,_ in rows]==list(range(1,15))
for i,(_,text) in enumerate(rows):
    assert norm(text) in norm(short.pages[i//7].extract_text()), f'Kurzfassung Tag {i+1}'
print('PASS: 17-seitiges PDF mit 97 identischen Beobachtungen, Rückblicken und Summen; 14 Stichpunkte in Kurzfassung.')
