from pathlib import Path
import json,html,shutil,hashlib
R=Path(__file__).parent
e=lambda x:html.escape(str(x),quote=True)
data=json.loads((R/'zentrum-data.json').read_text())
nav=[("Pflegegrade & Leistungen","./"),("Fallbeispiel Erwachsene","./fallbeispiel.html"),("Fallbeispiel Kinder","./kinderfall.html"),("Rechner Erwachsene","./pflegegradrechner.html"),("Abrechnung","./abrechnung.html"),("GdB & Ausweis","./gdb.html"),("Meine Vorbereitung","./meine-vorbereitung.html"),("Pflegezentrum","./pflegezentrum.html")]
links=''.join(f'<a class="subtle" href="{u}">{e(n)}</a>' for n,u in nav)
cards=[]; sections=[]
worksheets={
 'praxis':(['Ressource','Beobachteter Bedarf','Gemeinsam vereinbartes Ziel','Abgestimmte Unterstützung','Beobachtete Wirkung'],['Karl nennt seinen Wunsch und nutzt das vereinbarte Hilfsmittel.','Beim Weg zur Terrasse ist die heute notwendige Unterstützung zu klären.','Karl beteiligt sich nach seinem Wunsch an der Vorbereitung.','Die zuständige Fachperson stimmt die Hilfe mit Karl ab.','Im Lernfall später dokumentieren, welche Schritte gelangen.']),
 'therapie':(['Persönliches Ziel','Aktivität und Hindernisse','Umgebung und Unterstützung','Verlauf / Rückfrage'],['Sandra möchte einen kurzen selbst gewählten Besuch genießen.','Belastbarkeit schwankt; konkrete Situationen besprechen.','Ruhige Umgebung und passende Zeit gemeinsam erkunden.','Was hat sich verändert? Mit behandelnder Fachperson besprechen.']),
 'anleitung':(['Beobachtbares Lernziel','Fallaufgabe','Stärke in der Beobachtung','Nächster Lernschritt'],['Kim beschreibt Ressourcen, Hilfe und Wirkung in zwei Fallereignissen.','Leons Morgenroutine anhand des Tagebuchs besprechen.','Beobachtung von Wertung trennen.','Im nächsten Fall selbst eine Begründung formulieren.']),
 'angehoerige':(['Wunsch der pflegebedürftigen Person','Aufgabe und geplanter Zeitpunkt','Wer übernimmt?','Ausfall / Entlastung'],['Helga wählt ihren Einkauf selbst aus.','Samstag: Einkauf gemeinsam planen.','Nach Absprache Tochter; Helga entscheidet mit.','Alternative Hilfe und Kosten im Voraus klären.']),
 'alltag':(['Das möchte ich selbst entscheiden','Das kann ich selbst versuchen','Hier wünsche ich Hilfe','So möchte ich angesprochen werden'],['Ich wähle mein Spiel selbst.','Ich zeige, was ich möchte.','Bitte frage mich, bevor du hilfst.','Ein kurzer Hinweis und Zeit für meine Antwort.'])
}
def worksheet(id):
 if id not in worksheets:return ''
 fields,examples=worksheets[id]
 inputs=''.join(f'<label>{e(label)}<textarea rows="2" maxlength="800" data-example="{e(example)}" placeholder="Eigene Lernnotiz"></textarea></label>' for label,example in zip(fields,examples))
 return f'<div class="z-worksheet" data-private><h3>Arbeitsblatt zum Üben</h3><p>Fiktive Beispielwerte auf Wunsch laden, bearbeiten oder selbst formulieren. Keine persönlichen Gesundheitsdaten erforderlich. Nur im aktuellen Tab.</p>{inputs}<div class="z-actions"><button type="button" class="secondary z-fill">Muster laden</button><button type="button" class="secondary z-empty">Leeren</button><button type="button" class="primary z-sheet-print">Arbeitsblatt drucken</button></div><p role="status" class="z-sheet-status"></p></div>'

for i,d in enumerate(data):
 id=d['id']; image=d['image']
 if not (R/'assets'/image).exists():image='alltag-betreuung.webp'
 cards.append(f'<a class="z-card" href="#z-{id}" data-area="{id}"><img src="./assets/{image}" alt="" loading="lazy"><div><h3>{e(d["name"])}</h3><p>{e(d["subtitle"])}</p><span>Bereich öffnen →</span></div></a>')
 steps=''.join(f'<li class="z-step"><h4>{e(n)}</h4><p>{e(t)}</p></li>' for n,t in d['steps'])
 quiz=[]
 for j,(question,*rest) in enumerate(d['questions']):
  opts,correct,feedback=rest[:3],rest[3],rest[4]
  choices=''.join(f'<label class="z-option"><input type="radio" name="z-{id}-{j}" value="{k}"> <span>{e(v)}</span></label>' for k,v in enumerate(opts))
  quiz.append(f'<fieldset class="z-question" data-answer="{correct}"><legend>{e(question)}</legend>{choices}<button type="button" class="secondary z-check-answer">Antwort prüfen</button><p class="z-feedback" role="status"></p><details class="z-solution"><summary>Musterbegründung</summary><p><strong>{e(opts[correct])}</strong> — {e(feedback)}</p></details></fieldset>')
 actions=''.join(f'<a class="subtle" href="{e(u)}">{e(n)}</a>' for n,u in d['action'])
 sections.append(f'''<section class="z-section" id="z-{id}" data-section="{id}"><div class="z-sectionhead"><div><p class="z-kicker">Lern- und Arbeitsbereich</p><h2>{e(d["name"])}</h2><p>{e(d["learn"])}</p></div><img src="./assets/{image}" alt="{e(d["alt"])}" loading="lazy"></div>
 <div class="z-case"><h3>Fiktives Fallbeispiel</h3><p>{e(d['case'])}</p></div><h3>Schritt für Schritt</h3><ol class="z-steps">{steps}</ol><div class="z-controls" hidden><button type="button" class="secondary z-prev">Zurück</button><button type="button" class="secondary z-next">Weiter</button><button type="button" class="secondary z-play">Ablauf abspielen</button><p class="z-step-status" role="status"></p></div><h3>Wissen anwenden</h3><div class="z-quiz">{''.join(quiz)}</div><p class="z-score" role="status"></p>{worksheet(id)}<div class="z-actions">{actions}</div><details class="z-plan"><summary>Konzept und weiterer Ausbau</summary><p>{e(d['roadmap'])}</p></details><a class="z-top" href="#zentrum">Zur Bereichsauswahl ↑</a></section>''')
docs=[
("Kinder","Leon_Pflegegrad_3_Gesamte_Musterakte.pdf","Leons gesamte Fallakte","58 Seiten · fiktives Lernmuster"),
("Kinder","Leon_14_Tage_Pflegetagebuch.pdf","Leons Pflegetagebuch","15 Seiten · 14 Tage · fiktiv"),
("Kinder","Leon_Fiktive_Fachberichte.pdf","Leons Fachberichte","6 Seiten · fiktiv"),
("Kinder","Leon_Mustergutachten_64_Kriterien.pdf","Leons Mustergutachten","20 Seiten · fiktiv"),
("Kinder","Pflegegrad_3_Illustrierte_Fallmappe_Leon.pdf","Illustrierte Fallmappe","8 Seiten · fiktiv"),
("Kinder","Pflegetagebuch_Kinderfall_Muster.pdf","Tagebuch – sieben Tage","9 Seiten · fiktiv"),
("Antrag","Muster_Pflegegradantrag.pdf","Muster Pflegegradantrag","Ausfüllbare Vorlage · kein amtlicher Antrag"),
("Antrag","Selbsteinschaetzungsbogen_Pflegebegutachtung.pdf","Selbsteinschätzungsbogen","Übungsbogen"),
("Ausbildung","Fragesimulation_Begutachtung_Fallbeispiel.pdf","Fragesimulation Begutachtung","Fiktive Lernunterlage"),
("Ausbildung","Pflegebegutachtung_Systemintegrator_mit_Pflegetagebuch.pdf","Fallbeispiel Systemintegrator","Fiktive Lernunterlage"),
("GdB","Fragebogen_Versorgungsamt_erweitert.pdf","Vorbereitung Versorgungsamt","Erweiterter Vorbereitungsbogen"),
("Abrechnung","Entlastungsbetrag_Erstattung.pdf","Entlastungsbetrag","Erstattungsmuster"),
("Abrechnung","Kurzzeitpflege_Erstattung.pdf","Kurzzeitpflege","Erstattungsmuster"),
("Abrechnung","Nachtpflege_Erstattung.pdf","Nachtpflege","Erstattungsmuster"),
("Abrechnung","Tagespflege_Erstattung.pdf","Tagespflege","Erstattungsmuster"),
("Abrechnung","Verhinderungspflege_Abrechnung.pdf","Verhinderungspflege","Abrechnungsmuster"),
("Abrechnung","Nachbarschaftshilfe_Niedersachsen_amtlich.pdf","Nachbarschaftshilfe Niedersachsen","Amtlicher Vordruck im Bestand · Aktualität vor Einreichung prüfen")]
for _,f,_,_ in docs:assert (R/'formulare'/f).exists(),f
doc_html=''.join(f'<article class="z-doc" data-category="{e(c)}"><label><input type="checkbox" class="z-doc-select" value="{e(n)}"> <span>Für Übersicht vormerken</span></label><small>{e(c)}</small><h3><a href="./formulare/{e(f)}">{e(n)} (PDF)</a></h3><p>{e(t)}</p></article>' for c,f,n,t in docs)
options=''.join(f'<option>{e(c)}</option>' for c in sorted(set(d[0] for d in docs)))
hero='zentrum-team.webp' if (R/'assets/zentrum-team.webp').exists() else 'alltag-betreuung.webp'
base=(R/'template.html').read_text().split('<style>',1)[1].split('</style>',1)[0]
css=hashlib.sha256((R/'zentrum.css').read_bytes()).hexdigest()[:12]; js=hashlib.sha256((R/'zentrum.js').read_bytes()).hexdigest()[:12]
page=f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#285e57"><title>Weidenherz · Pflegezentrum</title><style>{base}</style><link rel="stylesheet" href="./zentrum.css?v={css}"><link rel="icon" href="./assets/weidenherz-logo.png"></head><body id="seitenanfang" data-shared-preferences="true">
<a class="skip" href="#zentrum">Zum Inhalt</a><header class="z-header"><a href="./"><img src="./assets/weidenherz-logo.png" alt=""> <span>Weidenherz<br><small>Andreas und Ricarda</small></span></a><div><button id="fontSize" type="button" class="subtle" aria-pressed="false">Größere Schrift</button><button id="contrast" type="button" class="subtle" aria-pressed="false">Kontrast</button><button id="z-calm" type="button" class="subtle" aria-pressed="false">Reizarmer Modus</button></div></header><nav class="section-nav" aria-label="App-Bereiche">{links}</nav>
<main class="z-main"><section id="zentrum" class="z-hero"><div><p class="z-kicker">Pflege · Beratung · Lernen</p><h1>Gemeinsam gut vorbereitet.</h1><p>Wählen Sie, was Sie heute benötigen: verständliche Beratung, Lernen am Fall oder Hilfe bei der Organisation. Alle bisherigen Werkzeuge bleiben erreichbar.</p><div class="z-actions"><a class="primary" href="#bereiche">Bereiche entdecken</a><a class="subtle" href="#dokumente">Unterlagen finden</a></div></div><img src="./assets/{hero}" alt="Fiktives Bild: Menschen besprechen gemeinsam Unterstützung in der Pflege"></section>
<section id="bereiche"><h2>Welcher Bereich passt zu mir?</h2><p>Ein Einstieg für jede Rolle. Lernen, üben oder die bestehenden Werkzeuge direkt öffnen.</p><div class="z-role-controls"><label for="z-role">Ich möchte als …</label><select id="z-role"><option value="all">Alle Bereiche sehen</option><option value="beratung">Pflegeberater</option><option value="praxis">Pflegefachkraft</option><option value="therapie">Therapeut</option><option value="akademie">Auszubildender</option><option value="anleitung">Ausbilder / Praxisanleiter</option><option value="angehoerige">Angehöriger</option><option value="alltag">Pflegebedürftiger Mensch</option><option value="kinder">Elternteil eines Kindes</option></select><p id="z-role-hint" role="status" hidden></p></div><div class="z-grid">{''.join(cards)}</div></section>
<p class="z-note"><strong>Lern- und Orientierungshilfe:</strong> Alle neuen Beispiele sind erfunden. Keine Diagnose, keine Therapieanweisung, kein amtlicher Pflegegrad. Keine neuen personenbezogenen Eingabedaten werden gespeichert oder versendet.</p>
{''.join(sections)}
<section id="dokumente" class="z-section"><h2>Alle verfügbaren PDF-Unterlagen</h2><p>Filtern, direkt öffnen oder für die persönliche Übersicht vormerken. Eine Vormerkung kopiert keine PDF-Datei und versendet nichts.</p><div class="z-filters"><label>Suchbegriff<input type="search" id="z-doc-search" placeholder="z. B. Tagebuch"></label><label>Bereich<select id="z-doc-filter"><option value="">Alle</option>{options}</select></label><button class="secondary" id="z-doc-reset" type="button">Filter zurücksetzen</button></div><p id="z-doc-count" role="status">{len(docs)} Dokumente</p><div class="z-docgrid">{doc_html}</div></section>
<section id="mappe-werkzeug" class="z-section"><h2>Meine Checkliste zum Mitnehmen</h2><p>Wählen Sie passende Aufgaben und die PDF-Unterlagen oben. Ausdruck oder PDF über den Druckdialog; keine automatische Zusammenführung von Dokumentdateien.</p><div id="z-checklist" data-private>{''.join(f'<label><input type="checkbox" data-map-task="{e(t)}"> {e(t)}</label>' for t in ["Anlass und Termin klären","Eigene Beobachtungen zusammenstellen","Vorhandene Berichte sammeln","Offene Fragen notieren","Aktuelle Originalformulare prüfen","Unterlagen geschützt ablegen"])}</div><p id="z-map-count" data-private role="status">0 Aufgaben · 0 Unterlagen</p><div class="z-actions"><button type="button" class="primary" id="z-print">Checkliste drucken / PDF</button><button type="button" class="secondary" id="z-clear">Auswahl leeren</button></div><p>Die Auswahl bleibt nur im aktuellen Tab. Die bereits vorhandene persönliche Vorbereitung bietet gesonderte Sicherungsfunktionen.</p><div id="z-print-area" data-private></div></section>
<section id="z-quellen" class="z-section"><h2>Fachliche Grundlagen und Qualität</h2><p>Orientierung an den offiziellen Begutachtungsgrundlagen und Rahmenplänen. Neue Lernfälle sind redaktionelle Vorschläge, keine fachliche Zertifizierung. Stand 13.12.2026.</p><ul><li><a href="https://md-bund.de/themen/pflegebeduerftigkeit-und-pflegebegutachtung/begutachtungs-richtlinien.html" data-reviewed="2026-12-13">Medizinischer Dienst Bund – Begutachtungsrichtlinien</a></li><li><a href="https://www.bibb.de/dienst/publikationen/de/16560" data-reviewed="2026-12-13">BIBB – Rahmenpläne der Fachkommission nach § 53 PflBG</a></li><li><a href="./#quellen">Weitere Rechtsgrundlagen der bestehenden Pflegeapp</a></li></ul></section><footer>Erstellt von Andreas und Ricarda · <a href="./">Zur bestehenden Pflegeapp</a></footer></main><script src="./zentrum.js?v={js}"></script></body></html>'''
(R/'pflegezentrum.html').write_text(page);(R/'dist/pflegezentrum.html').write_text(page)
for f in ['zentrum.css','zentrum.js']:shutil.copy2(R/f,R/'dist'/f)
for image in (R/'assets').glob('zentrum-*.webp'):shutil.copy2(image,R/'dist/assets'/image.name)
