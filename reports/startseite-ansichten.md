# Startseiten-Galerie: zehn neue Ansichten

Branch `prep/startseite-ansichten` (Worktree `wt-startseite`), Basis `origin/main` 34150ca. Lokal, nichts gepusht. Kein Cache-Bump, `studio/` unverändert.

## Gebaut
- `ansichten/` (Manifest, 10 Sitzungen), `assets/ansichten/` (10 WebP verlustfrei 1200 px, 10 PNG 600 px, größte Datei 129 KB, Lizenzhinweis in den Metadaten).
- 10 Seiten `p/ansicht-*/`; `p/preset-loader.js` vergleicht auch mit `ansichten/`.
- Galerie DE/EN aus `ansichten/manifest.json`; die fünf alten SVG entfernt. Alte Presets, ihre `/p/`-Seiten und PNG bleiben.

## Bild 06
Aus der Sitzung neu gerendert, ohne Hover-Markierung (#ff2d55; im gelieferten PNG 96.587 Pixel, in keinem anderen Bild).
- Studio (über den Knopf geöffnet) gegen neues Bild: 0,00 % abweichende Pixel.
- Neues Bild gegen geliefertes, ohne die markierten Stellen (85,1 % der Pixel): 0,135 % stark, 2,19 % leicht abweichend.

## Pixelvergleich Studio gegen ausgeliefertes Bild (1200 px)
"stark" = Kanalabweichung > 64, "leicht" = > 8 (überwiegend Kantenglättung).

| Nr. | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| stark % | 0,009 | 0,205 | 0,252 | 0,047 | 0,000 | 0,000 | 0,281 | 0,421 | 0,000 | 0,117 |
| leicht % | 4,43 | 2,34 | 3,95 | 1,99 | 2,50 | 0,00 | 1,78 | 3,44 | 3,79 | 1,60 |

Bild 05 mit Linien an auf Generator a95b3dde: 0,000 % stark, 2,50 % leicht (wie auf dem Live-Studio).

## Alt-Texte
Alle zehn gegen das ausgelieferte Bild geprüft und gegenüber dem Planvorschlag gekürzt (höchstens 12 Wörter; Wortlaut in `ansichten/manifest.json`). Korrekturen:
- 01: "Sterne im Dreiecksraster ... in einem Dreieck Knoten" → "Sterne auf Weiß, in der Mitte Knotenpunkte" (die Punkte bilden kein klares Dreieck).
- 03: "Hellblau" → "türkis".
- 08: "Orange und Hellblau" → "Blau und Ocker". Vorgabe war "Blau und Oliv"; die Farbe im Bild ist RGB 224/162/29, ein Ockergelb, deshalb "Ocker".
- 10: "ganze und angeschnittene Achtecke im Wechsel" → "Ganze und geteilte gelbgrüne Achtecke" (kein regelmäßiger Wechsel).

## Von mir gewählt (bitte prüfen)
Kurztitel der `/p/`-Seiten (z. B. "Dreieck, Linien"); Beschreibung = Bildunterschrift.

## Browser-Beweis
Headless Chrome, echte Maus-, Tasten- und Touch-Ereignisse, lokaler Server, SuisseIntl vom Fontserver geladen. 1100 DE, 768 DE, 375 DE, 375 EN:
- Pfeile 1 → 10 → 1, Pfeiltasten, Tab-Reihenfolge (Streifen, Bild, Weiter, Öffnen), Wischen (768, 375): in Ordnung.
- Alle zehn Ansichten über den Knopf nacheinander im selben Tab geöffnet: 10/10, keine Rückfrage.
- Nach eigener Änderung: Rückfrage. Alter Link `/p/quadrat-linien/` öffnet wie bisher.
- Kein seitlicher Überlauf; Unterschriften bei 375 px höchstens drei Zeilen.
Screenshots: `reports/startseite-ansichten-bilder/` (nicht eingecheckt).

## Tests
test-ansichten 51/51, test-gallery 35/35 (Stand vor dem Nachtrag; vorher 45, die SVG-Prüfungen entfielen), test-presets 227/227, test-start-page, und alle übrigen `tools/test-*.cjs` grün. `build-start --check`, `build-presets --check`: keine Abweichung.

## Offen
- Echtgerät (Safari/iPhone): Philipp. Nur Chromium geprüft.
- Nach dem Sync 307b Tests und Browserlauf wiederholen (ändert sich, was das Studio speichert, fragt der Lader bei unberührten Ansichten nach).
- Schon vorher so: in der Rückfrage-Seite ist der Fließtext eingerückt.
- `merge/NNN` erst auf Anweisung.

## Nachtrag nach dem Sichttest (Mac und iPhone)

### 1. Schrift auf dem Mac (nur gelesen, nichts geändert)
- Quelle: `style.css` lädt SuisseIntl von `https://bachmann-paulsen.de/fonts/`; der Server lässt nur bestimmte Referer/Origin zu (Kommentar in `style.css`).
- Gemessen (curl und headless Chrome): localhost und 127.0.0.1: 200, Schrift lädt. `http://192.168.2.188:8341/`: 403, Schrift lädt nicht (ganze Seite, auch Über). `https://www.die-welt-der-formen.de`: lädt.
- Folge des lokalen Tests über die Mac-IP, kein Fehler im Repo. Das gilt auch für den iPhone-Test über die IP.
- Die lokal installierte "Suisse Intl" greift nicht ersatzweise (die Seite nennt "SuisseIntl").
- Nicht geprüft: Safari und Philipps eigener Browser.

### 2. Senkrechtes Wischen auf dem iPhone
- Ursache: `gallery.css`, `.g-viewport` hatte nur `overflow-x: auto`, damit wird `overflow-y` ebenfalls `auto`. Die versteckten Unterschriften (`position: absolute` ohne `top`) standen unter dem Bild und machten den Streifen 1 px höher als sich selbst. `gallery.js` hatte keinen Touch-Handler, `touch-action` war nicht gesetzt.
- Behoben: `overflow-y: hidden`, Unterschriften auf `top: 0`. Senkrechtes Wischen bleibt bei der Seite.
- Chrome-Emulation ersetzt das iPhone nicht; Prüfung am Gerät durch Philipp.

### 3. Endlos
- Je eine verborgene Kopie (letztes Bild vor dem ersten, erstes hinter dem letzten); ruht der Streifen auf einer Kopie, springt er zum Original. Pfeile, Pfeiltasten, Enter und Wischen gleich; Zählung und Ansage bleiben "n von 10".

### Prüfung
- test-gallery 50/50 (neu: Wischen nur waagrecht; Umlauf, gegen eine Nachbildung des DOM), alle übrigen Tests grün.
- Browserlauf 1100, 768, 375 (DE) und 375 (EN): Umlauf mit Pfeilen, Tasten und Wischen; senkrechtes und schräges Wischen auf dem Bild scrollt die Seite, Bild und Streifen bleiben; alle zehn Ansichten über den Knopf, ohne Rückfrage.
