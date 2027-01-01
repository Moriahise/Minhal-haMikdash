// Haus und Höfe nach Jecheskel 40–43 als Baukörper. Alle Maße kommen aus jecheskel.js; hier entsteht nur, was man sieht.
// Zwei Formen: »stein« bekommt Fugen, »glatt« (Holz, Gold, Bronze, Schatten) nicht.
import { Form, farbe } from './formen.js';
import { GIPFEL } from './hebe.js';
import {
  ALTAR,
  BAU,
  DUCHAN,
  ECKHOEFE,
  ECKMAUER,
  GALERIE,
  HAKEN,
  HOCH,
  HOF,
  KAMMERHOCH,
  KAMMERN,
  KAMMERSCHMAL,
  KIJOR,
  LESARTEN,
  LISCHKAHOCH,
  LISCHKOT,
  ORT,
  SECHZIG,
  SECHZIG_Q,
  STUFENBREIT,
  TISCHE,
  TOR,
  TORE,
  ULAMTREPPE,
  WAND,
  ZELLGANG,
  aufBlatt,
  dreissig,
  eckwaende,
  felder,
  halleVon,
  herd,
  saeulenreihe,
  stufenVon,
  torZu,
  torsaeulen,
} from './jecheskel.js';

const { min, max, floor } = Math;
const [MAUERTON, STEIN, HELL, SIMS, PLATTEN, INNEN, DACH, SCHATTEN, ZEDER, TUERGOLD, GOLD, BRONZE, ROT, GLUT] = ['#e6d3a8', '#eddcb6', '#fbf5e6', '#f6ecd2', '#dccba1', '#e8dbba', '#dfcfa6', '#4c4234', '#8d5a34', '#c9973f', '#e0b04a', '#a8713a', '#a8402f', '#5d4a38'].map(farbe); // prettier-ignore

function blatt() {
  const [stein, glatt] = [new Form(), new Form()],
    p = (x, y, h) => [ORT.x + x, ORT.y + y, GIPFEL + h],
    kasten = (f) => (x0, x1, y0, y1, h0, h1, ton, dach) => {
      const [a, b, c, d] = [min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)];
      f.quader({ x: ORT.x + (a + b) / 2, y: ORT.y + (c + d) / 2, l: b - a, t: d - c }, GIPFEL + h0, GIPFEL + h1, ton, dach === undefined ? {} : { dach }); // prettier-ignore
    },
    [q, g] = [kasten(stein), kasten(glatt)],
    walze = (f, x, y, h0, h1, r, ton, n = 10, r1 = r) => f.walze(p(x, y, h0), p(x, y, h1), r, r1, ton, n);
  /** Unterseite: von unten sichtbare Fläche */
  const decke = (x0, x1, y0, y1, h, ton) => {
    const [a, b, c, d] = [min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)];
    stein.viereck(p(a, c, h), p(b, c, h), p(b, d, h), p(a, d, h), ton);
  };
  /** Säule mit Fuß und Palmen am Kopf (40:16; Raschi: Palmzweige an den Säulen) */
  const saeule = (x, y, h0, h1, r, palme = false) => {
    walze(stein, x, y, h0, h0 + r * 1.2, r * 1.35, SIMS, 10);
    walze(stein, x, y, h0 + r * 1.2, h1 - r * 2.4, r, HELL, 12, r * 0.9);
    walze(stein, x, y, h1 - r * 2.4, h1, r * 0.95, palme ? GOLD : SIMS, 10, r * 1.7);
    if (palme)
      for (let i = 0; i < 8; i++) {
        const w = (i * Math.PI) / 4,
          a = (d, h) => p(x + d * Math.cos(w), y + d * Math.sin(w), h);
        glatt.walze(a(r * 0.8, h1 - r * 4.5), a(r * 2.1, h1 - r * 0.6), r * 0.28, r * 0.1, TUERGOLD, 5);
      }
  };
  return { stein, glatt, p, q, g, decke, saeule, walze };
}

/** Haus und Höfe in der gewählten Lesart; zu(id) = ist dieses Tor gerade verschlossen? → { stein, glatt } */
export function haus(art) {
  const L = LESARTEN[art],
    B = blatt(),
    { stein, glatt, p, q, g, decke, saeule, walze } = B,
    { innen: I, innenAussen: IA, aussen: A, aussenAussen: AA, west: W, westAussen: WA } = HOF,
    [ha, hi, hu] = [HOCH.aussen, HOCH.innen, HOCH.ulam];

  // ---------- Böden ----------
  // Der äußere Hof als Platte; die Kante steht auf dem Berg, der nach Osten fällt
  q(WA, AA, -AA, AA, -8, ha, MAUERTON, PLATTEN);
  q(-150, IA, -IA, IA, ha, hi, STEIN, INNEN);
  // Helle Streifen im Pflaster führen von Tor zu Tor
  for (const t of TORE)
    if (t.hof === 'aussen') {
      const [a, b] = [aufBlatt(t, -5, -11), aufBlatt(t, 5, -71)];
      g(a[0], b[0], a[1], b[1], ha, ha + 0.06, SIMS);
    }

  // ---------- Mauern ----------
  const mauer = (r, seiten, h0, hoch) => {
    const oben = h0 + hoch,
      zug = (x0, x1, y0, y1) => {
        q(x0, x1, y0, y1, h0 - 4, oben, MAUERTON);
        const s = 0.5;
        q(min(x0, x1) - s, max(x0, x1) + s, min(y0, y1) - s, max(y0, y1) + s, oben - 1.6, oben, SIMS);
      };
    for (const s of [-1, 1]) {
      zug(seiten, -TOR.halb, s * r, s * (r + WAND));
      zug(TOR.halb, r + WAND, s * r, s * (r + WAND));
      zug(r, r + WAND - 0.3, s * TOR.halb, s * (r + WAND - 0.3)); // greift in die Ecke
    }
  };
  mauer(A, WA, ha, L.mauer);
  // Flache Pfeiler gliedern die Außenseite (Annahme)
  const pfeiler = (x0, x1, y0, y1) => q(x0, x1, y0, y1, -8, ha + L.mauer - 1.6, STEIN);
  for (let u = 54; u < A; u += 15.5)
    for (const v of [-1, 1]) {
      pfeiler(v * u - 2, v * u + 2, AA - 0.2, AA + 0.9);
      pfeiler(v * u - 2, v * u + 2, -AA + 0.2, -AA - 0.9);
      if (L.galerie) pfeiler(AA - 0.2, AA + 0.9, v * u - 2, v * u + 2);
    }
  for (let u = -147; u <= 147; u += 21) pfeiler(WA + 0.2, WA - 0.9, u - 2, u + 2);
  q(WA, W, -A, A, ha, ha + L.mauer, MAUERTON);
  q(WA - 0.5, W + 0.5, -A, A, ha + L.mauer - 1.6, ha + L.mauer, SIMS);
  mauer(I, -I, hi, INNENMAUER);

  // ---------- Tore ----------
  for (const t of TORE) torbau(t, L, B);

  // ---------- Galerie mit dreißig Kammern (40:17–18) ----------
  const aussentor = Object.fromEntries(TORE.filter((t) => t.hof === 'aussen').map((t) => [t.seite, t])),
    amTor =
      (seite) =>
      (bau, s0, s1, q0, q1, ...rest) => {
        const [a, b] = [aufBlatt(aussentor[seite], s0, q0), aufBlatt(aussentor[seite], s1, q1)];
        bau(a[0], b[0], a[1], b[1], ...rest);
      };
  const G = GALERIE,
    oben = ha + L.mauer; // der Boden der Galerie liegt auf der Höhe der Tore
  for (const f of felder(art)) {
    const a = amTor(f.seite);
    if (!L.galerie) {
      a(q, f.s0, f.s1, -G.pflaster, 0, ha, ha + G.stufe, SIMS);
      continue;
    }
    a(q, f.s0, f.s1, -G.tief, 0, oben - 2, oben, SIMS);
    a(decke, f.s0, f.s1, -G.tief, 0, oben - 2, DACH);
    a(q, f.s0, f.s1, -G.tief, -G.tief + 0.4, oben, oben + 1.9, HELL);
    for (const s of saeulenreihe(f)) {
      const [x, y] = aufBlatt(aussentor[f.seite], s, -G.tief + 0.6);
      saeule(x, y, ha, oben - 2, 0.75);
    }
  }
  for (const k of dreissig(art)) {
    const a = amTor(k.seite),
      m = (k.s0 + k.s1) / 2,
      w = 0.35;
    if (L.galerie) {
      // Die Kammern stehen zur Hälfte auf der Mauer, davor bleibt ein Gang frei
      a(q, k.s0 + w, k.s1 - w, -1.4, G.kammertief, oben, oben + G.kammerhoch, HELL, DACH);
      a(g, m - 1.4, m + 1.4, -1.5, -1.3, oben, oben + 6, ZEDER);
      for (const s of [-1, 1]) a(g, m + s * 4.2 - 0.7, m + s * 4.2 + 0.7, -1.47, -1.3, oben + 3, oben + 6, SCHATTEN);
    } else {
      const h = ha + G.stufe;
      a(q, k.s0 + w, k.s1 - w, -G.malbimtief, 0, h, h + G.malbimhoch, HELL, DACH);
      for (let i = 0; i < 3; i++) {
        a(g, m - 1.2, m + 1.2, -G.malbimtief - 0.1, -G.malbimtief + 0.1, h + i * 5, h + i * 5 + 3.6, i ? SCHATTEN : ZEDER); // prettier-ignore
        if (i) a(q, k.s0 + w, k.s1 - w, -G.malbimtief - 0.3, -G.malbimtief, h + i * 5 - 0.5, h + i * 5, SIMS);
      }
    }
  }
  if (!L.galerie)
    for (const s of SECHZIG) {
      const [x, y] = aufBlatt(aussentor.ost, s, SECHZIG_Q);
      saeule(x, y, -3.5, ha + TOR.zellhoch, 0.5);
    }

  // ---------- Eckhöfe zum Kochen (46:21–24) ----------
  for (const e of ECKHOEFE) {
    for (const [x0, x1, y0, y1] of eckwaende(e)) q(x0, x1, y0, y1, ha, ha + ECKMAUER, STEIN, SIMS);
    const [x0, x1, y0, y1] = herd(e),
      vorn = e.y0 < 0 ? y1 : y0;
    q(x0, x1, y0, y1, ha, ha + 2, STEIN, DACH);
    for (let x = x0 + 2; x < x1 - 1; x += 4) {
      g(x - 0.9, x + 0.9, vorn - 0.06, vorn + 0.06, ha + 0.2, ha + 1.3, GLUT);
      walze(glatt, x, (y0 + y1) / 2, ha + 2, ha + 3.3, 0.8, BRONZE, 9, 1);
    }
  }

  // ---------- Vier lange Häuser (42:1–14) ----------
  for (const k of KAMMERN) {
    const s = k.y0 < 0 ? -1 : 1, // »ihre Türen nach Norden« (42:4): beim nördlichen die Hofseite
      [nah, fern] = s < 0 ? [k.y1, k.y0] : [k.y0, k.y1];
    for (let i = 0; i < 3; i++) {
      const h0 = ha + (i ? KAMMERHOCH[i - 1] : 0),
        h1 = ha + KAMMERHOCH[i],
        weg = i === 2 ? KAMMERSCHMAL : 0; // das oberste Geschoss tritt zurück (42:5–6)
      q(k.x0, k.x1, nah, fern - s * weg, h0, h1, HELL, DACH);
      q(k.x0, k.x1, fern - s * weg - 0.01 * s, fern - s * weg + s * 0.7, h1 - 1.2, h1, SIMS);
      if (weg) q(k.x0, k.x1, fern - 0.5 * s, fern, h0, h0 + 1.8, SIMS); // Brüstung vor dem Umgang
      for (let x = k.x0 + 5; x < k.x1; x += 10) {
        const y = fern - s * weg,
          tuer = !i && floor((x - k.x0) / 10) % 3 === 1;
        g(x - (tuer ? 2 : 1), x + (tuer ? 2 : 1), y - 0.08, y + 0.08, h0 + (tuer ? 0 : 3.5), h0 + (tuer ? 7.5 : 7), tuer ? ZEDER : SCHATTEN); // prettier-ignore
        if (tuer) q(x - 2.8, x + 2.8, y + s * 0.01, y + s * 0.5, h0 + 7.5, h0 + 8.5, SIMS);
      }
      for (const x of [k.x0, k.x1]) // prettier-ignore
        for (let y = k.y0 + 9; y < k.y1 - 6; y += 11) g(x - 0.08, x + 0.08, y - 1, y + 1, h0 + 3.5, h0 + 7, SCHATTEN); // prettier-ignore
    }
  }

  // ---------- Das Haus (40:48–41:26) ----------
  hausbau(B, hi, hu);

  // ---------- Altar (43:13–17) ----------
  const { halb: a2, jesod, sowew, hoch, hoerner, rampe } = ALTAR;
  // Der Jesod fehlt im Südosten: nur je eine Elle im Süden und Osten (Middot 3:1)
  q(-a2, a2 - 1, -a2, a2 - 1, hi, hi + jesod, HELL);
  q(-a2, -a2 + 1, a2 - 1, a2, hi, hi + jesod, HELL);
  q(a2 - 1, a2, -a2, -a2 + 1, hi, hi + jesod, HELL);
  q(-a2 + 1, a2 - 1, -a2 + 1, a2 - 1, hi + jesod, hi + sowew, HELL);
  q(-a2 + 2, a2 - 2, -a2 + 2, a2 - 2, hi + sowew, hi + hoch, HELL);
  // Der rote Faden in der Mitte der Höhe (Middot 3:1)
  for (const s of [-1, 1]) {
    g(-a2 + 0.95, a2 - 0.95, s * (a2 - 1) - 0.05, s * (a2 - 1) + 0.05, hi + 4.9, hi + 5.1, ROT);
    g(s * (a2 - 1) - 0.05, s * (a2 - 1) + 0.05, -a2 + 0.95, a2 - 0.95, hi + 4.9, hi + 5.1, ROT);
    for (const v of [-1, 1]) q(s * (a2 - 2), s * (a2 - 3), v * (a2 - 2), v * (a2 - 3), hi + hoch, hi + hoerner, HELL);
  }
  g(-6, 6, -6, 6, hi + hoch, hi + hoch + 0.15, GLUT);
  {
    const r = rampe.halb,
      [u, o, y0, y1] = [hi, hi + hoch, a2 - 2, rampe.y1];
    stein.viereck(p(-r, y1, u), p(r, y1, u), p(r, y0, o), p(-r, y0, o), SIMS);
    for (const v of [-1, 1]) stein.dreieck(p(v * r, y1, u), p(v * r, y0, u), p(v * r, y0, o), HELL, [v, 0, 0]);
  }

  // ---------- Im inneren Hof ----------
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const b = (DUCHAN.x1 - DUCHAN.x0) / 3;
      q(DUCHAN.x0 + i * b, DUCHAN.x1, s * DUCHAN.y0, s * DUCHAN.y1, hi, hi + [0.5, 1, DUCHAN.hoch][i], SIMS);
    }
  for (const l of LISCHKOT) {
    const [mx, my] = [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2],
      h = hi + 7;
    q(l.x0, l.x1, l.y0, l.y1, hi, hi + LISCHKAHOCH, HELL, DACH);
    q(l.x0 - 0.4, l.x1 + 0.4, l.y0 - 0.4, l.y1 + 0.4, hi + LISCHKAHOCH - 1, hi + LISCHKAHOCH, SIMS);
    if (l.tuer === 'west') g(l.x0 - 0.1, l.x0, my - 1.6, my + 1.6, hi, h, ZEDER);
    if (l.tuer === 'sued') g(mx - 1.6, mx + 1.6, l.y1, l.y1 + 0.1, hi, h, ZEDER);
    if (l.tuer === 'nord') g(mx - 1.6, mx + 1.6, l.y0 - 0.1, l.y0, hi, h, ZEDER);
  }
  for (const [x, y] of TISCHE) {
    q(x - 0.75, x + 0.75, y - 1.1, y + 1.1, hi + 1.5, hi + 1.9, HELL);
    for (const v of [-0.8, 0.8]) q(x - 0.5, x + 0.5, y + v - 0.2, y + v + 0.2, hi, hi + 1.5, HELL);
  }
  for (const [x, y] of HAKEN) {
    walze(stein, x, y, hi, hi + 3.4, 0.45, HELL, 8);
    g(x - 0.55, x + 0.55, y - 0.55, y + 0.55, hi + 3.4, hi + 4.3, ZEDER); // Zedernblock mit den Haken (Middot 3:5)
    for (const v of [-1, 1]) g(x - 0.06, x + 0.06, y + v * 0.55, y + v * 0.85, hi + 3.5, hi + 3.65, BRONZE);
  }
  walze(glatt, ...KIJOR, hi, hi + 2, 1.1, BRONZE, 10, 0.5);
  walze(glatt, ...KIJOR, hi + 2, hi + 3.6, 1, BRONZE, 14, 1.9);

  return { stein: stein.fertig(), glatt: glatt.fertig() };
}
/** Höhe der Mauer um den inneren Hof: Annahme, so dass man vom äußeren Hof Altar und Haus noch ahnt */
const INNENMAUER = 22;

/** Ein Tor: Torrahmen, sechs Zellen mit ihrem Dach, Halle mit Säulen, Stufen (40:6–16) */
function torbau(t, L, { q, g, decke, saeule }) {
  const aussen = t.hof === 'aussen',
    h = aussen ? HOCH.aussen : HOCH.innen,
    fuss = aussen ? -8 : HOCH.aussen - 0.5,
    f = (bau, s0, s1, q0, q1, ...r) => {
      const [a, b] = [aufBlatt(t, s0, q0), aufBlatt(t, s1, q1)];
      bau(a[0], b[0], a[1], b[1], ...r);
    },
    Z = WAND + TOR.tief,
    dach = h + TOR.zellhoch;
  // Sockel der Zellen und der Stufen
  f(q, -TOR.front, TOR.front, WAND, Z, fuss, h, STEIN, INNEN);
  const [o, u] = stufenVon(t);
  if (o > Z) f(q, -STUFENBREIT, STUFENBREIT, Z, o, fuss, h, STEIN, INNEN);
  for (let i = 0; i < u - o; i++)
    f(q, -STUFENBREIT, STUFENBREIT, o + i, o + i + 1, fuss, h - 0.5 * (i + 1), STEIN, SIMS);
  // Torrahmen so hoch wie die Lesart sagt, darüber der Sturz
  for (const v of [-1, 1]) f(q, v * TOR.halb, v * 11, -0.8, WAND + 0.8, h, h + L.tor + 5, HELL);
  f(q, -11, 11, -0.8, WAND + 0.8, h + L.tor, h + L.tor + 5, HELL);
  f(decke, -TOR.halb, TOR.halb, -0.8, WAND + 0.8, h + L.tor, SIMS);
  f(q, -12, 12, -1.6, WAND + 1.6, h + L.tor + 5, h + L.tor + 6.4, SIMS);
  // Türfluegel aus Zeder mit Beschlag: offen an den Wänden, sonst quer im Tor
  const zu = torZu(t.id);
  for (const v of [-1, 1]) {
    const fluegel = (a, b, c, d, ton, h0, h1) => f(g, a, b, c, d, h + h0, h + h1, ton);
    if (zu) {
      fluegel(0, v * TOR.halb, 2.6, 3.4, ZEDER, 0, L.tor);
      for (let k = 4; k < L.tor; k += 7.5) fluegel(0, v * TOR.halb, 2.5, 3.5, TUERGOLD, k, k + 0.8);
    } else {
      fluegel(v * (TOR.halb - 0.02), v * (TOR.halb + 0.6), -5.4, -0.9, ZEDER, 0, L.tor);
      for (let k = 4; k < L.tor; k += 7.5) fluegel(v * (TOR.halb - 0.1), v * (TOR.halb + 0.7), -5.4, -1, TUERGOLD, k, k + 0.8); // prettier-ignore
    }
  }
  // Zellen: außen eine Wand mit Fenstern, innen enger als außen (40:16), ein Gang von Zelle zu Zelle
  for (const v of [-1, 1]) {
    f(q, v * TOR.weit, v * TOR.front, WAND + TOR.zelle, Z, h, dach, HELL);
    let s = TOR.weit;
    for (let i = 0; i < 4; i++) {
      const [a, b] = [v * s, v * (s + 5)];
      if (i < 3) {
        f(q, a, b, WAND, ZELLGANG[0], h, dach, HELL);
        f(q, a, b, ZELLGANG[1], WAND + TOR.zelle, h, dach, HELL);
        f(q, a, b, ZELLGANG[0], ZELLGANG[1], h + 6, dach, HELL);
        f(decke, a, b, ZELLGANG[0], ZELLGANG[1], h + 6, SIMS);
      } else f(q, a, b, WAND, WAND + TOR.zelle, h, dach, HELL);
      if (i < 3) {
        const m = v * (s + 8);
        f(g, m - 0.9, m + 0.9, Z - 0.02, Z + 0.08, h + 4, h + 8, SCHATTEN);
        f(g, m - 0.3, m + 0.3, WAND + TOR.zelle - 0.08, WAND + TOR.zelle, h + 4.6, h + 7.4, SIMS);
      }
      s += 11;
    }
    f(q, v * (TOR.weit - 0.5), v * (TOR.front + 0.5), WAND, Z + 0.5, dach, dach + 1.2, SIMS, DACH);
    f(decke, v * TOR.weit, v * TOR.front, WAND, Z, dach, DACH);
  }
  // Halle: dreizehn breit, acht tief, davor zwei runde Säulen mit Palmen (40:9, 14, 16; Raschi)
  const [h0, h1] = halleVon(t),
    hallhoch = L.tor + 2;
  for (const v of [-1, 1]) f(q, v * TOR.halle, v * (TOR.halle + TOR.hallwand), h0, h1, h, h + hallhoch, HELL);
  const [d0, d1] = [h0 - (aussen ? 0.6 : 0), h1 + (aussen ? 0 : 0.6)];
  f(q, -TOR.halle - TOR.hallwand - 0.6, TOR.halle + TOR.hallwand + 0.6, d0, d1, h + hallhoch, h + hallhoch + 3, SIMS, DACH); // prettier-ignore
  f(decke, -TOR.halle, TOR.halle, h0, h1, h + hallhoch, SIMS);
  for (const [s, v] of torsaeulen(t)) {
    const [x, y] = aufBlatt(t, s, v);
    saeule(x, y, aussen ? h : h - 0.6, h + L.saeule, 1, true);
  }
  // Fenster der Halle
  for (const v of [-1, 1])
    for (let k = 9; k < hallhoch - 5; k += 11) {
      const s = v * (TOR.halle + TOR.hallwand),
        m = (h0 + h1) / 2;
      f(g, s - 0.06, s + 0.06, m - 0.9, m + 0.9, h + k, h + k + 4, SCHATTEN);
    }
}

/** Ulam, Heichal und Zellen; das Innere ist verschlossen */
function hausbau({ glatt, p, q, g, decke, saeule }, hi, hu) {
  const H = HOCH.haus,
    { vorn, leib, zellen, zellhoch, tor, torhoch } = BAU,
    U = ULAMTREPPE;
  // Stufen und Absatz
  for (let i = 0; i < U.unten - U.oben; i++) q(-52, U.oben + i + 1, -U.halb, U.halb, hi, hu - 0.5 * (i + 1), SIMS);
  q(-66, U.oben, -U.halb, U.halb, hi, hu, SIMS, INNEN);
  // Vorderwand: fünf dick, das Tor vierzehn breit (40:48), dahinter der Ulam, elf tief und zwanzig lang (40:49)
  for (const v of [-1, 1]) {
    q(vorn.x0 + 5, vorn.x1, v * tor, v * vorn.halb, hi, H, HELL);
    q(vorn.x0, vorn.x0 + 5, v * 10, v * vorn.halb, hi, H, HELL);
    q(-66, vorn.x0, v * 10, v * leib.halb, hi, H, HELL);
  }
  q(vorn.x0 + 5, vorn.x1, -tor, tor, hu + torhoch, H, HELL);
  decke(vorn.x0 + 5, vorn.x1, -tor, tor, hu + torhoch, SIMS);
  // Fünf Balken über dem Tor, jeder zwei Ellen breiter als der untere (Middot 3:7)
  for (let i = 0; i < 5; i++) {
    const b = tor + 1 + i,
      y = hu + torhoch + i * 2;
    g(vorn.x1, vorn.x1 + 0.35, -b, b, y, y + 1, ZEDER);
    q(vorn.x1, vorn.x1 + 0.25, -b, b, y + 1, y + 2, SIMS);
  }
  // Dach, Gesims und die Brüstung mit goldenen Spitzen (Middot 4:6)
  q(vorn.x0 - 0.6, vorn.x1 + 0.8, -vorn.halb - 0.8, vorn.halb + 0.8, H - 4, H - 2.6, SIMS);
  q(vorn.x0, vorn.x1, -vorn.halb, vorn.halb, H - 0.5, H, HELL, DACH);
  q(leib.x0, -66, -leib.halb, leib.halb, hi + zellhoch - 0.5, H, HELL, DACH);
  q(-66, vorn.x0 + 5, -10, 10, hu + 85, H, HELL, DACH); // über dem Ulam
  decke(-66, vorn.x0 + 5, -10, 10, hu + 85, SIMS);
  for (let x = leib.x0 + 1; x < vorn.x0; x += 3) for (const v of [-1, 1]) glatt.walze(p(x, v * (leib.halb - 0.5), H), p(x, v * (leib.halb - 0.5), H + 1.4), 0.22, 0.02, GOLD, 5, false); // prettier-ignore
  for (let y = -vorn.halb + 1; y <= vorn.halb; y += 3) glatt.walze(p(vorn.x1 - 0.5, y, H), p(vorn.x1 - 0.5, y, H + 1.4), 0.22, 0.02, GOLD, 5, false); // prettier-ignore
  // Wand des Heichal mit dem Tor, zehn breit (41:2); Türen mit Cheruwim und Palmen stehen hier nur als Goldflächen (41:25)
  q(-72, -66, -10, 10, hi, H - 1, HELL);
  for (const v of [-1, 1]) {
    g(-66, -65.8, v * 0.08, v * 5, hu, hu + 20, GOLD);
    for (let k = 0; k < 4; k++) g(-65.82, -65.7, v * 0.7, v * 4.4, hu + 1 + k * 4.8, hu + 4.9 + k * 4.8, TUERGOLD);
    q(-66, -65.4, v * 5, v * 6.6, hu, hu + 21.6, HELL);
  }
  q(-66, -65.4, -6.6, 6.6, hu + 20, hu + 21.6, HELL);
  // Zwei Säulen an den Pfosten (40:49)
  for (const v of [-1, 1]) saeule(-48.4, v * 9, hu, hu + 23, 1.1, true);
  // Zellen in drei Geschossen ringsum, jedes eine Elle breiter (41:5–7); davor fünf Ellen frei (41:9, 11)
  for (let i = 0; i < 3; i++) {
    const [h0, h1] = [i, i + 1].map((v) => hi + (v * zellhoch) / 3),
      raus = 0.35 * i; // von außen nur als Gesims zu sehen
    q(zellen.x0 - raus, zellen.x1, -zellen.halb - raus, zellen.halb + raus, h0, h1, HELL, DACH);
    q(zellen.x0 - raus - 0.5, zellen.x1 + 0.3, -zellen.halb - raus - 0.5, zellen.halb + raus + 0.5, h1 - 0.9, h1, SIMS, DACH); // prettier-ignore
    for (let k = 0; k < 5; k++) {
      const x = zellen.x0 + 13 + k * 16;
      for (const v of [-1, 1]) {
        const y = v * (zellen.halb + raus);
        g(x - 0.5, x + 0.5, y - 0.06, y + 0.06, h0 + 1.7, h0 + 3.6, SCHATTEN);
      }
    }
    g(zellen.x0 - raus - 0.06, zellen.x0 - raus + 0.06, -0.5, 0.5, h0 + 1.7, h0 + 3.6, SCHATTEN);
  }
  // Fenster hoch oben im Heichal, »durchsichtig und verschlossen« (41:16)
  for (let k = 0; k < 4; k++) for (const v of [-1, 1]) g(-76 - k * 9, -74.6 - k * 9, v * leib.halb - 0.06, v * leib.halb + 0.06, hi + 45, hi + 52, SCHATTEN); // prettier-ignore
}

/** Von fern: dieselben Baukörper in wenigen Flächen */
export function fern() {
  const { stein, q } = blatt(),
    { innen: I, innenAussen: IA, aussen: A, aussenAussen: AA, westAussen: WA } = HOF,
    { aussen: ha, innen: hi, haus: H } = HOCH;
  q(WA, AA, -AA, AA, -8, ha, MAUERTON, PLATTEN);
  q(-150, IA, -IA, IA, ha, hi, STEIN, INNEN);
  for (const [r, w, h0, h1] of [
    [A, WA, ha, ha + 50],
    [I, -I, hi, hi + INNENMAUER],
  ]) {
    // prettier-ignore
    for (const s of [-1, 1]) q(w, r + WAND, s * r, s * (r + WAND), h0, h1, MAUERTON);
    q(r, r + WAND, -r, r, h0, h1, MAUERTON);
  }
  q(WA, WA + WAND, -A, A, ha, ha + 50, MAUERTON);
  for (const k of KAMMERN) q(k.x0, k.x1, k.y0, k.y1, ha, ha + 30, HELL, DACH);
  q(-14, 14, -14, 14, hi, hi + 9, HELL);
  q(-150, -65, -35, 35, hi, hi + BAU.zellhoch, HELL, DACH);
  q(-140, -60, -16, 16, hi, H, HELL, DACH);
  q(-60, -50, -50, 50, hi, H, HELL, DACH);
  for (const t of TORE) {
    const h = t.hof === 'aussen' ? ha : hi,
      [a, b] = [aufBlatt(t, -11, -8), aufBlatt(t, 11, 17)];
    q(a[0], b[0], a[1], b[1], h, h + 56, HELL);
  }
  return stein.fertig();
}
