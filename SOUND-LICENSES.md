# Soundquellen und Nutzungsrechte

Alle Tondateien befinden sich lokal unter sounds/. Quellen geprüft am 21.12.2026.

| Datei | Original/Urheber | Lizenz laut Quellseite | Bearbeitung |
|---|---|---|---|
| dove.ogg | [Dove cooing.ogg](https://commons.wikimedia.org/wiki/File:Dove_cooing.ogg), mary905 (30.04.2008) | Public Domain, Freigabe durch Urheberin/Urheber; bedingungsfreie Nutzung als Fallback | Ausschnitt 1,00–3,40 s, Hochpass, Pegel, Fades, Mono, 24 kHz |
| dove2.ogg | dieselbe Aufnahme | Public Domain | Ausschnitt 3,65–5,30 s, Hochpass, Pegel, Fades, Mono, 24 kHz |
| wood.ogg | [Columba palumbus birdsong.ogg](https://commons.wikimedia.org/wiki/File:Columba_palumbus_birdsong.ogg), Oona Räisänen (Mysid), 20.04.2008 | Public Domain, Freigabe durch Urheberin; bedingungsfreie Nutzung als Fallback | Ausschnitt 1,50–4,70 s, Hochpass, Pegel, Fades, Mono, 24 kHz |
| wings.ogg | Gurr.js, synthetischer Originaleffekt; keine Fremdaufnahme | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Algorithmisch erzeugtes, rhythmisch gefiltertes Rauschen; Generator in tools/make_wings.py |

Originaldateien (Download-URLs):
- https://upload.wikimedia.org/wikipedia/commons/0/05/Dove_cooing.ogg — SHA-1: 67827b0cf4a51c746a6e35cf2d2f993386d6ecf8
- https://upload.wikimedia.org/wikipedia/commons/1/12/Columba_palumbus_birdsong.ogg — SHA-1: d0278b345e2795a703702d611eb0420beedac9be

Die Holztaubenaufnahme enthält laut Originalbeschreibung auch eine Elster im Hintergrund. Die Flügelschläge sind keine Naturaufnahme. Die Klangvariationen bei der Wiedergabe entstehen zusätzlich durch die Web Audio API.


## Zusätzliche Aufnahmen (v0.2.0)

`pigeon-01.ogg` bis `pigeon-36.ogg`: Ausschnitte der vom Projektinhaber bereitgestellten MP3 „Tauben gurren, Glück herbei rufen....“ (angegebene Videoquelle: https://www.youtube.com/watch?v=4UtXyFpcrOo). Der Projektinhaber bestätigte am 21.12.2026 die erforderlichen Nutzungsrechte zur Weiterverbreitung im öffentlichen Repository. Eine konkrete offene Lizenz oder separate Freigabe zur beliebigen Weiterlizenzierung wurde nicht angegeben; die MIT-Lizenz des Quellcodes gilt nicht automatisch für diese Aufnahmen. Schnittzeiten stehen in `sounds/sources.json`. Bearbeitung: Mono, 24 kHz, Hochpass, Fades, behutsamer Pegelabgleich (Ziel-RMS ca. -20 dBFS, Anhebung maximal 6 dB, Peak-Ziel -3 dBFS), OGG Vorbis. Technisch dekodiert und geprüft; keine vollständige individuelle Hörprüfung.
