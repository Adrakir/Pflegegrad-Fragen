"""Generate the public future-plan page from verified research data."""
from pathlib import Path
from html import escape,unescape
import re,json,hashlib,shutil,runpy
R=Path(__file__).parent
D=json.loads((R/'melanie-zukunft-data.json').read_text())
def e(s):return escape(str(s),quote=True)
def mark(s):
 # Authored, checked inline markup only; reference numbers use the source list.
 return re.sub(r'\[(\d+(?:[–,\s]+\d+)*)\]',lambda m:f'<a class="mz-ref" href="#quelle-{re.match(r"[0-9]+",m[1]).group()}">{m[0]}</a>',s)
def contact_text(s):
 # Match contact fields only, never street numbers in prose.
 s=re.sub(r'([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})',lambda m:f'<a href="mailto:{m[0]}">{m[0]}</a>',s)
 s=re.sub(r'(?<![\w/])((?:0\d{2,5}[ -]\d[\d -]{3,}\d)|116 016)(?![\w])',lambda m:f'<a href="tel:{re.sub(r"[^0-9]","",m[0])}">{m[0]}</a>',s)
 return s
def source_links(refs):
 return ' · '.join(f'<a href="{e(url)}" target="_blank" rel="noopener noreferrer">{e(label)} ↗</a>' for n in refs for label,url in D['sources'][str(n)][1])
def age_group(v):
 if 'Studentinnen' in v:return 'beruf'
 if v=='18–25' or v=='Junge Erwachsene':return 'jung'
 if v=='ab 18':return 'ab18'
 return 'erwachsen'
def contact(c):
 target='Frauenbezogen' if c['target']=='frauen' else 'Allgemein'
 mode={'online':'Online','praesenz':'Präsenz','beides':'Online / Präsenz','unklar':'Zugang erfragen'}[c['mode']]
 return f'''<article class="mz-contact" id="{c['id']}" data-category="{e(c['category'])}" data-target="{c['target']}" data-age="{age_group(c['age'])}" data-mode="{c['mode']}">
 <div class="mz-tags"><span>{e(c['category'])}</span><span>{target}</span><span>{mode}</span></div>
 <h3>{e(c['name'])}</h3><p class="mz-contact-area">{e(c['region'])} · {e(c['age'])}</p><p><strong>{e(c['kind'])}</strong></p><p>{mark(c['description'])}</p>
 <p class="mz-address">{contact_text(c['address'])}</p><details><summary>Frage für die erste Kontaktaufnahme</summary><p>{mark(c['question'])}</p></details>
 <p class="mz-source-links">{source_links(c['refs'])}</p></article>'''
def block(b):
 t=b['type'];a=b['args']
 if t=='h':return '<h3>'+mark(a[0])+'</h3>'
 if t=='para':return '<p>'+mark(a[0])+'</p>'
 if t=='box':return '<aside class="mz-note">'+mark(a[0])+'</aside>'
 if t=='bullets':return '<ul>'+''.join('<li>'+mark(x)+'</li>' for x in a)+'</ul>'
 if t=='table':
  return '<div class="mz-table" tabindex="0" role="region" aria-label="Tabelle – bei Bedarf seitlich scrollen"><table><thead><tr>'+''.join('<th scope="col">'+mark(x)+'</th>' for x in a[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join(('<th scope="row">' if i==0 else '<td>')+mark(x)+('</th>' if i==0 else '</td>') for i,x in enumerate(row))+'</tr>' for row in a[1])+'</tbody></table></div>'
 if t=='contact':return '<div class="mz-inline-contact"><h3>'+e(a[0])+'</h3><p><strong>'+e(a[1])+'</strong></p><p>'+mark(a[2])+'</p><p>'+contact_text(a[3])+'</p><p>'+mark(a[4])+'</p></div>'
 if t=='photo_side':return '<p>'+mark(a[1])+'</p>'
 raise ValueError(t)
def chapter(s):
 return f'<details class="mz-chapter" id="{s["id"]}"><summary>{e(s["title"])}</summary><div class="mz-chapter-body"><p class="mz-intro">{e(s["intro"])}</p>{"".join(block(b) for b in s["blocks"])}</div></details>'
tasks=["Ärztliche und alltägliche Hilfe nach meinem Bedarf klären","Eine vertraute Person um Unterstützung bitten","EUTB kontaktieren oder einen Termin vorbereiten","Eine Frauen- oder Selbsthilfegruppe unverbindlich kennenlernen","Assistenz, Wohnen oder Jugendhilfe mit Beratung prüfen","Reha-Beratung / Leistungen zur Teilhabe am Arbeitsleben klären","Ein Bildungsangebot unverbindlich ansehen","Erholungszeit und ein selbstgewähltes Interesse einplanen"]
paths=runpy.run_path(str(R/'build-decision-paths.py'))
html=(R/'melanie-zukunft-template.html').read_text().replace('__DECISION_PATHS__',paths['decision_html']('future'))
html=paths['add_decision_assets'](html)
for k,v in {'CATEGORIES':''.join(f'<option value="{e(x)}">{e(x)}</option>' for x in sorted({c['category'] for c in D['contacts']})),'CONTACTS':''.join(contact(c) for c in D['contacts']),'TASKS':''.join(f'<label class="mz-check"><input type="checkbox" data-task="{i}"><span>{e(t)}</span></label>' for i,t in enumerate(tasks)),'SECTIONS':''.join(chapter(s) for s in D['sections']),'SOURCES':''.join(f'<li id="quelle-{n}"><strong>{e(title)}</strong> · {source_links([int(n)])}</li>' for n,(title,links) in D['sources'].items())}.items():html=html.replace('__'+k+'__',v)
for name in ['melanie-zukunft.css','melanie-zukunft.js','app-usability.css','app-usability.js']:
 if (R/name).is_file():
  version=hashlib.sha256((R/name).read_bytes()).hexdigest()[:12]
  html=html.replace(f'"./{name}"',f'"./{name}?v={version}"')
(R/'melanie-zukunft.html').write_text(html)
if (R/'dist').is_dir():
 (R/'dist/melanie-zukunft.html').write_text(html)
 for name in ['melanie-zukunft.css','melanie-zukunft.js']:
  shutil.copy2(R/name,R/'dist'/name)

 for f in (R/'assets').glob('melanie-zukunft-*.webp'):
  shutil.copy2(f,R/'dist/assets'/f.name)
