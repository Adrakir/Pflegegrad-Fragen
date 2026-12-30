# Pflegegrad-Fragen

Start mit Pflegegraden und Leistungen, anschließend Fallbeispiel mit 100 vollständig ausformulierten Antworten und Pflegegradrechner.


[App öffnen](https://adrakir.github.io/Pflegegrad-Fragen/) · [Fallbeispiel](https://adrakir.github.io/Pflegegrad-Fragen/fallbeispiel.html)

## Fallbeispiel

Fiktiv ergänzter Übungsfall, angelehnt an das beschriebene Beschwerdebild mit Depression, Ängsten, Schlafproblemen, Konzentrationsproblemen und Erschöpfung. Fehlende Einzelheiten wurden für die Übung plausibel erfunden. Dazu gehören der Zeitraum, Häufigkeiten, Behandlungstermine und konkrete Hilfen. Die Ergänzungen sind keine zusätzlichen Tatsachenangaben über die zugrunde liegende Person und dürfen nicht ungeprüft in einen echten Antrag übernommen werden. Selbstständige Fähigkeiten sind ebenfalls vollständig beschrieben. Die App berechnet keinen Pflegegrad.

## Pflegegrade und Leistungen

Neuer Bereich mit Pflegegraden 1 bis 5, monatlichen Beträgen 2026, zweckgebundenen Budgets, Kombination von Geld- und Sachleistungen, Ersatzpflege, Antrag und Widerspruch. Datenstand 24.10.2026, mit Links zu offiziellen Quellen. Rechner für Kombinationsleistungen und das gemeinsame Jahresbudget sind unverbindliche Beispiele.

## Nutzen

`index.html` öffnet Pflegegrade und Leistungen. Die Navigation führt danach zum Fallbeispiel (`fallbeispiel.html`) und zum Pflegegradrechner. `pflegewissen.html` bleibt als Direktlink zur Leistungsübersicht erreichbar. Keine Installation und keine externen Bibliotheken erforderlich. Enthalten sind Suche, zehn Themenfilter, Vormerkliste, Gesprächsmodus, eigene Antworten, große Schrift, hoher Kontrast, Sicherung, Wiederherstellung und Druckansicht. Eigene Einträge bleiben lokal im Browser. Eine Sicherung kann persönliche Angaben enthalten.

## Entwickeln

Fragen und Antworten in `questions.json`, Oberfläche in `template.html`. Leistungsbeträge in `care-benefits.json`, Informationsseite in `care-template.html` mit Seitenstilen in `care.css`. `python3 build.py` erzeugt `index.html`, `pflegewissen.html`, `fallbeispiel.html`, `pflegegradrechner.html` und deren Kopien in `dist/`. Danach `node verify.cjs` und `node verify-care.cjs` ausführen. GitHub Pages veröffentlicht aus `main` / Hauptverzeichnis; der lokale Vorschauserver nutzt `dist`.

Abhängigkeiten: `pip install -r requirements.txt` (Pillow für den Build; reportlab und pypdf nur für die PDF-Generatoren). Unter Windows erzwingt `build.py` selbst den UTF-8-Modus; keine Umgebungsvariablen nötig. `node verify-amounts.cjs` stellt sicher, dass jeder €-Betrag der Wissensseite aus `care-benefits.json` oder einer begründeten Allowlist stammt – bei der nächsten Beitragsanpassung genügt die Pflege der JSON. Die CI (`.github/workflows/quality.yml`) baut die App, prüft mit `git diff`, dass die eingecheckten Artefakte zu den Quellen passen, und führt alle Verify-Skripte aus. Perspektivisch können die generierten Seiten in einen eigenen Veröffentlichungszweig wandern (Pages-Quelle auf GitHub-Actions-Artefakt umstellen, `main` nur noch Quellen); bis dahin gilt: nach jeder Quellenänderung `python3 build.py` ausführen und die erzeugten Seiten mit committen.


## Fachliche Orientierung

Die Fragen sind selbst formuliert. Keine offizielle Fragenliste und kein Pflegegutachten.

- https://www.gesetze-im-internet.de/sgb_11/__14.html
- https://www.gesetze-im-internet.de/sgb_11/anlage_1.html
- https://md-bund.de/themen/pflegebeduerftigkeit-und-pflegebegutachtung/begutachtungs-richtlinien.html

Stand: 24.10.2026.

## Pflegegradrechner

[Rechner öffnen](https://adrakir.github.io/Pflegegrad-Fragen/pflegegradrechner.html). Orientierungsrechner ausschließlich für Erwachsene: 64 Kriterien mit auswählbaren Antworten, Häufigkeitseingaben in Modul 5, Vollständigkeitsprüfung, Einzel- und gewichtete Punkte, höhere Wertung aus Modul 2/3, Dauerprüfung und Hinweis auf die besondere Bedarfskonstellation. Keine Begutachtung oder Leistungszusage.

Regeln nach § 15 SGB XI, Anlagen 1/2 und Begutachtungs-Richtlinien ab 01.10.2026, Kapitel 5.9 und 5.10.1. Bewertungsdaten in `calculator-data.json`, Rechenlogik in `calculator-engine.js`, Oberfläche in `calculator-template.html` und `calculator.js`. Nach dem Build zusätzlich `node verify-calculator.cjs` ausführen.

Antworten werden ohne Serverübertragung im Browser verarbeitet; dauerhafte Gerätespeicherung ist freiwillig und standardmäßig ausgeschaltet. Drucken umfasst Punkteübersicht und ausgewählte Antworten. Der Rechner übernimmt keine Antworten aus dem fiktiven Übungsfall.

## Gestaltung und Erstellung

Erstellt von **Andreas und Ricarda**. Das Weidenherz mit handförmigem Busch ist als Logo in allen App-Bereichen eingebunden und dient auch als Browser- und Startbildschirmsymbol. Die Originalgrafik mit Transparenz liegt in `assets/weidenherz-logo.png` und wird beim Build nach `dist/assets/` kopiert.

## Erweiterungen für Ausfüllen und Vorbereitung

- Jedes der 64 Kriterien hat eine Unsicher-Markierung und konkrete Alltagsbeispiele für seine Antwortmöglichkeiten. Ausgewählte Antworten bleiben erhalten; bei markierten Unsicherheiten wird keine Pflegegradzuordnung ausgegeben.
- Rechner-Sicherungen als JSON enthalten auch unfertige Antworten, Unsicher-Markierungen, Rahmenangaben und das zuletzt geöffnete Modul. Vor dem Ersetzen vorhandener Eingaben wird eine Vorschau angezeigt.
- Bei freiwillig aktivierter Gerätespeicherung wird das zuletzt verwendete Rechnermodul wieder geöffnet. Bestehende gespeicherte Antworten aus Version 1 bleiben lesbar.
- Unter „Pflegetagebuch & Checkliste“ im Rechner können eigene Einträge erstellt, bearbeitet, gefiltert und gedruckt werden. Entfernte Einträge lassen sich unmittelbar rückgängig machen. Die Checkliste enthält zwölf Punkte, eine Terminnotiz und eigene Fragen.
- Die Vorbereitung hat eine eigene freiwillige Gerätespeicherung sowie separate JSON-Sicherung und Wiederherstellung. Sie verändert weder Rechnerantworten noch eigene Einträge im Fallbeispiel.
- Der Wegweiser auf der Startseite nennt je Anlass (Erstantrag, Höherstufung, Widerspruch) die dafür benötigten Unterlagen. `formulare/Selbsteinschaetzungsbogen_Pflegebegutachtung.pdf` ist ein Übungsbogen mit 35 möglichen Begutachtungsfragen, Musterantworten, eigenen Begründungsfeldern und Auswertungsblatt; er ist in Begutachtung, Antrag, Wegweiser und Vorbereitung verlinkt. Die Punktangaben darin sind Übungswerte und ergeben nicht direkt einen Pflegegrad.
- `formulare/Fragesimulation_Begutachtung_Fallbeispiel.pdf` (erzeugt mit `generate-simulation-form.py`) überträgt den fiktiven Übungsfall des Fallbeispiels in eine kompakte Fragesimulation nach den sechs Modulen, mit Beispielantworten, Einordnungshinweisen und ausfüllbarer Selbsteinschätzungstabelle. Verlinkt im Fallbeispiel, in der Begutachtung und in der Rechner-Vorbereitung.
- `formulare/Muster_Pflegegradantrag.pdf` (erzeugt mit `generate-application-form.py`) ist ein anonymisiertes, ausfüllbares Muster für einen Pflegegradantrag mit persönlicher Darstellung: Antragsschreiben, Modulzuordnung, Situations-/Medikamententabellen, Verrichtungstabelle und Gesprächsvorbereitung. Verlinkt im Antragsablauf und im Wegweiser-Erstantrag; enthält keine personenbezogenen Daten.
- `formulare/Fragebogen_Versorgungsamt_erweitert.pdf` (erzeugt mit `generate-versorgungsamt-form.py`) ergänzt den 62-Fragen-Vorbereitungsbogen um Deckblatt mit Krisenhinweis, Verlaufs-/Häufigkeitsfragen 63–67, Teilhabefragen 68–71 und ein Abschlussblatt; alle Formularfelder bleiben ausfüllbar. Verlinkt auf der GdB-Seite im Antragsabschnitt.

Direkt zur Vorbereitung: https://adrakir.github.io/Pflegegrad-Fragen/pflegegradrechner.html#vorbereitung

## Neubegutachtung und Höherstufung

Im Wissensbereich unter `#hoeherstufung`: Anlässe für erneute Begutachtung, Höherstufung bei erhöhtem Hilfebedarf, Wiederholungsbegutachtung, neuer Antrag nach Ablehnung und Abgrenzung zum Widerspruch. Mit fünf Vorbereitungsschritten, einem ausdrücklich fiktiven Vorher-/Heute-Beispiel, anpassbaren Mustertexten für Höherstufungsantrag und fristwahrenden Widerspruch sowie Antworten zu Dauerprognose, möglichen Ergebnissen, Leistungsbeginn und privater Versicherung. Die Texte senden keine Anträge oder Widersprüche ab.

Inhalte in `reassessment.html.inc`; `build.py` fügt sie in Startseite und `pflegewissen.html` ein. Die vorhandene Vorbereitung verlinkt den Wissensabschnitt und ergänzt die zwölf Checklistenpunkte um Veränderungen, vorheriges Gutachten und Fristen. Schlüssel und Datenformat bestehender Sicherungen bleiben erhalten. Quellenstand 24.10.2026: MD-Bund-Richtlinien ab 01.10.2026, § 84 SGG, §§ 18c/33 SGB XI und § 48 SGB X; Links stehen direkt in der App.

`calculator-session.js` verwaltet Rechner-Sicherungen, `preparation-engine.js` prüft Tagebuchdaten, `preparation.js` steuert die Oberfläche. Die Vorbereitung wird aus `preparation.html.inc` und `preparation.css` in den Rechner eingebaut. Nach `python3 build.py` prüfen: `node verify.cjs`, `node verify-care.cjs`, `node verify-improvements.cjs` und `node verify-preparation.cjs`. Die Verbesserungsprüfung enthält auch die bisherigen Rechnerprüfungen. Alle Eingaben werden im Browser verarbeitet; Sicherungsdateien können persönliche Gesundheitsdaten enthalten.

## Zentrale FAQ

24 Antworten in fünf Themenbereichen unter `#faq`, mit lokaler Volltextsuche (alle Suchwörter), Themenfilter, Trefferzahl, Zurücksetzen und Öffnen/Schließen der Treffer. Ohne JavaScript bleiben alle Fragen und Antworten über native Aufklappfelder erreichbar. Beim Drucken werden auch ausgefilterte FAQ ausgegeben. Links aus Rechner und Fallbeispiel führen zur FAQ; die drei Hauptbereiche bleiben unverändert. Dateien: `faq.html.inc`, `faq.css`, `faq.js`; Einbindung und Cache-Versionierung durch `build.py`.

## Abrechnung und Nachbarschaftshilfe Niedersachsen (26.10.2026)

`abrechnung.html` erklärt fünf Leistungsarten und die niedersächsische Nachbarschaftshilfe mit sechs fiktiven Rechenfällen. Drei Budgetgrafiken, ein schrittweiser Zahlungsweg, pausierbare Animationen, acht Kassenkontaktkarten mit Ortsfilter sowie sechs PDF-Downloads sind integriert. Die Kontaktsammlung ist eine regionale Auswahl mit Verweis auf die vollständige GKV-Liste. Besucher- und zentrale Postanschriften sind getrennt.

Quellen: Gesetzestexte, BMG/gesund.bund.de, Land Niedersachsen sowie offizielle Kassenseiten, jeweils auf der Seite verlinkt. Jahresbudget Verhinderung/Kurzzeit und Monatsbudget Tag/Nacht werden jeweils gemeinsam betrachtet. Kein Versand und keine Speicherung persönlicher Abrechnungsdaten durch den neuen Bereich. PDF-Muster sind editierbar, rechnen jedoch nicht automatisch.

Quellen: `abrechnung-template.html`, `abrechnung.js`, `abrechnung.css`, `billing-data.json`; PDF-Generator: `generate-billing-forms.py`; Prüfung: `node verify-billing.cjs`. `python3 build.py` erstellt die Seite und kopiert alle Formulare nach `dist/`.

## Verständlichkeit und Bedienung (26.10.2026)

- Wissensthemen beginnen mit „Was bedeutet das?“, „Was muss ich tun?“ und „Was brauche ich?“; ausführliche Texte bleiben aufklappbar und werden beim Drucken geöffnet.
- Gemeinsame Begriffshilfe mit Tastatur-bedienbarem Dialog, einheitlicher Schrift-/Kontrasteinstellung, kompakteren mobilen Überschriften und direkten Einstiegen.
- Rechner startet in der zusätzlichen Ansicht „Eine Frage“. „Ganzes Modul“ bleibt wählbar. Auswahlen, Häufigkeiten und Unsicher-Markierungen bleiben beim Wechsel erhalten. Die Berechnungsregeln und 64 Kriterien bleiben gleich.
- Tagebuch-Schnelleintrag verwendet dasselbe Formular und dieselben Einträge. Zusätzliche Angaben bleiben auch in der verkürzten Ansicht erhalten; beim Bearbeiten werden alle Felder geöffnet.
- Mobile Themenauswahl im Fallbeispiel, Gewichtungsgrafik und interaktiver Wegweiser für Erstantrag/Höherstufung/Widerspruch.
- 30 FAQ einschließlich Abrechnung und Nachbarschaftshilfe. Die Beleganimation startet nur nach Betätigung und berücksichtigt reduzierte Bewegung im Betriebssystem.

Gemeinsame Oberflächen-Dateien: `app-usability.js`, `app-usability.css`. Neue Prüfungen: `node verify-usability.cjs`; Tagebuch-Ansichtswechsel wird zusätzlich in `verify-preparation.cjs` geprüft.

### Visuelle Erklärungen

`care-visuals.js` und `care-visuals.css` ergänzen lokale SVG-Bilder für die sechs Begutachtungsbereiche, Leistungsarten und Fragekategorien. Aufklappbare Illustrationen zeigen ein Gespräch und Nachbarschaftshilfe zwischen getrennten Haushalten. Das Fallbeispiel bietet eine Antwortstruktur aus vier Bildkarten; im Tagebuch kann der Bereich zusätzlich über beschriftete Bildschaltflächen gewählt werden.

Drei bebilderte Abläufe (Erstantrag, Höherstufung, Nachbarschaftshilfe) lassen sich einzeln durchschalten oder auf Wunsch einmal abspielen und pausieren. Automatische Durchläufe enden selbstständig; bei verborgenem Browserfenster werden sie gestoppt. Reduzierte Bewegung wird berücksichtigt. Das Ergebnisdiagramm nutzt eine gemeinsame 100-Punkte-Skala und zählt aus Modul 2/3 ausschließlich den höheren gewichteten Wert. Grafiken und Bilder ersetzen weder den erklärenden Text noch die Begutachtung.

`node verify-visuals.cjs` prüft die zugänglichen SVG-Texte, Ablaufschritte, Einbindung und korrekte gemeinsame Berücksichtigung von Modul 2/3 im Ergebnisbild.

### Ergänzende Abrechnungsabläufe und Bedienkorrekturen

Jede der fünf Leistungsarten besitzt zusätzlich einen eigenen aufklappbaren Ablauf mit vier beschrifteten Bildschritten. Die zugehörige Animation pausiert beim Zuklappen; beim Wechsel der Leistungsart werden laufende Bildfolgen beendet. Der Schalter für die separate Beleggrafik ist ausdrücklich als „Beleganimation“ benannt. Große Schrift nutzt auf schmalen Bildschirmen eine einspaltige Bildfolge.

Die Begriffshilfe berücksichtigt auch neu gerenderte Leistungs- und Rechnerinhalte. Sie verändert nur vollständige Wörter, erhält die angezeigte Schreibweise und zerlegt etwa „Eigenanteile“ oder „Pflegesachleistungen“ nicht mehr in Wortteile. Eingabefelder und Statusmeldungen werden dabei nicht verändert.

Bei großer Schrift werden außerdem lange Begriffe und Kostenarten in den Abrechnungsbeispielen umgebrochen. Die Balkenbeschriftung auf schmalen Bildschirmen steht vollständig in der Legende unterhalb der Grafik; der Alternativtext nennt weiterhin die genauen Beträge.

Die Adresskarten enthalten vollständige Empfängerblöcke und je Anschrift eine offizielle Quelle. BARMER unterscheidet Hannover (42266 Wuppertal) von Osnabrück (73524 Schwäbisch Gmünd); BKK Pflegekasse firmus erhält Post unter 28192 Bremen. Großempfängeranschriften benötigen keine erfundene Straße. Nicht verifizierte örtliche Anschriften bleiben ausdrücklich als solche gekennzeichnet. Der Kopfbereich verlinkt zur Abrechnungserklärung; die Belegbewegung ist vor Ort beschriftet und von den bebilderten Schrittfolgen getrennt.

Zusätzliche Bildhilfen (`care-learning.js/css`): vier fiktive Situationen zum Anziehen, interaktive Tagespflege-Kostenübersicht (880 = 640 + 131 + 109 Euro), ausgefülltes fiktives Tagebuch, drei antippbare Begutachtungssituationen, kommentierter Musterbescheid und neun örtlich gültige Voraussetzungen der ehrenamtlichen Nachbarschaftshilfe. Der Check sagt keinen Anspruch zu. Er übernimmt keine Beispiele in Eingaben und speichert keine Daten. Die Online-Antragsauswahl wird aus `online-applications.json` statisch gebaut. Acht Kassen, offizielle Quellen, Zugangshinweise und eine klare Trennung von Online-Antrag, Portal und PDF/Upload. Adresskarten verlinken direkt zur jeweiligen Auswahl; Direktlinks heben einen anderen Kassenfilter auf.

`care-explain.js/css` ergänzt sechs weitere Verständnishilfen. Die Kombinationsbalken verwenden den bestehenden Regler und dessen berechnete Eurobeträge. Die Zeitstrahlen unterscheiden die Verhinderungsdauer der regulären Pflegeperson vom Hilfseinsatz; die Beispiele behandeln unter acht, genau acht und mehr als acht Stunden. Der Guthabenkalender verfolgt ausschließlich den fiktiven Anspruch aus 2026 (keine neuen Ansprüche aus 2027) bis zur Nutzungsgrenze und trennt sie von einer pauschalen Belegeinreichungsfrist. Fiktive Tagesformen und Antwortvergleiche ändern keine eigenen Angaben. Das Rollenbild trennt Ausfüllhilfe von Vertretungsbefugnis. Alle Animationen reagieren auf die Bedienung, laufen nicht automatisch und beachten reduzierte Bewegung.

## Fallbeispiel Kinder

[Ausführliches Kinderfallbeispiel](https://adrakir.github.io/Pflegegrad-Fragen/kinderfall.html): vollständig erfundene Erzählung mit sechs Begutachtungsmodulen, Tagebuch, Antrag, druckbarer Orientierung und nicht gespeicherter Checkliste. Keine Veröffentlichung privater Unterlagen, separater unverbindlicher Kinder-Pflegegradrechner für 11–17 Jahre. Quelle: kinderfall-template.html; Build, Suche, Vorlesen und Offline-Lesen integriert.

Das Kinderfallbeispiel enthält ein getrennt gekennzeichnetes fiktives Rechenmodell zu Pflegegrad 3 (51,25 gewichtete Punkte) mit Einzelkriterien, Umrechnung und amtlichen Quellen. Keine Prognose oder Übertragung auf reale Kinder.

## Pflegezentrum – 13.12.2026

[Pflegezentrum](https://adrakir.github.io/Pflegegrad-Fragen/pflegezentrum.html) ergänzt die bestehende Anwendung um zehn rollenbezogene Bereiche. Daten in `zentrum-data.json`, Build in `build-zentrum.py`, interaktive Abläufe, Lernfeedback, PDF-Filter und Druckauswahl in `zentrum.js`, Gestaltung in `zentrum.css`. Alle Fälle fiktiv; keine zusätzliche Speicherung oder Übertragung. Die Pflegeapp bleibt eine Lern-/Orientierungshilfe, keine professionelle Patientenakte. Details: [Konzept](PFLEGEZENTRUM-KONZEPT.md).

## Pflegewerkstatt (13.12.2026)
Zusätzliche Seite `pflegewerkstatt.html`: altersabhängige Entwicklungsvergleichswerte nach den BR September 2026, Sonderregel bis zum 18-Monats-Stichtag, eigener Frühförderungswert und getrennte Einordnung. Fünf fiktive Fallakten mit 35 konkreten Tagebuchbeobachtungen, elf vereinfachte curriculare Lernfelder, fünf Kompetenzstationen und druckbare Übungen. Keine klinische Freigabe und kein Ausbildungsnachweis.
Die verschlüsselte Sicherung arbeitet mit Web Crypto (AES-GCM, PBKDF2-SHA-256, 600.000 Iterationen, zufälligem Salz und IV) und einer festen Liste von vier lokalen Speicherbereichen. Export und bestätigte Wiederherstellung sind optional; die Ursprungsdaten im Browser sind dadurch nicht verschlüsselt. Sitzungsdaten werden bewusst nicht exportiert. Passwortverlust ist nicht rückgängig zu machen. Test: `node verify-werkstatt.cjs`.

## Pflegecampus · acht Perspektiven
Neue Seite `pflegecampus.html` mit Beratungsbegleiter, Gutachtenvergleich, Budget, sechs Gesprächsfragen, Pflegeprozess, zehn Praxis-Lernstationen, SBAR-Übergabe, drei zusätzlichen Fallverläufen, Therapie-Zielbogen, Tagesstruktur, 33 differenzierten Aufgaben zu elf Lernfeldern, elf Karteikarten und elf Prüfungsfragen, sechs Anatomie-Grundlagen, Unterrichtsplanung, Kompetenzbeobachtung, Kalender und einfacher Wunschansicht. Die Aufgaben sind Lernangebote, nicht unabhängig fachlich freigegeben. Campusdaten bleiben standardmäßig in der Sitzung; ausdrücklich lokal gespeicherte Campusstände können in die bestehende verschlüsselte Sicherung aufgenommen werden. Eigene Eingaben sind kein Bestandteil des öffentlichen Suchindex.
Prüfen: `python build.py`, `node verify-campus.cjs`, `python check-sources.py`. Der zusätzliche Browserjob führt `verify-browser.cjs` mit Playwright in Desktop- und mobilen Viewports aus. Ein emulierter Viewport ersetzt keine reale Geräteprüfung.


## Pflegetagebuch: PDF-Abgleich und kompakter Ausdruck (29.12.2026)

Melanies ausführliches Beispiel-PDF enthält dieselben 97 Beobachtungen und Rückblicke wie `melanie-verlauf.json`. Die Kurzfassung auf zwei Seiten enthält jeweils ein bis zwei Stichpunkte pro Tag aus der Online-Fassung. `python verify-melanie-pdf.py` prüft beide PDF-Dateien einschließlich Tageswerten und Zuordnung der Seiten. Die PDF-Dateien sind fiktive Lernmaterialien, keine vollständigen Protokolle oder Pflegegutachten.

Die eigene Vorbereitung bietet zusätzlich „Tagebuch in Stichpunkten (kompakt)“: Einträge werden chronologisch nach Datum gruppiert, die gewählten Filter und alle vorhandenen Angaben bleiben erhalten. Nicht gelesene alte Gerätedaten werden vor einer ausdrücklichen Ersetzung geschützt und können im Originalformat heruntergeladen werden. Ungespeicherte Eingaben werden vor dem Leeren oder Wechsel zu einem anderen Eintrag abgefragt. Für bereits gültige Sicherungen bleibt das Dateiformat der Version 1 erhalten.

## Melanie: Zukunft und Teilhabe

Der öffentlich recherchierte, fiktive Zukunftsweg ab 20 Jahren ist eine getrennte Fortführung des Pflegegradbeispiels. `melanie-zukunft-data.json` enthält 31 Kapitel, 42 Kontakte und 89 Quellen (Stand 29.12.2026). `build-melanie-zukunft.py` erzeugt aus Vorlage und Daten die HTML-Seite; `build.py` bindet sie in Suche, Vorlesen und Offline-Paket ein. Eigene Plannotizen und Häkchen werden ausschließlich freiwillig lokal gespeichert. Das PDF und die vier KI-Symbolbilder sind öffentliche Lernmaterialien.

Die Zukunftsseite enthält jetzt eine freiwillige, im Hilfeplan exportierbare Kontakt-Auswahl, vorbereitete kopierbare Anfrage-Texte und eine Kapitelsuche. Die App-Suche bietet Bereichsfilter und Seitenwechsel für sämtliche Treffer. Der persönliche Melanie-Hilfeplan kann zusätzlich als unverschlüsselte JSON-Datei gesichert und nach einer geprüften Vorschau wiederhergestellt werden. Der Import ersetzt nur diesen Plan nach ausdrücklicher Bestätigung und verändert die Einwilligung zur Gerätespeicherung nicht.

Der ausgewählte Hilfeplan unterstützt nun einen freiwilligen Kontaktstand pro Profil und vier direkte Einstiegspfade. Alle persönlichen Angaben bleiben ausschließlich bei explizit gewählter lokaler Speicherung erhalten.

## Bedarfsorientierter Beratungswegweiser (30.12.2026)

Der Einstieg `#beratungsweg` bildet neun Alltagsthemen als auswählbare Gesprächsanlässe ab und bietet vier fiktive Übungsfälle. Die Gesprächsliste enthält Fragen, Anlaufstellen und bestehende App-Verweise sowie die gewählte Antragssituation und den Leistungszeitraum. Alle Themen bleiben unabhängig vom Pflegegrad erreichbar. Keine Anspruchsberechnung, keine automatische Speicherung oder Vermittlung. Die gesetzliche Beratung ist über § 7a SGB XI und den BMG-Ratgeber verlinkt; Hilfsmittel über § 40 SGB XI. Melanies Zukunftsseite wird zusätzlich in `check-sources.py` und `build-sources.py` berücksichtigt.

Der Beratungswegweiser enthält außerdem einen freiwilligen Arbeitsplan mit 27 Organisationsschritten, eigener Priorität, Fortschritt, optionaler Notiz und separatem Text- bzw. Druckexport. Abgewählte Themen behalten ihren Markierungsstand auf derselben geöffneten Seite und werden nicht exportiert. Bei Beispielwechsel oder Zurücksetzen eigener Planung wird nachgefragt. Keine automatische Speicherung, kein Datentransfer.

### Direkter Einstieg und ergänzte Sicherung (2026.12.30.3)

Die sieben bestehenden Startaufgaben erscheinen vor den Hinweisen. Die ursprüngliche Illustration, alle Sprungziele und Meldungen bleiben verfügbar. Typische Suchphrasen erhalten passende Navigationsziele vor den bisherigen Treffern; der gewählte Bereichsfilter gilt weiterhin. Das transparente Logo wird mit 304 Pixeln als optimierte PNG-Variante angeboten, die Originaldatei bleibt unverändert zugänglich. Die verschlüsselte Sicherung umfasst jetzt sechs ausdrücklich auswählbare Bereiche, einschließlich des freiwillig gespeicherten Melanie-Hilfeplans. Ältere Sicherungen bleiben lesbar. Nicht gespeicherte Entwürfe werden nicht erfasst.

### Mein Pflegebegleiter (2026.12.30.4)

Die Tagesübersicht nutzt unverändert die vorhandenen Aufgaben und Unterlagen, zeigt abgeschlossene Aufgaben nicht als offen und unterscheidet heute, überschrittenes Datum, kommende sieben Kalendertage und undatierte Aufgaben. Es werden keine rechtlichen Fristen berechnet. Der eigenständige Vertretungsplan hat einen eigenen lokalen Speicherbereich mit ausdrücklicher Einwilligung, Text- und Druckausgabe sowie sieben auswählbaren Bereichen in der verschlüsselten Sicherung. Er wird unabhängig von der Aufgabenübersicht gelöscht; bei Konflikten mit einem anderen Browserfenster stoppt seine automatische Speicherung. Formulare und persönliche Einträge sind nicht Teil des öffentlichen Suchindex.

### Smartphone-Navigation und Gesprächsübung (2026.12.30.5)

Bei höchstens 680px Bildschirmbreite lässt sich die vorhandene App-Navigation über einen beschrifteten Schalter öffnen und schließen; Escape führt zum Schalter zurück. Desktop-Navigation und mobile Leiste bleiben unverändert, ohne JavaScript bleibt die vollständige Navigation sichtbar. Das neue fiktive Gesprächstraining umfasst drei Fälle, zwölf Situationen und 36 antwortabhängige Rückfragen mit Einordnung. Eigene Angaben bleiben unverändert, der Bearbeitungsstand gilt nur für die geöffnete Sitzung. Es gibt keine Pflegegrad- oder Leistungsbewertung.

### Freiwillige Lesehilfen und öffentlicher Textdruck (2026.12.30.6)

- „Lesehilfen“ in der gemeinsamen Werkzeugleiste: Bewegungsreduktion und großzügigere Fließtextzeilen separat ein-/ausschalten. Alle Funktionen bleiben erreichbar; zeitgesteuerte Übungen können weiterlaufen.
- Vorschau und Rücksetzen, unabhängige Schrift-/Kontrast-/Dunkelmoduseinstellungen. Speicherung nur nach Auswahl; ausschließlich zwei Anzeigeoptionen und das Merken-Flag im Schlüssel `pflegegrad-reading-display-v1`.
- „Abschnitte vorlesen“ bietet jetzt den Einzelausdruck des gewählten öffentlichen Lesetexts mit Titel und Fundstelle. Der Ausdruck ist absichtlich ein Textexzerpt statt eines vollständigen Kapitels; persönliche Eingaben, Tagebücher und andere Seiteninhalte werden nicht übernommen.

### Melanies Zukunftskompass und Praxisentscheidungen (2026.12.30.7)

- Fünf fiktive, bildgestützte Situationen für Melanies eigenen Weg in Alltag und Beruf: 15 freiwillige Alternativen mit Entlastung und möglichen nächsten Schritten. Kein Punktwert, keine vorgeschriebene Reihenfolge, keine persönlichen Eingaben.
- Fünf weitere Fälle im Pflegecampus für Auszubildende und Praxisanleitung: Beobachtung statt Bewertung, Übergabe, selbstbestimmte Unterstützung, reizärmere Kommunikation und gemeinsame Reflexion. 15 Wege mit fachlicher Einordnung, Gesprächsbeispiel und Beobachtungsauftrag.
- Drei verbundene Karten pro Alternative, Vergleich durch gleichzeitiges Öffnen mehrerer Wege, Wechsel zwischen Situationen bei erhaltener Ansicht, Übersicht und Rücksetzen. Ohne JavaScript bleiben sämtliche Beispiele und Rückmeldungen lesbar. Direkte Such-/Vorleseziele, optionale Offline-Dateien; sämtliche bisherigen Kontakte, Kapitel, Fragen, PDFs und persönlichen Speicherformate bleiben erhalten.
