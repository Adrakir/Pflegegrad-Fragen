"""Insert the same year controls and references before search and offline indexing."""
from pathlib import Path
import re, json, hashlib
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text()
def url(name):
 return './'+name+'?v='+hashlib.sha256((root/name).read_bytes()).hexdigest()[:12]
for asset in ('wechsel.js','wechsel.css'):
 (root/'dist'/asset).write_bytes((root/asset).read_bytes())
data=json.loads(read('care-benefits.json'))['reform']
budget=read('wechsel-budget.html.inc').replace('__RW_LIMITS__',json.dumps(data,separators=(',',':'))).replace('__RW_CAP_ROWS__',''.join('<tr><th scope="row">Pflegegrad '+str(i)+'</th><td>'+format(n,',').replace(',','.')+' Euro</td></tr>' for i,n in enumerate(data['caps'],1) if n))
def demo(mel):
 key='melanie-jahre' if mel else 'system-jahre'
 raw='0,0,8,20,0,10' if mel else '0,2,7,3,1,1'
 para=('Welche Hilfe braucht Melanie, um wirklich zu trinken? Ein Glas bereitzustellen, mehrfach zum Trinken anzuleiten oder es zum Mund zu führen sind unterschiedliche Hilfen. Allein aus der Zeit im Bett folgt keine motorische Einschränkung. Für dieses fiktive Rechenmodell setzen wir in Modul 3 acht, in Modul 4 zwanzig und in Modul 6 zehn Einzelpunkte an. In den übrigen Modulen nehmen wir für die Rechnung ausdrücklich null Punkte an; im tatsächlichen Fall sind die Angaben hierfür noch offen. Vergleichen Sie anschließend mit 26 Einzelpunkten in Modul 4.' if mel else 'Erinnerungen an Medikamente und Begleitung zum Arzt werden anders beurteilt als die Unterstützung beim Waschen. Erschöpfung allein sagt wenig darüber aus, welche Handlung jemand übernehmen muss.')
 choices=[9,10,19,20,24,25,26] if mel else [2,3,4,8]
 opts=''.join(f'<option value="{n}"'+(' selected' if n==int(raw.split(',')[3]) else '')+f'>{n} Einzelpunkte</option>' for n in choices)
 return f"""<details class="rw-case" id="{key}" data-example-raw="{raw}"><summary>Übung · dieselbe Hilfe 2026 und 2027 vergleichen</summary>
 <p>{para}</p><p><strong>Frei gewählte Übungswerte.</strong> Alle sechs Modulsummen einschließlich der Nullen sind gesetzte Annahmen, keine Bewertung der Person im Fall. Das angezeigte Ergebnis ist ausschließlich ein fiktiver Punktebereich. Fehlende Angaben im echten Rechner werden nicht als null gewertet. Ändern Sie die Summe für die Selbstversorgung und vergleichen Sie die beiden Spalten. Die übrigen fünf Summen bleiben gleich.</p>
 <div class="rw-grid" data-private><label>Modul 4 · Selbstversorgung<select data-raw="3">{opts}</select></label></div>
 <div class="rw-example-out" aria-live="polite"></div><p>Ein rechnerisch niedrigerer Grad bedeutet bei unverändertem Bedarf keine automatische Rückstufung. <a href="./index.html#jahreswechsel">Welcher Stichtag zählt?</a></p></details>"""
scripts=''.join('<script src="'+url(n)+'"></script>' for n in ('calculator-engine.js','wechsel.js'))
for page in ('index','pflegewissen','pflegegradrechner','pflegewerkstatt','kinderfall','abrechnung','melanie','fallbeispiel'):
 name=page+'.html'
 html=read(name).replace('</head>','<link rel="stylesheet" href="'+url('wechsel.css')+'"></head>')
 pattern=r'<script src="[.]/calculator-engine[.]js[^"]*"></script>'
 if re.search(pattern,html):html=re.sub(pattern,scripts,html,count=1)
 else:html=html.replace('</body>',scripts+'</body>')
 html=html.replace('src="./leon-case.js"','src="'+url('leon-case.js')+'"')
 html=html.replace('__RW_GUIDE__',read('wechsel-info.html.inc')).replace('__RW_BUDGET__',budget).replace('__RW_PICKER__',read('wechsel-picker.html.inc'))
 if page in ('index','pflegewissen'):
  card='<aside class="shared-next"><strong><a href="#jahreswechsel">Pflegegrade 2026 und 2027 im Vergleich</a></strong><p><a href="#rechtsstand">Welches Datum zählt?</a> · <a href="#hoeherstufung">Neubegutachtung und Widerspruch</a> · <a href="#leistungen2027">Restbudget 2027 berechnen</a></p></aside>'
  html=re.sub(r'<main[^>]*>',lambda m:m[0]+card,html,count=1)
 if page in ('melanie','fallbeispiel'):html=html.replace('__RW_EXAMPLE__',demo(page=='melanie'))
 assert '__RW_' not in html and html.count('src="./wechsel.js?')==1,name
 for dst in (root,root/'dist'):(dst/name).write_text(html)
