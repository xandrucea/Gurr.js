# Gurr.js 🐦

**Dein Browser hat jetzt Tauben.** Eine lokale Chrome- und Firefox-Erweiterung (Manifest V3), die beim Surfen und auch im Hintergrund gelegentlich gurrt oder vorbeifliegt.

![Drei Tauben mit unterschiedlichen Persönlichkeiten, Begegnungen und Ruhephasen](docs/living-flock.svg)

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

## Beyond the Browser (0.6.0)

![Akustische Übergänge zwischen Browser, Hintergrund und Inaktivität](docs/beyond-browser.svg)

Die Tauben leben auch weiter, wenn das Browserfenster minimiert ist oder du
in eine andere Anwendung wechselst. Sie behalten ihre Erinnerungen, Stimmung,
Positionen und Beziehungen. Eigenständige Rufe und soziale Antworten können
auch außerhalb des aktiven Browserfensters stattfinden. Browserinteraktionen
lösen dagegen weiterhin nur im Vordergrund gelegentliche direkte Impulse aus.
Ein Wechsel der Anwendung erzwingt keinen Ruf.

Im Popup lässt sich der Hintergrundbetrieb abschalten. Unter **Erweiterte
Umgebungseinstellungen** stehen sieben Regler zur Verfügung:

| Einstellung | Standard | Wirkung |
| --- | ---: | --- |
| Hintergrundlautstärke | 59 % | Anteil der eingestellten Grundlautstärke |
| Hintergrundaktivität | 50 % | Relative Aktivität und Wahrscheinlichkeit eines Rufs je Gelegenheit |
| Hintergrundintervall | 10 min | Zufällige Gelegenheit im Bereich 5–15 min; bei jeder Planung neu gewürfelt |
| Entfernen | 35 s | Grunddauer des leiser und dumpfer Werdens |
| Annähern | 20 s | Grunddauer der Rückkehr zur Browserlautstärke |
| Inaktivitätslautstärke | 10 % | Anteil der Grundlautstärke nach 60 s Inaktivität |
| Inaktivitätsaktivität | 15 % | Relative Aktivität bei Inaktivität, mit selteneren Gelegenheiten |

Das Hintergrundintervall ist von 6 bis 60 Minuten einstellbar. Jede Gelegenheit
liegt unabhängig neu gewählt bei der eingestellten Zeit ±5 Minuten.
Nicht jede Gelegenheit führt zu einem Geräusch: Aktivität, Eigenständigkeit,
Ruhephasen, Überlappungsschutz und Browser-Alarme beeinflussen die Wiedergabe.
Im Inaktivitätsmodus wird das Intervall stattdessen aus der reduzierten
Aktivität berechnet. Beim Verlassen des Browsers wird eine neue Gelegenheit
geplant; wiederholte Fokuswechsel können den nächsten Ruf daher verschieben.

Gustav braucht für Übergänge 115 %, Frieda 85 % und Hugo 100 % der
eingestellten Zeit. Beim Richtungswechsel beginnt die neue Rampe beim
aktuellen Wert. Ein eigener Gain und Tiefpass pro automatischem Ruf setzen
die Umgebung auch während einer laufenden Wiedergabe um; die ursprünglichen
Fades, Bewegungen und Stereo-/Dopplereffekte bleiben erhalten. Die Werte im
Popup sind Schätzungen, keine physikalische Simulation.

Bei gemeldetem Sperrzustand wird stummgeschaltet; bei Ruhezustand des
Computers läuft keine Wiedergabe. Alarme, die mehr als fünf Sekunden
verspätet eintreffen, werden verworfen statt nachgeholt. Die Tauben können
nur Töne erzeugen, solange der Browserprozess und die Erweiterung tatsächlich
laufen. Nach vollständigem Beenden des Browsers wäre eine separate
Hintergrundanwendung erforderlich. Klangproben im Popup bleiben unabhängig
von der Umgebung.

## Das Eigenleben der Tauben (seit 0.5.0)

Gustav, Frieda und Hugo behalten ihre individuellen Stimmen und Charaktere.
Sie sind nicht nur zufällige Klangprofile: Die kleine Simulation berücksichtigt
Neugier, Aufregung, Müdigkeit, Aufenthaltsort und vorherige Begegnungen.

- **Gustav** bleibt eher gemütlich, ruht länger und reagiert häufiger auf andere Tauben.
- **Frieda** ist neugierig und gesellig; Browserimpulse können sie besonders leicht anlocken.
- **Hugo** ist lebhafter, fliegt öfter und erholt sich schneller.

Jede Begegnung kann die Position, Entfernung und Stimmung verändern. Müdigkeit
und Aufregung klingen mit der Zeit ab, ohne dass dafür ständig gerechnet
werden muss. Eine Taube kann sich nähern, entfernen oder vorbeifliegen;
gelegentlich ist ein Flügelschlag statt eines Gurrens zu hören.
Die Entfernung beeinflusst Lautstärke und Klangfarbe, die Position den Stereoklang.

Manchmal antwortet eine andere verfügbare Taube nach dem Ende eines Gurrens
und einer kurzen natürlichen Pause (ca. 1,8–5 s zusätzlich zur geschätzten
Wiedergabezeit). Wiederholte Begegnungen erhöhen die gegenseitige Vertrautheit.
Pro Ruf gibt es höchstens eine Antwort, keine Antwortketten und keine
Überlagerungen. Antworten sind eigenständiges Taubenverhalten: Bei
Eigenständigkeit 0 % oder deaktivierten eigenständigen Tauben gibt es keine.
Einzelne Antworten dürfen den allgemeinen Mindestabstand unterschreiten.
Wird der Hintergrundprozess beendet, kann eine Antwort ausfallen; sie wird
nicht nachgeholt.

Das Popup zeigt geschätzten Zustand, Stimmung, Aufenthaltsort sowie den
letzten Gesprächspartner. Das Gedächtnis besteht nur aus kleinen Zustandswerten
pro Taube und begrenzten Vertrautheitszählern für die drei Tauben; keine
Verlaufslisten. Es bleibt innerhalb einer Browsersitzung und startet bei
einer neuen Sitzung frisch.

## Funktionen

- 39 Gurr-Ausschnitte (36 neue aus der bereitgestellten Tonspur, drei bisherige) sowie ein separater synthetischer Flügeleffekt.
- Browseraktionen geben nur gelegentliche Impulse; der Klangtyp ist unabhängig vom jeweiligen Ereignis.
- Zulässige Browserimpulse werden direkt verarbeitet, ohne künstliche Reaktionsverzögerung. Der frühere Verzögerungsregler wird beim Update entfernt; die übrigen Einstellungen bleiben erhalten.
- Eigenständige Tauben gurren oder fliegen auch ohne Browseraktion, auch außerhalb des aktiven Browserfensters, sofern Hintergrundbetrieb und Eigenständigkeit aktiviert sind.
- Aktivität (0–100 %) regelt Impulswahrscheinlichkeit, Mindestabstand und Häufigkeit; 0 bedeutet Ruhe.
- Eigenständigkeit (0–100 %) verschiebt die Aktivität von Interaktionen hin zu autonomen Geräuschen. Standard 70 %. Bei 0 % gibt es keine autonomen Geräusche, bei 100 % keine automatischen Interaktionsreaktionen.
- Laufende Sounds werden nicht überlagert oder unterbrochen, außer beim bewussten Ausschalten, Stummschalten oder gemeldeten Sperrzustand. Nicht zulässige Impulse werden verworfen, nicht aufgestaut. Höchstens eine kurze soziale Antwort kann geplant sein.
- Zufällige Klangauswahl unter Ausschluss der letzten fünf Gurr-Ausschnitte (getrennt vom Schalter für Tonhöhenvariation).
- Stereo-Panning, Lautstärkekurve, Tiefpass für Entfernung und stilisierter Dopplereffekt über kontinuierliche Tonhöhenänderung.
- Individuelle Ereignisschalter, Lautstärke und Hauptschalter; direkte Klangproben auch bei ausgeschaltetem Hauptschalter (nicht bei Lautstärke 0).
- Einstellungen aus v0.1.0 werden übernommen; die bisherigen Aktivitätsstufen werden in Prozentwerte übersetzt.

Browser-Alarme können bei Energiesparmodus oder Schlaf verzögert werden. Soziale Antworten werden absichtlich nicht nachgeholt, wenn der Hintergrundprozess beendet wurde oder die Antwort zu spät wäre. Doppler ist bewusst hörbar stilisiert, keine physikalisch exakte Flugsimulation.

## Datenschutz und Ressourcen

Keine Server, Analytik, KI-Aufrufe, Host-Berechtigungen oder Zugriff auf Seiteninhalte. Das Popup legt ausschließlich Einstellungen im lokalen Erweiterungsspeicher ab; die letzte Wiedergabezeit, die letzten fünf Sound-IDs und der begrenzte Taubenzustand und die aktuelle Umgebungsrampe werden sessionlokal gespeichert. Berechtigungen: storage (Einstellungen), alarms (Zufallsflüge), offscreen (nur Chrome, Audio), idle (Inaktivität), downloads (Abschluss), bookmarks (Erstellung). URLs und Dateinamen werden nicht gespeichert oder übermittelt. Quellenlinks im Popup öffnen nur auf Wunsch externe Webseiten.

Chrome nutzt einen ereignisgesteuerten Service Worker und ein automatisch beendetes Offscreen-Dokument. Firefox nutzt eine nicht persistente Hintergrundseite und spielt Audio dort direkt ab. Keine dauerhafte Schleife, keine npm-Abhängigkeiten zur Laufzeit. Der Taubenzustand wird bei Ereignissen und beim Öffnen des Popups berechnet; nur während des geöffneten Popups wird die Anzeige alle zwei Sekunden aktualisiert. Pro sozialer Antwort ist höchstens ein kurzer einmaliger Timer aktiv. Umgebungsübergänge beruhen auf Zeitstempeln und Web-Audio-Automation, ohne periodisches Polling im Hintergrund. Klicks, Scrollen und Seitenfehler werden absichtlich nicht überwacht, um Webseitenzugriff zu vermeiden.

## Entwicklung

Quellcode liegt direkt im Erweiterungsordner. Node.js (optional) für Logiktests: `npm test`. `tools/make_wings.py` reproduziert den synthetischen Sound mit Python 3 und FFmpeg. Die Originalquellen, Bearbeitungen und Lizenzen stehen in SOUND-LICENSES.md.

Nach Änderungen Chrome unter chrome://extensions aktualisieren; Firefox-Paket neu bauen und temporäres Add-on neu laden. Bei Audiofehlern Probehören und die jeweilige Hintergrundkonsole prüfen. Tests verwenden API- und Web-Audio-Mocks, keine echten Browser. Ein manueller Test unter realem Chrome und Firefox bleibt empfohlen.

## Ausblick

- Mehr echte Stadttaubenaufnahmen und natürliche Flügelgeräusche.
- Optionaler Interaktionsmodus für Scrollen oder Klicks mit separater Seitenberechtigung.
- Optionaler Tagesrhythmus, weitere Tauben und lokale Begegnungsstatistik.
