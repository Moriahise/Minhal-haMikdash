# Avodat HaMikdash 3D (Version 14)

Quelltext der 3D-Ansicht. Gebaut wird nach [`../3d`](../3d), das GitHub Pages direkt ausliefert.
Quellen, Meinungsverschiedenheiten und Annahmen: [`QUELLEN.md`](QUELLEN.md).

## Aufbau

```
index.html            Seitengerüst und Bedienung
src/data/             Stammdaten, Räume, Orte, Riten
src/simulation/       Hebräischer Kalender, Tagesablauf, Jahreslauf, Speicherung
src/scene/            Geometrie der Ansichten (gemeinsames Netzformat Mesh3D)
src/scene/three/      Three.js: Himmel, Materialien, Bäume, Feuer, Figuren
src/mikdash/          Maßstäbliches Modell: masse, bau, orte, dienst, ansicht
src/ui/               Karte, Kamera, Räume, Bedienfelder
public/models/        Figuren und Tiere (GLB)
public/textures/      Steine, Metalle, Stoffe (WebP)
werkzeuge/            Erzeugen Figuren und Texturen, werden nicht ausgeliefert
tests/                Maße, Dienste, Vergleich mit Version 13.1
```

## Arbeiten

```bash
npm ci
```

```bash
npx vite --port 5199
```

```bash
npm run build
```

Nach einem Push auf `main` prüft und baut `.github/workflows/mikdash3d.yml` selbst und legt `3d/` ab.
An den Pages-Einstellungen ist nichts zu ändern: Der Branch `main` bleibt die Quelle, weil dort auch
`app/`, `seker/` und `blaupause/` liegen.

## Prüfungen

| Befehl | prüft |
|---|---|
| `npm run test:masse` | Maße gegen Middot und Rambam |
| `npm run test:dienste` | jede Dienstszene, z. B. 24 Wachen, niemand zwischen Ulam und Altar beim Ketoret |
| `npm run test:gleichheit` | Kalender 2024–2036, alle Ansichten und Texte gegen Version 13.1 |

Die letzten beiden brauchen den laufenden Entwicklungsserver auf Port 5199 und Playwright.

## Eigene 3D-Figuren einsetzen

Datei in `public/models/` unter demselben Namen ersetzen, zum Beispiel `kohen.glb`. Mehr ist nicht nötig:

- **Größe:** wird automatisch angepasst, die Füße stehen auf dem Boden. Blickrichtung +Z.
- **Bewegungen:** `Idle`, `Walk`, `Carry`, `PlayInstrument`; weitere Namen in `CLIP_ERSATZ`
  (`src/scene/three/figuren.js`). Übliche Mixamo-Namen werden erkannt, Fehlendes wird ersetzt.
- **Geräte:** Netze mit dem Namen `prop_…` erscheinen nur, wenn der Dienst sie braucht (`prop_gefaess`, `prop_kinor`).
- **Farbe je Person:** Materialien namens `gewand`, `mantel`, `haut`, `haar`.
- **Ferne:** Netze mit der Endung `_LOD1` werden ab größerer Entfernung gezeigt.
- **Umfang:** unter 5 MB je Datei. Keine Draco- oder Meshopt-Kompression, dafür ist kein Entpacker eingebaut.
- **Fehlt eine Datei**, zeichnet die Ansicht die schematische Figur aus Version 13.1.

Andere Dateinamen und Größen stehen in `MODEL_CONFIG` in derselben Datei. Die mitgelieferten Figuren erzeugt
`node werkzeuge/figuren.mjs`.

## Adresszusätze

`?rueckfall=1` schaltet auf die einfache Darstellung aus 13.1. Das geschieht auch von selbst, wenn das Gerät kein WebGL 2 kann.
