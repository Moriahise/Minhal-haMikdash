# Arbeitspakete für die Agenten

Überblick und Begründung: [`PLAN.md`](PLAN.md). Etappe 1 bis 5 sind erledigt, 6 läuft. Von Etappe 7 sind 7.1 und 7.2 a gebaut;
das künftige Jerusalem und das Land (Etappe 8) gingen vor.

## Regeln für jeden Agenten

1. Lies zuerst `README.md`, `QUELLEN.md` und dein Paket. Mache genau dieses Paket, nichts daneben.
2. Ändere nur die genannten Dateien. Brauchst du eine andere, melde es der Leitung, statt sie zu ändern.
3. Schreibe Programmtext und Oberfläche auf Deutsch wie im Bestand. Keine neue Abhängigkeit ohne Zustimmung der Leitung.
4. Jede Aussage über den Dienst braucht eine Stelle, die du selbst nachgeschlagen hast. Sonst: `annahme: true`.
   Widersprechen sich Quellen, nenne beide.
5. Schwäche keine Prüfung ab und überspringe keine. Schlägt eine fehl, ist das Paket nicht fertig.
6. Fremde Modelle, Bilder, Töne: nur CC0 oder gleichwertig frei, Eintrag in `public/LIZENZEN.txt`.
7. `3d/` nicht selbst bauen und einchecken; gebaut wird beim Zusammenführen.
8. Melde am Ende: was geändert ist, welche Prüfungen mit welchem Ergebnis liefen, was offen blieb. Bei Sichtbarem ein
   Bild vom PC und eines vom Telefon.

**Immer grün:** `test:masse`, `test:automatik`, `test:dienste`, `test:musik`, `test:gleichheit`, `npm run build`.

„Gleichzeitig“ dürfen Pakete laufen, deren Dateien sich nicht überschneiden und deren Voraussetzungen erfüllt sind.

## Etappe 1 · Neue Oberfläche und Echtzeit

| Nr.  | Aufgabe                                                                                                              | Dateien                                                                                                                                     | Braucht  | Fertig, wenn                                                                                            |
| ---- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| 1.1  | Rahmen für Oberflächen: anmelden, starten, beenden, umschalten, Wahl merken; `?ansicht=…`                            | neu `src/oberflaechen/rahmen.js`, `src/main.js`, `index.html`                                                                               | –        | die heutige Seite läuft unverändert als Ansicht „klassisch“                                             |
| 1.2  | Aufklappmenü als Baustein: am PC unter dem Knopf, am Telefon von unten; Tastatur, Esc, Vorlesen                      | neu `src/oberflaechen/menue.js`, `menue.css`, `tests/menue.mjs`                                                                             | –        | immer nur eines offen; Prüfung mit Maus, Tastatur und Finger                                            |
| 1.3  | Zeitstufen Echtzeit und 10-fach, „Zum nächsten Dienst“, mitlaufendes „Jetzt in Jerusalem“                            | `src/simulation/engine.js`, `schleife.js`, neu `tests/zeit.mjs`                                                                             | –        | 10 Minuten Echtzeit weichen höchstens 1 s ab, auch nach Wechsel des Browsertabs; alte Spielstände laden |
| 1.4  | Ansicht „Betrachten“ nach Entwurf: Vollbild, Leiste, Ort, Dienst, Zeit, Musik, ☰                                    | neu `src/oberflaechen/betrachten/`                                                                                                          | 1.1–1.3  | höchstens 8 Bedienelemente sichtbar; 3D füllt PC und Telefon ganz                                       |
| 1.5  | Kurzerklärung im Bild und „Mehr“ mit Quellen                                                                         | neu `src/oberflaechen/erklaerung.js`                                                                                                        | 1.2      | jeder Ort und Dienst mit Quelle erreichbar                                                              |
| 1.6  | Themen und Verwaltung einordnen, damit nichts verloren geht                                                          | neu `src/oberflaechen/themen/`, `verwaltung/`                                                                                               | 1.4      | Liste aller heutigen Bedienelemente, jedes in höchstens 3 Schritten erreichbar                          |
| 1.7  | Messseite `?messen=1`: feste Kamerafahrt, Bilder je Sekunde, langsamste 5 %, Ladezeit; Ergebnis zum Kopieren         | neu `src/messen.js`                                                                                                                         | –        | läuft am Telefon; sendet nichts, nennt keine persönlichen Daten                                         |
| 1.8  | Prüfung und Leistungsrunde                                                                                           | –                                                                                                                                           | alle     | „Betrachten“ ist Startansicht, „klassisch“ bleibt wählbar                                               |
| 1.9  | Einmaliges geschieht einmal: Handlungen hängen an der Zeit seit Dienstbeginn statt an Endlosschleifen; keine Sprünge | `src/mikdash/dienst.js`, `ansicht.js`                                                                                                       | 1.3      | in Echtzeit wirkt jeder Dienst glaubhaft, vom Anfang bis zur Ruhe danach                                |
| 1.10 | Quellenfehler im Bestand beheben (Liste in `QUELLEN.md`)                                                             | `src/simulation/tagesablauf.js`, `src/data/riten.js`, `src/ui/land.js`, `src/mikdash/dienst.js`, `tests/gleichheit.mjs` (belegte Ausnahmen) | 1.5, 1.9 | jede Stelle nachgelesen, Szene und Text stimmen überein                                                 |
| 1.11 | „Ort der Welt“: vom Punkt zum Kreis; Stufen der Heiligkeit als Ortstabelle (`ORT_DER_WELT.md`)                       | `src/daten/ort-der-welt.js`, `src/mikdash/kedusha.js`, `src/oberflaechen/ort/`, `tests/ort.mjs`                                             | 1.1, 1.2 | Grundlage der Zugangsregeln in Etappe 5                                                                 |

**Stand 24. Dezember 2026: alle elf Pakete erledigt.** Noch offen: Die Bildrate ist nur ohne Grafikkarte geprüft; auf
einem echten Telefon misst sie `?messen=1`.

### Quellenfehler im Bestand (Paket 1.10)

Erledigt; die Liste mit den Stellen steht in `QUELLEN.md` unter „Änderungen gegenüber Version 13.1“. `test:gleichheit`
wendet genau diese Berichtigungen auf 13.1 an und verlangt danach völlige Gleichheit. Offen aus Paket 1.9: Pflaster am
Duchan in den schnellen Stufen, Lage des großen Aschenhaufens, Tore beim Korban Pessach; das kommt
mit den Dienstblättern in Etappe 5.

### Schnittstellen der Etappe 1

Verbindlich für alle Pakete dieser Etappe. Wer davon abweichen muss, meldet es, statt es zu ändern.

- **Alles Alte bleibt im Dokument.** Der bestehende Programmteil schreibt ständig in Elemente wie `#clock` oder `#timeline`.
  Eine Oberfläche blendet sie aus oder verschiebt sie als Ganzes in ein Menü; sie löscht und kopiert keine Kennung (`id`).
- **Zeichenfläche:** `.mapwrap` mit `#world3d` und `#world` ist die einzige 3D-Fläche und wird von allen Oberflächen
  benutzt. Nach einer Größenänderung `window.dispatchEvent(new Event('resize'))` auslösen.
- **Stil:** Jede Oberfläche hat eine eigene CSS-Datei, alle Regeln beginnen mit `[data-oberflaeche='…']` oder einer eigenen
  Klasse. `src/styles/main.css` bleibt unverändert.

```js
// src/oberflaechen/rahmen.js (Paket 1.1)
melde({ id, name, start(), stopp() }); // eine Oberfläche anmelden; start/stopp dürfen beliebig oft gerufen werden
wechsle(id); // stopp der alten, start der neuen, merken; unbekannte id → 'klassisch'
aktuelle(); // id der laufenden Oberfläche
liste(); // [{ id, name }] in der Reihenfolge der Anmeldung
// <body data-oberflaeche="…">; Ereignis 'oberflaeche' auf window mit detail.id; ?ansicht=id hat Vorrang vor Gemerktem

// src/oberflaechen/menue.js (Paket 1.2)
const m = erzeugeMenue({ knopf, titel, inhalt }); // inhalt: () => Eintrag[] oder (el) => void für freien Inhalt
m.oeffne(); m.schliesse(); m.aktualisiere(); m.offen; m.entferne();
schliesseAlle();
// Eintrag: { text, zusatz?, unterzeile?, aktiv?, gruppe?, bleibtOffen?, gesperrt?, wahl() }

// src/simulation/zeit.js (Paket 1.3)
ZEITSTUFEN; // [{ speed, name, zusatz }], speed = Sekunden je Tag: 86400 Echtzeit, 8640 Ruhig, dann 180, 60, 10, 0.8
setzeStufe(speed); laeuft(); setzeLauf(an);
naechsterDienst(); // springt an den Beginn des nächsten Dienstes, auch über Mitternacht
jetztInJerusalem(); // Echtzeit, folgt der Uhr in Israel; mitlaufend() ist wahr, bis jemand die Zeit von Hand ändert
mitlaufend();

// src/oberflaechen/erklaerung.js (Paket 1.5)
kurz(); // { titel, text, quelle } zu dem, was gerade im Bild ist (Ort, Raum, Dienst oder Thema); text höchstens 2 Zeilen
mehr(el); // ausführlicher Text mit Quellen, Meinungen und Annahmen; passt als freier Inhalt in erzeugeMenue
wechsel(rueckruf); // ruft bei jeder Änderung von kurz(); liefert eine Funktion zum Abmelden
```

## Etappe 2 · Kern, Hindernisse, Testpilger

| Nr. | Aufgabe                                                                                                              | Dateien                                                     | Braucht  | Fertig, wenn                                                                              |
| --- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| 2.1 | Kern: Zustand, feste Rechenschritte, Befehle, Ereignisse, Zufall mit Startwert                                       | neu `src/kern/`                                             | 1.8      | läuft in Node ohne Browser; gleiche Befehle ergeben Schritt für Schritt denselben Zustand |
| 2.2 | Hindernisse und Böden aus den Maßen: Mauern, Säulen, Altar, Stufen, Tore                                             | neu `src/kern/gelaende.js`, `tests/gelaende.mjs`            | –        | jede Fläche und jedes Tor geprüft; Maße nur aus `masse.js`                                |
| 2.3 | Wegsuche für Figuren, Ausweichen                                                                                     | neu `src/kern/wege.js`                                      | 2.1, 2.2 | vom Chulda-Tor zu jedem erlaubten Ort                                                     |
| 2.4 | Dienstblatt: Aufbau und Prüfprogramm (Rolle, Schritt, Ort, Gerät, Dauer, Quelle, Meinung, Annahme, Folge)            | neu `src/dienste/schema.js`, `werkzeuge/dienstpruefung.mjs` | –        | Blatt ohne Quelle wird abgelehnt                                                          |
| 2.5 | Brücke: Figuren aus dem Kern zeichnen, dazwischen glätten; alte Szenen bleiben                                       | `src/mikdash/ansicht.js`, neu `src/scene/kernfiguren.js`    | 2.1      | alt und neu gemischt in einem Bild                                                        |
| 2.6 | Gehen in der Ich-Perspektive: Tasten und Maus, am Telefon Daumenfeld, Augenhöhe, weiche Stufen, abschaltbares Wippen | neu `src/oberflaechen/erleben/gehen.js`                     | 2.2, 2.5 | Eingabe wirkt im nächsten Bild                                                            |
| 2.7 | Testpilger: läuft ohne Browser alle Böden ab, meldet Hänger, Löcher, Durchgehen                                      | neu `tests/testpilger.mjs`                                  | 2.2, 2.3 | findet drei absichtlich eingebaute Fehler; danach null echte                              |
| 2.8 | Prüfung und Leistungsrunde                                                                                           | –                                                           | alle     | freies Gehen auf dem ganzen Tempelberg                                                    |

Gleichzeitig: 2.1, 2.2, 2.4.

### Schnittstellen der Etappe 2

Verbindlich für alle Pakete dieser Etappe. Wer davon abweichen muss, meldet es, statt es zu ändern.

- **Achsen wie in `masse.js`:** x = Osten, y = Süden, z = Höhe, alles in Ellen. Blickrichtung `d` in Bogenmaß wie bei den
  Figuren: 0 = Süden, π/2 = Osten, π = Norden, −π/2 = Westen.
- **`src/kern/` und `src/dienste/` sind reine Rechnung:** kein `document`, kein `window`, kein Three.js, kein `Date`, kein
  `Math.random`. Erlaubt sind nur Einfuhren aus `src/kern/`, `src/dienste/`, `src/mikdash/masse.js`, `kedusha.js` und
  `src/daten/quellenangabe.js`.
- **Ein Mensch** ist 3,5 Ellen groß und braucht 0,6 Ellen Halbmesser. Er steigt höchstens eine Elle auf einmal: So hoch ist
  die Stufe zwischen Hof Jisraels und Hof der Kohanim (Middot 2:6).
- **Kodesch HaKodaschim bleibt verschlossen.** Die Parochot sind für jede Figur ein Hindernis.

```js
// src/kern/gelaende.js (Paket 2.2)
const G = erzeugeGelaende({ torOffen = true, kammern = 'mischna', simcha = false }); // torOffen auch { heichal: false }
G.hindernisse; // [{ art: 'quader', x0, x1, y0, y1, z0, z1, was } | { art: 'rund', x, y, r, z0, z1, was }]
G.tore; // [{ id, name, mitte: [x, y], breite, hoehe, z, quer, offen }]; quer = der Durchgang führt entlang x
G.boden(x, y); // Standhöhe
G.stoesst(x, y, z, { r = 0.6, h = 3.5 } = {}); // das Hindernis an dieser Stelle oder null
G.bewege({ x, y, z }, dx, dy, { r = 0.6, h = 3.5, stufe = 1 } = {}); // → { x, y, z, an }: gleitet an Mauern entlang,
// tunnelt bei keinem noch so großen Schritt, steigt und fällt höchstens eine Stufe; an = berührtes Hindernis oder null

// src/kern/wege.js (Paket 2.3)
const W = erzeugeWege(G);
W.weg([x, y], [x, y]); // → [[x, y], …] ohne Zusammenstoß begehbar, geglättet; null, wenn es keinen gibt
W.erreichbar([x, y], [x, y]);

// src/kern/kern.js (Paket 2.1)
SCHRITT; // 1/20 Sekunde
const k = erzeugeKern({ gelaende, wege, tore = 'offen', startwert = 1, zeit = 0, figuren = [] });
// gelaende und wege auch als (tore) => …; Befehl { art: 'tore', stand: 'offen' | 'zu' }
k.zustand; // reine Daten (JSON): { nr, zeit, zufall, figuren: { [id]: { id, art, x, y, z, d, tut, steuert, … } } }
k.befehl({ wer, art, … }); // gilt ab dem nächsten Schritt; art: 'gehe' (vx, vy, d), 'geheZu' (ziel), 'halt', 'tue', …
k.schritt(); // genau ein Rechenschritt; liefert die Ereignisse [{ nr, art, wer, … }]
k.laufe(sekunden); // viele Schritte; liefert alle Ereignisse
k.lade(zustand); pruefsumme(zustand); // gleicher Startwert + gleiche Befehle = gleiche Prüfsumme nach jedem Schritt
// figur.steuert: 'programm' | 'spieler' | später eine Kennung aus dem Netz; sonst unterscheidet der Kern nichts

// src/dienste/schema.js (Paket 2.4)
pruefeBlatt(blatt); // → [{ wo, fehler }], leer = in Ordnung

// src/scene/kernfiguren.js und src/oberflaechen/erleben/gehen.js (Pakete 2.5 und 2.6)
mikdash.fuss; // { kern, bild(dt), figuren(netz) }, solange jemand zu Fuß geht; camera.ich = { auge, d, neige, weite }
// Figur im Kern sichtbar machen: { id, art, rolle: 'levite' | 'priest' | 'visitor', frau?, prop?, aussehen?, x, y, d }
```

### Aus Etappe 2 mitzunehmen

- **Nächtliche Tore (3.1, 5).** Erledigt mit 4.3.
- **Fünfter Torposten der Asara (3.1).** Das Bild stellt ihn vor das Osttor der Ezrat Naschim, das Ortsverzeichnis im
  Dienstblatt vor Nikanor (Middot 1:1; 1:4). Der Quellen-Agent entscheidet.
- **Massive Kammern (4).** Erledigt mit 4.5.
- **Pförtchen neben Nikanor (4).** Ihre Schwellen liegen zwei bis drei Ellen über den halbrunden Stufen; kein Durchgang.
- **Treppe vor den Chulda-Toren (4).** 24 Stufen zu je 1,08 Ellen, zu hoch zum Gehen; draußen endet das Modell dort.
- **Schluss des Heichal.** Der Kern meldet `hinaus` und stellt, wer noch darin steht, in den Ulam.
- **Terumat HaDeschen (5).** Uhrzeit nach der Mischna, Reihenfolge nach Rambam: vom Quellen-Agenten zu bestätigen.
- **Meinungen umschalten (5).** Dienstblätter nennen alle, spielen aber nur die gezeigte.
- **Wer wohin darf (5).** Erledigt mit 5.1.

## Etappe 3 · Nachtwache

| Nr. | Aufgabe                                                                                                      | Dateien                                           | Braucht  | Fertig, wenn                                   |
| --- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- | -------- | ---------------------------------------------- |
| 3.1 | Dienstblatt Nachtwache: 24 Posten, Rundgang, Gruß, Folge (Middot 1:1–2; Tamid 1:1; Rambam, Beit HaBechira 8) | neu `src/dienste/nachtwache.js`                   | 2.4      | Quellen-Agent bestätigt jeden Schritt          |
| 3.2 | Wächter und Isch Har HaBajit im Kern: stehen, müde werden, einschlafen, aufstehen, grüßen, antworten         | neu `src/kern/rollen/wache.js`                    | 2.3, 3.1 | alle Verläufe in Node durchgespielt            |
| 3.3 | Ansicht „Erleben“ nach Entwurf: Rolle wählen, eine Aufgabe, ein Knopf, Quelle                                | neu `src/oberflaechen/erleben/`                   | 1.2, 2.6 | ohne Anleitung spielbar, PC und Telefon        |
| 3.4 | Bewegungen: aufstehen, grüßen, einschlafen, Fackel tragen                                                    | `werkzeuge/figuren.mjs`, `public/models/levi.glb` | –        | Übergänge ohne Sprung                          |
| 3.5 | Fackellicht: erhellt Boden, Säulen und Gesichter, höchstens vier Lichter zugleich                            | `src/scene/three/feuer.js`, `materialien.js`      | –        | auf Stufe „schnell“ nicht langsamer als vorher |
| 3.6 | Nachtgeräusche: Schritte auf Stein, Feuer, Ruf, Stille; räumlich                                             | neu `src/ton/`                                    | –        | Quellen frei, abschaltbar, Musik wird leiser   |
| 3.7 | Szene „eingeschlafen“: Stab, Gewand, Stimmen der anderen (Middot 1:2)                                        | neu `src/oberflaechen/erleben/folgen.js`          | 3.2, 3.3 | maßvoll, überspringbar, Quelle sichtbar        |
| 3.8 | Testpilger spielt beide Rollen zu allen Nachtzeiten                                                          | `tests/testpilger.mjs`                            | alle     | 100 Nächte ohne Hänger                         |

Gleichzeitig: 3.1, 3.4, 3.5, 3.6.

**Stand:** alle Pakete gebaut. Bereitgestellte Schnittstellen:

```js
// src/kern/rollen/wache.js (Paket 3.2)
erzeugeWache({ rolle: 'levi' | 'isch', posten, fackeln }); // → { figuren, regel, befehle } für erzeugeKern
// Befehle: { wer: 'ich', art: 'wache', was: 'setzen' | 'aufstehen' | 'gruessen' | 'pendeln' | 'folgen' | 'wecken' | … }
lageDerWache(zustand); // → { lage, knopf, nah, frist }: genau ein Knopf je Lage, Grundlage der Ansicht und der Prüfung

// src/oberflaechen/erleben/wache.js und folgen.js (Pakete 3.3 und 3.7)
erzeugeWachspiel({ eltern, gang, rolle, ruhe, uhr, beende }); // Text, Quelle und Knopf zu jeder Lage

// src/ton/ (Paket 3.6)
const ton = erzeugeTon({ an, laut, musik }); // berechnete Geräusche, keine Aufnahmen
```

### Aus Etappe 3 mitzunehmen

- **Tore der Höfe nachts (4).** Erledigt mit 4.3.
- **Schlafende (4).** Erledigt mit 4.3 und 4.5.
- **Kohen auf Wache (5).** Seine drei Posten stehen im Dienstblatt und im Bild, sind aber noch keine Rolle. Ob ihn beim
  Einschlafen dasselbe trifft wie einen Levi, ist umstritten; das Dienstblatt nennt die Meinungen.
- **Geräusche von Tor und Hahn (4).** Eingebaut mit 4.3.
- **iPhone.** Ton und Daumenfeld sind mit Chromium geprüft, nicht mit Safari auf einem Gerät.

## Etappe 4 · Realismus

| Nr. | Aufgabe                                                                                                                                                                 | Dateien                                                                                   | Fertig, wenn                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 4.1 | Lichtraum: Himmelslicht und Widerschein aus dem gebauten Netz, Feuerschein in Räumen, Gewöhnung des Auges, spiegelndes Gold                                             | `src/scene/three/lichtrechnung.js`, `lichtraum.js`, `lichtarbeiter.js`, `tests/licht.mjs` | Hallen, Ecken und Räume sind dunkler als der Hof, bei Nacht bleibt alles lesbar |
| 4.2 | Stein, Pflaster, Marmor und Kupfer aus der Nähe; keine sichtbare Wiederholung                                                                                           | `materialien.js`, `werkzeuge/texturen.py`                                                 | aus Augenhöhe gleicht kein Block sichtbar dem Nachbarn                          |
| 4.3 | Tore der Höfe nachts geschlossen, Augen im Schlaf geschlossen, Klang von Tor und Hahn, Hall je Hof                                                                      | `bau.js`, `gelaende.js`, `src/ton/`                                                       | Bild, Begehbarkeit und Rundgang der Wache stimmen überein                       |
| 4.4 | Menschen und Tiere: Gesichter, Hände, Stoffe, Priestergewänder (Schemot 28; Joma 7:5), Kleidung der Pilger, Schaf, Ziege, Rind, einzelne Bewegungen, Rauch der Maaracha | `werkzeuge/figuren.mjs`, `figuren.js`, `feuer.js`                                         | jedes Gewand hat eine Stelle oder steht als Annahme                             |
| 4.5 | Kammern einzeln einrichten (Middot 1:6–9; 2:5; 5:3–4), Treppen, Türen, Riegel, Schlafende im Beit HaMoked (Middot 1:8; Tamid 1:1)                                       | `bau.js`, `gelaende.js`                                                                   | jede Kammer der Mischna ist betretbar oder nennt den Grund                      |
| 4.6 | Leistungsrunde: kleinere Dateien, Nachladen je Bereich                                                                                                                  | `umsetzung.js`, `figuren.js`, `verdeckung.js`, `tests/leistung.mjs`                       | Telefon ab 30 Bilder je Sekunde, sparsame Stufe bleibt kühl                     |

**4.1 ist erledigt.** Der Lichtraum gilt nur im Mikdash; in Jerusalem, im Land und in den Räumen von 13.1 bleibt offener
Himmel. Er wird bei jedem Umbau (offenes Heichal, Kammern nach Rambam, Tore zu) im Hintergrund neu gerechnet, rund zwei
Sekunden; so lange gilt der alte Stand.

**4.2 ist erledigt.** `src/scene/three/stein.js`: Jede Lage einer Mauer oder eines Pflasters nimmt eine beliebige Lage der
Textur und beginnt woanders, deshalb wiederholt sich nichts. Dazu kommen Korn und Flecken aus `korn.webp`
(`werkzeuge/korn.py`), leicht wellige Kanten, schmalere Fugen (`werkzeuge/fugen.py`) und Goldplatten, die einzeln spiegeln.
In der schnellen Stufe entfallen Korn, Flecken und Wellen. Ohne Grafikkarte gemessen kostet ein Bild dort rund 5 % mehr, in
der mittleren Stufe rund 13 %.

**4.3 ist erledigt.** `src/mikdash/tore.js` nennt vier Zustände (offen, hof, feier, zu), `torzeiten.js` die Uhrzeiten aus der
Tagesordnung; Bild, Gelände und Klang lesen dieselbe Tabelle. Nachts führt nur das Pförtchen vom Beit HaMoked in die Asara
(`PFORTE`). `tests/tore.mjs` prüft Zeiten und Wege über vierzehn Monate, `tests/ablauf.mjs` meldet jeden, der durch ein
geschlossenes Tor geht. Die Augen schließen sich in `figuren.js` ohne neue Modelle: im Schlaf ganz, beim Dösen fast, sonst als
Lidschlag. `src/ton/raum.js` hat sieben Räume mit eigenem Hall; `torklang.js` spielt Tore und Kriat HaGever, aber nur, wenn die
Zeit in Echtzeit oder ruhig von selbst vergeht. Offen für Etappe 5: Flügel, die sich sichtbar drehen, und wer sie bewegt.

**4.4 ist erledigt.** Köpfe, Kleidung und Tiere entstehen neu aus `werkzeuge/kopf.mjs`, `kleidung.mjs` und `tiere.mjs`; jede
Figur und jedes Tier hat eine leichtere ferne Fassung. `figuren.js` gibt jeder Person eigene Züge (Breite, Nase, Bart, Kinn)
und eine eigene Art zu stehen und zu gehen; `augen.js` schließt echte Lider. `feuer.js` hat eine Rauchsäule nach Awot 5:5 und
Joma 21b. Belege und Annahmen: `QUELLEN.md`, Abschnitt »Gewänder, Menschen und Tiere«. Offen: Kinder; der Awnet über der
Schulter beim Dienst (Josephus), sobald Etappe 5 die Handgriffe einzeln zeigt.

**4.5 ist erledigt.** `src/mikdash/kammern.js` beschreibt jede Kammer nur einmal; `bau.js` zeichnet daraus das Bild,
`gelaende.js` macht daraus Hindernisse. `kammerliste()` nennt 21 betretbare Räume und zehn mit Grund; `npm run test:kammern`
prüft beide Anordnungen (Mischna, Rambam). `kammerleben.js` setzt Schlafende, Sanhedrin und Arbeitende hinein, aber nur für
den, der zu Fuß in der Nähe ist. Alle Lose und das Schma finden jetzt in der Gasit statt; von oben gesehen hat sie dabei
kein Dach. Belege, Meinungen und Annahmen: `QUELLEN.md`, Abschnitt »Kammern«. Offen: Obergemächer (Awtinas, Nizoz) und die
Mesibot, weil das Gelände an jeder Stelle nur einen Boden kennt; Schüler vor dem Sanhedrin (Sanhedrin 4:4).

**4.6 ist gebaut, das Ziel aber noch nicht auf Geräten nachgemessen.** Verdeckte Menschen, ferne Einrichtung und
überdeckte Flächen werden nicht mehr gezeichnet, Figuren kommen in vier Fassungen und erst bei Bedarf. Mit dem
Softwarezeichner, ohne Grafikkarte, kostet ein Bild im Telefonformat (390 × 780, »schnell«) in der Asara und im Beit
HaMoked nur noch rund die Hälfte, in der Ezrat Naschim und der Lischkat HaGola rund ein Zehntel weniger; im Format 640 × 360
(»mittel«) spart die Gesamtansicht ein Viertel. Bis zum Rundgang werden 3,2 statt 4,0 MB geladen. Ob das Telefon 30 Bilder hält und die sparsame Stufe kühl bleibt, zeigt erst `?messen`
auf Telefon und Surface. Die Erklärkarte nennt zu Fuß die Kammer, in der man steht.

## Etappe 5 · Rollen, Zugang, Opfer

Jedes Paket endet mit der Freigabe für `main`.

| Nr.   | Paket                           | Inhalt                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1   | Zugang und Pilger               | Wer wohin darf (Kelim 1:6–9) als Regel im Kern; der Weg des Pilgers vom Chulda-Tor bis vor den Altar und hinaus, zehn Personen                                                                                                                                                                                                                                                                                 |
| 5.2   | Kohen: Lose und Asche           | vier Lose (Joma 2), Terumat HaDeschen (Tamid 1:4)                                                                                                                                                                                                                                                                                                                                                              |
| 5.3 a | Schechita und Blutdienst        | Schechita, Empfangen, Sprengen, Rest auf den Jesod, Enthäuten, Glieder und Wein wirklich gezeigt; Lehrtafeln am Altar                                                                                                                                                                                                                                                                                          |
| 5.3 b | Geräte, Kijor, Rinnen; Fahrplan | Schaufel im Winkel der Rampe; Geräte auf dem Silbertisch, am Altar und im Heichal, je mit Karte; genommen heißt Platz leer, zurückgelegt heißt wieder da (eigene Prüfung); Kijor mit rinnendem Wasser und Ablauf; Löcher am Jesod, Amma und Ausfluss zum Kidron mit Blick unter den Boden. Dazu der Fahrplan für Pilger: 63 und 44 Punkte zum Abhaken, sechs Opfer, Mann oder Frau, von Punkt zu Punkt geführt |
| 5.3 c | Tamid am Morgen                 | Rolle zum Mitspielen, Schritt für Schritt (Tamid 2–7) mit Darbringen des Ketoret; benutzt die Geräte aus 5.3 b. Vierzig Schritte mit eigenen Händen und Geräten, Fragen aus der Mischna, Liste zum Abhaken; die Uhr wartet auf einen; Klang der Magrefa und der Trompeten                                                                                                                                      |
| 5.3 d | Alle Mikwen                     | Parwa-Dach mit eigenem Blick und Leinentuch, über dem Wassertor, unter dem Beit HaMoked mit Gang, Mezoraim, Ölberg, Stadt; Handtücher, Gewänder, Feuer; eigener Eintrag »Mikwen« unter »Ort«                                                                                                                                                                                                                   |
| 5.4   | Sänger, Torhüter, Segen         | Fertig: Sänger auf dem Duchan, Torhüter an Nikanor, Birkat Kohanim, Kohen auf Wache, je Schritt für Schritt mit Fragen; Flügel von Nikanor drehen sich; die Unreinen am Osttor; offene Fenster in den Obergemächern                                                                                                                                                                                            |
| 5.5   | Je Korban ein Dienstblatt       | Ola, Chatat (Finger an die vier Hörner), Ascham, Schelamim und Toda mit Tenufa, Mincha mit Hagascha und Kemiza, Nesachim, Geflügel mit Melika; Blut im Haus an Jom Kippur (Kodesch HaKodaschim bleibt verhüllt) (Sewachim 5–6; Menachot; Joma 5); Marken und Kasse (Schekalim 5)                                                                                                                               |
| 5.5 b | Ketoret herstellen              | zehn Schritte nach den Seiten des Auftraggebers (Keritot 6a–b; Rambam, Klei HaMikdasch 2): wiegen, Ziporen abreiben und einlegen, einzeln stoßen mit Ruf, mischen, Zusätze, nachstoßen; Waage und Mörser in der Asara, nicht im Obergemach; Lehrtafel mit 368 Feldern; Verbotshinweis; Unterlagen sind da                                                                                                      |
| 5.6   | Festopfer                       | alle Feste mit ihrem Ablauf nach dem Katalog des Auftraggebers (`unterlagen/`, 95 Positionen): a Schabbat und Rosch Chodesch, b Pessach mit Omer und Pessach Scheni, c Schawuot, d Sukkot und Schemini Azeret, e Rosch HaSchana und Jom Kippur, f Opfer der Pilger. Setzt 5.5 voraus; Einzelheiten in `PLAN.md`, »Festopfer«                                                                                   |
| 5.7   | Ein ganzer Tag je Rolle         | Fertig: fünf Tage (Kohen am Altar, Kohen des Ketoret, Sänger, Wächter am Tor, Jisrael im Maamad), an jedem Tag des Jahres aus den vorhandenen Diensten zusammengesetzt; Testlauf über den Tag, Leistungsrunde                                                                                                                                                                                                  |

**Stand 26. Dezember 2026:** 5.1, 5.2 und 5.3 a sind fertig und live. Neu dazu: 5.3 b, 5.3 d und 5.5 b nach dem
Auftrag vom selben Tag; Einzelheiten und Quellen in [`PLAN.md`](PLAN.md), »Geräte, Wasser, Mikwen und Ketoret«. 5.3 b kommt vor
5.3 c, weil man beim Mitspielen die Geräte an ihrem Platz braucht.

**Stand 27. Dezember 2026:** 5.3 b ist fertig, samt dem Fahrplan nach dem Ablauf, den der Auftraggeber zusammengestellt hat
(`daten/fahrplan.js`, `kern/rollen/fahrplan.js`, `mikdash/opfergang.js`, `oberflaechen/erleben/fahrplan.js`).

**Am selben Tag** 5.3 c: Man nimmt bei jedem Schritt den Platz des Kohen ein, der ihn an diesem Tag wirklich tut
(`mikdash/begleiten.js` liest seinen Plan aus dem Tagesablauf); Texte in `daten/tamid.js`, Ablauf in `kern/rollen/tamid.js`,
Hände und Geräte in `mikdash/haende.js`, Bedienung in `oberflaechen/erleben/tamid.js`.

**Danach** 5.3 d: sechs Mikwen, jede mit Weg, Becken, Wasser, Tuch und Gewändern (`mikdash/mikwen.js` baut sie, Texte in
`daten/mikwen.js`, Gelände in `kern/mikwen.js`, Ablauf in `kern/rollen/mikwen.js`, Bedienung in
`oberflaechen/erleben/mikwen.js`). An Jom Kippur geschehen die fünf Tewilot jetzt dort, wo sie hingehören: die erste über dem
Wassertor, vier auf dem Dach der Parwa.

**Dann** 5.4: vier Dienste zum Mittun, dazu die Flügel von Nikanor, die sich morgens und abends drehen
(`mikdash/torzeiten.js`, `zeichneNikanor` in `mikdash/bau.js`, Figuren in `mikdash/tageslauf.js`). Alle Dienste stehen in
`daten/mitdienen.js`, die Schritte in `daten/leviim.js` und `daten/kohanim.js`; Ablauf und Bedienung teilen sie sich mit dem
Tamid.

**Zuletzt** 5.5: acht Dienstblätter (`dienste/`), im Tagesablauf jedes Korban nach seiner Art (`mikdash/jachid.js`), an Jom
Kippur das Blut an der Parochet und am goldenen Altar (`mikdash/innenblut.js`), »Kohen am Altar« mit 26 Schritten
(`daten/altardienst.js`), Siegel und Kasse mit der Abrechnung am Abend (`mikdash/siegel.js`). Der Fahrplan führt jetzt auch
durch Mincha und Taubenpaar.

**Danach** die offenen Punkte aus 5.5: Taubenpaar neu, Ascham als eigenes Korban im Tagesablauf (Widder), drei Rollen für
Ketoret am Morgen, Tamid und Ketoret am Nachmittag (`daten/tamid-rollen.js`), Leseseite der Dienstblätter
(`oberflaechen/dienstblaetter.js`).

**Dann** 5.5 b: Werkstatt in der Asara (`mikdash/ketoretwerk.js`), Rolle mit zehn Schritten und Texte zu den Gewürzen
(`daten/ketoret.js`), Hände in `mikdash/haende.js`, Bewegung »Stossen« (`werkzeuge/figuren.mjs`), Lehrtafel `ketoret-werk`,
Dienstblatt und Tafel mit 368 Feldern (`oberflaechen/ketorettafel.js`).

**Stand 28. Dezember 2026:** 5.6 a ist fertig: der Mussaf an Schabbat und Rosch Chodesch Tier für Tier (`mikdash/mussaf.js`,
Gemeinsames mit dem Tamid in `mikdash/ringdienst.js`), vier Rollen (`daten/mussaf.js`), die Brote auf Marmortisch, Schulchan und
goldenem Tisch und ihre Teilung (`mikdash/festlauf.js`), drei Dienstblätter, Verweise auf die Seiten des Auftraggebers
(`daten/ausarbeitungen.js`), eigene Probe (`tests/mussaf.mjs`).

**Danach** 5.6 b: Korban Pessach in drei Gruppen und Pessach Scheni (`mikdash/pessach.js`), der Omer vom Schnitt bis zum Lamm
(`mikdash/omer.js`, `mikdash/feld.js`), der Mussaf der sieben Tage, fünf Rollen (`daten/pessach.js`), drei Dienstblätter
(`korban-pessach`, `omer`, `mussaf-pessach`), das Feld als Ort, Karten, Lieder, Blicke und Plätze. Die Zeiten im Fahrplan des
Pessach folgen den Toren.

**Danach** 5.6 c: Schawuot mit dem Backen am Vortag, den Opfern zu den zwei Broten, der zweimaligen Tenufa und dem Zug der Bikkurim
(`mikdash/schawuot.js`), vier Rollen (`daten/schawuot.js`), drei Dienstblätter (`mussaf-schawuot`, `schte-halechem`, `bikkurim`),
Karten, Lieder, Blicke und Plätze.

**Danach** 5.6 d: Sukkot und Schemini Azeret (`mikdash/sukkot.js`, `mikdash/schiloach.js`), fünf Rollen (`daten/sukkot.js`), die
Trompeten auch an den Toren, beim Wasser und am Rüsttag des Schabbat, sechs Dienstblätter (`mussaf-sukkot`, `nisuch-hamajim`,
`arawa`, `simchat-beit-haschoewa`, `mussaf-schemini-azeret`, `tekiot`), zwei Orte, Karten, Blicke und Plätze. Die Zahl der Töne prüft
`tests/mussaf.mjs`: 21, 27, 30, 42 und 48. Beim Mincha-Opfer landet die Handvoll jetzt im Feuer.

**Nachtrag zu 5.6 d, am dritten Tempel ausgerichtet** (Auftrag vom 28. Dezember 2026): der Schiloach an seinem Ort mit der begehbaren
Stufenstraße; das goldene Fass am Rüsttag als eigener Dienst und eigene Rolle; das Öl auf den Leitern der Leuchter mit der neuen
Bewegung `Klettern`; drei Töne auf dem Altar als Entscheidung nach dem Rambam statt als Annahme; der Ort der sechs Töne als
erschlossen bezeichnet, mit seinen zwei Zeugnissen.

**Danach** 5.6 e: Rosch HaSchana und Jom Kippur (`mikdash/neujahr.js`, `mikdash/kippur.js`, `simulation/kippurtag.js`), fünf Rollen
(`daten/neujahr.js`, `daten/kippur.js`), drei Dienstblätter (`mussaf-rosch-haschana`, `schofar-rosch-haschana`, `awodat-jom-kippur`), Karten,
Lieder, Blicke und Plätze. `tests/kippur.mjs` prüft zehn Jahre: Reihenfolge, Gewänder, zehnmal Hände und Füße, jedes Tier einmal, fertig vor der
Nacht.

**Zuletzt** 5.6 f (29. Dezember 2026): die Opfer der Pilger. Vier Fahrpläne (`daten/fahrplan-regel.js`) auf dem Unterbau des
Fahrplans aus 5.3 b, Wahl von Fest und Tag im Menü, Kind, goldener Tisch, Gäste, Mazzot und Sukka (`mikdash/opfergang.js`,
`mikdash/unterkunft.js`), Dienstblatt `opfer-der-pilger`. `tests/fahrplan.mjs` geht alle vier zu Fuß ab und prüft die Tage der drei
Feste in vierzehn Jahren; `tests/erleben.mjs` prüft das Menü und drei der Fahrpläne auf dem Telefon. Damit ist 5.6 fertig. Danach
kam 5.7, ein ganzer Tag je Rolle.

**5.7** (30. Dezember 2026): Ein Tag besteht aus den Diensten, die es schon einzeln gibt, und 23 neuen Schritten dazwischen. Welche
Teile an welchem Tag dazugehören, steht als Liste in `daten/ganzer-tag.js`; zusammengesetzt wird sie in `daten/mitdienen.js`
(`setzeZusammen`). Damit dieselbe Handlung am Morgen und am Nachmittag einzeln abgehakt werden kann, hat jeder Schritt eine
`kennung`. Der Mann des Maamad, der lehrende Sänger und die Knaben am Duchan (`mikdash/gaeste.js`) erscheinen nur, solange man
ihren Tag lebt. Zwischen zwei Kapiteln steht im Dunkeln, wohin und in welche Stunde es geht. `tests/tag.mjs` prüft an rund dreißig Tagen,
dass jeder Schritt nach dem davor liegt, am rechten Ort und belegt ist.

**Leistungsrunde zu 5.7:** Die Uhr des Tages zu rechnen kostet je Bild rund 1 bis 4 ms, auch zur vollsten Stunde. Ein Fund: Zum Mussaf an
Sukkot wurden die Glieder von dreizehn Stieren in jedem Bild neu geformt, rund 20 000 Dreiecke. Jetzt entsteht jedes Teil einmal und
wird nur versetzt (`vorlage` in `scene/mesh3d.js`); auf dem Prüfrechner sank das Bauen eines Bildes von 45 auf 14 ms. Der zweite
Fund: Beim Start eines Tages wird für jeden Schritt gesucht, wo sein Mensch wann steht, an Sukkot für 115 Schritte rund zwei Sekunden
lang. Jetzt wird nichts doppelt gerechnet und erst grob, dann genau gesucht (`kern/rollen/tamid.js`): 0,85 Sekunden, an 176 Tagen mit
genau denselben Ergebnissen. Nebenbei berichtigt:
Kinder trugen Bärte (`jung` in `scene/three/figuren.js`).

**Berichtigung vom 28. Dezember 2026: Ausgießen und Trompeten.** Der Wein fällt in das vordere der zwei Löcher auf dem Jesod, der
Rest des Blutes in das hintere (`masse.js`, `LOECHER`); vorher landete der Strahl gut zwei Ellen daneben. An Sukkot läuft es aus
den »Nasen« der silbernen Schalen in ein Loch im Altar. Trompeten und Magrefa erklingen jetzt aus dem Dienst selbst (`klang` am
Schritt im Tagesablauf, `KLAENGE` in `szene.js`, gespielt von `erleben/torklang.js`), also in jeder Rolle und auch beim Zusehen.
Der Ton beginnt mit dem ersten Tippen auf irgendeinen Knopf. Nach jedem Abschnitt des Liedes bläst man Tekia, Terua, Tekia.

Zwischendurch, auf Wunsch: Wer in »Erleben« einen Dienst wählt, steht sofort mit Blick auf die Handelnden und geht mit dem
Dienst von Ort zu Ort, bis er selbst losgeht (`erleben/zuschauer.js`). Die beiden Menora-Dienste beginnen dort, wo der Kohen
in den Heichal tritt (`einstieg` in `betrachten/dienstblicke.js`); der Platz zeigt alle sieben Arme.

**Grundlagen für 5.4 bis 5.7 und Etappe 8:** die Sammlungen des Auftraggebers, `korbanot-bamikdash` (Korbanot),
`Nigunei-HaMo-adim-veSeder-Ha-Avodot` (Feste und Awodot) und `Ge-ulla-Mikdasch` (künftiger Tempel nach »Mischkenei Eljon«).
Dazu `Beit-haMikdash-haShlishi` mit 42 Baukarten (Etappe 8). Einstieg zu allen ist shekhina.org; Karten im Modell verlinken
auf die passende Seite. Zitiert wird daraus nur, was dort als bestätigt gilt und im Urtext nachgelesen ist.

### Aus Etappe 5 mitzunehmen

- **Wer wohin darf.** Gilt für Rollen (`src/kern/zugang.js`). Wer ohne Rolle geht, geht weiter als Lernender überallhin außer
  ins Kodesch HaKodaschim, und an jeder Grenze steht die Regel.

## Etappe 6 bis 8

**6 Online.** Begonnen am 30. Dezember 2026, Vorgabe: kostenloser Server. Zahlen, Anbieter und Regeln in
[`PLAN.md`](PLAN.md), »Online«.

| Nr. | Paket                 | Inhalt                                                                                                                                                                                                                                                                      | Stand        |
| --- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 6.1 | Raum und Server       | gemeinsame Nachtwache als Regel des Kerns (`kern/rollen/wachraum.js`, `zug.js`), Raum und Nachrichten (`netz/`), Anschlüsse für Node und Cloudflare (`server/`), Abbruch und Wiederkehr, Lastprobe, Vergleich der Anbieter                                                  | erledigt     |
| 6.2 | Mitspielen im Browser | Raum eröffnen, Einladungslink, Platz wählen; eigene Schritte sofort zeigen und mit dem Server abgleichen, andere Figuren weich zeigen; Namen, Sätze, wer da ist; viele Figuren auf dem Telefon messen                                                                       | erledigt     |
| 6.3 | Schlechtes Netz       | Verzögerung und Verlust simulieren, wiederverbinden, verständliche Meldungen; Schutz vor zu vielen Räumen; Datenschutztext                                                                                                                                                  | erledigt     |
| 6.4 | Einrichten            | Konto beim Anbieter (nur durch dich), Server aufspielen, Adresse eintragen, von der echten Seite aus prüfen                                                                                                                                                                 | erledigt     |
| 6.5 | Probe                 | mit zwei, dann mit acht Personen                                                                                                                                                                                                                                            | als Nächstes |
| 6.6 | Nacht im Beit HaMoked | gemeinsamer Raum für eine größere Gruppe: die Ältesten des Beit Aw, die jungen Kohanim und der mit den Schlüsseln, vom Schließen der Tore bis zum ersten Los und zur Runde durch den Hof (Tamid 1:1–4; Middot 1:8–9); eigenes Dienstblatt, Server mit zwei Arten von Räumen | gebaut       |

**Zu 6.2:** Der Menüpunkt »Gemeinsame Nachtwache« erscheint erst, wenn in 6.4 die Adresse des Servers eingetragen ist; alles Übrige
bleibt, wie es ist, und braucht keinen Server. Wer sitzt, sitzt jetzt auf einem Schemel (Tamid 27a erlaubt es dem Wächter); allein war
das nie zu sehen. Mehrere Besucher bei einem Wächter stehen nebeneinander statt ineinander. Messwerte: `PLAN.md`, »Online«.

**Zu 6.3:** Messwerte und Grenzen in `PLAN.md`, »Schlechtes Netz« und »Schutz der kostenlosen Menge«. Zwei Funde: Bei Cloudflare hätte ein
leerer Raum schon nach Sekunden alles vergessen statt nach zwei Minuten; jetzt wartet er. Meldungen lagen am Telefon hinter dem
Ortsschild; jetzt liegen sie davor. Der Datenschutztext steht unter »☰« (`src/oberflaechen/betrachten/datenschutz.js`). Als Kontakt
nennt er die Meldungen des Projekts bei GitHub (`KONTAKT`), so entschieden am 30. Dezember 2026. Der Text beschreibt
das Programm, er ist keine Rechtsberatung.

**Zu 6.4:** Der Server läuft bei Cloudflare im kostenlosen Tarif: `nachtwache.avodat-hamikdash.workers.dev`, Räume nur in der EU.
Gemessen am 30. Dezember 2026 aus den USA: hin und zurück rund 160 ms; mit 40 simulierten Menschen kam alle 100 ms ein Bild (99 %
unter 111 ms), niemand wurde getrennt. Zwei Browser unter der Adresse der wirklichen Seite: eröffnen, einladen, neu laden mit
demselben Namen, gehen. Die veröffentlichte Seite prüft `ECHT=1 npm run test:live`. Aus Europa ist die Zeit noch nicht gemessen.

**Zu 6.5:** Die erste Probe zu zweit (30. Dezember 2026) verband sofort, aber jeder stand auf seinem eigenen Posten, der Zweite hinter der
Mauer. Darauf wurde die Wache nach den Quellen umgebaut (Auftrag vom selben Tag: »alles nach den Quellen«): zu zweit am Parbar, zu dritt
auf der Runde, alle anderen allein auf ihrem Posten, höchstens 25. Regeln und Belege: `PLAN.md`, »Wie es gerechnet wird«. Der Zweite am
Parbar sitzt jetzt auch dort, wo man allein wacht oder nur zusieht. Noch offen: noch einmal zu zweit, dann zu acht.

**Zu 6.6:** Auftrag vom 30. Dezember 2026: Eine größere Gruppe gehört nicht auf einen Posten, sondern ins Beit HaMoked. Geklärt: Nur Kohanim
schliefen dort (Tamid 1:1; Middot 1:8). Wie viele, steht nirgends; Platz ist für 22 (Annahme): vier Älteste, einer auf der Marmorplatte,
siebzehn junge Kohanim, davon acht mit Bettzeug. Die Nacht: Einer schließt beide Tore und legt die Schlüssel zurück; die anderen legen sich
hin; einer wacht, und sie lösen einander ab; wer losen will, taucht unter; der Memune klopft, man öffnet ihm; Los im Kreis; zwei Gruppen
prüfen den Hof; »Friede, alles in Frieden«; die Warnung an den, der die Asche hebt. Regeln: `src/kern/rollen/mokedraum.js`, Dienstblatt:
`src/dienste/nacht-im-beit-hamoked.js`, Übersicht: `PLAN.md`, »Die Nacht im Beit HaMoked«. Nebenbei behoben: Das Pförtchen vom Beit
HaMoked zum Hof wurde nie gezeichnet und sah immer offen aus.

**7 Volk, Recht und Land.** Auftrag vom 26. Dezember 2026; Begründung und Geltung je Zeit in [`PLAN.md`](PLAN.md), »Volk,
Recht und Land«. Jedes Paket liefert: Geltungsblatt (Damals · Heute · Künftig), Dienstblatt mit Quellen, begehbare Szene,
Prüfung, Bild von PC und Telefon.

| Nr.   | Paket                                 | Inhalt                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 7.1   | Drei Zeiten ✓                         | **Gebaut.** Baustein `src/daten/geltung.js` und Schalter Damals · Heute · Künftig; das Prüfprogramm weist ein Thema ohne alle drei zurück; Stand und Datum bei allem Heutigen                                                                                                                                                                                                                                                                                |
| 7.2 a | Ein Tag im Gericht ✓                  | **Gebaut**, im künftigen Jerusalem: Rolle »Schüler im Gericht« in 13 Schritten. Drei Richter im Ort (Gleichheit, Ausgleich, Zeugen, Urteil), 23 im Stadttor mit zwei Schreibern und drei Reihen Schülern (Sanhedrin 4:3–4), sieben Fragen (5:1), Fürsprache und Abstimmung mit Freispruch (5:4–5), eine Frage geht hinauf über das Tor des Berges und das Tor des Hofes bis zu den 71 (11:2; Pea 2:6) und kommt als Antwort zurück. Geltungsblatt »Gerichte« |
| 7.2 b | Gerichte zur Zeit des Zweiten Tempels | dieselbe Rolle im Zweiten Tempel: Lischkat HaGasit mit den Reihen der Schüler, Gerichte am Tor des Tempelbergs und der Asara; Dienstblatt »Gerichte«                                                                                                                                                                                                                                                                                                         |
| 7.3   | Strafen und Umkehr                    | Ersatz, Kefel, Bußgeld; Makkot 39 mit Schätzung (Makkot 3:10–15); Galut; die vier Todesarten und Karet nur als Text; Warnung, Freispruch, Rückkehr in die Gemeinschaft; heute: Beit Din, Schiedsvertrag, Grenzen                                                                                                                                                                                                                                             |
| 7.4   | Zufluchtsstädte                       | das vorhandene Verfahren (`src/data/recht.js`) zu Fuß: Flucht, Schilder, Stadttor, Gericht, zwei Begleiter, Leben in der Stadt, Lehrer und Schüler, die Mutter des Kohen Gadol (Makkot 2), Wege richten am 15. Adar; sechs und 42 Städte, künftig neun                                                                                                                                                                                                       |
| 7.5   | Ordnungshüter und Markt               | Schotrim auf Rundgang, Waagen, Maße, Preise; Lohn am selben Tag; Anschluss an Torhüter und Nachtwache                                                                                                                                                                                                                                                                                                                                                        |
| 7.6   | Schmita                               | ein Feld durch sieben Jahre; Früchte für alle, Biur, Ozar Beit Din; Verfall der Schulden und Prosbul; heute: 5789, Wege der Praxis, Meinungen; Rechner im Kalender                                                                                                                                                                                                                                                                                           |
| 7.7   | Jowel                                 | Zählung sieben mal sieben, Schofar an Jom Kippur, Heimkehr der Felder, Häuser in ummauerten Städten (Arachin 9), Freilassung; warum es heute nicht gilt; Meinungen zur Zählung                                                                                                                                                                                                                                                                               |
| 7.8   | König und Würdenträger                | Einsetzung, Sefer Tora des Königs, Ehre und Grenzen; Nassi, Aw Beit Din, Kohen Gadol, Segan, die Beauftragten (Schekalim 5); **Hakhel** als ganze Szene in der Ezrat Naschim (Sota 7:8). Rolle: im Volk beim Hakhel                                                                                                                                                                                                                                          |
| 7.9   | Heer und Meschuach Milchama           | Pflichtkrieg und freiwilliger Krieg, Friedensangebot, Rede des gesalbten Kohen, die Schotrim, wer heimgeht, wer versorgt (Sota 8); Urim weTumim; das Lager; heute: Lebensrettung und Schabbat                                                                                                                                                                                                                                                                |
| 7.10  | Verlobung und Hochzeit                | Kidduschin, Ketubba, Zeit dazwischen, Zug der Braut, Chuppa, sieben Berachot, sieben Tage; 15. Aw; wen ein Kohen heiratet; Get; heute: beides an einem Tag, Bräuche je Gemeinde. Rolle: Gast                                                                                                                                                                                                                                                                 |
| 7.11  | Lebensweg                             | Brit Mila, Pidjon HaBen, Schule, Aufnahme von Gerim, Trauer und Trost                                                                                                                                                                                                                                                                                                                                                                                        |
| 7.12  | Arme, Gaben, Gelübde                  | Pea, Kuppa und Tamchui, Teruma und Maasrot, Bekenntnis; Nasir, Reinigung nach Zaraat; Fasttage; Feuerzeichen zum Neumond                                                                                                                                                                                                                                                                                                                                     |
| 7.13  | Feste                                 | Schabbat, Rosch Chodesch, Pessach, Schawuot, Sukkot, Jom Kippur als Dienstblätter                                                                                                                                                                                                                                                                                                                                                                            |
| 7.14  | Zu Fuß und für Gruppen                | Jerusalem mit seinen Toren und Schiloach, Land; Hebräisch als erste weitere Sprache; Lehrmodus                                                                                                                                                                                                                                                                                                                                                               |

Reihenfolge, entschieden am 30. Dezember 2026: Etappe 6 vor Etappe 7.

**8 Welt des künftigen Tempels.** Regeln, Rangfolge der Quellen und die festen Vorgaben zu Energie, Verkehr, Bauweise und Land:
[`PLAN.md`](PLAN.md), »Zwei Welten«. Auftrag vom 31. Dezember 2026: zuerst die ganze Hebe (Tempel, Schiloach, Übergang für die rote
Kuh, Wohngebiete der Leviim und Kohanim, Stadt), dann Israel.

| Nr.    | Paket                       | Inhalt                                                                                                                                                                                                                                                                                                                                                                                                                             | Stand  |
| ------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 8.1    | Künftiges Jerusalem         | eigene Ansicht `?ansicht=kuenftig`: Stadt in wahrer Größe mit zwölf Toren, 81 Viertel nach der Blaupause, elektrischer Verkehr, Schabbat, Nacht, zu Fuß; freier Raum, Brotland, Berg des Hauses, Strom                                                                                                                                                                                                                             | gebaut |
| 8.2    | Karte des Landes            | dreizehn Streifen, Hebe in wahrer Größe, zwei Meinungen zu den Grenzen, sechzehn Städte der Blaupause                                                                                                                                                                                                                                                                                                                              | gebaut |
| 8.3    | Die Hebe                    | Berg des Hauses in wahrer Größe mit niedriger Mauer und fünf Toren, das Haus nach Middot, Schiloach mit Stufenweg, Übergang für die rote Kuh mit zwei Bogenreihen und Stätte auf dem Ölberg, zwanzig Städte der Leviim mit freiem Raum und Feldern, zwanzig Hallen, 24 Orte der Kohanim, Straßen und Brücken; überall zu Fuß                                                                                                       | gebaut |
| 8.3 b  | Kulturlandschaft der Hebe   | Relief der Hebe, Feldwege, Keltereien, Ölmühlen, Kornmühlen und Haine; Residenz und Regierungssitz des Fürsten als zwei Entwürfe                                                                                                                                                                                                                                                                                                   | gebaut |
| 8.4    | Städte der Blaupause        | alle sechzehn Städte mit echtem Gelände zum Ansehen und Begehen, darunter neu die Ebene von Jericho und Massada nach zwei Bildern des Auftraggebers; Häuser, Dächer, Schabbat und Nacht wie in 8.1                                                                                                                                                                                                                                 | gebaut |
| 8.5 a  | Land im Relief              | Karte des ganzen Landes aus Copernicus-Höhen, mit Küste, Jordan und Strom; Anteile und Städte antippen und hinreisen; Grenzorte mit Quellen und Forschung; zwölf Hauptstädte, davon neun neue nach der Blaupause                                                                                                                                                                                                                   | gebaut |
| 8.5 b  | Der Strom zu Fuß            | zehn Halte vom Haus zum Salzmeer: viermal tausend Ellen messen und selbst durchs Wasser gehen, Knöchel, Knie, Hüften, dann nicht mehr zu durchschreiten; auf dem Rückweg stehen die Bäume da; Mündung, Fischer und Netze, Lachen für das Salz, dazu das Ufer von En Gedi (47:1–12)                                                                                                                                                 | gebaut |
| 8.5 c  | Unterwegs im Land           | Bahn durch alle zwölf Hauptstädte und Jerusalem zum Mitfahren (670 km), auf dem Feld aussteigen, ernten mit Ecke für die Armen, Herde zählen; Sonnenfelder der Anteile                                                                                                                                                                                                                                                             | gebaut |
| 8.5 d  | Frei unterwegs in der Hebe  | der Strom nun auch nach Westen bis ans Mittelmeer, Uferwege an beiden Armen; vom Schiloach zu Fuß zum Haus und zurück; Reisemenü mit Bahn, Autobus, Shuttle, Taxi, Auto und Fahrrad, mitfahren oder selbst lenken; Wanderungen und Radtouren; keine Straße steiler als 8 %, schmale Landstraßen 10 %, dafür Kehren am Hang; am Schabbat nur zu Fuß                                                                                 | gebaut |
| 8.5 e  | Frei unterwegs im Land      | 708 km Straßen zu allen Hauptstädten, Jericho und acht Orten am Weg, höchstens 8 % steil, mit Brücken und Tunneln; elf Wanderwege; Autobus, Shuttle, Taxi, Auto, Fahrrad und zu Fuß, mitfahren oder selbst lenken; Wegweiser an jedem Platz; umsteigen in die Bahn und in die Stadt gehen; am Schabbat nur zu Fuß                                                                                                                  | gebaut |
| 8.6 a  | Haus und Höfe               | Quellenblatt [`JECHESKEL.md`](JECHESKEL.md); äußerer und innerer Hof mit sechs Toren, Zellen und Hallen, vier lange Kammerhäuser, dreißig Kammern, vier Küchenhöfe, Altar mit Rampe, das Haus von außen; alles in wahrer Größe und zu Fuß, mit Festweg vom Nordtor zum Südtor (46:9); umschaltbar nach Raschi oder Malbim                                                                                                          | gebaut |
| 8.6 b  | Im Inneren                  | Rundgang »Mit der Messrute« in dreizehn Halten (40:38–42:14; 46:19–20): Steintische, Ulam, Heichal mit Cheruwim und Palmen, Tisch, Menora und goldener Altar, die Wand vor dem verhüllten Kodesch HaKodaschim, Zellen, Wendeltreppe, Dach, freier Platz, Küche der Kohanim, Kammer, schmaler Weg; an jedem Halt misst man selbst; dazu das aufgeschnittene Haus, Nischen und kleine Rampen                                         | gebaut |
| 8.7    | Synagoge                    | Rundgang »In der Synagoge« in sieben Halten, aus Jerusalem und aus jeder Stadt der Blaupause: Saal nach dem Projekt Azara (22 × 28 Meter, 71 Sitze, Bima in der Mitte, Aron mit Parochet), Aron immer zum Heiligtum hin, Tor in Jerusalem im Osten, sonst gegenüber; man hilft dem Diener der Synagoge bei der Tora-Lesung Schritt für Schritt (drei Aufrufe am Werktag, sieben am Schabbat); dazu fester Platz, Empore, Lerntisch | gebaut |
| 8.8 a  | Tamid am Morgen             | im künftigen Haus von Hand zu Hand mittun: 27 Schritte vom Anlegen der Gewänder bis zum Lied der Leviim, jeder an seinem Ort nach Jecheskel; Altar mit Ariel und Rampe (43:13–17), Steintische (40:39–43), Kijor, Menora, goldener Altar; Söhne Zadoks (44:15); mit Fragen, Ton und Quellen; der Zweite Tempel bleibt unverändert                                                                                                  | gebaut |
| 8.8 b  | Die Brote                   | auf Wunsch des Auftraggebers (1. Januar 2027): backen Schritt für Schritt in 31 Handlungen; Mehlopfer in der Küche der Kohanim (46:20), Brot der Einzelnen im Kochhof des äußeren Hofes (46:21–24): Dankopfer mit vierzig Broten (Chametz, Challot, Rekikin, Rewucha), Nasir, Chawitin des Hohepriesters, Lechem HaPanim, zwei Brote von Schawuot, Menachot aus Pfanne, Tiegel und Ofen                                            | gebaut |
| 8.8 c  | Alle Opfer                  | Opfer der Einzelnen (Ola, Chatat, Ascham, Schelamim, Toda, Mincha), Tamid am Nachmittag, Ketoret, Pilger durch die Tore; Dienst der Leviim                                                                                                                                                                                                                                                                                         | gebaut |
| 8.8 d  | Schabbat und alle Feste     | Mussafim, Lechem HaPanim, Pessach, Omer, Schawuot, Bikkurim, Rosch HaSchana, Jom Kippur, Sukkot; inneres Osttor nur an Schabbat und Rosch Chodesch offen (46:1–3), an Festen gegenüber hinaus (46:9); 45:18–25 nur als Text (Menachot 45a)                                                                                                                                                                                         | gebaut |
| 8.8 e  | Was noch fehlte             | Schnitt des Omer, Torhüter, Wachen der Kohanim und Leviim, Weg des Pilgers; Schatten des Kodesch HaKodaschim unter dem Tuch und des Mannes mit der Messrute; Synagoge am Berg mit dem ersten Beit Din Gadol (71 Bilder aus Azara) und den Aufnahmen zum Abschnitt der Woche                                                                                                                                                        | gebaut |
| 8.9 a  | Erleben im dritten Tempel   | auf Wunsch des Auftraggebers (1. Januar 2027) dieselbe Oberfläche wie im Zweiten Tempel: Ort, Dienst, Zeit, Musik; antippen geht hin, zwei Finger oder Rad holen heran, der Kasten klappt ein; alle Opfer, Feste, Brote, Wachen, Torhüter, Gericht, Weg des Pilgers, ganze Tage; Rundgang durch sechs Mikwen; Wasser am Kijor; Blickwinkel jeder Handlung geprüft                                                                  | gebaut |
| 8.9 b  | Mit einem Opfer             | der Fahrplan zum Abhaken mit dem eigenen Opfer als Erleben: alle Opfer des Zweiten Tempels samt Pessach und den Opfern der Pilger, Mann oder Frau, jedes Tier; von der Vorbereitung in Jerusalem bis zur Heimkehr; wer von Norden kommt, geht nach Süden hinaus, und umgekehrt (46:9); Schritte klingen wie im Zweiten Tempel                                                                                                      | gebaut |
| 8.9 c  | Lose und Posten             | der frühe Morgen des Kohen mit allen vier Losen, vom Schlaf in der Kammer über Tauchbad und Rundgang mit Fackeln bis zur Asche neben der Rampe (Tamid 1:1–2:1); Levi auf Nachtwache an einem der 21 Posten zum Aussuchen; Runde des Isch Har HaBajit mit Fackeln von Wache zu Wache (Middot 1:2), am Schabbat und an Jom Kippur ohne                                                                                               | gebaut |
| 8.9 d  | Gemeinsam in der Nacht      | gemeinsame Nachtwache und Nacht im Beit HaMoked, mehrere Menschen zugleich                                                                                                                                                                                                                                                                                                                                                         | offen  |
| 8.10 a | Der Dienst läuft von selbst | auf Wunsch des Auftraggebers (2. Januar 2027): Der ganze Tag läuft im dritten Tempel nach der Uhr von Jerusalem, mit Schabbat, Rosch Chodesch und allen Festen; »Dienst folgen« führt von Dienst zu Dienst mit dem passenden Blick, in Echtzeit; Mischmar und Vaterhaus von heute, Wechsel am Schabbat; nachts mit dem Isch von Posten zu Posten; »Dienst für Dienst mittun«                                                       | gebaut |
| 8.10 b | Die Synagoge im Tageslauf   | die Synagoge am Berg im Erleben: Gebete zu ihren Zeiten, Lesungen aus der Tora an jedem Tag                                                                                                                                                                                                                                                                                                                                        | offen  |
| 8.11   | Der äußere Hof              | auf Wunsch des Auftraggebers (2. Januar 2027): Torhäuser, dreißig Kammern, vier Küchen, Säulengänge und die Regeln am Eingang, zum Erleben: begehbare Galerie mit Treppen, offene Kammern mit Mahl, Küchen mit Feuer und Köchen, Nassi am verschlossenen Osttor; Rollen »Durch den äußeren Hof«, »Küche des Volkes«, »Am äußeren Tor«                                                                                              | gebaut |

Zu 8.7: Maße, Wege und Ablauf stehen in `src/kuenftig/saal.js`, die Sätze mit ihren Quellen in `saalkarten.js`, der Text der
Rolle in `teruma.js`. Aus Azara sind Maße und Einrichtung übernommen und neu gebaut; Bilder und Aufnahmen gibt es nur in der
Synagoge am Berg (8.8 e, vom Auftraggeber freigegeben). Alle Synagogen teilen sich diesen einen Saal, auch wo die Blaupause das Haus
außen kleiner zeichnet. Gezeigt wird immer Schemot 25:2–40, in gedruckter Schrift; 25:1 fehlt, weil der Vers den Namen enthält.

Zu 8.8: Alle Opfer und alle Feste des Zweiten Tempels kommen hinüber (entschieden am 1. Januar 2027). Ablauf und Plätze stehen in
`src/kuenftig/dienst.js`, die Sätze und Quellen in `dienstkarten.js`, Figuren und Geräte in `dienstbau.js`. Handgriffe und Texte sind
die des Zweiten Tempels (`src/daten/tamid.js`), nur die Orte sind nach Jecheskel gesetzt.

Zu 8.8 b, am Text geprüft:

- Das Brot des Dankopfers wird heilig durch die Schechita. Wird geschächtet, bevor alle Brote im Ofen eine Kruste haben, ist es nicht
  heilig (Menachot 7:3; Rambam, Pessulei HaMukdaschin 12:17). Man bäckt also zuerst.
- Bricht ein Brot, wird es unrein oder kommt es hinaus: vor der Schechita bringt man anderes Brot und schächtet dann; nach der
  Schechita wird das Blut gesprengt und das Fleisch gegessen, das Brot ist untauglich und das Gelübde nicht erfüllt; nach dem Sprengen
  nimmt man die Teruma vom Ganzen für das Gebrochene (Menachot 46a; Rambam, Pessulei HaMukdaschin 12:14).
- Die vier Arten halten einander auf; gebacken wird außerhalb der Asara (Rambam, Maasse HaKorbanot 9:24). Vier Brote genügen im
  Notfall, vierzig sind das Gebot (9:22).
- Maße: zwanzig Isaron, zehn für zehn Chametz-Brote, zehn für dreißig Mazzot; ein halber Log Öl, davon ein Viertel für Rewucha, je ein
  Achtel für Challot und Rekikin (Menachot 7:1; 9:3; Rambam, Maasse HaKorbanot 9:17–21).
- »Alle Opfer hören auf, das Dankopfer nicht« (Wajikra Rabba 9:7) steht als Wort des Midrasch da, nicht als Halacha.
- Das Mehlopfer der Kohanim wird in ihrer Küche gebacken (Jecheskel 46:20). Das Brot des Dankopfers gehört nicht dorthin: Es entsteht
  außerhalb der Asara. Gezeigt wird es im nordöstlichen der vier Höfe zum Kochen (46:21–24); dass man dort auch bäckt, ist Annahme.
- Lechem HaPanim und die zwei Brote: draußen geknetet und geformt, drinnen gebacken (Menachot 11:1–2). Ablauf und Plätze stehen in
  `src/kuenftig/brote.js`, die Sätze in `brotekarten.js`, Gerät und Teig in `brotebau.js`.

Zu 8.8 c und d, auf Wunsch des Auftraggebers zusammen gebaut (1. Januar 2027: »alle Opfer aus dem zweiten Tempel werden
übernommen«):

- 29 Dienste mit 265 Schritten, im Menü »Opfer und Feste«, jeder Schritt mit eigener Adresse (`&ort=opfer-altardienst-kabala`).
  Liste in `src/kuenftig/opferliste.js`, Plätze in `opfer.js`, Karten in `opferkarten.js`, Bild in `opferbau.js`.
- Handgriffe, Zeiten, Texte und Quellen sind dieselben wie im Zweiten Tempel (`daten/mitdienen.js`, `mikdash/tageslauf.js`); nur der
  Ort rückt nach Jecheskel. Wer dort auf dem Boden steht, steht auch hier auf dem Boden. Auf jeder Karte steht, woher der Platz kommt.
- Die Zahl der Tiere ist die der Tora. Jecheskel 45:18–25 und 46:4–7 stehen als Text dabei: Der Rambam bezieht sie auf die Einweihung
  (Maasse HaKorbanot 2:14–15), Rabbi Jochanan überlässt sie Elijahu (Menachot 45a).
- Schnitt des Omer, Torhüter, Wachen und Weg des Pilgers kamen mit 8.8 e dazu.

Zu 8.8 e, entschieden vom Auftraggeber am 1. Januar 2027 (»wenn es das im dritten Tempel nicht gibt, ok, ansonsten übernehmen«):

- Schnitt des Omer auf dem Feld, Torhüter, Wache der Kohanim, Wache der Leviim und der Weg des Pilgers von zu Hause bis zum Mahl. Jetzt
  34 Dienste. Die vier neuen Abläufe stehen in `src/kuenftig/eigen.js`, ihr Bild in `eigenbau.js`.
- Der Kodesch HaKodaschim scheint im aufgeschnittenen Haus blass durch das Tuch. Der Mann mit der Messrute steht als Schatten an zwölf
  von dreizehn Halten (`mannbau.js`).
- Synagoge am Berg (`?ansicht=kuenftig&ort=azara`): die 71 Bilder als erstes Beit Din Gadol (`rat.js`, `ratbau.js`, ein Blatt
  `public/bilder/beit-din.webp`) und die Aufnahmen (`aufnahmen.js`). Der Ton wird nicht mitgeliefert, sondern von Azara und vom Sephardic
  Pizmonim Project abgespielt, erst auf Tippen und mit Quelle. Der Abschnitt der Woche ist für das Land Israel gerechnet und über sechzig
  Jahre mit einem zweiten Kalender verglichen.

Zu 8.9 a:

- Adresse `?ansicht=kuenftig-erleben`. Oberfläche in `src/oberflaechen/erleben3/` (Dienste, Orte, Gehen, Ablauf). Handgriffe, Texte und
  Quellen bleiben die aus 8.8 und aus dem Zweiten Tempel.
- Blickwinkel: eigene Blicke je Schritt in `opfer.js` (`EIGEN`, `BLICK`). Beim Rest des Blutes sieht man die Löcher im Jesod und den
  Strahl bis hinein, bei der Sprengung die Ecke des Altars; zu Pessach sind die Tore zu (Pesachim 5:5).
- Mikwen: sechs Kapitel mit 33 Schritten in `mikwen.js`, Texte aus `daten/mikwen.js`. Jecheskel nennt keine Mikwe; jeder Platz ist als
  Annahme gekennzeichnet. Das Untertauchen selbst bleibt verhüllt.
- Aus dem Kijor fließt Wasser (`kijor.js`).

Zu 8.9 b:

- Punkte, Texte und Quellen kommen aus `daten/fahrplan*.js`, dieselben wie im Zweiten Tempel. `src/kuenftig/fahrplan.js` setzt Platz, Blick
  und Zeit und ändert nur, was Jecheskel anders beschreibt (`anders`, `HIER`). Den Dienst zeichnet weiter `mikdash/opfergang.js`.
- Menü und Merken teilen sich beide Tempel (`erleben/fahrplanmenue.js`, `simulation/fahrplanzeit.js`); der Stand liegt getrennt.
- Was man selbst tut, hat einen eigenen Knopf; was die Kohanim tun, beginnt, sobald man da ist. Abgehakt wird mit »Erledigt, weiter«.
- Die Schritte folgen dem Takt des Zweiten Tempels (`trete` in `szene.js`), auch wenn man hier schneller vorankommt; jeder Hof hat seinen
  Nachhall.
- Geprüft in `tests/erleben3.mjs`: `rechnen` (132 Fahrpläne), `fahrplan`, `zusehen`, `schritte`.

Zu 8.11:

- Die Quellen und was gedacht ist, stehen im Abschnitt »Der äußere Hof zum Erleben« in [`JECHESKEL.md`](JECHESKEL.md).
- Das äußere Osttor ist auf Wunsch des Auftraggebers in beiden Lesarten zu. Seine Flügel sind zwanzig Ellen hoch, darüber bleibt es offen:
  Sonst sähe der Kohen auf dem Ölberg den Eingang des Ulam nicht (Middot 2:4).
- Jecheskel sagt nicht, wozu die dreißig Kammern dienen. Das Mahl darin ist Annahme, gestützt auf Radak zu 46:24.

Zu 8.9 c:

- Regeln, Worte und Knöpfe sind die des Zweiten Tempels: derselbe Rechenkern (`src/kern/rollen/wache.js`, `kohen.js`) bekommt nur andere
  Plätze. Sie stehen in `src/kuenftig/wachorte.js`, jeder mit seiner Quelle oder als Annahme. `kernbau.js` zeichnet, `kernspiel.js`
  sagt, was hier anders heißt.
- Die 21 Wachen sind die der Mischna (Middot 1:1). Das äußere Osttor bleibt geschlossen (Jecheskel 44:2) und zählt darum nicht mit.
- Die Kohanim schlafen in der heiligen Kammer im Norden (46:19), treffen sich innen am Osttor und losen im Süden des inneren Hofes. Alle
  drei Plätze sind Annahme und werden so gezeigt.
- Aus dem Kijor fließt in der Nacht nichts, erst wenn ihn das Rad heraufgezogen hat (Tamid 1:4; Joma 3:10). Die inneren Tore bleiben bis
  nach dem zweiten Los geschlossen (Tamid 3:7).
- In der Tagesliste führen die drei Pajis-Einträge zum Mitlosen; »Dienst für Dienst« zeigt weiter den Dienst am Altar.

Zu 8.10 a:

- Derselbe Tagesplan und derselbe Tageslauf wie im Zweiten Tempel (`simulation/tagesablauf.js`, `mikdash/tageslauf.js`).
  `src/kuenftig/tagkarte.js` setzt jeden Platz nach Jecheskel um, `tagbau.js` zeichnet. So gibt es nur einen Ablauf und nicht zwei.
- `src/oberflaechen/erleben3/tagesfolge.js` sagt zu jedem der 65 Dienste, wo man steht, wohin man sieht und was dort geschieht, mit
  Stelle. `begleiter.js` führt von einem zum nächsten, überspringt auf Wunsch die Pausen und zeigt Mischmar und Vaterhaus.
- Die Flöte spielt an zwölf Tagen im Jahr, auch an Schemini Azeret (Arachin 2:3). Das fehlte bisher auch im Zweiten Tempel und ist dort
  mit berichtigt (`floetentag` in `simulation/kalender.js`).
- In der Nacht geht man hinter dem Isch Har HaBajit von Posten zu Posten (Middot 1:2); lange Wege dazwischen werden übersprungen.
- Geprüft in `tests/erleben3.mjs`: `tagrechnen` (alle Dienste eines Jahres, kaum jemand in einer Wand) und `folgen`.

Das Quellenblatt zu 8.6 steht in `JECHESKEL.md` (Kapitel 40–44 und 46, mit den Erklärern gelesen und im Code nachgerechnet). Aus
der früheren Liste bleibt gültig: Weltenwahl, eigene
Ortstabelle und Nachladen je Ort · Tore und Torhallen (40) · Haus (41) · Kammern und äußerer Bereich (42) · Altar (43) ·
Stadt in wahrer Größe (48:15–35) · Wasser (47:1–12) · Land und Anteile (47:13–48:29) · Städte aus
`blaupause/data/staedte/*.json` (Koordinaten in Metern) · Synagoge aus dem Projekt Azara; dafür muss dessen Repository für die
Sitzung freigegeben sein. »Zurat Beit HaMikdasch« ist gefunden (Sefaria, »The Third Beit HaMikdash«); von »Mischkenei Eljon«
fehlt noch eine lesbare Ausgabe.
