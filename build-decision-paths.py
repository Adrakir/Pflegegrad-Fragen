"""Shared progressive-enhancement case comparison for public, fictional cases."""
import json,shutil,hashlib
from pathlib import Path
from html import escape as e
R=Path(__file__).parent
D=json.loads((R/'decision-paths-data.json').read_text())
def decision_html(key):
 d=D[key];id=d['id'];cases=d['cases'];labels=d['labels']
 options=''.join(f'<option value="{e(id+"-"+c["id"])}">{e(c["title"])}</option>' for c in cases)
 articles=[]
 for c in cases:
  cid=id+'-'+c['id']
  choices=[]
  for ch in c['choices']:
   parts=''.join(f'<div class="dp-card"><h5>{e(label)}</h5><p>{e(ch[k])}</p></div>' for label,k in zip(labels,['feedback','support','next']))
   choices.append(f'<details class="dp-choice"><summary>{e(ch["title"])}</summary><div class="dp-flow">{parts}</div></details>')
  links=''.join(f'<a href="{e(url)}">{e(label)}</a>' for label,url in c['links'])
  articles.append(f'<article class="dp-case" id="{e(cid)}" aria-labelledby="{e(cid)}-title"><div class="dp-scene"><div><h3 id="{e(cid)}-title">{e(c["title"])}</h3><p>{e(c["scene"])}</p><blockquote>{e(c["voice"])}</blockquote></div><figure><img src="./assets/{e(c["image"])}" alt="" loading="lazy" width="960" height="640"><figcaption>{e(c["caption"])}</figcaption></figure></div><h4>{e(c["prompt"])}</h4><div class="dp-choices">{"".join(choices)}</div><div class="dp-links"><strong>Weiterführend:</strong> {links}</div></article>')
 return f'''<section class="dp-lab" id="{e(id)}" data-decision-lab aria-labelledby="{e(id)}-heading"><h2 id="{e(id)}-heading">{e(d["title"])}</h2><p>{e(d["intro"])}</p><div class="dp-toolbar" hidden><label for="{e(id)}-select">Situation auswählen</label><select id="{e(id)}-select" data-dp-select>{options}</select><div class="dp-controls"><button type="button" class="subtle" data-dp-prev>Vorherige Situation</button><button type="button" class="subtle" data-dp-next>Nächste Situation</button><button type="button" class="subtle" data-dp-reset>Übung zurücksetzen</button></div><p data-dp-status role="status" aria-atomic="true"></p><progress data-dp-progress max="{len(cases)}" value="0" aria-label="Angesehene Situationen"></progress></div><div class="dp-cases">{"".join(articles)}</div><p class="dp-note">Fiktive Lernübung. Ihre Auswahl wird nicht gespeichert und nicht an andere Bereiche übertragen.</p></section>'''
def add_decision_assets(html):
 for name in ['decision-paths.css','decision-paths.js']:
  digest=hashlib.sha256((R/name).read_bytes()).hexdigest()[:12]
  html=html.replace(f'./{name}"',f'./{name}?v={digest}"')
  if (R/'dist').is_dir():shutil.copy2(R/name,R/'dist'/name)
 return html
