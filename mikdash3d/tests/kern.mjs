// Prüft den Kern: feste Schritte, Befehle, Ereignisse, Zufall. Läuft ohne Browser.
//   npm run test:kern
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { erzeugeWege } from '../src/kern/wege.js';
import { readdirSync, readFileSync } from 'node:fs';
import { GEHEN, LAUFEN, SCHRITT, erzeugeKern, pruefsumme, voran, winkel } from '../src/kern/kern.js';

let geprueft = 0,
  fehler = 0;
const pruefe = (name, ok, zusatz = '') => {
  geprueft++;
  if (ok) return;
  fehler++;
  console.log('FEHLT', name, zusatz === '' ? '' : '→ ' + JSON.stringify(zusatz));
};
const gleich = (name, ist, soll) => pruefe(name, JSON.stringify(ist) === JSON.stringify(soll), { ist, soll });

// 1. Reine Rechnung: kein Zugriff auf Seite, Uhr oder fremden Zufall; Einfuhren nur, was die Schnittstelle erlaubt
const ordner = new URL('../src/kern/', import.meta.url);
// dazu die beiden Dateien, aus denen Bild und Gelände dieselben Kammern bauen
const dateien = [
  ...readdirSync(ordner, { recursive: true }).filter((d) => d.endsWith('.js')),
  '../mikdash/kammern.js',
  '../mikdash/mikwen.js',
  '../mikdash/stoffe.js',
  // und die Fahrpläne samt dem, was sie mitbringen
  '../daten/fahrplan.js',
  '../daten/fahrplan-gaben.js',
  '../daten/fahrplan-regel.js',
];
for (const datei of dateien) {
  const text = readFileSync(new URL(datei, ordner), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
  const verboten = text.match(
    /\b(document|window|navigator|localStorage|performance|requestAnimationFrame|setTimeout|setInterval|Date|Math\.random)\b/g,
  );
  gleich(`${datei}: nichts vom Browser, keine Geräteuhr, kein fremder Zufall`, verboten, null);
  const fremd = [...text.matchAll(/from\s+'([^']+)'/g)]
    .map((m) => new URL(m[1], new URL(datei, ordner)).pathname.split('/src/')[1] ?? m[1])
    .filter(
      (p) =>
        !/^(kern|dienste)\/|^mikdash\/(masse|kedusha|tore|kammern|mikwen|stoffe)\.js$|^daten\/(quellenangabe|fahrplan(-gaben|-regel)?|tamid|mikwen)\.js$/.test(
          p,
        ),
    );
  gleich(`${datei}: nur erlaubte Einfuhren`, fremd, []);
}

// 2. Gehen: Tempo, Blick, Anhalten
{
  const k = erzeugeKern({ figuren: [{ id: 'a', x: 0, y: 0 }] }),
    a = () => k.zustand.figuren.a;
  k.befehl({ wer: 'a', art: 'gehe', vx: GEHEN, vy: 0 });
  k.laufe(5);
  pruefe('fünf Sekunden Gehen nach Osten', Math.abs(a().x - 5 * GEHEN) < 0.4 && a().y === 0, a());
  pruefe('blickt nach Osten', Math.abs(a().d - Math.PI / 2) < 0.01, a().d);
  k.befehl({ wer: 'a', art: 'halt' });
  k.laufe(1);
  const x = a().x;
  k.laufe(3);
  gleich('bleibt stehen', [a().x, a().vx], [x, 0]);
  k.befehl({ wer: 'a', art: 'gehe', vx: 1000, vy: 1000 });
  k.laufe(2);
  const y0 = a().y;
  k.laufe(1);
  pruefe('niemand wird schneller als erlaubt', a().y - y0 <= LAUFEN / Math.SQRT2 + 0.01, a().y - y0);
  k.befehl({ wer: 'a', art: 'gehe', vx: 0, vy: -1, d: 1 });
  k.schritt();
  pruefe('wer geführt wird, schaut sofort, wohin er will', Math.abs(a().d - 1) < 0.001, a().d);
  k.befehl({ wer: 'a', art: 'halt' });
  k.befehl({ wer: 'a', art: 'schau', d: -3 });
  k.laufe(2);
  pruefe('dreht sich im Stehen auf dem kürzeren Weg', Math.abs(winkel(a().d + 3)) < 0.001, a().d);
}

// 3. Ziele, Ereignisse, Handlungen
{
  const k = erzeugeKern({ figuren: [{ id: 'a', x: 0, y: 0 }], zeit: 100 });
  k.befehl({ wer: 'a', art: 'geheZu', ziel: [3, 4] });
  let e = k.laufe(6);
  gleich(
    'kommt an und meldet es einmal',
    e.map((x) => x.art),
    ['angekommen'],
  );
  const a = k.zustand.figuren.a;
  pruefe('steht am Ziel', Math.hypot(a.x - 3, a.y - 4) < 0.35, a);
  pruefe('Zeit läuft in festen Schritten weiter', Math.abs(k.zustand.zeit - 106) < 1e-9, k.zustand.zeit);
  k.befehl({ wer: 'a', art: 'tue', was: 'verneigen', dauer: 2 });
  k.befehl({ wer: 'a', art: 'gehe', vx: 1, vy: 0 });
  const x = a.x;
  e = k.laufe(1.9);
  gleich(
    'Handlung beginnt, die Figur bleibt dabei stehen',
    [e.map((q) => q.art + ' ' + q.was), a.x],
    [['beginnt verneigen'], x],
  );
  e = k.laufe(0.2);
  gleich(
    'Handlung ist nach ihrer Dauer fertig',
    e.map((q) => q.art + ' ' + q.was),
    ['fertig verneigen'],
  );
  k.befehl({ wer: 'a', art: 'tue', was: 'wachen' });
  gleich(
    'ohne Dauer bleibt sie dabei',
    k.laufe(100).map((q) => q.art),
    ['beginnt'],
  );
  k.befehl({ wer: 'a', art: 'lass' });
  gleich(
    'bis sie es lässt',
    k.schritt().map((q) => q.art),
    ['abgebrochen'],
  );
}

// 4. Ungültiges wird gemeldet und verändert nichts
{
  const k = erzeugeKern({ figuren: [{ id: 'a', x: 1, y: 2 }] }),
    vorher = JSON.stringify(k.zustand.figuren);
  const schlecht = [
    null,
    {},
    { art: 'fliege', wer: 'a' },
    { art: 'toString', wer: 'a' },
    { art: 'gehe', wer: 'b', vx: 1, vy: 0 },
    { art: 'gehe', wer: 'toString', vx: 1, vy: 0 },
    { art: 'gehe', wer: 'a', vx: NaN, vy: 0 },
    { art: 'gehe', wer: 'a', vx: Infinity, vy: 0 },
    { art: 'gehe', wer: 'a', vx: '1', vy: 0 },
    { art: 'geheZu', wer: 'a', ziel: [1] },
    { art: 'geheZu', wer: 'a', ziel: [1, 2], tempo: -1 },
    { art: 'tue', wer: 'a' },
    { art: 'dazu', figur: { id: 'a', x: 0, y: 0 } },
    { art: 'dazu', figur: { id: '__proto__', x: 0, y: 0 } },
    { art: 'dazu', figur: { id: 'c', x: 'hier', y: 0 } },
  ];
  for (const b of schlecht) k.befehl(b);
  const e = k.schritt();
  gleich(
    'jeder schlechte Befehl wird abgelehnt',
    e.filter((x) => x.art === 'abgelehnt' && x.grund).length,
    schlecht.length,
  );
  gleich('und verändert nichts', JSON.stringify(k.zustand.figuren), vorher);
  k.befehl({ art: 'dazu', figur: { id: 'c', x: 5, y: 5 } });
  k.befehl({ art: 'uebernimm', wer: 'c', durch: 'spieler' });
  k.schritt();
  gleich('Spieler übernimmt eine Figur', k.zustand.figuren.c.steuert, 'spieler');
  k.befehl({ art: 'fort', wer: 'c' });
  k.schritt();
  gleich('Figur geht fort', Object.keys(k.zustand.figuren), ['a']);
}

// 5. Mauern und Wege: ein Zaun bei x = 5 mit einer Lücke bei y = 20
const ZAUN = {
  boden: () => 0,
  bewege(p, dx, dy) {
    let x = p.x + dx;
    const y = p.y + dy,
      offen = Math.abs(p.y - 20) < 2,
      zu = !offen && p.x < 5 !== x < 5;
    if (zu) x = p.x;
    return { x, y, z: 0, an: zu ? { was: 'Zaun' } : null };
  },
};
const UMWEG = { weg: (a, b) => (a[0] < 5 === b[0] < 5 ? [a, b] : [a, [4, 20], [6, 20], b]) };
{
  const k = erzeugeKern({ gelaende: ZAUN, wege: UMWEG, figuren: [{ id: 'a', x: 0, y: 0 }] });
  k.befehl({ wer: 'a', art: 'geheZu', ziel: [10, 0] });
  gleich(
    'geht durch die Lücke ans Ziel',
    k.laufe(25).map((e) => e.art),
    ['angekommen'],
  );
  const stur = erzeugeKern({ gelaende: ZAUN, figuren: [{ id: 'a', x: 0, y: 0 }] });
  stur.befehl({ wer: 'a', art: 'geheZu', ziel: [10, 0] });
  gleich(
    'ohne Weg läuft sie nicht ewig gegen die Mauer, sondern meldet es',
    stur.laufe(30).map((e) => e.art),
    ['haengt'],
  );
  stur.befehl({ wer: 'a', art: 'gehe', vx: 2, vy: 0 });
  stur.laufe(2);
  gleich('an der Mauer ist das Tempo null', stur.zustand.figuren.a.vx, 0);
  const keiner = erzeugeKern({ wege: { weg: () => null }, figuren: [{ id: 'a', x: 0, y: 0 }] });
  keiner.befehl({ wer: 'a', art: 'geheZu', ziel: [10, 0] });
  gleich('kein Weg wird gemeldet', keiner.schritt()[0]?.art, 'keinWeg');
}

// 6. Wiederholbar: gleiche Befehle, gleiche Prüfsumme nach jedem Schritt; auch nach Speichern und Laden
{
  const wuerfel = (k) => {
    if (k.zustand.nr % 40 === 0)
      for (const id of Object.keys(k.zustand.figuren).sort())
        if (k.zufall() < 0.3) k.befehl({ wer: id, art: 'geheZu', ziel: [k.zufall() * 40 - 20, k.zufall() * 40] });
        else if (k.zufall() < 0.3) k.befehl({ wer: id, art: 'tue', was: 'schauen', dauer: 1 + k.zufall() });
        else k.befehl({ wer: id, art: 'gehe', vx: k.zufall() * 4 - 2, vy: k.zufall() * 4 - 2 });
  };
  const neu = (startwert, umgekehrt) => {
    const figuren = Array.from({ length: 30 }, (_, i) => ({ id: 'f' + i, x: -10 + (i % 6) * 2, y: i }));
    return erzeugeKern({
      gelaende: ZAUN,
      wege: UMWEG,
      startwert,
      regeln: [wuerfel],
      figuren: umgekehrt ? figuren.reverse() : figuren,
    });
  };
  const a = neu(7),
    b = neu(7, true),
    c = neu(8);
  let ab = 0,
    anders = false,
    geladen = null;
  for (let i = 1; i <= 2400; i++) {
    const ea = JSON.stringify(a.schritt()),
      eb = JSON.stringify(b.schritt());
    c.schritt();
    if (pruefsumme(a.zustand) !== pruefsumme(b.zustand) || ea !== eb) ab ||= i;
    if (pruefsumme(a.zustand) !== pruefsumme(c.zustand)) anders = true;
    if (i % 40 === 13) {
      // so wie es über ein Netz ginge: als Text
      geladen = neu(99);
      geladen.lade(JSON.parse(JSON.stringify(a.zustand)));
    } else if (geladen) {
      geladen.schritt();
      if (pruefsumme(geladen.zustand) !== pruefsumme(a.zustand)) ab ||= i;
    }
  }
  gleich('zwei Minuten, 30 Figuren: nach jedem Schritt gleich, auch geladen und in anderer Reihenfolge', ab, 0);
  pruefe('anderer Startwert, anderer Verlauf', anders);
  pruefe('jede Zahl im Zustand ist endlich', !/null,"y"|NaN/.test(JSON.stringify(a.zustand)));
  let falsch = null;
  try {
    a.lade({ fassung: 99 });
  } catch (e) {
    falsch = e.message;
  }
  pruefe('fremde Fassung wird nicht geladen', /Fassung/.test(falsch ?? ''), falsch);
}

// Tore: offen und zu sind Teil des Zustands
{
  const FREI = { boden: () => 0, bewege: (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy, z: 0, an: null }) },
    k = erzeugeKern({ gelaende: (tore) => (tore === 'offen' ? FREI : ZAUN), figuren: [{ id: 'a', x: 4, y: 0 }] });
  k.befehl({ art: 'tore', stand: 'zu' });
  k.befehl({ art: 'tore', stand: 'halb' });
  k.befehl({ wer: 'a', art: 'gehe', vx: 3, vy: 0 });
  gleich(
    'Tore gehen zu, Unsinn wird abgelehnt',
    k.laufe(2).map((e) => e.art),
    ['tore', 'abgelehnt'],
  );
  pruefe('geschlossen: kein Durchkommen', k.zustand.figuren.a.x < 5, k.zustand.figuren.a.x);
  const zu = JSON.parse(JSON.stringify(k.zustand));
  k.befehl({ art: 'tore', stand: 'offen' });
  k.laufe(2);
  pruefe('geöffnet: hindurch', k.zustand.figuren.a.x > 7, k.zustand.figuren.a.x);
  k.lade(zu);
  k.laufe(2);
  pruefe('geladen gilt wieder »zu«', k.zustand.figuren.a.x < 5 && k.zustand.tore === 'zu', k.zustand.figuren.a.x);
}

// Der Bau ändert sich, etwa für die Leuchter an Sukkot, in dem Bild, in dem jemand tippt: Der Befehl gilt trotzdem.
{
  const FREI = { boden: () => 0, bewege: (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy, z: 0, an: null }) };
  let bau = ZAUN;
  const k = erzeugeKern({ gelaende: () => bau, figuren: [{ id: 'a', x: 4, y: 0 }] });
  k.schritt();
  k.befehl({ wer: 'a', art: 'gehe', vx: 3, vy: 0 });
  bau = FREI;
  k.baueUm();
  k.laufe(2);
  pruefe('Umbau: der Befehl bleibt, das neue Gelände gilt', k.zustand.figuren.a.x > 7, k.zustand.figuren.a.x);
}

// Mit dem wirklichen Gelände: zwei Gruppen im Gegenverkehr durch ein Tor, Wege und Ausweichen aus wege.js
{
  const G = erzeugeGelaende(),
    W = erzeugeWege(G),
    figuren = Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, x: i < 5 ? 345 : 318, y: 63 + (i % 5) * 2.2 })),
    k = erzeugeKern({ gelaende: G, wege: W, figuren });
  figuren.forEach((f, i) => k.befehl({ wer: f.id, art: 'geheZu', ziel: [i < 5 ? 318 : 345, 63 + (i % 5) * 2.2] }));
  let eng = Infinity,
    drin = 0,
    da = 0;
  for (let n = 0; n < 40 / SCHRITT && da < 10; n++) {
    da += k.schritt().filter((e) => e.art === 'angekommen').length;
    const alle = Object.values(k.zustand.figuren);
    alle.forEach((a, i) => {
      if (G.stoesst(a.x, a.y, a.z, { r: 0.55 })) drin++;
      for (const b of alle.slice(i + 1)) eng = Math.min(eng, Math.hypot(a.x - b.x, a.y - b.y));
    });
  }
  pruefe('Gegenverkehr im Osttor der Ezrat Naschim: alle kommen an', da === 10, da);
  pruefe('niemand geht durch einen anderen (Schultern knapp eine Elle breit)', eng > 0.95, eng);
  pruefe('niemand steht in einer Mauer', drin === 0, drin);
}

// 7. Zufall ist gleichmäßig verteilt; die Darstellung kann mit derselben Rechnung vorausgehen
{
  const k = erzeugeKern({ startwert: 3, figuren: [{ id: 'a', x: 0, y: 0 }] });
  let s = 0;
  const faecher = Array(10).fill(0);
  for (let i = 0; i < 20000; i++) {
    const v = k.zufall();
    s += v;
    faecher[Math.floor(v * 10)]++;
  }
  pruefe('Zufall gleichmäßig', Math.abs(s / 20000 - 0.5) < 0.01 && Math.min(...faecher) > 1800, faecher);
  k.befehl({ wer: 'a', art: 'gehe', vx: 3, vy: 1 });
  k.laufe(1);
  const f = k.zustand.figuren.a,
    vor = voran(ZAUN, f, [3, 1], SCHRITT);
  k.schritt();
  pruefe('Vorausschau trifft den nächsten Schritt', Math.hypot(vor.x - f.x, vor.y - f.y) < 0.002, [vor, f]);
}

// 8. Schnell genug: 300 Figuren dürfen nur einen Bruchteil der Zeit kosten
{
  const k = erzeugeKern({ figuren: Array.from({ length: 300 }, (_, i) => ({ id: 'f' + i, x: i % 20, y: i / 20 })) });
  for (let i = 0; i < 300; i++) k.befehl({ wer: 'f' + i, art: 'gehe', vx: (i % 5) - 2, vy: 1 });
  k.laufe(5);
  const t = performance.now();
  k.laufe(20);
  const ms = (performance.now() - t) / 400;
  console.log(`      300 Figuren: ${ms.toFixed(2)} ms je Schritt`);
  {
    const grenze = process.env.CI ? 10 : 5; // die Rechner von GitHub schwanken bis ums Doppelte
    pruefe(`ein Schritt mit 300 Figuren unter ${grenze} ms`, ms < grenze, ms);
  }
}

console.log(`Kern: ${geprueft} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
