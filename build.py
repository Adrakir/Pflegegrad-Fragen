import os
import sys
# Windows: UTF-8 erzwingen, damit read_text()/write_text() nicht an cp1252 scheitern.
if os.name=='nt' and not sys.flags.utf8_mode:
 os.environ['PYTHONUTF8']='1';os.execv(sys.executable,[sys.executable]+sys.argv)
import json
import re
import runpy
import hashlib
import shutil
from html import escape
from pathlib import Path

root=Path(__file__).parent

PAGES=['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html','gdb.html','meine-vorbereitung.html','kinderfall.html','pflegezentrum.html','pflegewerkstatt.html','pflegecampus.html','pflegeakademie.html']
def inject_shared(css,js,before_first_script):
 """Bettet ein CSS/JS-Paar mit Cache-Hash in alle Seiten ein; Reihenfolge und Einfügepunkte bleiben exakt wie bei den früheren Einzelschleifen."""
 for asset in [css,js]:
  shutil.copy2(root/asset,root/'dist'/asset)
 css_digest=hashlib.sha256((root/css).read_bytes()).hexdigest()[:12]
 js_digest=hashlib.sha256((root/js).read_bytes()).hexdigest()[:12]
 for page in PAGES:
  html=(root/page).read_text().replace('</head>','<link rel="stylesheet" href="./'+css+'?v='+css_digest+'"></head>')
  if before_first_script:
   first_script=html.index('<script')
   html=html[:first_script]+'<script src="./'+js+'?v='+js_digest+'"></script>'+html[first_script:]
  else:
   html=html.replace('</body>','<script src="./'+js+'?v='+js_digest+'"></script></body>')
  (root/page).write_text(html)
  (root/'dist'/page).write_text(html)

questions=json.loads((root/'questions.json').read_text())
assert len(questions)==100 and len({q['q'] for q in questions})==100
template=(root/'template.html').read_text()
data=json.dumps([dict(q,id=i+1) for i,q in enumerate(questions)],ensure_ascii=False).replace('</','<\\/')
html=template.replace('__QUESTIONS__',data).replace('__INTERVIEW_TRAINING__',(root/'interview-training.html.inc').read_text()).replace('__INTERVIEW_DATA__',json.dumps(json.loads((root/'interview-training-data.json').read_text()),ensure_ascii=False).replace('</','<\\/'))
(root/'dist').mkdir(exist_ok=True)
for asset in ['interview-training.js','interview-training.css']:
 digest=hashlib.sha256((root/asset).read_bytes()).hexdigest()[:12]
 html=html.replace('./'+asset+'"','./'+asset+'?v='+digest+'"')
 shutil.copy2(root/asset,root/'dist'/asset)

(root/'dist/fallbeispiel.html').write_text(html)
(root/'fallbeispiel.html').write_text(html)
care=json.loads((root/'care-benefits.json').read_text())
assert [g['grade'] for g in care['grades']]==[1,2,3,4,5]
base_css=template.split('<style>',1)[1].split('</style>',1)[0]
guide=(root/'care-template.html').read_text().replace('__BASE_CSS__',base_css).replace('__CARE_CSS__',(root/'care.css').read_text()).replace('__REASSESSMENT_HTML__',(root/'reassessment.html.inc').read_text()).replace('__FAQ_HTML__',(root/'faq.html.inc').read_text()).replace('__FAQ_CSS__',(root/'faq.css').read_text()).replace('__CARE_DATA__',json.dumps(care,ensure_ascii=False))
guide=guide.replace('__BERATUNGSWEG_HTML__',(root/'beratungsweg.html.inc').read_text())
for asset in ['beratungsweg.js','beratungsweg.css']:
 digest=hashlib.sha256((root/asset).read_bytes()).hexdigest()[:12]
 guide=guide.replace('./'+asset+'"','./'+asset+'?v='+digest+'"')
 shutil.copy2(root/asset,root/'dist'/asset)
faq_digest=hashlib.sha256((root/'faq.js').read_bytes()).hexdigest()[:12]
guide=guide.replace('src="./faq.js"','src="./faq.js?v='+faq_digest+'"')
(root/'dist/faq.js').write_text((root/'faq.js').read_text())
(root/'pflegewissen.html').write_text(guide)
(root/'dist/pflegewissen.html').write_text(guide)
(root/'index.html').write_text(guide)
(root/'dist/index.html').write_text(guide)
print('Pflegegrad-Fragen: 100 Fragen plus Pflegegrade & Leistungen 2026 erstellt.')

calculator=json.loads((root/'calculator-data.json').read_text())
assert sum(len(m['items']) for m in calculator['modules'])==64
calc=(root/'calculator-template.html').read_text().replace('__WEIGHTING_HTML__',(root/'weighting.html.inc').read_text()).replace('__BASE_CSS__',base_css).replace('__PREPARATION_CSS__',(root/'preparation.css').read_text()).replace('__PREPARATION_HTML__',(root/'preparation.html.inc').read_text()).replace('__CALCULATOR_DATA__',json.dumps(calculator,ensure_ascii=False).replace('</','<\\/')).replace('__CARE_DATA__',json.dumps(care,ensure_ascii=False))
for script in ['calculator-engine.js','calculator-session.js','calculator.js','preparation-engine.js','preparation.js']:
 digest=hashlib.sha256((root/script).read_bytes()).hexdigest()[:12]
 calc=calc.replace('src="./'+script+'"','src="./'+script+'?v='+digest+'"')
(root/'pflegegradrechner.html').write_text(calc)
(root/'dist/pflegegradrechner.html').write_text(calc)
for asset in ['calculator-engine.js','calculator-session.js','calculator.js','preparation-engine.js','preparation.js']:
 (root/'dist'/asset).write_text((root/asset).read_text())
print('Pflegegradrechner: 64 Kriterien und sechs Module erstellt.')

(root/'dist/assets').mkdir(exist_ok=True)
shutil.copy2(root/'assets/weidenherz-logo.png',root/'dist/assets/weidenherz-logo.png')

# A static, accessible directory: browsing links never transmits app inputs.
applications=json.loads((root/'online-applications.json').read_text())
online_cards=[]
for c in applications['insurers']:
 links=''.join('<a href="'+escape(l['url'],quote=True)+'" target="_blank" rel="noopener"><span>'+escape(l['label'])+'</span><small>'+escape(l['note'])+'</small></a>' for l in c['links'])
 online_cards.append('<article class="online-application-card" id="online-'+escape(c['id'])+'" data-online-insurer="'+escape(c['id'])+'"><span class="online-kind">'+escape(c['kind'])+'</span><h3>'+escape(c['name'])+'</h3><p>'+escape(c['info'])+'</p><div class="online-actions">'+links+'</div><p class="learning-note">Links geprüft: '+escape(applications['checked'])+' · öffnet die offizielle Kassenseite.</p></article>')
options=''.join('<option value="'+escape(c['id'])+'">'+escape(c['name'])+'</option>' for c in applications['insurers'])
online_html='<section id="online-antraege"><h2>Online-Anträge bei Ihrer Pflegekasse</h2><p>Für Versicherte in Niedersachsen: Wählen Sie Ihre eigene Kranken-/Pflegekasse. Die bundesweiten Portale gelten auch hier. Diese Auswahl umfasst die acht Kassen aus der Adressübersicht und ist keine vollständige Liste aller Kassen.</p><p><strong>Online-Antrag, Mitgliederportal und PDF-Upload sind verschieden.</strong> Am Link steht, welcher Weg angeboten wird. Ein Linkaufruf stellt noch keinen Antrag; Angaben erst auf der offiziellen Kassenseite eingeben und dort die Eingangsbestätigung sichern. Für eine Vertretung die Vorgaben zur Vollmacht beachten.</p><label class="online-chooser" for="onlineInsurer">Eigene Pflegekasse auswählen<select id="onlineInsurer"><option value="">Alle acht Kassen ansehen</option>'+options+'</select></label><p id="onlineCount" role="status">Alle acht Kassen angezeigt.</p><div class="online-application-grid">'+''.join(online_cards)+'</div><p>Ihre Kasse fehlt? Über die <a href="https://www.gkv-spitzenverband.de/service/krankenkassenliste/krankenkassen.jsp" target="_blank" rel="noopener">offizielle GKV-Kassenliste</a> die eigene Kasse öffnen und deren Pflegeanträge suchen. <a href="#kontakte">Zu Besuchs- und Postanschriften</a></p><p class="learning-note">Dies sind Wege für Anträge und Belege. Für einen Widerspruch die Rechtsbehelfsbelehrung und zulässige Form gesondert beachten; nicht jeder Upload ist dafür geeignet.</p></section>'
# Public directory: no booking, provider embeds, geolocation or private inputs.
local_services=json.loads((root/'local-services.json').read_text())
provider_cards=[]
provider_labels={'fenster':'Fenster & Reinigung','garten':'Gartenpflege','fahrt':'Fahrdienst','waesche':'Wäschepflege','essen':'Mahlzeitenlieferung'}
for provider in local_services['providers']:
 city_name=escape(provider.get('cityLabel',{'ha':'Hannover','os':'Osnabrück'}[provider['city']]))
 sources=[('Firmenwebsite: Angebot und Kontakt',provider['url'])]
 if provider.get('contactSource'):sources.append(('Weitere Kontaktquelle',provider['contactSource']))
 links=''.join('<a data-reviewed="2026-10-27" href="'+escape(url,quote=True)+'" target="_blank" rel="noopener">'+escape(label)+'</a>' for label,url in sources)
 address='<br>'.join(escape(line) for line in provider['address']) if provider['address'] else 'Hannover und Region · Kontakt über Firmenwebsite und Telefon; hier keine bestätigte Straßenanschrift.'
 phone=''.join(c for c in provider['phone'] if c.isdigit())
 provider_cards.append('<article class="card local-provider" id="firma-'+escape(provider['id'])+'" data-provider-city="'+provider['city']+'" data-provider-type="'+provider['type']+'"><div class="badge-row"><span>'+city_name+'</span><span>'+provider_labels[provider['type']]+'</span></div><h3>'+escape(provider['name'])+'</h3><ul>'+''.join('<li>'+escape(t)+'</li>' for t in provider['services'])+'</ul><address>'+address+'</address><a class="provider-phone" href="tel:'+phone+'">Anrufen: '+escape(provider['phone'])+'</a><a class="provider-website" data-reviewed="2026-10-27" href="'+escape(provider['url'],quote=True)+'" target="_blank" rel="noopener">Firmenwebsite öffnen</a><p class="provider-funding"><strong>Abrechnung:</strong> '+escape(provider['funding'])+'</p><details><summary>Firmenquellen und Prüfstand</summary><div class="provider-sources">'+links+'</div><p class="small">Leistungsangebot und Kontakt geprüft: '+local_services['checked']+'. Nicht telefonisch bestätigt; Termine, Mindestauftrag, Einzugsgebiet und Preise direkt erfragen.</p></details></article>')
provider_html='<section id="dienstleister-vorort" class="household-help"><h2>Konkrete Firmen in Hannover und Osnabrück</h2><p>Reinigungsbetriebe, Gartenbauunternehmen, Taxi- und Krankenfahrunternehmen, Wäschereien und Menülieferanten mit eigenen Leistungen. Osnabrück umfasst hier auch einen ausdrücklich gekennzeichneten Betrieb aus dem nahen Umland mit Angebot für den Raum Osnabrück. Keine Haushaltsvermittlungsagenturen oder Alltagsbetreuungsdienste in dieser Auswahl. Die Liste ist keine Rangfolge und keine vollständige Marktübersicht.</p><p class="notice household-note"><span><strong>Firmenangebot ist keine Erstattungszusage.</strong> Für keinen der aufgeführten Betriebe wurde hier eine passende AZUA-Anerkennung bestätigt. Bei Fensterreinigung deshalb vor Auftrag den konkreten anerkannten Abrechnungsweg nachweisen lassen; ohne Nachweis privat planen. Bei Gartenpflege gelten die oben beschriebenen Ausschlüsse, bei Krankenfahrten die Regeln der Krankenversicherung.</span></p><div class="contact-controls"><label for="providerCity">Ort<select id="providerCity"><option value="all">Hannover und Osnabrück</option><option value="ha">Hannover</option><option value="os">Osnabrück</option></select></label><label for="providerType">Gesuchte Hilfe<select id="providerType"><option value="all">Alle Dienste</option><option value="fenster">Fenster und Reinigung</option><option value="garten">Gartenpflege</option><option value="fahrt">Fahrdienst / Krankenfahrt</option><option value="waesche">Wäsche / Abholservice</option><option value="essen">Essen auf Rädern / Menüservice</option></select></label></div><button type="button" id="providerReset" class="secondary">Alle Firmen anzeigen</button><p id="providerCount" role="status">Alle '+str(len(local_services['providers']))+' Firmen angezeigt.</p><div class="grid2 local-provider-grid">'+''.join(provider_cards)+'</div><p class="small">Angaben stammen aus den verlinkten Firmenwebsites, Prüfstand '+local_services['checked']+'. Die Adressen sind veröffentlichte Firmenanschriften, keine bestätigten Beratungs- oder Besuchsstellen. Externe Seiten erst beim Öffnen des Links; es werden keine App-Eingaben weitergegeben.</p><details class="card"><summary>Was frage ich das Unternehmen?</summary><ul><li>Führen Sie genau diese Arbeit an meiner Adresse aus? Wie hoch sind Endpreis, Mindestauftrag, Anfahrt und Zusatzkosten?</li><li>Falls Pflegekassen-Erstattung gewünscht: Welche aktuelle Anerkennung oder Zulassung umfasst gerade diese Tätigkeit? Können Sie sie mir vorlegen?</li><li>Bei Fahrten: sitzend, im Rollstuhl oder mit Tragestuhl? Treppen, Begleitperson, Hilfsmittel, Hin- und Rückfahrt vorher absprechen.</li><li>Bei Wäsche: Abholung bis zur Wohnungstür? Preis pro Stück oder Kilogramm, Mindestmenge, Liefergebühr, Rückgabe und Bügeln eingeschlossen?</li><li>Bei Menüs: Wird meine Adresse beliefert? Warm oder zum Aufwärmen, auch am Wochenende? Gesamtpreis mit Lieferung, Behältern und Abbestellfrist klären.</li><li>Bei Krankenfahrten: Welche Verordnung und gegebenenfalls Genehmigung brauche ich, wie rechnen Sie ab, welcher Eigenanteil bleibt?</li></ul></details></section>'
everyday_cases_html=runpy.run_path(str(root/'build-everyday-cases.py'))['everyday_cases_html']
for picture in (root/'assets').glob('alltag-*.webp'):
 shutil.copy2(picture,root/'dist/assets'/picture.name)
billing=(root/'abrechnung-template.html').read_text().replace('__BASE_CSS__',base_css).replace('__ONLINE_APPLICATIONS__',online_html).replace('__EVERYDAY_CASES__',everyday_cases_html).replace('__HOUSEHOLD_HELP__',(root/'household-help.html.inc').read_text()).replace('__TRANSPORT_HELP__',(root/'transport-help.html.inc').read_text()).replace('__EVERYDAY_HELP__',(root/'everyday-services.html.inc').read_text()).replace('__LOCAL_PROVIDERS__',provider_html).replace('__BILLING_DATA__',json.dumps(json.loads((root/'billing-data.json').read_text()),ensure_ascii=False).replace('</','<\\/'))
for asset in ['abrechnung.css','abrechnung.js']:
 digest=hashlib.sha256((root/asset).read_bytes()).hexdigest()[:12]
 billing=billing.replace('./'+asset+'"','./'+asset+'?v='+digest+'"')
 shutil.copy2(root/asset,root/'dist'/asset)
(root/'abrechnung.html').write_text(billing)
(root/'dist/abrechnung.html').write_text(billing)
shutil.copytree(root/'formulare',root/'dist/formulare',dirs_exist_ok=True)
print('Abrechnung Niedersachsen: fünf Leistungsarten, Nachbarschaftshilfe, sechs PDF-Bögen und acht Kassenkontakte erstellt.')

runpy.run_path(str(root/'build-gdb.py'))
for picture in (root/'assets').glob('kind-*.svg'):
 shutil.copy2(picture,root/'dist/assets'/picture.name)
leon_data={'modules':json.loads((root/'calculator-data.json').read_text())['modules'],'caseData':json.loads((root/'leon-case-data.json').read_text())}
child=(root/'kinderfall-template.html').read_text().replace('__BASE_CSS__',base_css).replace('__LEON_DATA__',json.dumps(leon_data,ensure_ascii=False).replace('</','<\\/'))
shutil.copy2(root/'leon-case.js',root/'dist/leon-case.js')
(root/'kinderfall.html').write_text(child)
(root/'dist/kinderfall.html').write_text(child)

runpy.run_path(str(root/'build-zentrum.py'))
runpy.run_path(str(root/'build-werkstatt.py'))
runpy.run_path(str(root/'build-campus.py'))
runpy.run_path(str(root/'build-akademie.py'))

# Shared reading aids are added after the established page-specific handlers.
inject_shared('app-usability.css','app-usability.js',before_first_script=False)
print('Leseführung, mobile Bedienung und einheitliche Bedienhilfen eingebunden.')

inject_shared('care-visuals.css','care-visuals.js',before_first_script=True)
print('Bereichsbilder, Gesprächsillustrationen, Bildauswahl, Punktediagramm und startbare Ablaufanimationen eingebunden.')

# Contextual learning pictures and local-only interaction helpers.
inject_shared('care-learning.css','care-learning.js',before_first_script=True)
print('Sechs kontextbezogene Bildhilfen und offizielle Online-Antragswege eingebunden.')

# Interactive explanations inherit the app's existing controls and preferences.
inject_shared('care-explain.css','care-explain.js',before_first_script=True)
print('Gekoppelte Balken, Zeitstrahlen, Guthabenkalender, Tagesform, Antwortvergleiche und Antragsrollen eingebunden.')

# Keep navigation consistent while preserving the established page templates.
for page in ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html']:
 html=(root/page).read_text()
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+'<a class="subtle" href="./gdb.html">GdB &amp; Ausweis</a><a class="subtle" href="./meine-vorbereitung.html">Meine Vorbereitung</a>'+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html']:
  html=html.replace('<nav class="care-jump"','<aside class="shared-next"><strong>Auch gut vorbereitet?</strong><p><a href="./gdb.html">GdB &amp; Schwerbehindertenausweis verstehen</a> · <a href="./meine-vorbereitung.html">Eigene Aufgaben und Unterlagen ordnen</a></p></aside><nav class="care-jump"',1)
 (root/page).write_text(html);(root/'dist'/page).write_text(html)

# Add the child case without replacing the adult case and calculator.
for page in PAGES:
 if page in ['kinderfall.html','pflegezentrum.html','pflegewerkstatt.html','pflegecampus.html','pflegeakademie.html']:continue
 html=(root/page).read_text()
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+'<a class="subtle" href="./kinderfall.html">Fallbeispiel Kinder</a>'+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html','fallbeispiel.html']:
  marker=re.search(r'<main[^>]*>',html)
  if marker:
   card='<aside class="shared-next"><strong>Pflegegrad für ein Kind beantragen?</strong><p><a href="./kinderfall.html">Ausführliches Fallbeispiel Kinder – Autismus und ADHS, Alltag, Antrag und Begutachtung</a></p></aside>'
   html=html[:marker.end()]+card+html[marker.end():]
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
# Preserve all original navigation and make the new role entry discoverable.
for page in PAGES:
 if page in ['pflegezentrum.html','pflegewerkstatt.html','pflegecampus.html','pflegeakademie.html']:continue
 html=(root/page).read_text()
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+'<a class="subtle" href="./pflegezentrum.html">Pflegezentrum · Lernen &amp; Beratung</a>'+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html']:
  marker=re.search(r'<main[^>]*>',html)
  if marker:
   card='<aside class="shared-next"><strong>Neu: Weidenherz-Pflegezentrum</strong><p><a href="./pflegezentrum.html">Zehn Bereiche für Beratung, Pflegepraxis, Therapie, Ausbildung und Angehörige öffnen</a> · interaktive Lernfälle und zentrale PDF-Bibliothek.</p></aside>'
   html=html[:marker.end()]+card+html[marker.end():]
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
# Add a single additive path without removing any prior links.
for page in PAGES:
 if page in ['pflegewerkstatt.html','pflegecampus.html','pflegeakademie.html']:continue
 html=(root/page).read_text()
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+'<a class="subtle" href="./pflegewerkstatt.html">Pflegewerkstatt</a>'+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html','pflegezentrum.html','kinderfall.html']:
  marker=re.search(r'<main[^>]*>',html)
  if marker:
   card='<aside class="shared-next"><strong>Pflegewerkstatt</strong><p><a href="./pflegewerkstatt.html#kinderrechner">Kinderrechner für alle Altersstufen</a> · <a href="./pflegewerkstatt.html#fallakten">Weitere Fallakten</a> · <a href="./pflegewerkstatt.html#akademie">Pflegeakademie</a> · <a href="./pflegewerkstatt.html#datensicherung">Verschlüsselte Sicherung</a></p></aside>'
   html=html[:marker.end()]+card+html[marker.end():]
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
# Campus links are additive; all existing sections stay in place.
for page in PAGES:
 if page in ['pflegecampus.html','pflegeakademie.html']:continue
 html=(root/page).read_text()
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+'<a class="subtle" href="./pflegecampus.html">Pflegecampus</a>'+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html','pflegezentrum.html','pflegewerkstatt.html']:
  marker=re.search(r'<main[^>]*>',html)
  if marker:
   card='<aside class="shared-next"><strong>Pflegecampus</strong><p><a href="./pflegecampus.html">Acht neue Arbeits- und Lernbereiche</a> · <a href="./pflegecampus.html#beratung">Antragsbegleiter</a> · <a href="./pflegecampus.html#lernen">Lernpfade</a> · <a href="./pflegecampus.html#selbst">Mein Alltag</a></p></aside>'
   html=html[:marker.end()]+card+html[marker.end():]
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
# Academy is additive and discoverable through all existing pages.
for page in PAGES:
 if page=='pflegeakademie.html':continue
 html=(root/page).read_text()
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+'<a class="subtle" href="./pflegeakademie.html">Pflegeakademie · Anatomie &amp; Prüfung</a>'+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html','pflegecampus.html','pflegewerkstatt.html']:
  marker=re.search(r'<main[^>]*>',html)
  if marker:
   card='<aside class="shared-next"><strong>Pflegeakademie</strong><p><a href="./pflegeakademie.html#rollenwegweiser">Mein Weg · acht Perspektiven</a> · <a href="./pflegeakademie.html#anatomie">Visuelle Anatomie</a> · <a href="./pflegeakademie.html#unterricht">33 Unterrichtseinheiten</a> · <a href="./pflegeakademie.html#pruefung">Prüfungstraining</a> · <a href="./pflegeakademie.html#therapiewerkstatt">Therapie</a> · <a href="./pflegeakademie.html#komplexe-faelle">Komplexe Fälle</a> · <a href="./pflegeakademie.html#kommunikationstafel">Wünsche zeigen</a> · <a href="./pflegeakademie.html#anatomie-atlas">Anatomieatlas</a> · <a href="./pflegeakademie.html#pruefungslabor">Prüfungslabor</a> · <a href="./pflegeakademie.html#entscheidungslabor">Entscheidungslabor</a> · <a href="./pflegeakademie.html#verlaufsstudio">Verlaufsstudio</a> · <a href="./pflegeakademie.html#dokumentationslabor">Dokumentation &amp; Übergabe</a> · <a href="./pflegeakademie.html#pflegeplanungssimulator">Pflegeplanungssimulator</a></p></aside>'
   html=html[:marker.end()]+card+html[marker.end():]
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
# Add the adult case without altering the existing case's form or storage.
runpy.run_path(str(root/'build-melanie.py'))
runpy.run_path(str(root/'build-melanie-zukunft.py'))
for page in PAGES:
 html=(root/page).read_text()
 link='<a class="subtle" href="./melanie.html">Melanie · 19 Jahre</a>'
 html=re.sub(r'(<nav class="section-nav"[^>]*>)(.*?)(</nav>)',lambda m:m[1]+m[2]+link+m[3],html,count=1,flags=re.S)
 if page in ['index.html','pflegewissen.html','fallbeispiel.html']:
  marker=re.search(r'<main[^>]*>',html)
  card='<aside class="shared-next"><strong><a href="./melanie.html">Melanie, 19 · Wenn die Kraft zum Aufstehen fehlt</a></strong><p>Depression, Fatigue und Hilfe durch die Mutter · <a href="./melanie.html#melanie-alltag">Bildergeschichte</a> · <a href="./melanie.html#melanie-woche">Beispieltagebuch · 14 Tage</a> · <a href="./formulare/Melanie_Pflegetagebuch_Beispiel.pdf">Ausgefülltes PDF</a> · <a href="./melanie.html#melanie-fragen">100 Fragen an Melanie</a> · <a href="./melanie-zukunft.html">Zukunftsplan · junge autistische Frauen, Hilfen &amp; Beruf</a></p></aside>'
  html=html[:marker.end()]+card+html[marker.end():]
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
# Theme assets must be in the offline allowlist; JS mounts after shared controls.
# Shared public index, application comfort controls, and optional offline bundle.
runpy.run_path(str(root/'build-wechsel.py'))
# Put the primary orientation before the additive announcement cards.
# Move existing nodes only: all links, artwork, notices and anchor IDs stay available.
for page in ['index.html','pflegewissen.html']:
 html=(root/page).read_text()
 main=re.search(r'<main class="main care-main">',html)
 hero=re.search(r'<section class="care-hero">.*?</section>',html,re.S)
 quick=re.search(r'<section class="quick-orient"[^>]*>.*?</section>',html,re.S)
 assert main and hero and quick and main.end()<hero.start()<quick.start()
 intro=re.search(r'(<div class="eyebrow">.*?</div><h1>.*?</h1><p class="intro">.*?</p>)',hero[0],re.S)
 assert intro
 remaining_hero=hero[0].replace(intro[0],'',1)
 notices=html[main.end():hero.start()]+html[hero.end():quick.start()]
 html=(html[:main.start()]+'<main class="main care-main" id="main-content" tabindex="-1">'
       +'<div class="care-entry">'+intro[0]+'</div>'+quick[0]+'<p class="companion-link"><a class="subtle" href="./meine-vorbereitung.html#workspace-today">Mein Pflegebegleiter · Aufgaben, Unterlagen &amp; Vertretungsplan</a> <a class="subtle" href="./fallbeispiel.html#gespraechstraining">Begutachtungsgespräch üben</a></p>'+remaining_hero
       +notices+html[quick.end():])
 html=html.replace('class="skip" href="#pflegegrade"','class="skip" href="#main-content"',1)
 (root/page).write_text(html);(root/'dist'/page).write_text(html)
runpy.run_path(str(root/'build-sources.py'))
runpy.run_path(str(root/'build-access.py'))
