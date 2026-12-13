# Weidenherz – Pflegezentrum: Produkt- und Qualitätskonzept
Stand 13.12.2026 · Autoren: Andreas und Ricarda (Projekt) · Entwurf zur fachlichen Prüfung

## Ziel
Die vorhandene Pflegegrad-App bleibt unverändert zugänglich. Das neue Pflegezentrum bietet zehn rollenbezogene Einstiege. Es ist eine Lern- und Orientierungshilfe, keine Patientenakte, kein anerkanntes Ausbildungscurriculum, keine medizinische oder rechtliche Einzelfallentscheidung.

| Bereich | Zielgruppe und Kompetenz | Erste Umsetzung | Nächster Ausbauschritt und Abnahme |
|---|---|---|---|
| Pflegeberatung | Anliegen verstehen, Rechte und Leistungen einordnen | Helga: Bedarf, Beratung, Antrag, Bescheid. Übungen und Original-Links | geführte individuelle Beratung, Budget-/Fristenverwaltung; Rechtsstand und Ausnahmen von qualifizierten Beratern prüfen |
| Kinderpflege | Eltern und Fachpersonen: altersbezogener Bedarf | Leon, 64 Kriterien, Fallakte und 14-Tage-Tagebuch, Unsicher-/Dauerprüfung | Altersmatrix unter 11 einschließlich Kleinkinder und Sonderkonstellationen nach aktuellen MD-Regeln; Grenzwerte, Alterswechsel und Referenzfälle testen |
| Pflegepraxis | Pflegefachkräfte und Lernende: Pflegeprozess | Karl: Ressourcen, Ziel, abgestimmte Hilfe, Evaluation | gesonderte strukturierte Lernplanung, Übergabe und Prophylaxen mit Praxisfachprüfung; keine unvalidierten Behandlungsanweisungen |
| Therapie und Teilhabe | Therapeuten, Pflege und Familien: funktionelle Ziele | Sandra: Wunsch, Hindernis, Abstimmung, Verlauf | ICF-orientierte Fallwerkstatt; multiprofessionelle Prüfung; keine automatisierte Behandlung |
| Pflegeakademie | Ausbildungsjahre 1–3 | Kim: beobachten, anwenden, begründen, reflektieren | curricularer Abgleich mit BIBB/PflAPrV, getrennte Lösungen, Kompetenzfortschritt; keine amtliche Benotung |
| Praxisanleitung | Praxisanleitende und Lehrkräfte | Nora: Ziel, Aufgabe, Feedback, Transfer | Unterrichtsentwürfe, Bewertungsrubriken, Aufgaben in Schwierigkeitsstufen, fachliche und didaktische Freigabe |
| Angehörige | pflegende Familien | Helga: Aufgaben, Zuständigkeit, Entlastung, Überprüfung | Wochenplan und kontrollierte Rollenkoordination; sichere lokale Speicherung vor optionaler Synchronisierung |
| Mein Alltag | pflegebedürftige Menschen | Emma: Wunsch, Hilfe, Tempo, Rückmeldung; reizarmer Modus | Kommunikationskarte, fachlich geprüfte Leichte Sprache, echte Tests mit Betroffenen und assistiven Technologien |
| Bibliothek | alle Rollen | 17 PDFs suchen, kategorisieren, öffnen, vormerken | Dokumentversionen, Rechtsstand, Freigabe, lokales Zusammenführen von Dokumenten |
| Pflegemappe | Betroffene und Angehörige | Checkliste + ausgewählte Dokumenttitel drucken | ausdrücklich freigegebene gemeinsame lokale Datenstruktur, verschlüsselte Sicherung, Export ohne Server |

## Didaktik und Gestaltung
Jeder Bereich besitzt einen konkreten fiktiven Fall, vier klar beschriftete Schritte, zwei anwendungsbezogene Aufgaben mit nachvollziehbarer Musterbegründung und Links zu vorhandenen Werkzeugen. Bilder als illustrative Fiktion kennzeichnen, keine Diagnosen aus Bildern ableiten. Schrittanimation auf ausdrückliche Betätigung, stoppbar, keine Autowiedergabe, reduzierte Bewegung berücksichtigen. Keine Lernpunkte für hohe Pflegegrade, Bewertung nach Verständnis. Reizarmer Modus reduziert Bilder und Bewegung; Navigation, Inhalte und Aufgaben bleiben erhalten.

## Architektur und Qualität
Neue Seite und JSON-Quelle sind additiv; bestehende URLs, Datenbereiche, Rechnerlogik und PDFs bleiben erhalten. Gemeinsame Suche/Vorlesen liest ausschließlich öffentlich gebaute Texte, Offline-Bündel explizit öffentliche Inhalte. Auswahl für die neue Druckübersicht bleibt im Tab; keine Übertragung und kein automatisches Zusammenfügen von PDF-Dateien. Kein Sammeln realer Gesundheitsdaten im Repository. Vor jeder Freigabe: vorhandenen Build und alle Tests, neue Struktur-/Interaktionstests, lokale Ziel-/Dateiprüfung, aktuelle Quellenprüfung, Desktop- und mobile Browser-Checks; echte Geräte und externe Fachfreigabe gesondert einplanen.

## Quellen
- Medizinischer Dienst Bund: https://md-bund.de/themen/pflegebeduerftigkeit-und-pflegebegutachtung/begutachtungs-richtlinien.html
- BIBB: https://www.bibb.de/dienst/publikationen/de/16560

## Bild
Das neue KI-generierte illustrative Teamfoto zeigt eine fiktive respektvolle Fallbesprechung (Datei assets/zentrum-team.webp). Bestehende Alltagshilfe-Illustrationen und Leon-Bilder werden für passende Themen wiederverwendet.

Zusätzlich sind fünf lokal bearbeitbare Lernarbeitsblätter für Pflegepraxis, Therapie, Praxisanleitung, Angehörige und Selbstbestimmung vorhanden: fiktives Muster laden, bearbeiten, individuell drucken. Keine Übernahme in die vorhandenen persönlichen Datenbereiche. Drei neue KI-Fotos sind als fiktive Illustration gespeichert: `assets/zentrum-team.webp`, `assets/zentrum-praxis.webp`, `assets/zentrum-therapie.webp`.

Ausbaustand: Neun individuell ausfüllbare Lernarbeitsblätter (alle Rollen außer der Dokumentenbibliothek, die eigene Filter und Auswahl bietet) sowie ein lokaler Budgetrest-Rechner mit selbst bestätigten Beträgen, ohne Anspruchsprüfung.
