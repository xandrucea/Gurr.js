# Gurr.js 🐦

**Dein Browser hat jetzt Tauben.** Eine lokale Chrome-Erweiterung (Manifest V3), die beim Surfen gelegentlich gurrt oder vorbeifliegt.

## Installation (Chrome 120+)

1. Das Release-ZIP entpacken (oder den Quellcode herunterladen).
2. In Chrome `chrome://extensions` aufrufen.
3. Entwicklermodus oben rechts einschalten.
4. **Entpackte Erweiterung laden** wählen und den Ordner mit `manifest.json` auswählen.
5. Über das Puzzle-Symbol Gurr.js anheften. Im Popup die Lautstärke einstellen und „Vorbeiflug“ ausprobieren.

Das ZIP ist nicht signiert und wird nicht direkt in Chrome installiert. Keine Veröffentlichung im Chrome Web Store.

## Funktionen

- 39 Gurr-Ausschnitte (36 neue aus der bereitgestellten Tonspur, drei bisherige) sowie ein separater synthetischer Flügeleffekt.
- Browseraktionen geben nur gelegentliche Impulse; der Klangtyp ist unabhängig vom jeweiligen Ereignis.
- Zufällige Reaktion zwischen 0,5 Sekunden und dem einstellbaren Maximum (Standard 4 s; 0 deaktiviert die Verzögerung).
- Eigenständige Tauben gurren oder fliegen auch ohne Browseraktion, wenn Chrome im Vordergrund und das Gerät aktiv ist.
- Aktivität (0–100 %) regelt Impulswahrscheinlichkeit, Mindestabstand und Häufigkeit; 0 bedeutet Ruhe.
- Eigenständigkeit (0–100 %) verschiebt die Aktivität von Interaktionen hin zu autonomen Geräuschen. Standard 70 %. Bei 0 % gibt es keine autonomen Geräusche, bei 100 % keine automatischen Interaktionsreaktionen.
- Es wird höchstens eine verzögerte Reaktion reserviert. Weitere Ereignisse werden verworfen. Laufende Sounds werden nicht überlagert oder unterbrochen, außer beim bewussten Ausschalten oder Stummschalten.
- Zufällige Klangauswahl unter Ausschluss der letzten fünf Gurr-Ausschnitte (getrennt vom Schalter für Tonhöhenvariation).
- Stereo-Panning, Lautstärkekurve, Tiefpass für Entfernung und stilisierter Dopplereffekt über kontinuierliche Tonhöhenänderung.
- Individuelle Ereignisschalter, Lautstärke und Hauptschalter; direkte Klangproben auch bei ausgeschaltetem Hauptschalter (nicht bei Lautstärke 0).
- Einstellungen aus v0.1.0 werden übernommen; die bisherigen Aktivitätsstufen werden in Prozentwerte übersetzt.

Chromes Alarme können bei Energiesparmodus oder Schlaf verzögert werden. Kurze Reaktionen werden absichtlich nicht nachgeholt, wenn der Service Worker beendet wird. Doppler ist bewusst hörbar stilisiert, keine physikalisch exakte Flugsimulation.

## Datenschutz und Ressourcen

Keine Server, Analytik, KI-Aufrufe, Host-Berechtigungen oder Zugriff auf Seiteninhalte. Das Popup legt ausschließlich Einstellungen im lokalen Chrome-Speicher ab; die letzte Wiedergabezeit und die letzten fünf Sound-IDs werden sessionlokal gespeichert. Chrome-Berechtigungen: storage (Einstellungen), alarms (Zufallsflüge), offscreen (Audio), idle (Inaktivität), downloads (Abschluss), bookmarks (Erstellung). URLs und Dateinamen werden nicht gespeichert oder übermittelt. Quellenlinks im Popup öffnen nur auf Wunsch externe Webseiten.

Der Service Worker läuft ereignisgesteuert. Chrome beendet das versteckte Audio-Dokument nach Inaktivität automatisch. Keine dauerhafte Schleife, keine npm-Abhängigkeiten zur Laufzeit. Klicks, Scrollen und Seitenfehler werden absichtlich nicht überwacht, um Webseitenzugriff zu vermeiden.

## Entwicklung

Quellcode liegt direkt im Erweiterungsordner. Node.js (optional) für Logiktests: `npm test`. `tools/make_wings.py` reproduziert den synthetischen Sound mit Python 3 und FFmpeg. Die Originalquellen, Bearbeitungen und Lizenzen stehen in SOUND-LICENSES.md.

Nach Änderungen in chrome://extensions auf Aktualisieren klicken. Bei Audiofehlern die Probehören-Funktion und die Service-Worker-Konsole prüfen.

## Ausblick

- Mehr echte Stadttaubenaufnahmen und natürliche Flügelgeräusche.
- Optionaler Interaktionsmodus für Scrollen oder Klicks mit separater Seitenberechtigung.
- Taubenpersönlichkeiten und tägliche Statistik.
