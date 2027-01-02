# Avodat HaMikdash 3D (Version 14)

Quelltext der 3D-Ansicht. Gebaut wird nach [`../3d`](../3d), das GitHub Pages direkt ausliefert.
Quellen, Meinungsverschiedenheiten und Annahmen: [`QUELLEN.md`](QUELLEN.md).
Wie es weitergeht: [`PLAN.md`](PLAN.md), Arbeitspakete: [`AUFTRAEGE.md`](AUFTRAEGE.md).

## Aufbau

```
index.html            Seitengerüst und Bedienung
src/data/             Stammdaten, Räume, Orte, Riten
src/simulation/       Hebräischer Kalender, Tagesablauf, Jahreslauf, Speicherung
src/scene/            Geometrie der Ansichten (gemeinsames Netzformat Mesh3D)
src/scene/three/      Three.js: Himmel, Materialien, Bäume, Feuer, Figuren
src/mikdash/          Maßstäbliches Modell: masse, bau, orte, dienst, ansicht
src/ui/               Karte, Kamera, Räume, Bedienfelder
src/oberflaechen/     Umschaltbare Ansichten: Rahmen, Betrachten, Ort der Welt, Klassisch
src/daten/            Genaue Quellenstellen, Lesen von Quellenangaben, Heiligkeitsstufen
src/dienste/          Dienstblätter: jeder Dienst eine Datei, dazu Aufbau und Prüfung (schema.js)
src/geltung/          Geltungsblätter: was zu einem Thema damals galt, heute gilt und künftig wiederkommt (schema.js)
public/models/        Figuren und Tiere (GLB)
public/textures/      Steine, Metalle, Stoffe (WebP)
werkzeuge/            Erzeugen Figuren, Texturen und den Lauf der Hangstraßen, werden nicht ausgeliefert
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

| Befehl                    | prüft                                                                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run test:masse`      | Maße gegen Middot und Rambam                                                                                                                                      |
| `npm run test:dienste`    | jede Dienstszene, z. B. 24 Wachen, niemand zwischen Ulam und Altar beim Ketoret                                                                                   |
| `npm run test:automatik`  | Grafikautomatik an gedachten schnellen, langsamen und gedrosselten Geräten                                                                                        |
| `npm run test:musik`      | jeder Dienst hat Lieder, der Player folgt der Auswahl                                                                                                             |
| `npm run test:lieder`     | alle Tondateien und Liedseiten online erreichbar (Internet nötig)                                                                                                 |
| `npm run test:gleichheit` | Kalender 2024–2036, alle Ansichten und Texte gegen Version 13.1                                                                                                   |
| `npm run test:ablauf`     | viele Tagesarten in Echtzeit und Ruhig: Reihenfolge, keine Sprünge, niemand in Mauern                                                                             |
| `npm run test:rahmen`     | Startansicht, Umschalten, Rückfall auf „Klassisch“                                                                                                                |
| `npm run test:menue`      | Aufklappmenüs mit Maus, Finger und Tastatur                                                                                                                       |
| `npm run test:betrachten` | Betrachten am PC, am Telefon und quer; Kamera auf den Handelnden                                                                                                  |
| `npm run test:kern`       | Kern: gleicher Anfang und gleiche Befehle ergeben denselben Tag; 300 Figuren                                                                                      |
| `npm run test:kammern`    | Jede Kammer der Mischna ist betretbar oder nennt den Grund                                                                                                        |
| `npm run test:gelaende`   | Mauern, Tore und Böden der Rechnung gegen das gezeichnete Modell                                                                                                  |
| `npm run test:tore`       | wann die Tore offen stehen, wer dann wohin kommt, welche man hört                                                                                                 |
| `npm run test:wege`       | Wege vom Chulda-Tor zu jedem erreichbaren Ort, Ausweichen im Gegenverkehr                                                                                         |
| `npm run test:testpilger` | läuft alle Böden ab: Mauern, Löcher, Hänger, Erreichbarkeit; findet eingebaute Fehler                                                                             |
| `npm run test:wache`      | Nachtwache: beide Rollen, hundert Nächte, einschlafen, wecken, überspringen                                                                                       |
| `npm run test:raum`       | gemeinsame Nachtwache: eintreten, wachen, wecken, Abbruch, Wiederkehr, Missbrauch                                                                                 |
| `npm run test:moked`      | gemeinsame Nacht im Beit HaMoked: schließen, schlafen, wachen, untertauchen, losen, Hof prüfen                                                                    |
| `npm run test:spiegel`    | eigene Schritte sofort, Abgleich mit dem Server bei Verzögerung, andere Figuren weich                                                                             |
| `npm run test:leitung`    | schlechtes Netz, Funkloch, Neustart, volle Räume, Tagesmenge; startet Server und Netz                                                                             |
| `npm run test:netz`       | derselbe Raum über echte Verbindungen; startet den Server selbst                                                                                                  |
| `npm run test:pilger`     | Pilgerweg: wer wohin darf, zehn Personen, rechts und links herum, nie über die Grenze                                                                             |
| `npm run test:fahrplan`   | Fahrplan: alle Punkte belegt, für jedes Opfer, Mann und Frau zu Fuß abgelaufen                                                                                    |
| `npm run test:siegel`     | Siegel und Kasse: Jochanan und Achija, die Abrechnung am Abend, kein Handel am Fest                                                                               |
| `npm run test:tamid`      | Tamid am Morgen: alle Schritte belegt, an jedem Tag am rechten Ort, durchgespielt                                                                                 |
| `npm run test:mitdienen`  | alle weiteren Dienste zum Mittun, auch die der Festtage: ebenso                                                                                                   |
| `npm run test:tag`        | ein ganzer Tag: fünf Rollen an rund dreißig Tagen, Reihenfolge, Ort und Quellen                                                                                   |
| `npm run test:ketoret`    | Ketoret herstellen: Gewichte, Stellen, Wege in der Werkstatt, an welchen Tagen                                                                                    |
| `npm run test:mussaf`     | Mussaf aller fertigen Feste, Omer, zwei Brote, Bikkurim: Tiere, Reihenfolge und Verweise                                                                          |
| `npm run test:kippur`     | Jom Kippur in zehn Jahren: Reihenfolge, Gewänder, fünfzehn Tiere, fertig vor der Nacht                                                                            |
| `npm run test:blaetter`   | Leseseite der Dienstblätter auf PC und Telefon: vollständig, belegt, nichts zu breit                                                                              |
| `npm run test:geltung`    | Geltungsblätter: jedes Thema und jedes Dienstblatt hat eines, jede Zeit belegt, »Heute« mit Tag                                                                   |
| `npm run test:dreizeiten` | Schalter Damals · Heute · Künftig auf Karte, »Mehr« und Leseseite, PC und Telefon                                                                                 |
| `npm run test:mikwen`     | Mikwen: Schritte belegt, Lage und Maße, jeder Platz erreichbar, Untertauchen verhüllt                                                                             |
| `npm run test:kohen`      | Kohen: vier Lose nachgerechnet, Asche in der Folge der Mischna, wer wann wo sein darf                                                                             |
| `npm run test:bewegungen` | alle Figuren und Tiere: Lider, Aufwand; Schleifen ohne Sprung, keine gleitenden Füße                                                                              |
| `npm run test:ton`        | berechnete Geräusche: Pegel, Richtung, Nachhall, Stille beim Ausschalten                                                                                          |
| `npm run test:erleben`    | zu Fuß mit Tasten, Maus und Finger; Mauern, Stufen, Grenzen, Verlassen ohne Rest                                                                                  |
| `npm run test:erleben3`   | dasselbe im dritten Tempel: Dienste, Blickwinkel, Mikwen, Fahrplan, Wache, Lose, Tageslauf, äußerer Hof, Gehen, Einklappen; `NUR=rechnen,tagrechnen` ohne Browser |
| `npm run test:gemeinsam`  | gemeinsame Räume im Browser: drei Fenster, einladen, zusammen wachen, Abbruch, Beit HaMoked                                                                       |
| `npm run test:live`       | zwei Browser am wirklichen Server, unter der Adresse der Seite; mit `ECHT=1` die veröffentlichte                                                                  |
| `npm run test:themen`     | jedes Bedienelement der klassischen Seite ist auch in Betrachten erreichbar                                                                                       |
| `npm run test:erklaerung` | Erklärkarte: Text und Quelle zu jedem Dienst, Ort und Raum                                                                                                        |
| `npm run test:zeit`       | Echtzeit, Mitlaufen mit Jerusalem, Zeitstufen                                                                                                                     |
| `npm run test:messen`     | Messseite, stellt danach alles zurück                                                                                                                             |
| `npm run test:ort`        | Ort der Welt: Zahlen, Lage, zehn Heiligkeitsstufen                                                                                                                |
| `npm run test:kuenftig`   | Künftiges Jerusalem, Hebe und Land: Maße, Bauregeln, Wasser, Wege, Verkehr, Energie, Quellen, Städte im Land, Ansicht; `NUR=rechnen` ohne Browser                 |

Außer `masse`, `automatik`, `kern`, `gelaende`, `wege`, `testpilger`, `wache`, `raum`, `spiegel`, `leitung`, `netz`, `pilger`, `kohen`, `fahrplan`, `tamid`, `mitdienen`, `tag`, `mussaf`, `mikwen`, `bewegungen`, `dienstblatt` und `lieder` brauchen alle den laufenden Entwicklungsserver auf Port 5199 und Playwright.
Dafür `PRUEFUNG=1 npx vite --port 5199` nehmen und nach Änderungen neu starten.

Ohne Grafikkarte höchstens zwei Browserprüfungen zugleich laufen lassen, `test:zeit` allein.

## Oberflächen

Es läuft immer genau eine Oberfläche; umgeschaltet wird im Ansicht-Menü, die Wahl bleibt gespeichert.

| Oberfläche                | Adresse                     | Inhalt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Betrachten (Startansicht) | `?ansicht=betrachten`       | Vollbild, alles in den Menüs Ort, Dienst, Zeit, Musik und ☰                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Erleben                   | `?ansicht=erleben`          | zu Fuß; Rollen unter »Ort«: ein ganzer Tag (Kohen, Sänger, Torhüter, Maamad), mit einem Opfer (Fahrplan zum Abhaken), Opfer der Pilger an den drei Festen, Pilger, Tamid am Morgen, Kohen am Altar, Sänger, Torhüter, Birkat Kohanim, Kohen auf Wache, Kohen, Levi auf Wache, Isch Har HaBajit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Der Ort der Welt          | `?ansicht=ort`              | vom Himmel bis zum Even HaSchetija, siehe [`ORT_DER_WELT.md`](ORT_DER_WELT.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Künftiges Jerusalem       | `?ansicht=kuenftig`         | die ganze Hebe nach Jecheskel 45 und 47–48: Stadt, Städte der Leviim und Kohanim, Berg des Hauses mit Haus und Höfen nach Jecheskel 40–43 ([`JECHESKEL.md`](JECHESKEL.md)) und dem Rundgang »Mit der Messrute« durch das Innere, die Synagogen von innen mit der Lesung der Tora, Schiloach, Übergang für die rote Kuh, dazu das Land und die sechzehn Städte der Blaupause; `&ort=stadt`, `synagoge`, `saal-tor`, `saal-tor@engedi`, `haus`, `hoftor`, `innenhof`, `schiloach`, `uebergang`, `levi`, `land`, `jericho`, `massada`, `tekoa`, `fuss` … öffnet gleich den Blick; `&ort=tamid-kleider`: das Tamid am Morgen in 27 Schritten mittun; `&ort=brot-mehl`: die Brote backen, vom Dankopfer bis zu den zwei Broten von Schawuot, in 31 Schritten; `&ort=opfer-altardienst`: alle Opfer und Feste aus dem Zweiten Tempel, dazu Schnitt des Omer, Torhüter, Wachen, Weg des Pilgers und ein Tag als Schüler im Gericht, zusammen 35 Dienste, auch einzeln (`&ort=opfer-altardienst-kabala`); `&ort=azara`: die Synagoge am Berg mit dem ersten Beit Din Gadol und den Aufnahmen aus Azara (`saal-rat@azara`, `saal-klang@azara`) |
| Erleben im dritten Tempel | `?ansicht=kuenftig-erleben` | zu Fuß im Haus nach Jecheskel mit derselben Navigation wie »Erleben«: alle Opfer, Feste, Brote, Wachen, Torhüter, Gericht, Weg des Pilgers, mit einem Opfer (Fahrplan zum Abhaken), ganze Tage, der Dienst von selbst nach der Uhr von Jerusalem und der Rundgang durch die sechs Mikwen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Klassisch                 | `?ansicht=klassisch`        | die frühere Seite mit allen Bedienfeldern                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

- Eine neue Oberfläche ist ein Objekt `{ id, name, start(), stopp() }`, das in `src/main.js` mit `melde()` angemeldet
  wird. Kommt sie nicht hoch, übernimmt „Klassisch“.
- Beim ersten Öffnen läuft die Uhr wie in Jerusalem; danach gilt das selbst gewählte Tempo.
- `?messen=1` misst die Bildrate auf dem eigenen Gerät und zeigt ein Ergebnis zum Kopieren.

## Gemeinsame Nachtwache und Nacht im Beit HaMoked

Ein kleiner Server führt denselben Kern wie das Spiel allein. `src/netz/raum.js` ist ein Raum ohne Netz und Uhr,
`src/netz/protokoll.js` beschreibt die Nachrichten, `server/` enthält je einen dünnen Anschluss und den
Pförtner, der Räume und Tagesmenge zählt (Grenzen: `server/wrangler.jsonc`, für den eigenen Rechner am Anfang von
`server/node.mjs`). Von den Mitspielern wird nichts gespeichert und nichts mitgeschrieben. Allein geht alles weiter ohne Server.

Es gibt zwei Arten von Räumen (`src/netz/raumarten.js`): `/raum/CODE` ist eine Nachtwache, `/moked/CODE` eine Nacht im Beit
HaMoked. Zum Ausprobieren verkürzt `NACHT=60 npm run server` deren Nacht auf eine Minute, `TAG=2026-06-13` stellt den Tag.

Im Browser: `src/netz/leitung.js` hält die Verbindung und stellt sie wieder her, `src/netz/spiegel.js` zeigt die eigenen
Schritte sofort und gleicht sie mit dem Server ab, `src/oberflaechen/erleben/gemeinsam.js` zeigt Namen, Sätze und Einladung.
Die Adresse des Servers steht in `src/netz/adresse.js`. **Leert man sie, verschwinden die Menüpunkte »Gemeinsame
Nachtwache« und »Gemeinsame Nacht im Beit HaMoked«**, und alles andere läuft weiter. Auf dem eigenen Rechner geht es mit
`http://127.0.0.1:5199/?ansicht=erleben&server=ws://127.0.0.1:8787`.

Auf dem eigenen Rechner oder einer gemieteten Maschine; Einstellungen stehen am Anfang der Datei:

```bash
npm run server
```

Bei Cloudflare läuft er als `nachtwache.avodat-hamikdash.workers.dev`. Nach Änderungen an `server/`, `src/kern/` oder
`src/netz/` muss er neu aufgespielt werden, von selbst geschieht das nicht (der Befehl öffnet die Anmeldung im Browser; ein
zeitlich begrenzter Schlüssel mit der Vorlage »Edit Cloudflare Workers« geht auch). Ändert sich das Protokoll, zuerst den
Server aufspielen, dann die Seite veröffentlichen:

```bash
npx wrangler deploy -c server/wrangler.jsonc
```

Den wirklichen Server prüft der Ablauf »Nachtwache – Server im Netz prüfen« bei GitHub, von selbst nach Änderungen und auf
Knopfdruck. Dasselbe von Hand:

```bash
npm run build && npm run test:live
```

Örtlich ausprobieren, dann dieselben Prüfungen dagegen laufen lassen:

```bash
npx wrangler dev -c server/wrangler.jsonc --var GEBIET: --port 8799
```

```bash
ADRESSE=ws://127.0.0.1:8799 npm run test:netz
```

Schlechtes Netz ausprobieren: Bei laufendem `npm run server` steht dieser Vermittler dazwischen; in der Adresse der Seite dann
`server=ws://127.0.0.1:8788`. Statt `zug` gehen auch `dorf`, `funkloch` und `gut`:

```bash
node werkzeuge/schlechtesnetz.mjs zug
```

Lastprobe mit simulierten Menschen, ohne `--an` gegen einen eigenen Server:

```bash
npm run lastprobe -- --an=ws://127.0.0.1:8799 8 25
```

## Ein neuer Dienst

Ein Dienst ist eine Datei in `src/dienste/`, kein neuer Programmteil. Sie enthält nur Daten: Rollen, Geräte, Schritte,
Folgen bei Fehlern, Meinungen. Vorlage ist `src/dienste/terumat-hadeschen.js`; wie man ein Blatt liest und welche Felder es
gibt, steht am Anfang von `src/dienste/schema.js`.

1. Vorlage kopieren; Dateiname und `id` sind gleich.
2. Jede Stelle im hebräischen Text nachschlagen. Was die Quelle nicht sagt (meist Dauer und Anzahl), steht unter `annahme`
   mit Begründung. Widersprechen sich Quellen, stehen beide unter `meinungen`, die gezeigte mit `gezeigt: true`.
3. `npm run dienstblaetter` druckt alle Blätter lesbar aus und nennt Fehler mit Fundort. Ohne Quelle wird ein Blatt
   abgelehnt.
4. `npm run test:dienstblatt` prüft alle Blätter und die Prüfung selbst: Zu jeder Regel gibt es ein absichtlich kaputtes
   Blatt. Läuft ohne Browser.

Fehlt ein Ort, kommt er in die Ortsliste in `schema.js`; fehlt ein Buch, in `src/daten/quellenangabe.js`. Der Gottesname wird
nie ausgeschrieben. Todes- und Leibesstrafen von Himmel und Gericht erscheinen nur als Text.

### Eine Rolle zum Mitspielen

Eine Rolle besteht aus zwei Dateien: Was geschieht, rechnet `src/kern/rollen/<rolle>.js` (Figuren, Regel, Befehle, Lage und
der eine Knopf). Was dazu im Kasten steht, sagt `src/oberflaechen/erleben/<rolle>.js` mit `aufgabe.js`. Wie weit jemand
hineindarf, steht nur in `src/kern/zugang.js`: `mitZugang()` macht die Stufen der Heiligkeit für ihn so fest wie Mauern,
`zugangsregel()` meldet, warum es nicht weitergeht. Angemeldet wird die Rolle in `erleben/index.js`.

## Musik

Zu jeder Handlung läuft das passende Lied aus acht Sammlungen derselben Domain (Ge-ulla-Mikdasch,
Nigunei-HaMo-adim-veSeder-Ha-Avodot, korbanot-bamikdash, Niggun, Shirei-Torah-u-Nevi-im-Part-A bis -D). Die Tondateien werden nicht kopiert, sondern von
dort abgespielt – erst nach dem Einschalten und immer nur das laufende Lied.

- Zuordnung ändern: `src/data/musik.js` (Dienste, Festtage, Ansichten, Räume; Kennung = Sammlung:Signatur).
- Ausschnitte aus langen Liedern: `src/data/stellen.js` (Lied, Beginn und Ende in Sekunden, Verse). In `musik.js` steht
  dann der Name des Ausschnitts statt der Kennung. Der Browser lädt erst ab dieser Stelle.
- Danach `node werkzeuge/lieder.mjs`: holt Titel und Dateinamen neu nach `src/data/lieder.js`.
- `npm run test:lieder` zeigt fehlende Dateien.

## Grafikleistung

- `blick.js` entscheidet je Figur und Baum: im Bild? wie groß? hinter einer Mauer? Schatten nötig? Vier Fassungen je
  Figur, zwei je Baum. Den Blick durch Tore und Türen rechnet das `Sichtnetz` in `src/mikdash/verdeckung.js`.
- Der Bau (`Bauwerk` in `umsetzung.js`) liegt in Stücken nach Stoff und Ort: Gezeichnet wird nur, was im Bild ist, von vorn
  nach hinten. Ein farbloser Vorlauf der großen Flächen verhindert, dass Verdecktes ausgemalt wird.
- Was zwischen den Wänden einer Kammer steht (`innenraeume` in `bau.js`), erscheint erst in ihrer Nähe.
- Die letzten drei Bauzustände bleiben liegen, damit das Bild beim Wechsel der Tore nicht stockt.
- Geladen werden zuerst nur die täglichen Figuren (`ZUERST` in `figuren.js`), jede andere bei ihrem ersten Auftritt.
- Schatten werfen nur die leichten Fassungen; die Schattenkarte wird rund 20-mal je Sekunde erneuert.
- `automatik.js` senkt bei weniger als 40 Bildern je Sekunde zuerst die Auflösung, dann die Detailstufe, und merkt sich
  die passende Sprosse. Die Auswahl „Grafik“ schaltet die Automatik ab.
- Aufwärts geht es nur, solange der Grafikchip Luft hat (`grafikchip.js` misst seine Rechenzeit, wo der Browser es erlaubt).
- Rechner mit eingebauter Grafik bekommen von selbst die Sparstufe: 30 Bilder je Sekunde und höchstens »mittel«. Sonst
  laufen sie dauernd unter Volllast und werden heiß. Von Hand: Grafik »sparsam«; »hoch«, »mittel« und »schnell« heben sie auf.
- Außerhalb des Fensters wird nicht gezeichnet, Bildschirme über 100 Hz bekommen jedes zweite Bild.

`node tests/leistung.mjs` prüft, dass das Weglassen keinen Bildpunkt ändert. `?messen` misst auf dem eigenen Gerät.

## Eigene 3D-Figuren einsetzen

Datei in `public/models/` unter demselben Namen ersetzen, zum Beispiel `kohen.glb`. Mehr ist nicht nötig:

- **Größe:** wird automatisch angepasst, die Füße stehen auf dem Boden. Blickrichtung +Z.
- **Bewegungen:** `Idle`, `Walk`, `Carry`, `PlayInstrument`; weitere Namen in `CLIP_ERSATZ`
  (`src/scene/three/figuren.js`). Übliche Mixamo-Namen werden erkannt, Fehlendes wird ersetzt.
- **Geräte:** Netze mit dem Namen `prop_…` erscheinen nur, wenn der Dienst sie braucht (`prop_gefaess`, `prop_kinor`).
- **Farbe je Person:** Materialien namens `gewand`, `mantel`, `haut`, `haar`; `lid` nimmt die Farbe der Haut an.
- **Ferne:** Netze mit der Endung `_LOD1` werden ab größerer Entfernung gezeigt.
- **Umfang:** unter 5 MB je Datei. Meshopt-Kompression geht, Draco nicht.
- **Fehlt eine Datei**, zeichnet die Ansicht die schematische Figur aus Version 13.1.

Andere Dateinamen und Größen stehen in `MODEL_CONFIG` in derselben Datei. Die mitgelieferten Figuren erzeugt
`node werkzeuge/figuren.mjs` (Köpfe `kopf.mjs`, Kleidung `kleidung.mjs`, Tiere `tiere.mjs`); danach verkleinert sie
`node werkzeuge/verdichten.mjs`. Mit `ZIEL=<Ordner>` schreiben beide woandershin. Belege je Gewand: `QUELLEN.md`.

## Adresszusätze

`?rueckfall=1` schaltet auf die einfache Darstellung aus 13.1. Das geschieht auch von selbst, wenn das Gerät kein WebGL 2 kann.
