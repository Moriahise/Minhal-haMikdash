// Prüft die Geräusche der Ansicht »Erleben«: Jedes wird gerechnet und gemessen (Pegel, Schwerpunkt, Abklingen, Seite,
// Entfernung), dazu Ein- und Ausschalten ohne Knack, Stille, verborgene Seite, Zahl der Knoten und die Dämpfung der Musik.
// Aufruf: npm run dev in einem Fenster, dann: node tests/ton.mjs
// HOERPROBEN=/ordner schreibt die gerechneten Geräusche zusätzlich als WAV.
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
let anzahl = 0,
  fehler = 0;
const pruefe = (was, ok, ist = '') => {
  anzahl++;
  if (!ok) fehler++;
  console.log(
    `${ok ? 'ok   ' : 'FEHLT'} ${was}${ist === '' ? '' : ' → ' + (typeof ist === 'string' ? ist : JSON.stringify(ist))}`,
  );
};
const RATE = 48000,
  adresse = new URL(process.env.URL_NEU || 'http://127.0.0.1:5199/'),
  leer = new URL('/ton-leer.html', adresse).href,
  browser = await pw.chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }),
  kontext = await browser.newContext(),
  page = await kontext.newPage();
await kontext.route('**/ton-leer.html', (r) =>
  r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Ton</title><button>Beginn</button>' }),
);
page.on('pageerror', (e) => pruefe('kein Skriptfehler', false, e.message));
await page.goto(leer);

// ---- Rechnen: ein Ablauf aus [Sekunde, Aufruf, …Werte] in einem OfflineAudioContext ----

await page.evaluate(() => {
  window.rechne = async ({ dauer, ablauf, saat = 1, laut = 0.8, rate }) => {
    const { erzeugeKlangwerk } = await import('/src/ton/klangwerk.js'),
      { zufallsfolge } = await import('/src/ton/klaenge.js'),
      ctx = new OfflineAudioContext(2, Math.round(dauer * rate), rate),
      werk = erzeugeKlangwerk(ctx, { zufall: zufallsfolge(saat) }),
      offen = [...ablauf].sort((a, b) => a[0] - b[0]),
      staende = [];
    let rechenzeit = 0;
    const tu = () => {
      const t0 = performance.now();
      while (offen.length && offen[0][0] <= ctx.currentTime + 1e-6) {
        const [, was, ...werte] = offen.shift();
        werk[was](...werte);
      }
      werk.takt();
      rechenzeit += performance.now() - t0;
      staende.push(werk.stand);
    };
    werk.pegel(laut, 0.001);
    tu();
    for (let t = 0.08; t < dauer; t += 0.08) ctx.suspend(t).then(() => (tu(), ctx.resume()));
    const t0 = performance.now(),
      b = await ctx.startRendering(),
      gesamt = performance.now() - t0,
      text = (d) => {
        const u = new Uint8Array(d.buffer);
        let s = '';
        for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
        return btoa(s);
      };
    return { kanaele: [0, 1].map((i) => text(b.getChannelData(i))), staende, gesamt, rechenzeit };
  };
});
async function rechne(o) {
  const r = await page.evaluate((o) => window.rechne(o), { rate: RATE, ...o });
  const [l, re] = r.kanaele.map((s) => new Float32Array(new Uint8Array(Buffer.from(s, 'base64')).buffer));
  return { ...r, l, r: re, mono: l.map((x, i) => (x + re[i]) / 2) };
}

// ---- Messen ----

const spitze = (d) => d.reduce((a, x) => Math.max(a, Math.abs(x)), 0),
  mittel = (d) => d.reduce((a, x) => a + x, 0) / d.length,
  rms = (d) => Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length),
  db = (x) => Math.round(200 * Math.log10(Math.max(x, 1e-12))) / 10,
  teil = (d, a, b) => d.subarray(Math.round(a * RATE), Math.round(b * RATE));
/** Leistungsspektrum, gemittelt über Fenster der Länge n */
function spektrum(d, n = 8192) {
  const p = new Float64Array(n / 2);
  for (let ab = 0; ab === 0 || ab + n <= d.length; ab += n / 2) {
    const re = new Float64Array(n),
      im = new Float64Array(n);
    for (let i = 0; i < n; i++)
      re[i] = (d[ab + i] ?? 0) * (d.length < n ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) [re[i], re[j]] = [re[j], re[i]];
    }
    for (let m = 2; m <= n; m *= 2)
      for (let k = 0; k < m / 2; k++) {
        const c = Math.cos((-2 * Math.PI * k) / m),
          s = Math.sin((-2 * Math.PI * k) / m);
        for (let i = k; i < n; i += m) {
          const j = i + m / 2,
            x = re[j] * c - im[j] * s,
            y = re[j] * s + im[j] * c;
          [re[j], im[j], re[i], im[i]] = [re[i] - x, im[i] - y, re[i] + x, im[i] + y];
        }
      }
    for (let i = 0; i < n / 2; i++) p[i] += re[i] ** 2 + im[i] ** 2;
  }
  return p;
}
const schwerpunkt = (d) => {
  const p = spektrum(d);
  return Math.round((p.reduce((a, x, i) => a + x * i, 0) / p.reduce((a, x) => a + x, 0)) * (RATE / 2 / p.length));
};
/** Leistung in einem Band in dB */
const band = (d, von, bis) => {
  const p = spektrum(d),
    je = RATE / 2 / p.length;
  let s = 0;
  for (let i = Math.ceil(von / je); i < bis / je; i++) s += p[i];
  return 10 * Math.log10(s / d.length + 1e-20);
};
/** Zeit von der Spitze bis die Hüllkurve (5 ms) endgültig um »um« dB gefallen ist, in ms */
function abklingen(d, um) {
  const n = Math.round(0.005 * RATE),
    h = [];
  for (let i = 0; i + n <= d.length; i += n) h.push(rms(d.subarray(i, i + n)));
  const m = Math.max(...h);
  return (h.findLastIndex((x) => x > m * 10 ** (-um / 20)) + 1 - h.indexOf(m)) * 5;
}
/** Knistern: Zeitpunkte, an denen die Höhen (über 2 kHz) kurz weit über ihr übliches Maß steigen */
function knister(d) {
  const a = Math.exp((-2 * Math.PI * 2000) / RATE),
    n = Math.round(0.004 * RATE),
    h = [];
  let tief = 0,
    tief2 = 0;
  const hoch = d.map((x) => {
    tief = a * tief + (1 - a) * x;
    const y = x - tief;
    tief2 = a * tief2 + (1 - a) * y;
    return y - tief2;
  });
  for (let i = 0; i + n <= d.length; i += n) h.push(rms(hoch.subarray(i, i + n)));
  const mitte = [...h].sort((p, q) => p - q)[h.length >> 1],
    t = h.map((x, i) => (x > 3 * mitte && !(h[i - 1] > 3 * mitte) ? i * 0.004 : -1)).filter((t) => t >= 0),
    pausen = t.slice(1).map((x, i) => x - t[i]),
    m = mittel(pausen);
  return { jeSekunde: t.length / (d.length / RATE), streuung: Math.sqrt(mittel(pausen.map((p) => (p - m) ** 2))) / m };
}
/** Größte Kraft über 6 kHz in 2 ms: Ein Knack ist breitbandig und fällt dort auf. */
const knack = (d) => {
  const h = [0, 0, 0, 0],
    a = Math.exp((-2 * Math.PI * 6000) / RATE),
    n = Math.round(0.002 * RATE);
  const hoch = d.map((x) => {
    for (let i = 0; i < 4; i++) {
      h[i] = a * h[i] + (1 - a) * x;
      x -= h[i];
    }
    return x;
  });
  let m = 0;
  // Die ersten 10 ms schwingt das Filter ein: Der Anschnitt selbst sähe sonst wie ein Knack aus.
  for (let i = 5 * n; i + n <= d.length; i += n) m = Math.max(m, rms(hoch.subarray(i, i + n)));
  return m;
};
function schreibeWav(name, r) {
  if (!process.env.HOERPROBEN) return;
  fs.mkdirSync(process.env.HOERPROBEN, { recursive: true });
  const n = r.l.length,
    b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * 4, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 4, 28);
  b.writeUInt16LE(4, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    b.writeInt16LE(Math.round(r.l[i] * 32767), 44 + i * 4);
    b.writeInt16LE(Math.round(r.r[i] * 32767), 46 + i * 4);
  }
  fs.writeFileSync(path.join(process.env.HOERPROBEN, name + '.wav'), b);
}

// ---- Die Folgen selbst ----

const roh = await page.evaluate(async () => {
  const K = await import('/src/ton/klaenge.js'),
    { RAEUME, impulsantwort } = await import('/src/ton/raum.js'),
    mass = (d, schleife) => {
      const s = d.reduce((a, x) => Math.max(a, Math.abs(x)), 0),
        spruenge = d.slice(1).map((x, i) => Math.abs(x - d[i])),
        grenze = spruenge.slice().sort((a, b) => a - b)[Math.floor(spruenge.length * 0.999)];
      return {
        nan: d.some((x) => !Number.isFinite(x)),
        gleich: Math.abs(d.reduce((a, x) => a + x, 0) / d.length) / s,
        rand: schleife ? Math.abs(d[0] - d.at(-1)) / grenze : Math.max(Math.abs(d[0]), Math.abs(d.at(-1))) / s,
      };
    },
    aus = {};
  for (const art of [
    'stab',
    'rad',
    'wasser',
    'tuch',
    'tor',
    'torauf',
    'hahn',
    'grille',
    'magrefa',
    'tekia',
    'tekiot',
    'schofar',
  ])
    aus[art] = mass(K[art](48000, K.zufallsfolge(3)));
  for (const grund of Object.keys(K.GRUND))
    for (const eile of [0, 1])
      aus[`schritt ${grund} ${eile}`] = mass(K.schritt(48000, K.zufallsfolge(3), { grund, eile }));
  for (const art of ['fackel', 'feuer', 'wind']) aus['Schleife ' + art] = mass(K[art](24000, K.zufallsfolge(3)), true);
  for (const r in RAEUME) impulsantwort(48000, r).forEach((d, i) => (aus[`Hall ${r} ${i}`] = mass(d)));
  return aus;
});
for (const [name, m] of Object.entries(roh))
  pruefe(
    `${name}: nur Zahlen, kein Gleichanteil, ${name.startsWith('Schleife') ? 'ohne Naht' : 'Anfang und Ende null'}`,
    !m.nan && m.gleich < 1e-3 && m.rand < (name.startsWith('Schleife') ? 1 : 1e-3),
    m.nan || m.gleich >= 1e-3 || m.rand >= 1e-3 ? m : '',
  );

// Ein bloßer Fuß setzt weich auf und rollt in einem Zug ab. Ein harter Anschlag oder zwei getrennte Schläge klingen nach Schuh.
const barfuss = await page.evaluate(async () => {
  const K = await import('/src/ton/klaenge.js'),
    R = 48000,
    n = R * 0.004,
    aus = [];
  for (const grund of Object.keys(K.GRUND))
    for (const eile of [0, 1])
      for (let saat = 1; saat <= 6; saat++) {
        const d = K.schritt(R, K.zufallsfolge(saat), { grund, eile }),
          h = [];
        for (let i = 0; i + n < d.length; i += 48)
          h.push(Math.sqrt(d.slice(i, i + n).reduce((a, x) => a + x * x, 0) / n));
        const max = Math.max(...h),
          an = h.findIndex((x) => x > 0.9 * max) - h.findIndex((x) => x > 0.1 * max);
        // Nach 25 ms Stille kommt nichts Lautes mehr: kein Ballen, der wie ein Absatz nachschlägt
        let still = 0,
          nachschlag = 0;
        for (const x of h.slice(h.indexOf(max))) {
          if (still >= 25) nachschlag = Math.max(nachschlag, x / max);
          still = x < 0.12 * max ? still + 1 : still >= 25 ? still : 0;
        }
        aus.push({ grund, eile, saat, an, nachschlag: Math.round(nachschlag * 100) / 100 });
      }
  return aus;
});
pruefe('bloße Füße: weiches Aufsetzen, mindestens 7 ms', barfuss.every((b) => b.an >= 7), Math.min(...barfuss.map((b) => b.an))); // prettier-ignore
pruefe('bloße Füße: kein zweiter Schlag wie von einem Absatz', barfuss.every((b) => b.nachschlag < 0.2), Math.max(...barfuss.map((b) => b.nachschlag))); // prettier-ignore

// ---- Einmalgeräusche im Raum ----

const OHR = [0, 0, 3.25, 0], // steht, schaut nach Süden
  innen = [0, 'umgebung', { nacht: 0, raum: 'moked' }],
  hof = [0, 'umgebung', { nacht: 0, raum: 'berg' }],
  halle = [0, 'umgebung', { nacht: 0, raum: 'halle' }],
  hoerer = [0, 'hoerer', ...OHR];
const gut = (r) =>
  spitze(r.l) < 0.99 &&
  spitze(r.r) < 0.99 &&
  !r.l.some(Number.isNaN) &&
  Math.abs(mittel(r.l)) < 2e-4 &&
  Math.abs(r.l[0]) < 1e-6;
const fall = [
  // Name, Aufruf, Dauer, Spitze in dBFS von … bis, Schwerpunkt von … bis (Hz), −20 dB spätestens nach ms
  ['schritt', ['schritt', { x: 0.2, y: 0, z: 0 }], 1.2, [-26, -12], [180, 900], 150],
  ['schritt-marmor', ['schritt', { x: 0.2, y: 0, z: 0, grund: 'marmor' }], 1.2, [-26, -12], [180, 1100], 150],
  ['schritt-erde', ['schritt', { x: 0.2, y: 0, z: 0, grund: 'erde' }], 1.2, [-26, -12], [130, 800], 150],
  ['schritt-laufen', ['schritt', { x: 0.2, y: 0, z: 0, tempo: 5.8 }], 1.2, [-24, -10], [180, 900], 150],
  ['stab', ['stab', { x: 0, y: 4, z: 0 }], 2, [-16, -6], [80, 600], 260],
  ['rad', ['rad', { x: 0, y: 6, z: 2 }], 7, [-18, -5], [120, 900], 5200],
  ['wasser', ['wasser', { x: 0, y: 4, z: 0 }], 5, [-20, -6], [300, 1800], 4200],
  ['tuch', ['tuch', { x: 0, y: 3, z: 1 }], 3, [-28, -12], [1000, 5500], 1900],
  ['tor', ['tor', { x: 0, y: 14, z: 4 }], 6, [-14, -3], [50, 400], 1000],
  ['torauf', ['torauf', { x: 0, y: 14, z: 4 }], 7, [-16, -4], [50, 450], 4200],
  ['hahn', ['hahn', { x: -90, y: 200, z: 10 }], 5, [-40, -18], [600, 2500], 2500],
  ['magrefa', ['magrefa', { x: 0, y: 4, z: 0 }], 5, [-12, -1], [500, 2600], 2200],
  ['tekia', ['tekia', { x: 0, y: 2, z: 5 }], 3, [-16, -3], [500, 2200], 1900],
  ['tekiot', ['tekiot', { x: 0, y: 2, z: 5 }], 7, [-16, -3], [500, 2200], 6000],
  ['schofar', ['schofar', { x: 0, y: 2, z: 5 }], 10, [-16, -2], [400, 2200], 8700],
];
for (const [name, ruf, dauer, [von, bis], [tief, hoch], zeit] of fall) {
  const r = await rechne({ dauer, ablauf: [hoerer, hof, [0, 'einmal', ...ruf]] }),
    m = {
      spitze: db(spitze(r.mono)),
      rms: db(rms(r.mono)),
      schwerpunkt: schwerpunkt(r.mono),
      ab20: abklingen(r.mono, 20),
      ab40: abklingen(r.mono, 40),
    };
  pruefe(
    `${name}: Pegel, Klangfarbe, Abklingen`,
    gut(r) && m.spitze > von && m.spitze < bis && m.schwerpunkt > tief && m.schwerpunkt < hoch && m.ab20 <= zeit,
    m,
  );
  pruefe(`${name}: danach still`, spitze(teil(r.mono, dauer - 0.05, dauer)) < 2e-4);
}
{
  const r = await rechne({
    dauer: 6,
    ablauf: [
      hoerer,
      hof,
      ...Array.from({ length: 11 }, (_, i) => [
        0.1 + i * 0.5,
        'einmal',
        'schritt',
        { x: (i % 2) * 0.4 - 0.2, y: 0, z: 0 },
      ]),
    ],
  });
  schreibeWav('schritte-stein', r);
  const s = Array.from({ length: 11 }, (_, i) => db(spitze(teil(r.mono, 0.1 + i * 0.5, 0.4 + i * 0.5)))),
    f = Array.from({ length: 11 }, (_, i) => schwerpunkt(teil(r.mono, 0.1 + i * 0.5, 0.4 + i * 0.5)));
  pruefe(
    'Schritte weichen voneinander ab, aber nicht mehr als 8 dB',
    new Set(f).size > 8 && Math.max(...s) - Math.min(...s) < 8,
    { s, f },
  );
  pruefe(
    'eigene Schritte bleiben in der Mitte',
    Math.abs(db(rms(r.l)) - db(rms(r.r))) < 2,
    db(rms(r.l)) - db(rms(r.r)),
  );
}

// ---- Feuer und Luft ----

for (const [art, weit, [von, bis], [tief, hoch], dicht] of [
  ['fackel', 4, [-46, -30], [150, 1400], [1, 9]],
  ['feuer', 12, [-38, -24], [80, 900], [0.8, 12]],
]) {
  // Dreißig Sekunden: In zehn knistert es nur acht bis vierzehn Mal, da entschiede der Zufall.
  const r = await rechne({ dauer: 32, ablauf: [hoerer, hof, [0, 'quelle', 'a', { art, x: 0, y: weit, z: 4 }]] }),
    d = teil(r.mono, 2, 32),
    k = knister(d),
    // Steigung des Brausens zwischen 150 und 5000 Hz in dB je Oktave
    steigung = (band(d, 2500, 5000) - band(d, 150, 300)) / 4 - 1,
    m = {
      rms: db(rms(d)),
      spitze: db(spitze(d)),
      schwerpunkt: schwerpunkt(d),
      dBjeOktave: +steigung.toFixed(1),
      knisterJeSekunde: +k.jeSekunde.toFixed(1),
      streuung: +k.streuung.toFixed(2),
    };
  pruefe(
    `${art}: Pegel und Schwerpunkt`,
    gut(r) && m.rms > von && m.rms < bis && m.schwerpunkt > tief && m.schwerpunkt < hoch,
    m,
  );
  pruefe(`${art}: Die Kraft nimmt zu den Höhen hin ab wie 1/f oder steiler`, steigung < -3 && steigung > -11);
  pruefe(`${art}: knistert unregelmäßig`, k.jeSekunde > dicht[0] && k.jeSekunde < dicht[1] && k.streuung > 0.6);
}
{
  const r = await rechne({ dauer: 60, saat: 4, ablauf: [hoerer, [0, 'umgebung', { nacht: 1, raum: 'berg' }]] }),
    je = Array.from({ length: 55 }, (_, i) => band(teil(r.mono, 4 + i, 5 + i), 3900, 4900)),
    ruhig = je.toSorted((a, b) => a - b)[10],
    zirpt = je.filter((x) => x > ruhig + 10).length;
  pruefe('Nachtluft: sehr leise', gut(r) && rms(teil(r.mono, 5, 60)) < 0.004 && rms(teil(r.mono, 5, 60)) > 0.0003, {
    rms: db(rms(teil(r.mono, 5, 60))),
    spitze: db(spitze(r.mono)),
    schwerpunkt: schwerpunkt(teil(r.mono, 5, 60)),
  });
  pruefe('Grillen vereinzelt, die meiste Zeit keine', zirpt >= 2 && zirpt < 25, zirpt + ' von 55 Sekunden');
  const ab = Math.max(0, 4 + je.indexOf(Math.max(...je)) - 2);
  schreibeWav('nachtluft-mit-grille', { l: teil(r.l, ab, ab + 6), r: teil(r.r, ab, ab + 6) });
}

// ---- Links und rechts, geprüft gegen den PannerNode des Browsers ----

const seiten = {};
for (const [blick, d] of Object.entries({ Süden: 0, Osten: Math.PI / 2, Norden: Math.PI, Westen: -Math.PI / 2 }))
  for (const [wo, x, y] of [
    ['Osten', 10, 0],
    ['Süden', 0, 10],
    ['Westen', -10, 0],
    ['Norden', 0, -10],
  ]) {
    const r = await rechne({
        dauer: 0.5,
        ablauf: [[0, 'hoerer', 0, 0, 0, d], hof, [0, 'einmal', 'schritt', { x, y, z: 0 }]],
      }),
      // Projekt (x, y, z) → Web Audio (x, z, y); Blick (sin d, 0, cos d)
      echt = await page.evaluate(
        async ([x, y, d]) => {
          const c = new OfflineAudioContext(2, 4800, 48000),
            o = new OscillatorNode(c),
            p = new PannerNode(c, { panningModel: 'equalpower', positionX: x, positionY: 0, positionZ: y }),
            h = c.listener;
          h.forwardX.value = Math.sin(d);
          h.forwardY.value = 0;
          h.forwardZ.value = Math.cos(d);
          o.connect(p).connect(c.destination);
          o.start();
          const b = await c.startRendering(),
            k = [0, 1].map((i) => b.getChannelData(i).reduce((a, x) => a + x * x, 0));
          return 10 * Math.log10((k[0] + 1e-9) / (k[1] + 1e-9));
        },
        [x, y, d],
      );
    seiten[`${blick}/${wo}`] = [db(rms(r.l)) - db(rms(r.r)), echt];
  }
const seite = (x) => (x > 3 ? 'links' : x < -3 ? 'rechts' : 'mitte');
pruefe(
  'wer nach Süden schaut, hört Osten links',
  seiten['Süden/Osten'][0] > 6,
  seiten['Süden/Osten'][0].toFixed(1) + ' dB',
);
pruefe(
  'wer nach Norden schaut, hört Osten rechts',
  seiten['Norden/Osten'][0] < -6,
  seiten['Norden/Osten'][0].toFixed(1) + ' dB',
);
pruefe('wer nach Osten schaut, hört Norden links', seiten['Osten/Norden'][0] > 6);
pruefe(
  'alle 16 Richtungen wie beim PannerNode des Browsers',
  Object.values(seiten).every(([a, b]) => seite(a) === seite(b)),
  Object.values(seiten).some(([a, b]) => seite(a) !== seite(b)) ? seiten : '',
);

// ---- Entfernung ----

for (const [art, weiten] of [
  ['schritt', [3, 6, 12, 24, 48, 60]],
  ['feuer', [9, 30, 90, 200, 290]],
]) {
  const p = [];
  for (const w of weiten) {
    const ruf =
        art === 'schritt'
          ? [0, 'einmal', art, { x: 0, y: w, z: 3.25 }]
          : [0, 'quelle', 'a', { art, x: 0, y: w, z: 3.25 }],
      r = await rechne({ dauer: art === 'schritt' ? 1 : 4, ablauf: [hoerer, hof, ruf] });
    p.push(db(rms(teil(r.mono, art === 'schritt' ? 0 : 2, 4))));
  }
  pruefe(
    `${art}: wird mit der Entfernung leiser und endet ganz`,
    p.every((x, i) => !i || x < p[i - 1] - 2) && p.at(-1) < -200,
    `${weiten} Ellen: ${p} dB`,
  );
}

// ---- Hall ----

{
  const e = {};
  const orte = ['nashim', 'asara', 'ulam', 'heichal'].map((raum) => [raum, [0, 'umgebung', { nacht: 0, raum }]]);
  for (const [name, u] of [...Object.entries({ hof, halle, innen }), ...orte]) {
    const r = await rechne({ dauer: 3.5, ablauf: [hoerer, u, [0.5, 'einmal', 'stab', { x: 0, y: 6, z: 0 }]] });
    e[name] = abklingen(r.mono, 45);
    schreibeWav(`stab-${name}`, r);
  }
  pruefe(
    'Nachhall: Berg < Ezrat Naschim < Asara < Halle < Beit HaMoked < Heichal, der Ulam über der Halle',
    e.hof < e.nashim &&
      e.nashim < e.asara &&
      e.asara < e.halle &&
      e.halle + 100 < e.innen &&
      e.innen < e.heichal &&
      e.halle < e.ulam,
    e,
  );
}

// ---- Stille, Schalten, Grenzen ----

{
  const r = await rechne({ dauer: 3, ablauf: [hoerer, hof] });
  pruefe('ohne Quelle, ohne Schritt, bei Tag: vollkommen still', spitze(r.l) === 0 && spitze(r.r) === 0);
}
{
  const o = {
    dauer: 14,
    ablauf: [
      hoerer,
      [0, 'umgebung', { nacht: 0.4, raum: 'halle' }],
      [0.5, 'quelle', 'f', { art: 'feuer', x: 0, y: 9, z: 3 }],
      [3, 'quelle', 'f', null],
      [5, 'umgebung', { nacht: 0, raum: 'halle' }],
    ],
  };
  const r = await rechne(o),
    ohne = await rechne({ ...o, dauer: 5, ablauf: o.ablauf.filter(([t]) => t !== 3) });
  pruefe(
    'gelöschte Quelle und Tag: wieder vollkommen still',
    spitze(teil(r.l, 12, 14)) < 1e-9,
    spitze(teil(r.l, 12, 14)),
  );
  pruefe('danach bleiben nur Summe, Decke und Hall', r.staende.at(-1).knoten === 5, r.staende.at(-1));
  // Ein Knack stünde über den Höhen, die an derselben Stelle ohne das Löschen zu hören wären.
  pruefe('kein Knack beim Löschen', knack(teil(r.l, 2.98, 5)) <= knack(teil(ohne.l, 2.98, 5)) * 1.1);
}
{
  // Ohne Knistern: nur Wind, laut gestellt, dabei Gesamtpegel aus und ein, Ort gewechselt. Zum Vergleich derselbe Wind,
  // an dem niemand etwas verstellt.
  const wind = [hoerer, [0, 'umgebung', { nacht: 0.49, raum: 'berg' }]],
    schalten = [
      [6, 'pegel', 0, 0.04],
      [8, 'pegel', 1, 0.12],
      [11, 'umgebung', { nacht: 0.49, raum: 'moked' }],
    ],
    r = await rechne({ dauer: 14, laut: 1, ablauf: [...wind, ...schalten] }),
    ohne = await rechne({ dauer: 14, laut: 1, ablauf: wind }),
    [mit, still] = [r, ohne].map((x) => knack(teil(x.l, 5.95, 14)));
  pruefe('kein Knack beim Aus- und Einschalten und beim Ortswechsel', mit <= still * 1.1, [db(mit), db(still)]);
  pruefe('ausgeschaltet ist es still', spitze(teil(r.l, 7, 7.9)) < 1e-6, db(spitze(teil(r.l, 7, 7.9))));
}
{
  // 40 Fackeln und ein Gedränge von Schritten, alles laut und nah: höchstens 16 Stimmen, nichts übersteuert
  const ablauf = [hoerer, halle];
  for (let i = 0; i < 40; i++)
    ablauf.push([0, 'quelle', 'f' + i, { art: 'fackel', x: Math.sin(i) * (i + 2), y: Math.cos(i) * (i + 2), z: 4 }]);
  for (let t = 1; t < 7; t += 0.04)
    ablauf.push([t, 'einmal', 'schritt', { x: Math.sin(t * 9), y: Math.cos(t * 7), z: 1, laut: 1, tempo: 5.8 }]);
  for (let t = 1; t < 7; t += 0.5) ablauf.push([t, 'einmal', 'tor', { x: 0, y: 3, z: 3 }]);
  ablauf.push([7, 'hoerer', 30, 0, 3.25, 1]);
  for (let i = 0; i < 40; i++) ablauf.push([9, 'quelle', 'f' + i, null]);
  const r = await rechne({ dauer: 17, ablauf }),
    zahl = Math.max(...r.staende.map((s) => s.dauernd + s.einmalig));
  pruefe('höchstens 16 zugleich', zahl <= 16 && zahl >= 14, zahl);
  pruefe('Gedränge übersteuert nicht', spitze(r.l) <= 0.981 && spitze(r.r) <= 0.981, db(spitze(r.l)));
  pruefe(
    'Knoten nach dem Gedränge wieder wie am Anfang',
    r.staende.at(-1).knoten === r.staende[0].knoten - 5 * r.staende[0].dauernd,
    [r.staende[0], r.staende.at(-1)],
  );
}

// ---- Mischung: Gang mit Fackeln durch die Halle ----

{
  const ablauf = [
    [0, 'umgebung', { nacht: 1, raum: 'berg' }],
    [4.5, 'umgebung', { nacht: 1, raum: 'halle' }],
    [0, 'quelle', 'altar', { art: 'feuer', x: 95, y: -70, z: 12 }],
    [0, 'quelle', 'eigene', { art: 'fackel', x: 1, y: 1, z: 3.5 }],
    [12.5, 'einmal', 'stab', { x: 40, y: 4, z: 0 }],
    [13.6, 'einmal', 'tor', { x: 70, y: -8, z: 4 }],
  ];
  for (const [i, x] of [14, 26, 38, 50].entries())
    ablauf.push([0, 'quelle', 'w' + i, { art: 'fackel', x, y: i % 2 ? 5 : -5, z: 6 }]);
  for (let t = 0; t < 20; t += 0.08) {
    const x = Math.min(t, 17) * 2.6;
    ablauf.push(
      [t, 'hoerer', x, 0, 3.25, Math.PI / 2],
      [t, 'quelle', 'eigene', { art: 'fackel', x: x + 1.2, y: 1, z: 3.8 }],
    );
  }
  for (let t = 0.3, i = 0; t < 17; t += 0.55, i++)
    ablauf.push([t, 'einmal', 'schritt', { x: t * 2.6, y: i % 2 ? 0.25 : -0.25, z: 0, tempo: 2.6 }]);
  // Jemand kommt entgegen und geht links vorüber.
  for (let t = 6, x = 34; t < 16; t += 0.6, x -= 1.6) ablauf.push([t, 'einmal', 'schritt', { x, y: -3, z: 0 }]);
  const r = await rechne({ dauer: 20, ablauf, saat: 7 });
  schreibeWav('gang-mit-fackeln-durch-die-halle', r);
  pruefe('Mischung: Pegel', gut(r) && db(spitze(r.mono)) > -20 && db(spitze(r.mono)) < -4 && db(rms(r.mono)) < -24, {
    spitze: db(spitze(r.mono)),
    rms: db(rms(r.mono)),
  });
  pruefe(
    'Rechenzeit: Ton höchstens ein Zehntel der Spieldauer',
    r.gesamt < 2000,
    `${Math.round(r.gesamt)} ms für 20 s, davon Nachführung ${Math.round(r.rechenzeit)} ms`,
  );
}
if (process.env.HOERPROBEN) {
  const proben = {
    'schritt-marmor': [0.3, 0.85, 1.4, 1.95].map((t) => [
      t,
      'einmal',
      'schritt',
      { x: 0, y: 0, z: 0, grund: 'marmor' },
    ]),
    'schritt-erde': [0.3, 0.85, 1.4, 1.95].map((t) => [t, 'einmal', 'schritt', { x: 0, y: 0, z: 0, grund: 'erde' }]),
    'schritte-laufen': [0.3, 0.6, 0.9, 1.2, 1.5, 1.8].map((t) => [
      t,
      'einmal',
      'schritt',
      { x: 0, y: 0, z: 0, tempo: 5.8 },
    ]),
    'schritte-anderer-rechts-vorbei': [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [
      i * 0.6,
      'einmal',
      'schritt',
      { x: -3, y: 10 - i * 2, z: 0 },
    ]),
    fackel: [[0, 'quelle', 'a', { art: 'fackel', x: 0, y: 3, z: 4 }]],
    'altarfeuer-nah': [[0, 'quelle', 'a', { art: 'feuer', x: 0, y: 12, z: 8 }]],
    'altarfeuer-fern': [[0, 'quelle', 'a', { art: 'feuer', x: 0, y: 110, z: 8 }]],
    tor: [[0, 'einmal', 'tor', { x: 0, y: 16, z: 5 }]],
    magrefa: [[0, 'einmal', 'magrefa', { x: 0, y: 4, z: 0 }]],
    tekiot: [[0, 'einmal', 'tekiot', { x: 0, y: 2, z: 5 }]],
    'hahn-fern': [[0, 'einmal', 'hahn', { x: -90, y: 200, z: 10 }]],
  };
  for (const [name, ablauf] of Object.entries(proben))
    schreibeWav(
      name,
      await rechne({
        dauer: name.startsWith('schritt-') ? 3 : 6,
        ablauf: [hoerer, name === 'tor' ? halle : hof, ...ablauf],
      }),
    );
}

// ---- Die Schnittstelle in der Seite ----

const cdp = await kontext.newCDPSession(page),
  lebend = new Set();
cdp.on('WebAudio.audioNodeCreated', (e) => lebend.add(e.node.nodeId));
cdp.on('WebAudio.audioNodeWillBeDestroyed', (e) => lebend.delete(e.nodeId));
await cdp.send('WebAudio.enable');
const stand = () => page.evaluate(() => window.ton.stand),
  warte = (ms) => page.waitForTimeout(ms);
await page.evaluate(async () => {
  const { erzeugeTon } = await import('/src/ton/index.js');
  window.musik = [];
  window.ton = erzeugeTon({ musik: (f) => window.musik.push(f) });
  window.ton.quelle('f', { art: 'fackel', x: 0, y: 3, z: 4 });
  window.ton.einmal('stab', { x: 0, y: 3, z: 0 });
  document.querySelector('button').onclick = () => window.ton.starte();
});
pruefe('vor der ersten Berührung gibt es keinen Kontext', (await stand()).zustand === 'ohne' && lebend.size === 0);
await page.click('button');
await warte(2500);
let s = await stand();
pruefe('nach der Berührung läuft der Ton, die gemerkte Quelle klingt', s.zustand === 'running' && s.dauernd === 1, s);
pruefe('die Musik wird einmal gedämpft', (await page.evaluate(() => window.musik.join())) === '0.55');
const kehre = async () => {
  await cdp.send('HeapProfiler.collectGarbage');
  await warte(300);
};
await kehre();
const vorher = lebend.size;
for (let runde = 0; runde < 3; runde++) {
  await page.evaluate(async () => {
    for (let i = 0; i < 60; i++) {
      window.ton.einmal(i % 12 ? 'schritt' : 'stab', { x: Math.sin(i), y: 2, z: 0 });
      await new Promise((f) => setTimeout(f, 30));
    }
  });
}
await warte(1200);
await kehre();
s = await stand();
pruefe('180 Einmalgeräusche hinterlassen im Browser keine Knoten', lebend.size <= vorher && s.einmalig === 0, {
  vorher,
  nachher: lebend.size,
});
await page.evaluate(() => window.ton.an(false));
await warte(700);
pruefe(
  'aus: Kontext ausgesetzt, Musik wieder wie eingestellt',
  (await stand()).zustand === 'suspended' && (await page.evaluate(() => window.musik.at(-1))) === 1,
);
await page.evaluate(() => (window.ton.an(true), window.ton.an(false), window.ton.an(true)));
await warte(700);
pruefe('schnell hin und her geschaltet: läuft', (await stand()).zustand === 'running');
const verbirg = (ja) =>
  page.evaluate((ja) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => ja });
    document.dispatchEvent(new Event('visibilitychange'));
  }, ja);
await verbirg(true);
await warte(700);
pruefe('verborgene Seite: ausgesetzt', (await stand()).zustand === 'suspended');
await verbirg(false);
await warte(400);
pruefe('wieder sichtbar: läuft weiter', (await stand()).zustand === 'running' && (await stand()).dauernd === 1);
await page.evaluate(
  () => (window.ton.ende(), window.ton.ende(), window.ton.starte(), window.ton.einmal('stab', { x: 0, y: 0, z: 0 })),
);
await warte(700);
pruefe('ende(): Kontext geschlossen', (await stand()).zustand === 'closed');
const ohne = await page.evaluate(async () => {
  const [a, b] = [window.AudioContext, window.webkitAudioContext];
  window.AudioContext = window.webkitAudioContext = undefined;
  try {
    const { erzeugeTon } = await import('/src/ton/index.js'),
      t = erzeugeTon({});
    t.starte();
    t.hoerer(0, 0, 0, 0);
    t.quelle('a', { art: 'feuer', x: 0, y: 0, z: 0 });
    t.einmal('tor', { x: 0, y: 0, z: 0 });
    t.umgebung({ nacht: 1, raum: 'moked' });
    t.an(false);
    t.laut(0.3);
    t.ende();
    return t.stand.zustand;
  } catch (e) {
    return String(e);
  } finally {
    [window.AudioContext, window.webkitAudioContext] = [a, b];
  }
});
pruefe('ohne Web Audio: still und ohne Fehler', ohne === 'ohne', ohne);
await page.close();

// ---- Musik wird leiser, der Regler bleibt ----

{
  const seite = await kontext.newPage(),
    b = Buffer.alloc(44 + 8000 * 30, 128);
  b.write('RIFF', 0);
  b.writeUInt32LE(b.length - 8, 4);
  b.write('WAVEfmt ', 8);
  for (const [w, ab, n] of [
    [16, 16, 4],
    [1, 20, 2],
    [1, 22, 2],
    [8000, 24, 4],
    [8000, 28, 4],
    [1, 32, 2],
    [8, 34, 2],
    [8000 * 30, 40, 4],
  ])
    b.writeUIntLE(w, ab, n);
  b.write('data', 36);
  await seite.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await seite.route('https://moriahise.github.io/**', (r) =>
    r.fulfill({ body: b, headers: { 'content-type': 'audio/wav' } }),
  );
  adresse.searchParams.set('ansicht', 'klassisch');
  await seite.goto(adresse.href);
  await seite.waitForFunction(() => document.querySelector('#musikan')?.onclick);
  await seite.click('#musikan');
  await seite.waitForTimeout(1500);
  const lies = (f) =>
    seite.evaluate(async (f) => {
      const { MUSIK, daempfe } = await import('/src/ui/musik.js');
      if (f !== undefined) daempfe(f);
      return [
        +MUSIK.ton.volume.toFixed(3),
        MUSIK.wahl.laut,
        document.querySelector('#musiklaut').value,
        JSON.parse(localStorage.minhal_3d_musik).laut,
      ].join();
    }, f);
  pruefe('Musik läuft mit der eingestellten Lautstärke', (await lies()) === '0.6,60,60,60', await lies());
  await lies(0.5);
  await seite.waitForTimeout(150);
  const unterwegs = Number((await lies()).split(',')[0]);
  await seite.waitForTimeout(900);
  pruefe(
    'gedämpft mit weichem Übergang, Einstellung unberührt',
    unterwegs > 0.3 && unterwegs < 0.6 && (await lies()) === '0.3,60,60,60',
    [unterwegs, await lies()],
  );
  await seite.evaluate(() => {
    const r = document.querySelector('#musiklaut');
    r.value = 80;
    r.dispatchEvent(new Event('input'));
  });
  pruefe('Regler wirkt auch während der Dämpfung', (await lies()) === '0.4,80,80,80', await lies());
  await seite.click('#musikweiter');
  await seite.waitForTimeout(400);
  pruefe('das nächste Lied bleibt gedämpft', (await lies()).startsWith('0.4,'), await lies());
  await lies(0);
  await seite.waitForTimeout(900);
  await lies(1);
  await seite.waitForTimeout(900);
  pruefe('danach wieder wie eingestellt', (await lies()) === '0.8,80,80,80', await lies());
}
await browser.close();
console.log(`\n${fehler ? 'FEHLER: ' + fehler : 'Ton: alles in Ordnung'} (${anzahl} Prüfungen)`);
process.exit(fehler ? 1 : 0);
