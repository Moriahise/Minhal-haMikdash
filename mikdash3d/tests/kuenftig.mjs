// Künftiges Jerusalem und das Land: Maße nach Jecheskel 45 und 48, Bauregeln, Verkehr, Energie (Node) und die Ansicht
// (Browser). Aufruf: npm run dev (Port 5199) in einem Fenster, dann: npm run test:kuenftig. NUR=rechnen lässt den Browser weg.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as M from '../src/kuenftig/masse.js';
import * as P from '../src/kuenftig/plan.js';
import * as V from '../src/kuenftig/verkehr.js';
import * as L from '../src/kuenftig/land.js';
import { BLICKE, FUSS, MAUER, STUFE, VORGABEN } from '../src/kuenftig/karten.js';
import { zerlege } from '../src/daten/quellenangabe.js';

const fehler = [];
const pruefe = (ok, text) => (ok ? console.log('ok   ', text) : (fehler.push(text), console.log('FEHLT', text)));
const { abs, max, min, hypot } = Math;

// ---------- Maße ----------
pruefe((4 * M.STADT) / M.RUTE === 18000, 'Umfang der Stadt 18.000 Ruten (48:35)');
pruefe(M.STADT / 2000 === 13.5, 'je Seite 13½ Mil (Malbim 48:30)');
pruefe(
  M.STADT + 2 * M.MIGRASCH === M.TIEFE.stadt && M.STADT + 2 * M.MIGRASCH + 2 * M.BROTLAND === M.STREIFEN,
  'Stadt, freier Raum und Brotland füllen ihren Streifen: 5.000 × 25.000 (48:15–18)',
);
pruefe(M.TIEFE.kohanim + M.TIEFE.leviim + M.TIEFE.stadt === M.STREIFEN, 'die Hebe ist ein Quadrat von 25.000 (48:20)');
pruefe(
  M.HAUS.x === 0 && M.HAUS.y === M.NORDRAND.kohanim + M.TIEFE.kohanim / 2 && M.NORDRAND.kohanim < M.NORDRAND.leviim && M.NORDRAND.leviim < M.NORDRAND.stadt, // prettier-ignore
  'von Norden Kohanim, Leviim, Stadt; das Heiligtum in der Mitte der Kohanim (48:10)',
);
const TORFOLGE = { nord: 'Reuven Jehuda Levi', ost: 'Josef Binjamin Dan', sued: 'Schimon Jissachar Sevulun', west: 'Gad Ascher Naftali' }; // prettier-ignore
for (const [seite, namen] of Object.entries(TORFOLGE))
  pruefe(
    M.TORE.filter((t) => t.seite === seite).map((t) => t.name).join(' ') === namen, // prettier-ignore
    `drei Tore, Seite ${seite}: ${namen} (48:31–34)`,
  );

// ---------- Viertel ----------
for (const art of ['', 'y', 'xy']) {
  const p = P.bauart(art),
    n = `Viertel »${art || 'ohne Torstraße'}«: `,
    e = p.haeuser.map(P.ecken),
    weit = p.haeuser.map((h) => hypot(h.l, h.t) / 2);
  let eng = 0;
  for (let i = 0; i < e.length; i++)
    for (let j = i + 1; j < e.length; j++) {
      const [a, b] = [p.haeuser[i], p.haeuser[j]];
      if (hypot(a.x - b.x, a.y - b.y) < weit[i] + weit[j] && P.schneidet(a, b)) eng++;
    }
  const { b: sb, t: st } = P.SYNAGOGE,
    platz = Math.max(sb, st); // in gedrehten Vierteln steht sie quer zum Plan
  for (const [x, y] of p.synagogen)
    eng += p.haeuser.filter((h) => P.schneidet(h, { x, y, l: platz, t: platz, w: 0 })).length;
  pruefe(eng === 0, n + `${p.haeuser.length} Häuser, keines steht im anderen`);
  pruefe(
    e.flat().every(([x, y]) => max(abs(x), abs(y)) < P.FELD / 2),
    n + 'kein Haus ragt hinaus',
  );
  const frei = (achse) => (art.includes(achse) ? P.STRASSE.tor : P.STRASSE.achse) / 2;
  pruefe(e.flat().every(([x, y]) => abs(x) > frei('y') - 0.01 && abs(y) > frei('x') - 0.01), n + 'die Achsen bleiben frei'); // prettier-ignore
  pruefe(
    p.haeuser.every((h) => h.h < P.SYNAGOGE.h),
    n + 'die Synagoge ist höher als alle Häuser (Rambam Tefilla 11:2)',
  );
  pruefe(!p.bloecke.some((b) => /park|gruen|garten/.test(b.zone)), n + 'keine Gärten (Bawa Kamma 82b)');
}
pruefe(min(...Object.values(P.STRASSE)) >= P.OEFFENTLICH, 'jede Straße hat mindestens 16 Ellen (Bawa Batra 6:7)');

// ---------- Verkehr ----------
pruefe(Object.keys(V.FAHRZEUG).join() === 'bahn,bus,wagen,liefer,rad', 'Bahn, Bus, Wagen, Lieferwagen, Rad');
let [stoss, gezaehlt, abseits] = [0, 0, 0];
for (const [x, y] of [
  [0, 0],
  [1500, 1500],
  [0, 1500],
  [9000, 0],
])
  // prettier-ignore
  for (let t = 0; t < 200; t += 0.5) {
    const f = V.fahrende(t, x, y, 260).map((q) => ({ ...q, l: V.FAHRZEUG[q.art].l, t: V.FAHRZEUG[q.art].b }));
    gezaehlt += f.length;
    abseits += f.filter((q) => P.imHaus(q.x, q.y, 1)).length;
    for (let i = 0; i < f.length; i++)
      for (let j = i + 1; j < f.length; j++)
        if (hypot(f[i].x - f[j].x, f[i].y - f[j].y) < 80 && P.schneidet(f[i], f[j])) stoss++;
  }
pruefe(gezaehlt > 1000 && !stoss && !abseits, `${gezaehlt} Fahrten an vier Kreuzungen, kein Zusammenstoß, keine durch ein Haus`); // prettier-ignore

// ---------- Energie: dieselben Werte wie in der Blaupause ----------
const lies = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8'),
  regeln = lies('staedtebau/config.py'),
  blatt = lies('blaupause/blaupause.js'),
  wert = (text, name) => +text.match(new RegExp(`"?${name}"?: ([\\d.]+)`))[1],
  R = P.RICHTWERTE;
for (const [ich, quelle, name] of [
  ['strom', regeln, 'strom_kwh_je_ew_jahr'],
  ['ertrag', regeln, 'pv_kwh_je_kwp'],
  ['dachJeKwp', regeln, 'pv_m2_je_kwp'],
  ['dachNutzbar', regeln, 'dach_nutzbar'],
  ['haushalt', regeln, 'haushalt_personen'],
  ['wohnung', regeln, 'bgf_je_we_m2'],
  ['verkehr', blatt, 'verkehr_kwh_je_ew_jahr'],
  ['feldJeMwp', blatt, 'feld_ha_je_mwp'],
  ['speicher', blatt, 'speicher_stunden'],
])
  pruefe(R[ich] === wert(quelle, name), `Richtwert ${name} = ${R[ich]} wie in der Blaupause`);
const b = P.bilanz();
pruefe(abs(b.dachstrom + b.rest - b.bedarf) < 1e-9 && b.rest > 0, 'Dächer und Sonnenfelder decken den ganzen Bedarf');

// ---------- Land ----------
const FOLGE = 'Dan Ascher Naftali Menasche Efrajim Reuven Jehuda Hebe Binjamin Schimon Jissachar Sevulun Gad';
for (const art of ['raschi', 'mass']) {
  const a = L.anteile(art);
  pruefe(a.map((q) => (q.hebe ? 'Hebe' : q.name)).join(' ') === FOLGE, `Karte »${art}«: dreizehn Streifen (48:1–28)`);
  pruefe(a.every((q, i) => !i || abs(q.y0 - a[i - 1].y1) < 1e-6), `Karte »${art}«: ohne Lücke von Norden nach Süden`); // prettier-ignore
  const breit = (l) => l.map((q) => q.y1 - q.y0),
    gleich = (l) => max(...l) - min(...l) < 1e-6;
  pruefe(gleich(breit(a.slice(0, 7))) && gleich(breit(a.slice(8))), `Karte »${art}«: gleiche Anteile (47:14)`);
  if (art === 'mass') pruefe(a.filter((q) => !q.hebe).every((q) => abs(q.y1 - q.y0 - 72) < 1e-6), '75 Mil = 72 km je Streifen'); // prettier-ignore
}
pruefe(L.STAEDTE.length === 14, 'vierzehn Städte der Blaupause');
const uebersicht = JSON.parse(lies('blaupause/data/welt.json')).uebersicht;
pruefe(
  L.STAEDTE.every((s) => uebersicht[s.id] && hypot(...L.karte(uebersicht[s.id].lonlat).map((q, i) => q - [s.x, s.y][i])) < 0.1), // prettier-ignore
  'sie stehen, wo die Blaupause sie plant',
);

// ---------- Texte ----------
const punkte = [...BLICKE.flatMap((q) => [...q.punkte, ...Object.values(q.zusatz ?? {}).flat()]), ...FUSS.punkte, ...MAUER]; // prettier-ignore
pruefe(
  punkte.every(([s]) => STUFE[s]),
  'jeder Satz hat eine Stufe',
);
pruefe(punkte.every(([s, , q]) => q || s === 'vorgabe' || s === 'annahme'), 'was die Quellen sagen, nennt die Stelle'); // prettier-ignore
const ohne = [...punkte.map((q) => q[2]), ...VORGABEN.map((v) => v.quelle)].filter(Boolean).flatMap(zerlege).filter((z) => !z.adresse); // prettier-ignore
pruefe(!ohne.length, 'jede Stelle ist verlinkt ' + ohne.map((z) => z.text).join());
pruefe(VORGABEN.map((v) => v.id).join() === 'energie,antrieb,bauweise,land', 'vier Bauregeln');

// ---------- Ansicht ----------
if (process.env.NUR !== 'rechnen') {
  const require = createRequire(import.meta.url);
  let pw;
  try {
    pw = require('playwright');
  } catch {
    pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
  }
  const URL_NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/',
    browser = await pw.chromium.launch();
  const seite = async (n, width, height, orte) => {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + orte[0]);
    await p.waitForSelector('.kj[data-fertig]');
    const probe = (t) => p.evaluate(async (z) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.probe(z), t); // prettier-ignore
    const menue = async (knopf, text) => {
      await p.click(`.kj-leiste button:nth-child(${knopf})`);
      await p.locator('.ob-menue:not([hidden]) button', { hasText: text }).first().click();
    };
    const passt = () =>
      p.evaluate(() =>
        [...document.querySelectorAll('.kj-karte, .kj-leiste button, .kj-gang:not([hidden]) button')].every((e) => {
          const r = e.getBoundingClientRect();
          return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5;
        }),
      );
    for (const id of orte) {
      const o = BLICKE.find((q) => q.id === id);
      if (id !== orte[0]) await menue(2, o.name);
      const r = await probe(40);
      pruefe((await p.textContent('.kj-titel')) === o.name && r.dreiecke > 1000 && (await passt()), `${n}${o.name}: ${r.dreiecke} Dreiecke`); // prettier-ignore
    }
    return { p, probe, menue, passt };
  };
  await Promise.all([
    (async () => {
      const n = '1280 × 800: ',
        { p, probe, menue, passt } = await seite(n, 1280, 800, ['strasse', 'land']);
      await menue(2, 'Torstraße');
      const werktag = await probe(40);
      pruefe(werktag.fahrzeuge > 20 && werktag.menschen > 10, `${n}am Werktag fahren ${werktag.fahrzeuge}, zu Fuß ${werktag.menschen}`); // prettier-ignore
      await menue(3, 'Schabbat');
      await p.keyboard.press('Escape');
      const ruhe = await probe(40);
      pruefe(ruhe.fahrzeuge === 0 && ruhe.menschen > 10, `${n}am Schabbat fährt nichts, zu Fuß ${ruhe.menschen}`);
      await menue(3, 'Unsere Bauregeln');
      pruefe((await p.locator('.kj-regel').count()) === 4, n + 'Bauregeln zum Nachlesen');
      await p.click('.kj-blatt button');
      await menue(2, 'Zu Fuß durch die Stadt');
      const gang = await p.evaluate(async () => {
        const { imHaus } = await import('/src/kuenftig/plan.js'),
          { geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene;
        return [geher.x, geher.y, imHaus(geher.x, geher.y)];
      });
      pruefe(!gang[2] && (await passt()), n + 'zu Fuß beginnt auf freiem Platz');
      await p.keyboard.down('w');
      await p.waitForFunction(async (y) => Math.abs((await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher.y - y) > 2, gang[1]); // prettier-ignore
      await p.keyboard.up('w');
      pruefe(true, n + 'Gehen mit der Taste W');
      const uhr = () => p.evaluate(async () => (await import('/src/simulation/engine.js')).elapsed);
      const vorher = await uhr();
      await p.waitForTimeout(600);
      const steht = await uhr();
      await p.evaluate(async () => (await import('/src/oberflaechen/rahmen.js')).wechsle('klassisch'));
      pruefe(vorher === steht, n + 'das Mikdash ruht so lange');
      await p.waitForTimeout(600);
      pruefe((await uhr()) > steht, n + 'und läuft danach weiter');
      pruefe((await p.locator('.kj').count()) === 0 && (await p.isVisible('.layout')), n + 'zurück ohne Rückstände');
      await p.close();
    })(),
    (async () => {
      const { p, menue } = await seite('390 × 844: ', 390, 844, ['stadt', 'platz']);
      const auf = () => p.getAttribute('.kj-kopf', 'aria-expanded');
      pruefe((await auf()) === 'false', '390 × 844: das Textfeld ist zuerst klein');
      await p.click('.kj-kopf');
      pruefe((await auf()) === 'true' && (await p.locator('.kj-punkte li').count()) > 1, '390 × 844: es klappt auf');
      await menue(1, 'Betrachten');
      await p.waitForSelector('.bt-ort');
      pruefe((await p.locator('.kj').count()) === 0, '390 × 844: zurück zu »Betrachten«');
      await p.close();
    })(),
  ]);
  await browser.close();
}
console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nAlles in Ordnung');
process.exit(fehler.length ? 1 : 0);
