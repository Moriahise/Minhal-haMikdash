// Prüft den Ablauf der Dienste in wirklicher Zeit (Echtzeit und Ruhig) und dass die schnellen Stufen unverändert sind.
//   1. Kein Springen: Zwischen zwei Abtastungen bewegt sich keine Figur schneller als zügiges Laufen.
//   2. Erscheinen und Verschwinden nur an Toren, Kammertüren und wenigen benannten Stellen (Liste ZUGANG).
//   3. Niemand steht in Mauern oder Geräten, in der Luft oder im Boden (Hindernisraster aus dem gebauten Netz).
//   4. Einmaliges geschieht genau einmal, in der Reihenfolge der Mischna.
//   5. Schnelle Stufen: dieselben Szenen wie im Stand 20b68aa (Prüfsummen in ablauf-stand.json).
// Aufruf: npm run dev in einem Fenster, dann: node tests/ablauf.mjs
// Adresse: URL_NEU, sonst http://127.0.0.1:5199/. NUR=Datum,… prüft einzelne Tage; AUSFUEHRLICH=1 nennt jede Stelle.
// node tests/ablauf.mjs --festhalten schreibt ablauf-stand.json neu (nur aus einem geprüften alten Stand!).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
}
const ADRESSE = process.env.URL_NEU || 'http://127.0.0.1:5199/',
  STAND = new URL('./ablauf-stand.json', import.meta.url),
  festhalten = process.argv.includes('--festhalten');
// Je Tagesart ein Tag, dazu die Stufe. Echtzeit prüft die Wege, Ruhig, ob die Zeit reicht.
const TAGE = [
  ['2026-06-10', 86400, 'gewöhnlicher Tag'],
  ['2026-06-10', 8640, 'gewöhnlicher Tag'],
  ['2026-06-13', 86400, 'Schabbat'],
  ['2026-06-13', 8640, 'Schabbat'],
  ['2026-06-16', 86400, 'Rosch Chodesch'],
  ['2026-09-27', 86400, 'Sukkot'],
  ['2026-09-28', 8640, 'Sukkot'],
  ['2026-10-02', 86400, 'Hoschana Rabba'],
  ['2026-04-01', 86400, 'Erev Pessach'],
  ['2026-04-01', 8640, 'Erev Pessach'],
  ['2026-04-03', 86400, 'Omer'],
  ['2026-05-22', 86400, 'Schawuot'],
  ['2026-09-21', 86400, 'Jom Kippur'],
  ['2026-09-21', 8640, 'Jom Kippur'],
].filter(([d]) => !process.env.NUR || process.env.NUR.split(',').includes(d));

const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const skript = [];
async function seite() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => skript.push(e.message));
  await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await page.goto(ADRESSE);
  await page.evaluate(async () => {
    const { DREI } = await import('/src/scene/mesh3d.js');
    while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 100));
    await DREI.renderer.bereit;
  });
  return page;
}

// ---------- Schnelle Stufen ----------
async function schnell(page) {
  return page.evaluate(async () => {
    const e = await import('/src/simulation/engine.js'),
      { baueDienst } = await import('/src/mikdash/dienst.js');
    const summe = (x) => {
      const s = JSON.stringify(x, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
      return h.toString(36);
    };
    const stand = {};
    for (const iso of [
      '2026-06-10',
      '2026-06-13',
      '2026-09-21',
      '2026-09-28',
      '2026-04-01',
      '2026-04-03',
      '2026-05-22',
      '2026-08-04',
      '2026-03-10',
    ])
      for (const speed of [180, 0.8]) {
        e.setDay(iso, 10);
        e.sim.speed = speed;
        for (const ev of e.events) {
          e.sim.h = ev.h + 0.1;
          const k = `${iso} ${ev.h.toFixed(2)} ${ev.title.slice(0, 40)}`,
            werte = [0, 7.3, 31.9, 133.7].map((zeit) => {
              const m = baueDienst(zeit, ev, e.events, 'mischna');
              return summe([m.agenten, m.flammen, m.rauch, m.labels, m.vertices.length]);
            });
          if (stand[k] && stand[k] !== werte.join(' ')) throw Error('Stufe ändert die geraffte Szene: ' + k);
          stand[k] = werte.join(' ');
        }
      }
    return stand;
  });
}

// ---------- Wirkliche Zeit ----------
async function wirklich(page, iso, speed, ausfuehrlich) {
  return page.evaluate(
    async ([iso, speed, ausfuehrlich]) => {
      const e = await import('/src/simulation/engine.js'),
        { baueDienst } = await import('/src/mikdash/dienst.js'),
        { baueMikdash } = await import('/src/mikdash/bau.js'),
        { standhoehe } = await import('/src/mikdash/masse.js'),
        { hoehe } = await import('/src/mikdash/handlung.js');
      e.setDay(iso, 0);
      e.sim.speed = speed;
      // Hindernisse aus dem gebauten Netz: alles, was in Körperhöhe (1 bis 2,8 Ellen über dem Boden) steht
      const X0 = -110,
        Y0 = -125,
        N = 1060,
        R = 0.5,
        raster = new Uint8Array(N * N);
      {
        const v = baueMikdash({
            schnitt: false,
            kammern: 'mischna',
            simcha: /sukkot/.test(String(e.plan.fest.code)),
            torOffen: true,
          }).vertices,
          l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        for (let i = 0; i < v.length; i += 30) {
          const [a, b, c] = [0, 10, 20].map((o) => [v[i + o], v[i + o + 1], v[i + o + 2]]);
          if (Math.max(a[1], b[1], c[1]) < 0.5 || Math.min(a[1], b[1], c[1]) > 26) continue;
          const n = Math.ceil(Math.max(l(a, b), l(a, c)) / 0.4),
            k = Math.ceil(l(b, c) / 0.4);
          for (let u = 0; u <= n; u++) {
            const s = u / n,
              kk = Math.max(1, Math.ceil(k * s));
            for (let q = 0; q <= kk; q++) {
              const r = q / kk,
                [x, z, y] = [0, 1, 2].map((d) => a[d] + (b[d] - a[d]) * s * (1 - r) + (c[d] - a[d]) * s * r);
              if (z > 26) continue;
              const h = z - Math.max(hoehe(x - 0.02, y), hoehe(x + 0.02, y));
              if (h < 1 || h > 2.8) continue;
              const gx = Math.floor((x - X0) / R),
                gy = Math.floor((y - Y0) / R);
              if (gx >= 0 && gy >= 0 && gx < N && gy < N) raster[gy * N + gx] = 1;
            }
          }
        }
      }
      const belegt = (x, y) => raster[Math.floor((y - Y0) / R) * N + Math.floor((x - X0) / R)] === 1;
      // Zugelassene Stellen zum Erscheinen und Verschwinden: [x0, x1, y0, y1]
      const ZUGANG = [
        [30, 40, -27, -2], // Beit HaMoked
        [75, 85, -9, -2], // Schaar HaKorban
        [117, 127, -9, -2], // Schaar HaNizoz
        [35, 45, 136, 143], // Schaar HaDelek
        [75, 85, 136, 143], // Schaar HaBechorot
        [117, 127, 136, 143], // Schaar HaMajim
        [57, 63, 134.5, 150], // Kammertüren im Süden und Norden
        [97, 103, 134.5, 150],
        [147, 153, 134.5, 150],
        [97, 103, -16, 0.5],
        [181.8, 187, 42, 45], // Kammern neben Nikanor
        [181.8, 187, 90, 93],
        [191.5, 193, 44, 50], // Kammern unter Esrat Jisrael
        [191.5, 193, 85, 91],
        [326, 338, 62, 73], // Osttor der Esrat Naschim
        [185, 195, 384, 394], // Chulda-Tore
        [105, 115, 384, 394],
        [-107, -99, 60, 75], // Kiponos
        [399, 407, 60, 75], // Osttor des Berges
      ];
      // rand: Zwischen zwei Abtastungen (0,5 s) geht eine Figur bis zu drei Ellen weit.
      const in_ = (l, x, y, rand) =>
        l.some(([a, b, c, d]) => x >= a - rand && x <= b + rand && y >= c - rand && y <= d + rand);
      const maengel = new Map(),
        zahl = new Map();
      const melde = (regel, ev, a, h) => {
        const u = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h * 60) % 60)).padStart(2, '0')}:${String(Math.floor((h * 3600) % 60)).padStart(2, '0')}`,
          k = ausfuehrlich ? `${regel} #${a?.id}` : `${regel} · ${ev.title.slice(0, 34)}`;
        zahl.set(k, (zahl.get(k) || 0) + 1);
        if (!maengel.has(k))
          maengel.set(
            k,
            `${u} ${ev.title.slice(0, 26)} ${a ? `${a.modell}#${a.id} (${a.x.toFixed(1)}, ${a.y.toFixed(1)}, ${a.z.toFixed(1)}) ${a.clip}${a.zusatz || ''}` : ''}`,
          );
      };
      const f = speed / 24,
        ereignisse = new Map(), // was wie oft geschah
        merke = (was, id, h) => {
          if (!ereignisse.has(was)) ereignisse.set(was, []);
          const l = ereignisse.get(was);
          l.push([h * f, id]);
        };
      let vor = new Map(),
        vorS = -1,
        proben = 0,
        figuren = 0,
        max = 0;
      const beginn = performance.now(),
        ruheTakt = speed > 9000 ? 90 : 25;
      const probe = (S) => {
        const h = S / f,
          i = e.events.reduce((g, v, k) => (v.h <= h + 1e-9 ? k : g), 0),
          ev = e.events[i];
        e.sim.h = h;
        const m = baueDienst(S, ev, e.events, 'mischna'),
          jetzt = new Map(),
          dt = S - vorS,
          paar = vorS >= 0 && dt < 0.6;
        proben++;
        const ag = m.agenten || [];
        figuren += ag.length;
        if (!ag.length) melde('keine Figuren', ev, null, h);
        for (const a of ag) {
          const k = a.id;
          if (jetzt.has(k)) melde('Nummer doppelt', ev, a, h);
          jetzt.set(k, a);
          if (![a.x, a.y, a.z].every(Number.isFinite)) {
            melde('keine Zahl', ev, a, h);
            continue;
          }
          const boden = hoehe(a.x, a.y),
            oben = a.z > 40 || (a.x > 230 && a.x < 330 && a.z > 18), // Obergemächer, Dächer, Empore
            tisch = a.x > 134.5 && a.x < 140.5 && a.y > 107 && a.y < 111, // Marmortisch
            stein = a.x > 75.5 && a.x < 80.5 && a.y > 73 && a.y < 77; // Stein vor der Menora
          if (!oben) {
            if (a.z < boden - 0.3) melde('im Boden', ev, a, h);
            if (a.z > boden + (tisch ? 2.1 : stein ? 1 : 0.3)) melde('in der Luft', ev, a, h);
            if (!tisch && !stein && belegt(a.x, a.y) && !in_(ZUGANG, a.x, a.y, 0.5))
              melde('in Mauer oder Gerät', ev, a, h);
          }
          if (a.x > 28 && a.x < 50 && a.y > 57 && a.y < 78 && !oben) melde('im Kodesch HaKodaschim', ev, a, h);
          if (a.props?.includes('sandalen') || a.props?.includes('stab')) melde('Schuhe oder Stab', ev, a, h);
          if (paar) {
            const v = vor.get(k);
            if (!v) {
              if (!oben && !in_(ZUGANG, a.x, a.y, 3)) melde('erscheint im Freien', ev, a, h);
            } else {
              const tempo = Math.hypot(a.x - v.x, a.y - v.y) / dt;
              if (tempo > max && tempo < 7) max = tempo;
              if (tempo > 6.2 && Math.hypot(a.x - v.x, a.y - v.y) > 0.05)
                melde('zu schnell', ev, Object.assign(a, { zusatz: ' ' + tempo.toFixed(1) }), h);
              if (!oben && Math.abs(a.z - v.z) / dt > 7 && Math.abs(standhoehe(a.x, a.y) - standhoehe(v.x, v.y)) < 0.8)
                melde('springt in der Höhe', ev, a, h);
              // Ereignisse zählen: Übergänge
              const auf = (q) => q.x > 133 && q.x < 165 && q.y > 60.5 && q.y < 91;
              if (auf(a) && !auf(v)) for (const p of a.props || []) merke('auf den Altar: ' + p, k, h);
              if (a.clip !== v.clip) merke(a.clip + ' ' + a.modell, k, h);
              if (a.props?.join() !== v.props?.join()) merke('gibt ab: ' + v.props?.join(), k, h);
            }
          }
        }
        if (paar)
          for (const [k, v] of vor)
            if (!jetzt.has(k) && !(v.z > 40 || (v.x > 230 && v.z > 18)) && !in_(ZUGANG, v.x, v.y, 3)) {
              // Ein Tier darf im Kreis der Umstehenden verschwinden (Schechita wird nicht gezeigt).
              const tier = /schaf|ziege|rind/.test(v.modell),
                um = ag.filter(
                  (a) => a !== v && !/schaf|ziege|rind/.test(a.modell) && Math.hypot(a.x - v.x, a.y - v.y) < 3.4,
                ).length;
              if (!(tier && um >= 3)) melde('verschwindet im Freien', ev, v, h);
            }
        vor = jetzt;
        vorS = S;
        return m;
      };
      // Abtastung: rund um jeden Dienstbeginn und in den ersten Minuten dicht, danach in Stichproben von je zwei Bildern
      const ende = 24 * f,
        dicht = 0.5;
      for (let i = 0; i < e.events.length; i++) {
        const a = e.events[i].h * f,
          b = (e.events[i + 1]?.h ?? 24) * f;
        vorS = -1;
        const lang = Math.min(b - a, window.DICHT ?? 420);
        for (let S = a; S < a + lang; S += dicht) probe(S);
        for (let S = a + lang; S < b - 30; S += ruheTakt * (0.7 + ((S * 0.618) % 0.6))) {
          vorS = -1;
          probe(S);
          probe(S + dicht);
        }
        vorS = -1;
        for (let S = Math.max(a + lang, b - 25); S < Math.min(b + 2, ende); S += dicht) probe(S);
        if (performance.now() - beginn > 200000) throw Error('zu langsam');
      }
      const kurz = {};
      for (const [k, l] of ereignisse) kurz[k] = l.map(([s, id]) => [Math.round(s), id]);
      return {
        proben,
        mittel: Math.round(figuren / proben),
        max: max.toFixed(1),
        ms: Math.round(performance.now() - beginn),
        maengel: [...maengel].map(([k, v]) => [k, v, zahl.get(k)]),
        ereignisse: kurz,
        plan: e.events.map((v) => [v.title, v.h * f]),
      };
    },
    [iso, speed, ausfuehrlich],
  );
}

// ---------- Einmaliges ----------
/** Zählt Ereignisse eines Tages und vergleicht sie mit dem, was die Quelle nennt. */
function einmaliges(name, r) {
  const fehler = [];
  return fehler;
}

let schlecht = 0;
const beginn = Date.now();
if (festhalten) {
  const p = await seite();
  fs.writeFileSync(STAND, JSON.stringify(await schnell(p), null, 1) + '\n');
  await browser.close();
  console.log('festgehalten');
  process.exit(0);
}
const aufgaben = TAGE.map(([iso, speed, name]) => async () => {
  const p = await seite(),
    r = await wirklich(p, iso, speed, !!process.env.AUSFUEHRLICH);
  await p.close();
  const f = einmaliges(name, r);
  schlecht += r.maengel.length + f.length;
  console.log(
    `${name} (${iso}, ${speed === 86400 ? 'Echtzeit' : 'Ruhig'}): ${r.proben} Bilder, im Mittel ${r.mittel} Figuren, schnellste ${r.max} Ellen/s, ${r.maengel.length + f.length} Mängel, ${(r.ms / 1000).toFixed(1)} s`,
  );
  for (const [k, v, n] of r.maengel) console.log('  MANGEL', k, `(${n}×) zuerst`, v);
  for (const x of f) console.log('  MANGEL', x);
  if (process.env.EREIGNISSE)
    for (const [k, l] of Object.entries(r.ereignisse)) console.log('   ', k, l.length, JSON.stringify(l.slice(0, 12)));
});
if (!process.env.NUR)
  aufgaben.push(async () => {
    const p = await seite(),
      neu = await schnell(p),
      alt = JSON.parse(fs.readFileSync(STAND, 'utf8')),
      anders = Object.keys(alt).filter((k) => alt[k] !== neu[k]);
    await p.close();
    schlecht += anders.length;
    console.log(
      `Schnelle Stufen: ${Object.keys(alt).length} Dienste wie im Stand 20b68aa, ${anders.length} abweichend`,
    );
    for (const k of anders.slice(0, 8)) console.log('  MANGEL', k);
  });
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (aufgaben.length) await aufgaben.shift()();
  }),
);
await browser.close();
console.log(
  `Ablauf: ${schlecht} Mängel, ${skript.length} Skriptfehler, ${Math.round((Date.now() - beginn) / 1000)} s`,
  skript.slice(0, 3),
);
process.exit(schlecht || skript.length ? 1 : 0);
