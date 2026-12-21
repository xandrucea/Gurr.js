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

- Gurren beim Öffnen, Flügelschlag und Vorbeiflug beim Schließen oder Wechseln von Tabs.
- Freudiges Gurren bei abgeschlossenen Downloads und neuen Lesezeichen.
- Begrüßung nach mindestens einer Minute Inaktivität.
- Zufällige Vorbeiflüge, wenn Chrome im Vordergrund und das Gerät aktiv ist.
- Vier Aktivitätsstufen, globaler Mindestabstand, individuelle Ereignisschalter, Lautstärke und Hauptschalter.
- Drei bearbeitete Gurr-Ausschnitte (zwei echte Aufnahmen) und synthetischer Flügelschlag.
- Zufällige Flugrichtung, Lautstärkekurve, Tiefpass für Entfernung und stilisierter Dopplereffekt über kontinuierliche Tonhöhenänderung.
- Direkte Klangproben auch bei ausgeschaltetem Hauptschalter (nicht bei Lautstärke 0).

| Aktivität | Chance pro Interaktion | Mindestabstand | Zufällige Flüge (Minuten) |
|---|---:|---:|---:|
| Einzelne Taube | 18 % | 35 s | 12–25 |
| Stadtpark | 40 % | 14 s | 4–10 |
| Bahnhofsvorplatz | 72 % | 6 s | 1,5–4 |
| Taubenapokalypse | 100 % | 2,5 s | 0,5–1,5 |

Alle Zeiten sind Richtwerte: Chrome kann Alarme bei Energiesparmodus oder Schlaf verzögern. Zufallsflüge können wegen Inaktivität bzw. Mindestabstand ausfallen. Ein neuer Klang ersetzt einen laufenden Klang, damit keine lauten Überlagerungen entstehen. Doppler ist bewusst hörbar stilisiert, keine physikalisch exakte Flugsimulation.

## Datenschutz und Ressourcen

Keine Server, Analytik, KI-Aufrufe, Host-Berechtigungen oder Zugriff auf Seiteninhalte. Das Popup legt ausschließlich Einstellungen im lokalen Chrome-Speicher ab; die letzte Wiedergabezeit wird sessionlokal gespeichert. Chrome-Berechtigungen: storage (Einstellungen), alarms (Zufallsflüge), offscreen (Audio), idle (Inaktivität), downloads (Abschluss), bookmarks (Erstellung). URLs und Dateinamen werden nicht gespeichert oder übermittelt. Quellenlinks im Popup öffnen nur auf Wunsch externe Webseiten.

Der Service Worker läuft ereignisgesteuert. Chrome beendet das versteckte Audio-Dokument nach Inaktivität automatisch. Keine dauerhafte Schleife, keine npm-Abhängigkeiten zur Laufzeit. Klicks, Scrollen und Seitenfehler werden in v0.1.0 absichtlich nicht überwacht, um Webseitenzugriff zu vermeiden.

## Entwicklung

Quellcode liegt direkt im Erweiterungsordner. Node.js (optional) für Logiktests: `node --test tests/config.test.mjs`. `tools/make_wings.py` reproduziert den synthetischen Sound mit Python 3 und FFmpeg. Die Originalquellen, Bearbeitungen und Lizenzen stehen in SOUND-LICENSES.md.

Nach Änderungen in chrome://extensions auf Aktualisieren klicken. Bei Audiofehlern die Probehören-Funktion und die Service-Worker-Konsole prüfen.

## Ausblick

- Mehr echte Stadttaubenaufnahmen und natürliche Flügelgeräusche.
- Optionaler Interaktionsmodus für Scrollen oder Klicks mit separater Seitenberechtigung.
- Taubenpersönlichkeiten und tägliche Statistik.
