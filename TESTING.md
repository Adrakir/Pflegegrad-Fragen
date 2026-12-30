# Qualitätsprüfung

`python3 build.py` erstellt alle acht Seiten und die öffentliche Offline-Auswahl.
`python3 check-sources.py` prüft lokale Dateien, Sprungziele, doppelte IDs und das Quellenverzeichnis.
Die `verify*.cjs`-Programme testen Berechnung, Beispieldaten, Eingabebehandlung, Sicherungen, Speicherfehler, Vorlesen und Offline-Grenzen.

Der Workflow `Qualität und öffentliche Quellen` führt den Build und die Funktionstests bei Änderungen aus. Wöchentlich montags um 06:00 UTC sowie bei manuellem Start prüft er zusätzlich die öffentlichen Links ohne Cookies. 404/410 gelten als defekt; 401/403/429, Zeitüberschreitungen und temporäre Fehler erfordern manuelle Sichtung. Ein erreichbarer Link ist keine inhaltliche Freigabe. Der Bericht weist nach 90 Tagen auf eine erneut erforderliche Inhaltsprüfung hin. Die Prüfung sendet keine Nutzereingaben.

## Geräteprüfung

Vor Veröffentlichung im Chrome-Browser auf Desktop sowie in einer 375-Pixel-Inhaltsansicht prüfen:

- kurze und ausführliche GdB-Erklärungen, Sprungziele, Bildergeschichte, Pause/Weiter und direkte Wahl
- GdB-Wegweiser, Wechselwirkungsbilder, Merkzeichen und Musterbescheid
- Aufgaben erstellen, bearbeiten, abhaken, entfernen und rückgängig machen
- Dokumentstatus, Entwürfe, freiwillige Gerätespeicherung und Wiederladen
- Sicherungsvorschau, Abbruch und Übernahme; anderer App-Bestand bleibt erhalten
- Melanies Hilfeplan: JSON-Sicherung mit Kontaktständen, Wiederherstellung nur nach Bestätigung, beschädigte und unpassende Dateien zurückweisen, ältere lokale Pläne weiter laden, Speicherung nur nach bisheriger Einwilligung
- freiwillige Vorleseeinstellungen über Seitenwechsel, deaktivierte Speicherung
- Suche und Lesetext enthalten keine persönlichen Eingaben
- große Schrift, Kontrast, beschriftete Felder, sichtbarer Fokus, Escape und kein seitlicher Überlauf
- Live-Offline-Bündel vollständig; externe Portale benötigen Internet

Echte iPhones mit Safari/VoiceOver und Android-Geräte mit Chrome, Edge und TalkBack sind zusätzlich manuell zu prüfen. Eine schmale Browseransicht und simulierte Sprachausgabe-Tests ersetzen keine Hör- oder Screenreaderprüfung auf diesen Geräten. Tests dürfen ausschließlich erfundene, als solche erkennbare Daten verwenden.

## Pflege der Inhalte

Rechtliche Inhalte und Kontaktdaten stehen in `gdb-data.json`, `care-benefits.json`, `billing-data.json` und `online-applications.json`. Bei einer inhaltlichen Änderung die offiziellen Quellen prüfen und das betreffende Inhaltsprüfdatum aktualisieren. Ein erfolgreicher automatisierter Linktest aktualisiert dieses Datum nicht.

Die persönliche Vorbereitung verwendet ausschließlich `pflegegrad-workspace-v1`; Vorleseeinstellungen ausschließlich `pflegegrad-reader-preferences-v1`. Die bestehenden Speicherbereiche für Fallbeispiel, Rechner und Tagebuch sind davon unabhängig. Öffentliche Suche und Vorlesen lesen nur den beim Build erstellten öffentlichen Index.

- Beratungswegweiser: neun Themen, Kombinationen, leere Auswahl, vier fiktive Beispiele, Status- und Jahreswechsel, direkter Link, Text-Export und Kopierfallback; keine Veränderung anderer lokaler Daten.

- Arbeitsplan im Beratungswegweiser: 27 eindeutige Schritte, Priorität und Aufgabenfortschritt, Ausblenden und Wiederwählen von Themen, Bestätigungen bei Reset und Fallwechsel, separater Export und Druck; persönliche Angaben niemals in öffentlicher Suche oder Gesprächsliste.

- Lesehilfen: Vorschau, separat aktivierbare Optionen, freiwillige Speicherung über Seitenwechsel und Rücksetzen; vorhandene Benutzerdaten unverändert. Öffentlicher Textdruck: genau ein Lesetext, Titel und Fundstelle, private Testeingabe ausgeschlossen, Druck-CSS und Rückkehr zur normalen Seite. Vier Viewports, Desktop-PDF-Erzeugung; physische Geräte separat testen.

- Zukunftskompass und Praxisentscheidungen: je fünf Fälle, 15 Alternativen und 45 Rückmeldungskarten, direkte Sprungziele, Vergleich, Fallwechsel mit erhaltener Auswahl, Zurücksetzen, alle vier Bildschirmgrößen und unveränderte lokale Speicherbereiche. Kein Leistungs- oder Prüfungswert, keine persistenten Übungsdaten; ohne JavaScript bleiben alle Fälle sichtbar.
