# Gurr.js 🐦

**Dein Browser hat jetzt Tauben.** Eine lokale Chrome- und Firefox-Erweiterung (Manifest V3), die beim Surfen gelegentlich gurrt oder vorbeifliegt.

## Installation (Chrome 120+)

1. Das Release-ZIP entpacken (oder den Quellcode herunterladen).
2. In Chrome `chrome://extensions` aufrufen.
3. Entwicklermodus oben rechts einschalten.
4. **Entpackte Erweiterung laden** wählen und den Ordner mit `manifest.json` auswählen.
5. Über das Puzzle-Symbol Gurr.js anheften. Im Popup die Lautstärke einstellen und „Vorbeiflug“ ausprobieren.

Das Chrome-ZIP ist nicht signiert und wird nicht direkt in Chrome installiert. Der Repository-Stamm ist weiterhin als entpackte Chrome-Erweiterung ladbar.

## Installation (Firefox 140+ / Desktop)

1. Das **Firefox**-ZIP herunterladen und entpacken.
2. In Firefox `about:debugging#/runtime/this-firefox` öffnen.
3. **Temporäres Add-on laden** auswählen und die `manifest.json` aus dem entpackten Firefox-Ordner öffnen.
4. Über das Erweiterungssymbol Gurr.js öffnen und Probehören.

Temporäre Add-ons werden beim Neustart von Firefox entfernt. Für eine dauerhafte Installation in regulärem Firefox ist eine Mozilla-Signatur erforderlich; dieses Paket ist unsigned und nicht im Add-on Store veröffentlicht. Keine Änderungen an Firefox-Sicherheitseinstellungen nötig. Chrome-ZIP und Firefox-ZIP sind getrennt und nicht austauschbar.

## Pakete selber bauen

`npm run build` (Node.js und Python 3; alternativ direkt `python3 tools/build.py`). Die beiden ZIPs entstehen im Ordner `dist/`. Das Skript benötigt keine Drittanbieterpakete und schreibt ausschließlich die notwendigen Erweiterungsdateien hinein. Chrome verwendet das Stammmanifest `manifest.json`; Firefox erhält `manifests/firefox.json` als `manifest.json` im Paket. Beide teilen dieselben Sounddateien, Einstellungen und die Audioengine; der Adapter nutzt Chrome-Offscreen bzw. die Firefox-Event-Page.

## Pigeon Life (0.4.0)

Gustav, Frieda und Hugo besitzen individuelle Stimmlagen, Lautstärken, Positionen, Flugwahrscheinlichkeiten und Ruhezeiten. Automatische Begegnungen wählen eine verfügbare Taube gewichtet aus. Das Popup zeigt geschätzte Zustände; die Simulation wird nur bei Ereignissen fortgeschrieben und bleibt sessionlokal. Probehören bleibt unabhängig. Keine zusätzlichen Berechtigungen oder Audiodateien.

## Funktionen

- 39 Gurr-Ausschnitte (36 neue aus der bereitgestellten Tonspur, drei bisherige) sowie ein separater synthetischer Flügeleffekt.
- Browseraktionen geben nur gelegentliche Impulse; der Klangtyp ist unabhängig vom jeweiligen Ereignis.
- Zufällige Reaktion zwischen 0,5 Sekunden und dem einstellbaren Maximum (Standard 4 s; 0 deaktiviert die Verzögerung).
- Eigenständige Tauben gurren oder fliegen auch ohne Browseraktion, wenn der Browser im Vordergrund und das Gerät aktiv ist.
- Aktivität (0–100 %) regelt Impulswahrscheinlichkeit, Mindestabstand und Häufigkeit; 0 bedeutet Ruhe.
- Eigenständigkeit (0–100 %) verschiebt die Aktivität von Interaktionen hin zu autonomen Geräuschen. Standard 70 %. Bei 0 % gibt es keine autonomen Geräusche, bei 100 % keine automatischen Interaktionsreaktionen.
- Es wird höchstens eine verzögerte Reaktion reserviert. Weitere Ereignisse werden verworfen. Laufende Sounds werden nicht überlagert oder unterbrochen, außer beim bewussten Ausschalten oder Stummschalten.
- Zufällige Klangauswahl unter Ausschluss der letzten fünf Gurr-Ausschnitte (getrennt vom Schalter für Tonhöhenvariation).
- Stereo-Panning, Lautstärkekurve, Tiefpass für Entfernung und stilisierter Dopplereffekt über kontinuierliche Tonhöhenänderung.
- Individuelle Ereignisschalter, Lautstärke und Hauptschalter; direkte Klangproben auch bei ausgeschaltetem Hauptschalter (nicht bei Lautstärke 0).
- Einstellungen aus v0.1.0 werden übernommen; die bisherigen Aktivitätsstufen werden in Prozentwerte übersetzt.

Browser-Alarme können bei Energiesparmodus oder Schlaf verzögert werden. Kurze Reaktionen werden absichtlich nicht nachgeholt, wenn der Hintergrundprozess beendet wird. Doppler ist bewusst hörbar stilisiert, keine physikalisch exakte Flugsimulation.

## Datenschutz und Ressourcen

Keine Server, Analytik, KI-Aufrufe, Host-Berechtigungen oder Zugriff auf Seiteninhalte. Das Popup legt ausschließlich Einstellungen im lokalen Erweiterungsspeicher ab; die letzte Wiedergabezeit und die letzten fünf Sound-IDs werden sessionlokal gespeichert. Berechtigungen: storage (Einstellungen), alarms (Zufallsflüge), offscreen (nur Chrome, Audio), idle (Inaktivität), downloads (Abschluss), bookmarks (Erstellung). URLs und Dateinamen werden nicht gespeichert oder übermittelt. Quellenlinks im Popup öffnen nur auf Wunsch externe Webseiten.

Chrome nutzt einen ereignisgesteuerten Service Worker und ein automatisch beendetes Offscreen-Dokument. Firefox nutzt eine nicht persistente Hintergrundseite und spielt Audio dort direkt ab. Keine dauerhafte Schleife, keine npm-Abhängigkeiten zur Laufzeit. Klicks, Scrollen und Seitenfehler werden absichtlich nicht überwacht, um Webseitenzugriff zu vermeiden.

## Entwicklung

Quellcode liegt direkt im Erweiterungsordner. Node.js (optional) für Logiktests: `npm test`. `tools/make_wings.py` reproduziert den synthetischen Sound mit Python 3 und FFmpeg. Die Originalquellen, Bearbeitungen und Lizenzen stehen in SOUND-LICENSES.md.

Nach Änderungen Chrome unter chrome://extensions aktualisieren; Firefox-Paket neu bauen und temporäres Add-on neu laden. Bei Audiofehlern Probehören und die jeweilige Hintergrundkonsole prüfen. Tests verwenden API- und Web-Audio-Mocks, keine echten Browser. Ein manueller Test unter realem Chrome und Firefox bleibt empfohlen.

## Ausblick

- Mehr echte Stadttaubenaufnahmen und natürliche Flügelgeräusche.
- Optionaler Interaktionsmodus für Scrollen oder Klicks mit separater Seitenberechtigung.
- Taubenpersönlichkeiten und tägliche Statistik.
