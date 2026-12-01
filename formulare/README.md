# Abrechnungsbögen Niedersachsen

Fünf eigene, leere und ausfüllbare PDF-Muster. Mit `python3 generate-billing-forms.py` reproduzierbar (reportlab, pypdf, DejaVu Sans).
Die Muster sind Erstattungsanträge/Leistungsnachweise, keine amtlichen Kassenformulare und keine Ersatzrechnungen von Einrichtungen. Kostenangaben und Summen sind selbst einzutragen; keine automatische PDF-Budgetberechnung. Unterschriften auf Papier oder nach dem von der eigenen Kasse zugelassenen Verfahren.

`Nachbarschaftshilfe_Niedersachsen_amtlich.pdf` ist das unveränderte Original des Niedersächsischen Landesamtes, abgerufen am 26.10.2026 von https://soziales.niedersachsen.de/download/184112 . Es enthält Bestätigung, Monatsabrechnung und eine nur bei Bedarf einzureichende Abtretung. Die amtliche Originalvorlage ist kein von uns erstelltes oder unter MIT neu lizenziertes Dokument. Aktuelle Version und Leistungsinhalte: https://www.ms.niedersachsen.de/startseite/gesundheit_pflege/pflege/entlastungsbetrag-und-angebote-zur-unterstutzung-im-alltag-nach-dem-sozialgesetzbuch-xi-153311.html

`Selbsteinschaetzungsbogen_Pflegebegutachtung.pdf` ist ein eigener Übungsbogen zur Vorbereitung auf die Pflegebegutachtung: 35 mögliche Fragen in sechs Modulen mit abgestuften Musterantworten, Feldern für eigene Begründungen, einem Auswertungsblatt zum Übertragen der Einzelpunkte und einer Fallübung. Die Punktangaben sind kriterienspezifische Übungswerte und dürfen nicht direkt zu einem Pflegegrad addiert werden; der Bogen ersetzt weder den Pflegegradrechner noch ein Gutachten.

`Fragesimulation_Begutachtung_Fallbeispiel.pdf` ist eine Fragesimulation, angepasst an den fiktiven Übungsfall des App-Fallbeispiels (34 Jahre, zuletzt Fachinformatiker für Systemintegration, Depression, Ängste, Schlaf-, Konzentrations- und Erschöpfungsprobleme, Unterstützung durch die Partnerin). Fragen, Beispielantworten und Einordnungshinweise sind nach den sechs Begutachtungsmodulen geordnet; Haushalt und außerhäusliche Aktivitäten sind als ergänzende Angaben ohne eigene Punkte gekennzeichnet. Die letzte Seite enthält eine ausfüllbare Selbsteinschätzungstabelle. Mit `python3 generate-simulation-form.py` reproduzierbar (reportlab).

Keine ausgefüllten Formulare oder echten personenbezogenen Daten in dieses Repository hochladen.
