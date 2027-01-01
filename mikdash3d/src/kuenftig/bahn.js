// Die Bahn zwischen den Hauptstädten: Strecke, Damm, Einschnitt, Brücke, Tunnel, Fahrt und Halte. Reine Rechnung.
// Die Strecke kommt aus blaupause/data/land/bahn.hoehe (staedtebau/bahn.py). Achsen: x = Osten, y = Süden, h = Höhe, alles
// in Ellen vom Haus aus. Die Fahrt rechnet mit einem mitwandernden Nullpunkt (siehe bahnbau.js), damit nichts zittert.
import { ELLE } from './masse.js';
import { STAEDTE, STAMM_VON } from './land.js';
import { zufall } from './ort.js';

const { min, max, abs, floor, round, hypot, atan2, sqrt, PI, sin, cos } = Math;
export const KM = 1000 / ELLE; // Ellen je Kilometer
const m = (meter) => meter / ELLE;
export const GLEIS = m(4.6); // Abstand der beiden Gleise
export const PLANUM = 12; // halbe Breite des Unterbaus
export const UNTERBAU = 1.6; // so tief liegt er unter der Schienenkante
const FUELLT = 0.62, // Neigung der Dämme
  SCHNEIDET = 0.9; // und der Einschnitte
export const HOCH = m(12), // darüber eine Brücke
  TIEF = m(14); // darunter ein Tunnel
export const BAND = m(460); // so weit zu jeder Seite ist der Boden genau
/** Schnellste Fahrt und Kräfte: 200 km/h, in Kurven so viel, wie angenehm ist. Annahme */
export const FAHRT = { schnell: m(200 / 3.6), seitlich: m(1.7), antritt: m(0.55) };
/** Der Zug: drei Wagen, Länge, Breite, Höhe des Bodens und des Daches über der Schiene */
export const ZUG = { wagen: 3, l: m(25), luecke: 1.6, b: m(3.1), boden: 2.3, dach: 8.6, fenster: [4.1, 6.9] };
export const STEIG = { l: m(170), innen: GLEIS / 2 + ZUG.b / 2 + 0.25, breit: 14, h: 2.2 };
const spline = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const steilt = (a, b, c, d, t) => 0.5 * (c - a + t * (2 * (2 * a - 5 * b + 4 * c - d) + t * 3 * (3 * (b - c) + d - a)));

/** Eine Zeile JSON, dann Strecke, Höhen und Bodenbedeckung, alles in Differenzen */
export async function entpackeBahn(puffer) {
  const strom = new Blob([puffer]).stream().pipeThrough(new DecompressionStream('deflate')),
    roh = new Uint8Array(await new Response(strom).arrayBuffer()),
    ende = roh.indexOf(10),
    kopf = JSON.parse(new TextDecoder().decode(roh.subarray(0, ende))),
    werte = new DataView(roh.buffer, roh.byteOffset + ende + 1),
    { n, block, kacheln } = kopf;
  let k = 0;
  const reihe = (teiler) => {
    const z = new Float64Array(n);
    for (let i = 0, v = 0; i < n; i++, k += 4) z[i] = (v += werte.getInt32(k, true)) / teiler / ELLE;
    return z;
  };
  [kopf.px, kopf.py, kopf.ph] = [reihe(1), reihe(1), reihe(10)];
  return { ...kopf, platten: lesePlatten(werte, k, kacheln, block) };
}
/** Die Kacheln des Geländes ab Stelle k: Höhen in halben Metern als Differenzen, dann die Bodenbedeckung */
export function lesePlatten(werte, k, kacheln, block) {
  const platten = kacheln.map(([i, j]) => {
    const z = new Float32Array(block * block);
    let zeile = 0;
    for (let b = 0; b < block; b++) {
      let v = 0;
      for (let a = 0; a < block; a++, k += 2) {
        const d = werte.getInt16(k, true);
        v = a ? v + d : (zeile += d);
        z[b * block + a] = v / 2;
      }
    }
    return { i, j, z };
  });
  for (const p of platten) {
    p.art = new Uint8Array(werte.buffer, werte.byteOffset + k, block * block);
    k += block * block;
  }
  return platten;
}
/** Alle Kacheln in ein Gitter; wo keine liegt, steht NaN und 255 */
function rastere(platten, block) {
  const X = platten.map((p) => p.i),
    Y = platten.map((p) => p.j),
    [x0, y0] = [min(...X) * block, min(...Y) * block],
    [nx, ny] = [(max(...X) + 1) * block - x0, (max(...Y) + 1) * block - y0],
    z = new Float32Array(nx * ny).fill(NaN),
    art = new Uint8Array(nx * ny).fill(255);
  for (const p of platten)
    for (let b = 0; b < block; b++) {
      const o = (p.j * block + b - y0) * nx + p.i * block - x0;
      z.set(p.z.subarray(b * block, (b + 1) * block), o);
      art.set(p.art.subarray(b * block, (b + 1) * block), o);
    }
  return { x0, y0, nx, ny, z, art };
}

/**
 * daten: entpackeBahn; land: Höhe in Metern für (km, km) aus dem Relief, wo die Kacheln enden; mehr: Kacheln, die die Straßen
 * mitbringen (landwege.js)
 */
export function erzeugeBahn(daten, land, mehr = []) {
  const { n, px, py, ph } = daten,
    platten = [...daten.platten, ...mehr],
    { nx, ny, x0, y0, z, art: decke } = rastere(platten, daten.block),
    S = m(daten.schritt),
    G = daten.gitter * KM,
    LAENGE = (n - 1) * S;
  // ---------- Gelände ----------
  const wert = (i, j) => {
      const v = i < x0 || j < y0 || i >= x0 + nx || j >= y0 + ny ? NaN : z[(j - y0) * nx + i - x0];
      return (v === v ? v : land(i * daten.gitter, j * daten.gitter)) / ELLE;
    },
    genau = (i, j) => i >= x0 && j >= y0 && i < x0 + nx && j < y0 + ny && decke[(j - y0) * nx + i - x0] !== 255;
  /** Boden vor dem Bau der Bahn */
  function natur(x, y) {
    const [u, v] = [x / G, y / G],
      [i, j] = [floor(u), floor(v)],
      [a, b] = [u - i, v - j],
      q = (k) => spline(wert(i - 1, j + k), wert(i, j + k), wert(i + 1, j + k), wert(i + 2, j + k), a),
      Q = sin(x * 0.013 + 1.3 * sin(y * 0.007)); // ein wenig Unruhe, damit der Boden nicht wie gegossen aussieht
    return spline(q(-1), q(0), q(1), q(2), b) + 1.6 * Q * sin(y * 0.011);
  }
  /** 0 Wasser, 1 Wald, 2 Busch, 3 Gras, 4 Acker, 5 kahl */
  const klasse = (x, y) => {
    const [i, j] = [round(x / G), round(y / G)];
    return genau(i, j) ? decke[(j - y0) * nx + i - x0] : 5;
  };
  // ---------- Strecke ----------
  const bei = (a, i) => a[max(0, min(n - 1, i))];
  function ort(s) {
    const u = max(0, min(n - 1.0001, s / S)),
      i = floor(u),
      t = u - i,
      f = (a, w) => w(bei(a, i - 1), bei(a, i), bei(a, i + 1), bei(a, i + 2), t),
      [tx, ty] = [f(px, steilt), f(py, steilt)],
      l = hypot(tx, ty) || 1;
    return { x: f(px, spline), y: f(py, spline), h: f(ph, spline), tx: tx / l, ty: ty / l, w: atan2(ty, tx), steil: f(ph, steilt) / S }; // prettier-ignore
  }
  /** Punkt neben der Strecke: b Ellen nach rechts, in Fahrtrichtung Süden gesehen */
  const neben = (s, b) => {
    const o = ort(s);
    return [o.x - o.ty * b, o.y + o.tx * b, o];
  };
  const eimer = new Map(),
    E = KM; // Fächer von einem Kilometer
  for (let i = 0; i < n; i++) {
    const k = floor(px[i] / E) * 4096 + floor(py[i] / E);
    if (!eimer.has(k)) eimer.set(k, []);
    eimer.get(k).push(i);
  }
  /** Nächster Punkt der Strecke, höchstens einen Kilometer entfernt: { s, b } mit b = Abstand nach rechts; sonst null */
  function naechst(x, y) {
    let [best, k] = [E * E, -1];
    const [a, b] = [floor(x / E), floor(y / E)];
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++)
        for (const q of eimer.get(i * 4096 + j) ?? []) {
          const d = (px[q] - x) ** 2 + (py[q] - y) ** 2;
          if (d < best) [best, k] = [d, q];
        }
    if (k < 0) return null;
    let s = k * S,
      o;
    for (let i = 0; i < 3; i++) {
      o = ort(s);
      s = max(0, min(LAENGE, s + max(-S, min(S, (x - o.x) * o.tx + (y - o.y) * o.ty))));
    }
    o = ort(s);
    return { s, b: (y - o.y) * o.tx - (x - o.x) * o.ty };
  }
  // Damm und Einschnitt, Brücke oder Tunnel je hundert Meter; kurze Stücke gehen im Nachbarn auf
  const bau = new Uint8Array(n); // 0 Erde, 1 Brücke, 2 Tunnel
  for (let i = 0; i < n; i++) {
    const d = ph[i] - natur(px[i], py[i]);
    bau[i] = d > HOCH ? 1 : d < -TIEF ? 2 : 0;
  }
  const halte = [
    ...daten.halte.map((h) => ({ ...h, art: 'stadt', stamm: STAMM_VON[h.id] ?? null, name: h.id === 'stadt' ? 'Jerusalem' : STAEDTE.find((q) => q.id === h.id).name.replace(/ \(.*/, '') })), // prettier-ignore
    ...daten.felder.map((f) => ({
      ...f,
      id: 'feld-' + f.stamm.toLowerCase(),
      art: 'feld',
      name: 'Feld in ' + f.stamm,
    })),
  ]
    .map((h) => ({ ...h, s: m(h.s) }))
    .sort((a, b) => a.s - b.s);
  const laeufe = () => {
    const l = [];
    for (let i = 0; i < n; i++) (l.at(-1)?.art === bau[i] ? l.at(-1) : l[l.push({ art: bau[i], a: i }) - 1]).b = i;
    return l;
  };
  for (const h of halte) bau.fill(0, max(0, round(h.s / S) - 3), round(h.s / S) + 4);
  for (const kurz of [2, 1])
    laeufe().forEach((q, i, l) => {
      if (q.b - q.a + 1 > kurz || !i || i === l.length - 1) return;
      if (halte.some((h) => abs(h.s / S - (q.a + q.b) / 2) < 5)) return;
      if (q.art === 0 ? l[i - 1].art === l[i + 1].art : true) bau.fill(q.art === 0 ? l[i - 1].art : 0, q.a, q.b + 1);
    });
  const stuecke = laeufe().map((q) => ({ art: q.art, s0: q.a ? (q.a - 0.5) * S : 0, s1: q.b < n - 1 ? (q.b + 0.5) * S : LAENGE })); // prettier-ignore
  const bauart = (s) => bau[max(0, min(n - 1, round(s / S)))];
  /** Boden im Abstand b von der Strecke, wenn dort Erde bewegt ist. natur = Höhe vorher */
  function gebaut(g, art, planum, b) {
    if (art) return g;
    const a = abs(b) - PLANUM;
    if (a <= 0) return planum;
    return g > planum ? min(g, planum + a * SCHNEIDET) : max(g, planum - a * FUELLT);
  }
  function boden(x, y) {
    const g = natur(x, y),
      q = naechst(x, y);
    if (!q || abs(q.b) > 140) return g;
    return gebaut(g, bauart(q.s), ort(q.s).h - UNTERBAU, q.b);
  }
  // ---------- Fahrt ----------
  const v = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [max(0, i - 3), i, min(n - 1, i + 3)],
      [ux, uy, wx, wy] = [px[b] - px[a], py[b] - py[a], px[c] - px[b], py[c] - py[b]],
      r = (hypot(ux, uy) * hypot(wx, wy) * hypot(px[c] - px[a], py[c] - py[a])) / max(1e-6, 2 * abs(ux * wy - uy * wx));
    v[i] = min(FAHRT.schnell, sqrt(r * FAHRT.seitlich));
  }
  const dazu = 2 * FAHRT.antritt * S;
  for (let i = 1; i < n; i++) v[i] = min(v[i], sqrt(v[i - 1] ** 2 + dazu));
  for (let i = n - 2; i >= 0; i--) v[i] = min(v[i], sqrt(v[i + 1] ** 2 + dazu));
  /** So schnell darf der Zug an der Stelle s höchstens sein, in Ellen je Sekunde */
  const erlaubt = (s) => {
    const u = max(0, min(n - 1.001, s / S)),
      i = floor(u);
    return v[i] + (v[i + 1] - v[i]) * (u - i);
  };
  /** Ein Stück Fahrt: zug = { s, v } auf ziel zu, dt Sekunden; hält genau am Ziel. Gibt true zurück, wenn er steht */
  function fahre(zug, ziel, dt) {
    const teile = Math.ceil(dt / 0.25);
    for (let i = 0; i < teile; i++) {
      const d = dt / teile,
        weit = abs(ziel - zug.s);
      if (weit < 0.5) {
        [zug.s, zug.v] = [ziel, 0];
        return true;
      }
      zug.v = max(0.6, min(zug.v + FAHRT.antritt * d, erlaubt(zug.s), sqrt(2 * FAHRT.antritt * weit)));
      zug.s += Math.sign(ziel - zug.s) * min(weit, zug.v * d);
    }
    return false;
  }
  /** Fahrzeit in Sekunden */
  function dauer(von, nach) {
    let t = 0;
    const lang = abs(nach - von),
      ds = S / 2;
    for (let a = ds / 2; a < lang; a += ds) {
      const s = von + Math.sign(nach - von) * a;
      t += min(ds, lang) / min(erlaubt(s), sqrt(2 * FAHRT.antritt * min(a, lang - a)));
    }
    return t;
  }
  // ---------- Sonnenfelder ----------
  const sonne = Object.entries(daten.sonne).flatMap(([stamm, k]) =>
    k.map(([x, y]) => ({ stamm, x: x * KM, y: y * KM })),
  );
  return { id: 'bahn', art: 'bahn', n, S, PLANUM, UNTERBAU, vorhanden: new Set(platten.map((p) => p.i + '|' + p.j)), G, LAENGE, kopf: daten, halte, stuecke, sonne, natur, klasse, genau, wert, ort, neben, naechst, boden, gebaut, bauart, erlaubt, fahre, dauer }; // prettier-ignore
}

// ---------- Der Halt auf dem Feld ----------
/**
 * Was ein Anteil zeigt. »Keiner ist, der nicht Anteil hat an Berg, Schefela und Tal« (Bawa Batra 122a). frucht: Art der
 * Pflanze (szene.js pflanzform); herde: Rinder im Tal, Schafe und Ziegen nur in Wald und Wildnis (Bawa Kamma 7:7; 79b)
 */
// prettier-ignore
export const FLUR = {
  Dan: { korn: 2, frucht: 5, herde: 'schaf' }, Ascher: { korn: 1, frucht: 4, herde: 'rind' }, Naftali: { korn: 1, frucht: 3, herde: 'rind' },
  Menasche: { korn: 1, frucht: 4, herde: 'rind' }, Efrajim: { korn: 1, frucht: 3, herde: 'rind' }, Reuven: { korn: 1, frucht: 4, herde: 'rind' },
  Jehuda: { korn: 1, frucht: 3, herde: 'rind' }, Binjamin: { korn: 2, frucht: 4, herde: 'schaf' }, Schimon: { korn: 2, frucht: 6, herde: 'schaf' },
  Jissachar: { korn: 2, frucht: 5, herde: 'schaf' }, Sevulun: { korn: 2, frucht: 7, herde: 'schaf' }, Gad: { korn: 2, frucht: 7, herde: 'schaf' },
};
/** Lage um den Halt: a längs der Bahn nach Süden, b davon weg; Ellen */
export const HOF = {
  korn: { a0: -150, a1: -30, b0: 70, b1: 150, ecke: { a: 26, b: 20 } }, // 26 × 20 von 120 × 80: mehr als der sechzigste Teil (Pea 1:2)
  frucht: { a0: 34, a1: 150, b0: 70, b1: 160 },
  herde: { a: 0, b: 265, r: 62 },
  pferch: { a: 0, b: 205, l: 44, t: 30, tor: 3.2 },
  halb: 420,
};
export const ZAEHLT = 1.5; // Sekunden von einem Tier zum nächsten
export function erzeugeHof(bahn, stamm) {
  const halt = bahn.halte.find((h) => h.art === 'feld' && h.stamm === stamm),
    flur = FLUR[stamm],
    o = bahn.ort(halt.s),
    // Die flachere Seite
    rau = (r) => {
      let [a, b] = [1e9, -1e9];
      for (let i = -150; i <= 150; i += 50)
        for (let j = 60; j <= 330; j += 45) {
          const h = bahn.natur(o.x + o.tx * i - o.ty * j * r, o.y + o.ty * i + o.tx * j * r);
          [a, b] = [min(a, h), max(b, h)];
        }
      return b - a + (r > 0 ? 0 : 2);
    },
    seite = rau(1) <= rau(-1) ? 1 : -1,
    /** Aus dem Bild des Halts in die Welt: b immer auf der Seite des Feldes */
    aus = (a, b) => [o.x + o.tx * a - o.ty * b * seite, o.y + o.ty * a + o.tx * b * seite],
    ein = (x, y) => [(x - o.x) * o.tx + (y - o.y) * o.ty, ((y - o.y) * o.tx - (x - o.x) * o.ty) * seite],
    richtung = (a, b) => atan2(o.ty * a + o.tx * b * seite, o.tx * a - o.ty * b * seite),
    { korn: K, frucht: F, herde: W, pferch: P } = HOF,
    pflanzen = { korn: [], ecke: [], frucht: [] },
    saat = halt.s % 97;
  for (let a = K.a0; a < K.a1; a += 1.9)
    for (let b = K.b0; b < K.b1; b += 1.9) {
      const i = a * 71 + b * 13 + saat,
        q = { a: a + zufall(i), b: b + zufall(i + 0.3), art: flur.korn, g: 0.85 + zufall(i + 0.6) * 0.3, dreh: zufall(i + 0.9) * 6 }; // prettier-ignore
      // Die Ecke liegt am Ende, wo der Schnitter aufhört, und nahe am Weg (Rabbi Schimon, Pea 1:3; Schabbat 23a)
      (a > K.a1 - K.ecke.a && b < K.b0 + K.ecke.b ? pflanzen.ecke : pflanzen.korn).push(q);
    }
  pflanzen.korn.sort((p, q) => q.a - p.a); // geschnitten wird vom hinteren Ende her
  const [da, db] = { 3: [9, 6.2], 7: [22, 22] }[flur.frucht] ?? [17, 17];
  for (let a = F.a0; a <= F.a1; a += da)
    for (let b = F.b0; b <= F.b1; b += db) {
      const i = a * 31 + b * 7 + saat;
      pflanzen.frucht.push({ a, b, art: flur.frucht, g: 0.85 + zufall(i) * 0.3, dreh: flur.frucht === 3 ? richtung(1, 0) * -1 + PI / 2 : zufall(i) * 6 }); // prettier-ignore
    }
  const zahl = flur.herde === 'rind' ? 24 : 43,
    tiere = Array.from({ length: zahl }, (_, i) => ({
      i,
      r: W.r * sqrt(zufall(i + saat)),
      w: zufall(i + saat + 0.5) * 2 * PI,
      ziege: flur.herde === 'schaf' && i % 4 === 1,
      hell: zufall(i * 3 + saat),
    }));
  /**
   * Die Tiere zur Zeit t: Lage a, b, Richtung. gezaehlt = Sekunden seit Beginn des Zählens; dann stehen sie im Pferch und
   * gehen einzeln durch die enge Tür, »dass nicht zwei auf einmal hinauskönnen« (Bechorot 9:7)
   */
  function herde(t, gezaehlt, schabbat) {
    return tiere.map((q) => {
      const grast = () => {
        const u = schabbat ? q.i : t * 0.021 * (q.i % 2 ? 1 : -1) + q.w,
          r = q.r + 5 * sin(u * 3 + q.i),
          still = sin(t * 0.13 + q.i * 2.1) > 0.1;
        return { a: W.a + r * cos(u), b: W.b + r * sin(u) * 0.8, w: richtung(-sin(u) * (q.i % 2 ? 1 : -1), cos(u) * (q.i % 2 ? 1 : -1)), frisst: still }; // prettier-ignore
      };
      if (gezaehlt == null) return { ...q, ...grast(), rot: false };
      const zeit = gezaehlt - q.i * ZAEHLT, // da geht es durch die Tür
        rot = q.i % 10 === 9 && zeit > 0.4,
        spalte = q.i % 8,
        zeile = floor(q.i / 8),
        platz = [P.a - 17 + spalte * 4.9, P.b - 9 + zeile * 4.4];
      if (zeit < -1.4) return { ...q, a: platz[0], b: platz[1], w: richtung(0, 1), frisst: false, rot };
      if (zeit < 0) {
        const u = (zeit + 1.4) / 1.4;
        return { ...q, a: platz[0] + (P.a - platz[0]) * u, b: platz[1] + (P.b + P.t / 2 - platz[1]) * u, w: richtung(P.a - platz[0], P.b + P.t / 2 - platz[1] + 0.1), frisst: false, rot }; // prettier-ignore
      }
      const ziel = [W.a + q.r * cos(q.w), W.b + q.r * sin(q.w) * 0.8],
        von = [P.a, P.b + P.t / 2],
        weit = hypot(ziel[0] - von[0], ziel[1] - von[1]),
        u = min(1, (zeit * 5.5) / weit);
      return { ...q, a: von[0] + (ziel[0] - von[0]) * u, b: von[1] + (ziel[1] - von[1]) * u, w: richtung(ziel[0] - von[0], ziel[1] - von[1]), frisst: u === 1, rot }; // prettier-ignore
    });
  }
  /** Leute auf dem Feld. geerntet 0 … 1; am Schabbat ruht die Arbeit, die Hirten bleiben bei den Tieren */
  function leute(t, { geerntet = 0, erntet = false, zaehlt = false, schabbat = false } = {}) {
    const aus1 = [],
      steh = (a, b, w, farbe, geht = false, art = 'gross') => aus1.push({ a, b, w, farbe, geht, art });
    steh(W.a - W.r - 9, W.b - 6 + 3 * sin(t * 0.05), richtung(1, 0.1), 0.15);
    if (flur.herde === 'schaf') steh(W.a + W.r * 0.7, W.b - W.r * 0.75, richtung(-0.5, 0.7), 0.6);
    if (zaehlt) {
      steh(P.a + 5.5, P.b + P.t / 2 + 3, richtung(-1, -0.2), 0.95);
      steh(P.a - 6, P.b + P.t / 2 + 4, richtung(1, -0.3), 0.4);
    }
    if (!schabbat) {
      const front = K.a0 + (K.a1 - K.a0) * geerntet;
      for (let i = 0; i < 5; i++) {
        const b = K.b0 + 8 + i * 15 + (erntet ? 5 * sin(t * 0.7 + i) : 0);
        if (geerntet > 0.8 && b < K.b0 + K.ecke.b + 4) continue;
        steh(
          min(front, K.a1) - 2.4 - zufall(i) * 2,
          b,
          richtung(1, erntet ? 0.4 * cos(t * 0.7 + i) : 0),
          0.1 + i * 0.17,
          erntet,
        );
      }
      // Arme und Fremde kommen zur Ecke
      if (geerntet >= 1)
        for (let i = 0; i < 4; i++)
          steh(K.a1 - K.ecke.a - 2 + i * 7, K.b0 + (i % 2 ? K.ecke.b + 2 : -2.5), richtung(0, i % 2 ? -1 : 1), 0.33 + i * 0.16, false, i === 2 ? 'kind' : i === 3 ? 'alt' : 'gross'); // prettier-ignore
      for (let i = 0; i < 3; i++)
        steh(F.a0 + 26 + i * 33, F.b0 + 9.3 + i * 17, richtung(sin(i * 5), cos(i * 4)), 0.25 + i * 0.3);
    }
    return aus1;
  }
  return { stamm, halt, flur, seite, o, aus, ein, richtung, pflanzen, tiere, herde, leute };
}
export const wegwinkel = (w) => w + PI / 2; // aus der Richtung im Kartenbild (0 = Osten) in den Blick (0 = Norden)
