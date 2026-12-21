# Changelog

## 0.6.0 – 2026-12-21 (Beyond the Browser)

- Eigenständige Rufe und soziale Antworten auch im Hintergrund und bei Inaktivität; Ruhe bei gemeldetem Sperrzustand.
- Individuelle, reversible Lautstärke- und Tiefpassübergänge, ohne permanente Simulationsschleife.
- Aufklappbare Umgebungseinstellungen mit Hintergrundlautstärke 59 %, Aktivität 50 %, Intervall 10 min ±5 min, Entfernen 35 s, Annähern 20 s, Inaktivitätslautstärke 10 % und Aktivität 15 %.
- Zu spät eintreffende Alarme werden verworfen; keine künstlichen Reaktionsdelays oder nachgeholten Rufe.
- Zwei README-Grafiken erklären das Eigenleben und die akustischen Übergänge.
- Gemeinsame Codebasis für Chrome/Firefox, unveränderte Sounds, keine neuen Berechtigungen.

## 0.5.0 – 2026-12-21 (Living Flock)

- Künstliche Reaktionsverzögerung und Einstellungsregler entfernt; bestehende Einstellungen migriert.
- Ereignisgesteuerte Taubenstimmungen, Müdigkeit und Erholung, individuelles Gedächtnis und räumliche Bewegungen.
- Gelegentliche, begrenzte soziale Antworten mit Vertrautheit zwischen den drei Tauben; keine überlappenden Rufe oder Antwortketten.
- Entfernung verändert Lautstärke und Tiefpass; Vorbeiflüge nutzen gelegentlich den vorhandenen Flügelsound.
- Zustandsübersicht mit Stimmung, Aufenthaltsort und Gesprächspartnern.
- Keine zusätzlichen Berechtigungen, Audiodateien oder Laufzeitabhängigkeiten. Beide Manifest-V3-Builds und bestehende Audio-Fades bleiben erhalten.
- Tests für direkte Reaktionen, soziale Antworten, Ruhephasen, Klangparameter und beide Browserpakete.

## 0.4.0 – 2026-12-21

- Drei individuelle Tauben mit Stimmen, Aktivität, Flugwahrscheinlichkeit und Ruhezeiten.
- Ereignisgesteuerte Auswahl und Zustandsanzeige im Popup.
- Gemeinsame Codebasis und unveränderte Sounddateien und Fades.

## 0.3.0 – 2026-12-21

- Chrome und Firefox (Desktop, ab 140) aus gemeinsamer Manifest-V3-Codebasis.
- Browser-API-Adapter und gemeinsame Audioengine: Chrome-Offscreen bzw. Firefox-Event-Page.
- Getrennte Manifeste und reproduzierbare ZIP-Pakete mit Python-Standardbibliothek.
- Kompatibilitäts- und Pakettests; Installation in beiden Browsern dokumentiert.
- Alle 40 Tondateien, Fades, Einstellungen und bisherige Verhaltenslogik beibehalten.

## 0.2.1 – 2026-12-21

- Sanftere, längenabhängige Ein- und Ausblendungen (bis 0,8 bzw. 1,2 Sekunden) und weichere Vorbeiflüge. Originalsounds unverändert.

## 0.2.0 – 2026-12-21

- 36 zusätzliche Gurr-Ausschnitte mit technischem Pegelabgleich und Herkunftszeiten.
- Zufällige verzögerte Browserreaktionen, eigenständige Gurr- und Flugereignisse.
- Aktivität, Eigenständigkeit und maximale Verzögerung stufenlos einstellbar.
- Keine Überlagerungen, maximal eine ausstehende Reaktion, keine Wiederholung der letzten fünf Gurr-Sounds.
- Alte Einstellungen werden migriert, Stereo/Doppler bleiben erhalten.

## 0.1.0 – 2026-12-21

- Erste installierbare Manifest-V3-Erweiterung (Chrome 120+).
- Sieben Ereignisse inklusive zufälliger Vorbeiflüge.
- Drei echte Gurr-Ausschnitte und ein synthetischer Flügeleffekt.
- Stereo-Panning, stilisierter Doppler, lautstärke- und filterbasierte Entfernung.
- Einstellungsmenü mit vier Aktivitätsprofilen, globalem Schalter, Lautstärke, Ereignisschaltern und direkter Vorschau.
- Lokale Audiowiedergabe, ereignisgesteuerter Service Worker und keine Webseitenberechtigungen.
- Lizenznachweise und Logiktests.
