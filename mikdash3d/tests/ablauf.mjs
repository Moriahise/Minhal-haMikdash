// Prüft den Ablauf der Dienste in wirklicher Zeit (Echtzeit und Ruhig) und dass die schnellen Stufen unverändert sind.
//   1. Kein Springen: Zwischen zwei Abtastungen bewegt sich keine Figur schneller als zügiges Laufen.
//   2. Erscheinen und Verschwinden nur an Toren, Kammertüren und wenigen benannten Stellen (Liste ZUGANG).
//   3. Niemand steht in Mauern oder Geräten, in der Luft oder im Boden (Hindernisraster aus dem gebauten Netz).
//      und niemand geht durch ein geschlossenes Tor (Zeiten: torzeiten.js).
//   4. Einmaliges geschieht genau einmal, in der Reihenfolge der Mischna.
//   5. Schnelle Stufen: dieselben Szenen wie festgehalten (20b68aa mit den Berichtigungen aus Paket 1.10
//      und den Posten und Fackeln der Nachtwache aus Etappe 3, der Schechita und dem Blut aus Paket 5.3, dem Zweiten
//      am Parbar aus Paket 6.5; ablauf-stand.json).
//   6. Ansicht: Wer an der Uhr stellt, sieht sofort den richtigen Dienst; im Zeitraffer bleibt jede Szene acht Sekunden.
// Aufruf: npm run dev in einem Fenster, dann: node tests/ablauf.mjs
// Adresse: URL_NEU, sonst http://127.0.0.1:5199/. NUR=Datum,… prüft einzelne Tage in beiden Stufen, NUR=stufen nur Punkt 5 und 6; AUSFUEHRLICH=1 nennt jede Stelle.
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
const ADRESSE = process.env.URL_NEU || 'http://127.0.0.1:5199/?ansicht=klassisch',
  STAND = new URL('./ablauf-stand.json', import.meta.url),
  festhalten = process.argv.includes('--festhalten');
// Je Tagesart ein Tag, dazu die Stufe. Ruhig prüft alle Handlungen und ob die Zeit reicht, Echtzeit die langen Pausen.
// Die Wege sind in beiden Stufen gleich; ALLES=1 prüft jede Tagesart auch in Echtzeit (rund drei Minuten).
const ARTEN = [
    ['2026-06-10', 'gewöhnlicher Tag', true],
    ['2026-06-13', 'Schabbat'],
    ['2026-06-16', 'Rosch Chodesch'],
    ['2026-04-18', 'Rosch Chodesch am Schabbat'],
    ['2026-09-25', 'Erev Sukkot, das goldene Fass'],
    ['2025-10-07', 'Sukkot, erster Tag am Werktag'],
    ['2026-09-27', 'Sukkot, zweiter Tag'],
    ['2026-09-28', 'Sukkot'],
    ['2026-10-02', 'Hoschana Rabba'],
    ['2026-04-01', 'Erev Pessach'],
    ['2025-04-12', 'Erev Pessach am Schabbat'],
    ['2026-04-02', 'Pessach, Schnitt des Omer'],
    ['2026-04-03', 'Omer'],
    ['2026-04-04', 'Schabbat an Pessach'],
    ['2026-05-01', 'Pessach Scheni'],
    ['2026-05-21', 'Backen der zwei Brote'],
    ['2026-05-22', 'Schawuot'],
    ['2026-05-24', 'Bikkurim'],
    ['2028-09-21', 'Rosch HaSchana', true],
    ['2026-09-12', 'Rosch HaSchana am Schabbat'],
    ['2026-09-21', 'Jom Kippur', true],
    ['2026-03-04', 'Schekalim'],
    ['2026-03-19', 'Holz und Terumat HaLischka'],
    ['2026-03-20', 'Ketoret herstellen'],
    ['2026-09-20', 'Erev Jom Kippur'],
    ['2026-10-04', 'nach dem Regel'],
  ],
  TAGE = ARTEN.flatMap(([d, n, beide]) => [
    [d, 8640, n],
    ...(beide || process.env.ALLES || process.env.NUR ? [[d, 86400, n]] : []),
  ]).filter(([d]) => !process.env.NUR || process.env.NUR.split(',').includes(d));

const browser = await pw.chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const skript = [];
async function seite() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => skript.push(e.message));
  await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await page.goto(ADRESSE);
  if (skript.length) throw Error('Seite lädt nicht: ' + skript[0]);
  await page.evaluate(async () => {
    const { DREI } = await import('/src/scene/mesh3d.js');
    while (!DREI.renderer?.bereit) await new Promise((r) => setTimeout(r, 100));
    await DREI.renderer.bereit;
    // Gerechnet wird in einem Zug; Figuren, die sonst erst bei ihrem Auftritt kommen, müssen schon da sein.
    const { MODEL_CONFIG } = await import('/src/scene/three/figuren.js');
    await Promise.all(Object.keys(MODEL_CONFIG).map((n) => DREI.renderer.figuren.hole(n)));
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

// ---------- Ansicht ----------
async function ansicht(page) {
  return page.evaluate(async () => {
    const e = await import('/src/simulation/engine.js'),
      { frame } = await import('/src/simulation/schleife.js'),
      { DREI } = await import('/src/scene/mesh3d.js'),
      { mikdash, waehleBlick } = await import('/src/mikdash/ansicht.js'),
      fehler = [];
    DREI.renderer.zeichne = () => {};
    waehleBlick('asara', true);
    let t = 5e6;
    const bilder = (n, ms = 100) => {
        for (let i = 0; i < n; i++) frame((t += ms));
      },
      soll = () => e.events.reduce((g, v, k) => (v.h <= e.sim.h + 1e-9 ? k : g), 0),
      gleich = (text) => mikdash.szene === soll() || fehler.push(`${text}: Szene ${mikdash.szene} statt ${soll()}`);
    e.setDay('2026-06-10', 10);
    e.sim.running = true;
    for (const speed of [86400, 8640, 180, 60]) {
      e.sim.speed = speed;
      e.sim.h = 10;
      bilder(2);
      for (const h of [7.05, 20.5, 3.95, 16.9]) {
        e.sim.h = h;
        bilder(1);
        gleich(`Regler auf ${h} bei Stufe ${speed}`);
        bilder(1);
      }
    }
    e.sim.speed = 60; // ein Tag in einer Minute: 0,2 Stunden je halbe Sekunde
    e.sim.h = 5.9;
    bilder(1);
    const zuerst = mikdash.szene,
      wechsel = t;
    while (mikdash.szene === zuerst && t - wechsel < 20000) bilder(1);
    if (t - wechsel < 7800 || t - wechsel > 8600)
      fehler.push(`Zeitraffer: Szene bleibt ${(t - wechsel) / 1000} s statt 8`);
    // Tagesliste: Regeln, die für jeden Tag gelten (drei Jahre)
    const { schedule } = await import('/src/simulation/tagesablauf.js'),
      { tagesplan, addDays } = await import('/src/simulation/kalender.js');
    for (let i = 0, d = '2025-09-01'; i < 1100; i++, d = addDays(d, 1)) {
      const p = tagesplan(d),
        l = schedule(p),
        wo = (r) => l.findIndex((v) => r.test(v.title)),
        { shabbat, code } = p.fest;
      if (shabbat && wo(/Korbanot Yachid/) >= 0) fehler.push(d + ': private Korbanot am Schabbat (Temura 2:1)');
      if (/sukkot/.test(code) && wo(/^Arava/) >= 0 !== (!shabbat || p.heb.day === 21))
        fehler.push(d + ': Arawa (Sukka 4:3)');
      if (/yk/.test(code)) {
        if (!(wo(/Terumat HaDeshen$/) > 0 && l[wo(/Payis 1/)].h < 1.2 && wo(/Sidur/) < wo(/^Tevila 1/)))
          fehler.push(d + ': Entaschen ab Mitternacht (Joma 1:8)');
      } else if (wo(/Barkai/) > wo(/^Bringen des Tamid/)) fehler.push(d + ': Barkai vor dem Tamid (Tamid 3:2–3)');
    }
    e.setDay('2026-06-10', 10);
    return fehler;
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
      const { TORSTAND, PFORTE, istOffen } = await import('/src/mikdash/tore.js'),
        { torstand } = await import('/src/mikdash/torzeiten.js'),
        { tore } = (await import('/src/kern/gelaende.js')).erzeugeGelaende({});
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
          // Straße, Teich und Berge reichen weit über das Raster hinaus; was ganz draußen liegt, zählt nicht.
          if (Math.max(a[0], b[0], c[0]) < X0 || Math.min(a[0], b[0], c[0]) > X0 + N * R) continue;
          if (Math.max(a[2], b[2], c[2]) < Y0 || Math.min(a[2], b[2], c[2]) > Y0 + N * R) continue;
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
              const stufen = y > 391 || (y < -27 && y > -33 && x > 26 && x < 44); // die nächste Stufe ist kein Hindernis
              if (h < (stufen ? 1.8 : 1) || h > 2.8) continue;
              const gx = Math.floor((x - X0) / R),
                gy = Math.floor((y - Y0) / R);
              if (gx >= 0 && gy >= 0 && gx < N && gy < N) raster[gy * N + gx] = 1;
            }
          }
        }
      }
      const belegt = (x, y) =>
        x < X0 + N * R && y < Y0 + N * R && raster[Math.floor((y - Y0) / R) * N + Math.floor((x - X0) / R)] === 1;
      // Zugelassene Stellen zum Erscheinen und Verschwinden: [x0, x1, y0, y1]
      const ZUGANG = [
        [19, 25, -14.5, -5], // Kammer der Lämmer im Beit HaMoked
        [75, 85, -9, -2], // Schaar HaKorban
        [117, 127, -9, -2], // Schaar HaNizoz
        [35, 45, 136, 143], // Schaar HaDelek
        [75, 85, 136, 143], // Schaar HaBechorot
        [117, 127, 136, 143], // Schaar HaMajim
        [96, 103, 134.5, 143], // Lischkat HaKelim
        [168, 174, 134.5, 147], // Gasit im Süden, nach Rambam Madichin
        [166, 173, -12, 0.5], // Madichin im Norden: Mesiba auf das Dach der Parwa
        [181.8, 187, 42, 45], // Kammern neben Nikanor
        [181.8, 187, 90, 93],
        [191.5, 193, 44, 50], // Kammern unter Esrat Jisrael
        [191.5, 193, 85, 91],
        [49.4, 52.4, 73, 77.4], // Öffnung der äußeren Parochet (Joma 5:1); dahinter ist nichts zu sehen
        [326, 338, 62, 73], // Osttor der Esrat Naschim
        [185, 195, 384, 394], // Chulda-Tore
        [105, 115, 384, 394],
        [-107, -99, 60, 75], // Kiponos
        [399, 407, 60, 75], // Osttor des Berges
        [42, 50, -14, -4.5], // Kammer, in der die zwei Brote gebacken werden (Middot 1:6)
        [185, 195, 464, 476], // Weg aus dem Süden herauf zum Chulda-Tor: Bikkurim
        [170, 198, 1706, 1742], // am Schiloach: Die Stadt ringsum ist noch nicht gebaut
        [550, 562, 376, 392], // Weg vom Gerstenfeld im Tal des Kidron zur Stadt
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
          // Rund um den Beginn eines Dienstes wird zweimal abgetastet; dasselbe zählt nur einmal.
          if (!l.some(([s, k]) => k === id && Math.abs(s - h * f) < 0.6)) l.push([h * f, id]);
        };
      let vor = new Map(),
        vorS = -1,
        proben = 0,
        figuren = 0,
        max = 0,
        raucht = false,
        beginnRauch = 0;
      const beginn = performance.now(),
        ruheTakt = speed > 9000 ? 150 : 30;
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
            oben = a.z > 40 || (a.z > 26 && a.y < -4) || (a.x > 230 && a.x < 330 && a.z > 18), // Obergemächer, Dächer, Empore
            tisch = a.x > 134.5 && a.x < 140.5 && a.y > 107 && a.y < 111, // Marmortisch
            stein = a.x > 75.5 && a.x < 80.5 && a.y > 73 && a.y < 77, // Stein vor der Menora
            schritt = a.x > 138.7 && a.x < 141.5 && a.y > 90.9 && a.y < 91.5 && a.z > 21.8; // vom Sowew hinauf auf die Rampe (jachid.js)
          const leiter = a.id >= 3920 && a.id <= 3927 && a.x > 238 && a.x < 272; // an den Leuchtern (sukkot.js, leuchteroel)
          if (!oben && !schritt && !leiter) {
            if (a.z < boden - 0.3) melde('im Boden', ev, a, h);
            // Ein liegendes Tier dreht sich um seine Fußlinie, ein getragenes oder hängendes ist wirklich über dem Boden.
            // Die zwei Lämmer von Schawuot werden mit den Broten gehoben und geschwungen (Menachot 5:6).
            const gehoben = /^Shtei HaLechem/.test(ev.title) && a.modell === 'schaf' && Math.hypot(a.x - 168.4, a.y - 72.2) < 2,
              tier = gehoben ? 2.2 : /schaf|widder|ziege|rind/.test(a.modell) && { Held: 1.6, Still: 1.8, Hang: 4 }[a.clip]; // prettier-ignore
            if (a.z > boden + (tier || (tisch ? 2.1 : stein ? 1 : 0.3))) melde('in der Luft', ev, a, h);
            if (!tisch && !stein && a.clip !== 'Hang' && belegt(a.x, a.y) && !in_(ZUGANG, a.x, a.y, 0.5))
              melde('in Mauer oder Gerät', ev, a, h);
          }
          if (a.x > 28 && a.x < 50 && a.y > 57 && a.y < 78 && !oben) melde('im Kodesch HaKodaschim', ev, a, h);
          if (a.props?.includes('sandalen') || a.props?.includes('stab')) melde('Schuhe oder Stab', ev, a, h);
          if (paar) {
            const v = vor.get(k);
            if (!v) {
              if (!oben && !in_(ZUGANG, a.x, a.y, 3)) melde('erscheint im Freien', ev, a, h);
            } else {
              const t = tore.find((t) => {
                // Seite des Tors vorher und jetzt, dazu die Stelle in der Breite
                const [u, uv, b] = t.quer
                  ? [a.x - t.mitte[0], v.x - t.mitte[0], a.y - t.mitte[1]]
                  : [a.y - t.mitte[1], v.y - t.mitte[1], a.x - t.mitte[0]];
                if (u > 0 === uv > 0 || Math.abs(b) > t.breite / 2 || Math.abs(a.z - t.z) > 4) return false;
                if (istOffen(TORSTAND[torstand(iso, h)], t.id, t.id !== 'tadi')) return false;
                return !(t.id === 'moked' && a.x > PFORTE.x0 && a.x < PFORTE.x1);
              });
              if (t) melde(`durch geschlossenes Tor ${t.id}`, ev, a, h);
              const tempo = Math.hypot(a.x - v.x, a.y - v.y) / dt;
              if (tempo > max && tempo < 7) max = tempo;
              if (tempo > 6.2 && Math.hypot(a.x - v.x, a.y - v.y) > 0.05)
                melde('zu schnell', ev, Object.assign(a, { zusatz: ' ' + tempo.toFixed(1) }), h);
              if (!oben && Math.abs(a.z - v.z) / dt > 7 && Math.abs(standhoehe(a.x, a.y) - standhoehe(v.x, v.y)) < 0.8)
                melde('springt in der Höhe', ev, a, h);
              // Ereignisse zählen: Übergänge
              const auf = (q) => q.x > 133 && q.x < 165 && q.y > 60.5 && q.y < 91;
              if (auf(a) && !auf(v)) for (const p of a.props || []) merke('auf den Altar: ' + p, k, h);
              if (v.x < 150 && a.x >= 150 && a.y < 60 && a.y > 55) merke('Nordseite nach Osten', k, h);
              if (a.clip !== v.clip) merke(a.clip + ' ' + a.modell, k, h);
              if (a.props?.join() !== v.props?.join()) merke('gibt ab: ' + v.props?.join(), k, h);
            }
          }
        }
        if (paar)
          for (const [k, v] of vor)
            if (
              !jetzt.has(k) &&
              !(v.z > 40 || (v.z > 26 && v.y < -4) || (v.x > 230 && v.z > 18)) &&
              !in_(ZUGANG, v.x, v.y, 3)
            ) {
              // Das Tier wird am Haken oder am Ring enthäutet und zerlegt; von da an ist es keine Figur mehr.
              const tier = /schaf|widder|ziege|rind/.test(v.modell),
                um = ag.filter(
                  (a) => a !== v && !/schaf|widder|ziege|rind/.test(a.modell) && Math.hypot(a.x - v.x, a.y - v.y) < 3.4,
                ).length;
              if (!(tier && (v.clip === 'Hang' || um >= 2))) melde('verschwindet im Freien', ev, v, h);
            }
        if (paar) for (const [k, v] of vor) if (!jetzt.has(k)) merke('weg ' + v.modell, k, h);
        // Während des Ketoret ist niemand zwischen Ulam und Altar (Tamid 6:3; Kelim 1:9)
        const rauch = m.rauch.some((r) => Math.abs((r.x ?? r[0]) - 78) < 1);
        if (rauch && !raucht) beginnRauch = S;
        raucht = rauch;
        if (rauch && S > beginnRauch + 6 && S < beginnRauch + 16)
          for (const a of ag)
            if (a.x > 111 && a.x < 133 && a.y > 45 && a.y < 98) melde('zwischen Ulam und Altar beim Ketoret', ev, a, h);
        vor = jetzt;
        vorS = S;
      };
      // Abtastung: rund um jeden Dienstbeginn und in den ersten Minuten dicht, danach in Stichproben von je zwei Bildern
      const ende = 24 * f,
        dicht = 0.5,
        dichtBis = speed > 9000 ? 300 : 420;
      for (let i = 0; i < e.events.length; i++) {
        const a = e.events[i].h * f,
          b = (e.events[i + 1]?.h ?? 24) * f;
        vorS = -1;
        const lang = Math.min(b - a, /^Arava|^Tekiat Schofar/.test(e.events[i].title) ? 1000 : dichtBis);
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
        echt: speed > 9000,
        plan: e.events.map((v) => [v.title, v.h * f]),
      };
    },
    [iso, speed, ausfuehrlich],
  );
}

// ---------- Einmaliges ----------
const GLIEDER = [
  'glied_kopf',
  'glied_beine',
  'glied_huefte',
  'glied_brust',
  'glied_seiten',
  'basach',
  'solet',
  'chawitin',
];
/** Zählt Ereignisse eines Tages und vergleicht sie mit dem, was die Quelle nennt. */
function einmaliges(name, r) {
  const fehler = [],
    liste = (was, ids, ab = -Infinity, bis = Infinity) =>
      (r.ereignisse[was] || []).filter(([s, id]) => (!ids || ids.includes(id)) && s >= ab && s < bis),
    von = (n, bis) => Array.from({ length: bis - n + 1 }, (_, i) => n + i),
    beginnt = (re) => r.plan.find(([titel]) => re.test(titel))?.[1],
    zahl = (text, ist, soll) => ist === soll || fehler.push(`${text}: ${ist} statt ${soll}`),
    je = (text, l, ids) => {
      // jeder der Genannten genau einmal
      for (const id of ids) {
        const n = l.filter((x) => x[1] === id).length;
        if (n !== 1) return fehler.push(`${text}: Nr. ${id} ${n}-mal statt einmal`);
      }
    },
    wellen = (l) => l.map((x) => x[0]).filter((s, i, a) => !i || s - a[i - 1] > 6).length;
  // In der Stufe Ruhig dauern die zwei oder drei Mussafim so lange, dass man erst am Nachmittag bläst; gezählt wird in Echtzeit.
  if (/^Rosch HaSchana/.test(name) && r.speed === 86400)
    for (const id of [3990, 3991, 3992])
      zahl('drei Reihen von Nr. ' + id, liste('Trumpet kohen', [id], beginnt(/^Tekiat Schofar/)).length, 3);
  if (r.speed === 86400) return fehler; // dort nur in Stichproben abgetastet
  // In der Stufe Ruhig wird fast der ganze Tag dicht abgetastet; hier zählt jedes Ereignis.
  if (name === 'Jom Kippur') {
    zahl('Terumat HaDeschen', liste('auf den Altar: machta_leer', [3500]).length, 1);
    je('Holz auf den Altar', liste('auf den Altar: holz'), von(3520, 3527));
    zahl('Bekenntnisse mit je drei Verneigungen', wellen(liste('Prostrate kohen', [3964])), 10); // und einmal beim Los (Joma 39b)
    zahl('Kohlen vom Altar: morgens, fürs Innerste, abends', liste('auf den Altar: machta', [3900]).length, 3);
    zahl('Kaf und Pfanne abgelegt: morgens, herausgebracht, abends', liste('gibt ab: machta,kaf', [3900]).length, 3);
    zahl('Lose gezogen und gehoben', liste('Wave kohen_gadol_weiss', [3900]).length, 1);
    // fünf Tewilot, viermal ins Innerste (Ketoret, Blut des Stiers, Blut des Bocks, Herausnahme), eigene Kleider. Zu Hause kommt
    // er erst nach dem dicht abgetasteten Teil an.
    zahl(
      'Tewilot und Gänge hinein',
      ['kohen_gadol', 'kohen_gadol_weiss', 'gelehrter'].reduce((n, k) => n + liste('weg ' + k, [3900]).length, 0),
      10,
    );
    return fehler;
  }
  const lied = beginnt(/Shir shel Yom/),
    nach = beginnt(/Tamid · Nachmittag/),
    danach = r.plan.find(([, s]) => s > lied)[1];
  zahl('Terumat HaDeschen', liste('auf den Altar: machta_leer', [3500]).length, 1);
  je('Holz auf den Altar', liste('auf den Altar: holz'), von(3520, 3527));
  zahl('Kohlen für das Ketoret am Morgen', liste('auf den Altar: machta', [3481], 0, nach).length, 1);
  zahl('Kohlen für das Ketoret am Abend', liste('auf den Altar: machta', [3481], nach).length, 1);
  zahl('Magrefa am Morgen', liste('gibt ab: magrefa', [3485], 0, nach).length, 1);
  je('Birkat Kohanim', liste('Bless kohen'), von(3490, 3513));
  je('Glieder, Mehl und Chawitin auf den Altar am Morgen', GLIEDER.flatMap((g) => liste('auf den Altar: ' + g, null, 0, lied)), von(3580, 3587)); // prettier-ignore
  zahl('Sprengen an zwei Ecken', liste('Throw kohen', [3541], 0, lied).length, 2);
  zahl('Schechita', liste('Slaughter kohen', [3540], 0, lied).length, 1);
  zahl('Tekiot beim Gesang', liste('Trumpet kohen', [3600], 0, danach + 5).length, 4);
  zahl('Tuch des Segan am Morgen', liste('Wave kohen', [3604], 0, danach + 5).length, 1);
  zahl('Weinguss am Morgen', liste('auf den Altar: wein', [3605], 0, danach + 5).length, 1);
  zahl('Verneigungen des Volkes', wellen(liste('Prostrate pilger', null, 0, danach + 5)), 3);
  // Reihenfolge der Mischna
  const folge = [
    ['Terumat HaDeschen', liste('auf den Altar: machta_leer', [3500])],
    ['Holz', liste('auf den Altar: holz', [3520])],
    ['Becher beim Tamid', liste('gibt ab: gefaess', [3541])],
    ['Schechita', liste('Slaughter kohen', [3540])],
    ['Sprengen', liste('Throw kohen', [3541])],
    ['Kohlen', liste('auf den Altar: machta', [3481])],
    ['Magrefa', liste('gibt ab: magrefa', [3485])],
    ['Räuchernder verneigt sich', liste('Prostrate kohen', [3480])],
    ['Brüder verneigen sich', liste('Prostrate kohen', [3495])],
    ['Segen', liste('Bless kohen')],
    ['Glieder', liste('auf den Altar: glied_kopf', [3580])],
    ['Tekia', liste('Trumpet kohen', [3600])],
    ['Tuch', liste('Wave kohen', [3604])],
    ['Volk verneigt sich', liste('Prostrate pilger')],
  ].map(([n, l]) => [n, l[0]?.[0]]);
  folge.forEach(([n, s], i) => {
    if (s === undefined) fehler.push('fehlt: ' + n);
    else if (i && s < folge[i - 1][1]) fehler.push(`Reihenfolge: ${n} vor ${folge[i - 1][0]}`);
  });
  if (name === 'Schabbat') {
    je('Brote gezogen und aufgelegt', liste('gibt ab: brot'), [3800, 3801, 3804, 3805]);
    je('Schalen auf den Altar', liste('auf den Altar: kaf'), [3802, 3803]);
  }
  if (beginnt(/Nisuch HaMayim/) !== undefined)
    je('Wasser und Wein', liste('auf den Altar: wein', [3860, 3605], 0, nach), [3860, 3605]);
  if (beginnt(/^Arava/) !== undefined) {
    const runden = name === 'Hoschana Rabba' ? 7 : 1,
      a = beginnt(/^Arava/),
      ist = von(3870, 3897).map((id) => liste('Nordseite nach Osten', [id], a).length);
    je('Zweige an den Altar', liste('gibt ab: arawa'), von(3870, 3897));
    // Beim Einreihen gehen die Vorderen schon einmal an der Nordseite entlang, beim Weggehen die Hinteren.
    if (ist.some((n) => n !== runden + 1 && n !== runden)) fehler.push(`Umgänge: ${ist.join(' ')} statt ${runden}`);
  }
  if (name === 'Omer') {
    je('Schlagen mit Rohren', liste('Schlagen kohen'), [7660, 7661]);
    // In der Stufe Ruhig dauert der Mussaf bis über den dicht abgetasteten Teil hinaus.
    if (r.echt) {
      zahl('Tenufa des Omer', liste('Tenufa kohen', [3950]).length, 1);
      zahl('Kemiza auf den Altar', liste('auf den Altar: solet', [3950]).length, 1);
      zahl('Schechita am Lamm des Omer', liste('Slaughter kohen', [7300]).length, 1);
    }
  }
  if (/Schnitt des Omer/.test(name)) for (const id of [7600, 7601, 7602]) zahl('Schnitte des Boten ' + id, liste('Ernten pilger', [id]).length, 4); // prettier-ignore
  if (name === 'Schawuot' && r.echt) {
    zahl('Tenufa der zwei Brote, vor und nach der Schechita', liste('Tenufa kohen', [8310]).length, 2);
    zahl('Schechita an den zwei Lämmern', liste('Slaughter kohen', [7372, 7382]).length, 2);
    zahl('ein Brot für den Kohen Gadol', liste('Work gadol', [8319]).length, 1);
  }
  if (name === 'Bikkurim' && r.echt) zahl('Tenufa der Körbe', liste('Tenufa pilger').length, 10);
  if (name === 'Erev Pessach') zahl('Tekiot der drei Gruppen', liste('Trumpet kohen', [3866]).length, 3);
  return fehler;
}

// Ein Tag, den es hier nicht gibt, darf nicht als bestanden gelten.
for (const d of (process.env.NUR || '').split(',').filter((d) => d && d !== 'stufen'))
  if (!ARTEN.some(([iso]) => iso === d)) throw Error('Diesen Tag kennt der Ablauf nicht: ' + d);
let schlecht = 0;
const beginn = Date.now();
if (festhalten) {
  const p = await seite();
  fs.writeFileSync(STAND, JSON.stringify(await schnell(p), null, 2) + '\n');
  await browser.close();
  console.log('festgehalten');
  process.exit(0);
}
const aufgaben = TAGE.map(([iso, speed, name]) => async () => {
  const p = await seite(),
    r = await wirklich(p, iso, speed, !!process.env.AUSFUEHRLICH);
  await p.close();
  const f = einmaliges(name, Object.assign(r, { speed }));
  schlecht += r.maengel.length + f.length;
  console.log(
    `${name} (${iso}, ${speed === 86400 ? 'Echtzeit' : 'Ruhig'}): ${r.proben} Bilder, im Mittel ${r.mittel} Figuren, schnellste ${r.max} Ellen/s, ${r.maengel.length + f.length} Mängel, ${(r.ms / 1000).toFixed(1)} s`,
  );
  for (const [k, v, n] of r.maengel) console.log('  MANGEL', k, `(${n}×) zuerst`, v);
  for (const x of f) console.log('  MANGEL', x);
  if (process.env.EREIGNISSE)
    for (const [k, l] of Object.entries(r.ereignisse)) console.log('   ', k, l.length, JSON.stringify(l.slice(0, 12)));
});
if (!process.env.NUR || /stufen/.test(process.env.NUR))
  aufgaben.push(async () => {
    const p = await seite(),
      neu = await schnell(p),
      alt = JSON.parse(fs.readFileSync(STAND, 'utf8')),
      anders = Object.keys(alt).filter((k) => alt[k] !== neu[k]);
    await p.close();
    schlecht += anders.length;
    console.log(`Schnelle Stufen: ${Object.keys(alt).length} Dienste wie festgehalten, ${anders.length} abweichend`);
    for (const k of anders.slice(0, process.env.AUSFUEHRLICH ? 99 : 8)) console.log('  MANGEL', k);
    const q = await seite(),
      f = await ansicht(q);
    await q.close();
    schlecht += f.length;
    console.log(`Ansicht: Wechsel der Szenen, Regeln der Tagesliste, ${f.length} Mängel`);
    for (const x of f) console.log('  MANGEL', x);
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
