// Haus und Höfe nach Jecheskel 40–43 als Baukörper. Alle Maße kommen aus jecheskel.js; hier entsteht nur, was man sieht.
// Zwei Formen: »stein« bekommt Fugen, »glatt« (Holz, Gold, Bronze, Schatten) nicht.
import { Form, farbe } from './formen.js';
import { GIPFEL } from './hebe.js';
import {
  ALTAR,
  BAU,
  DURCHLASS,
  DUCHAN,
  ECKHOEFE,
  ECKMAUER,
  GALERIE,
  HAKEN,
  HOCH,
  HOF,
  KAMMERHOCH,
  KAMMERN,
  KAMMERRAUM,
  KAMMERSCHMAL,
  KIJOR,
  LOECHER,
  KLEINE_RAMPEN,
  LESARTEN,
  LISCHKAHOCH,
  LISCHKOT,
  MAARACHA,
  NISCHE,
  ORT,
  SECHZIG,
  NASSITISCH,
  SECHZIG_Q,
  STUFENBREIT,
  TISCHE,
  TOR,
  TORE,
  TREPPE,
  WAND,
  ZELLGANG,
  aufBlatt,
  dreissig,
  eckwaende,
  felder,
  halleVon,
  herd,
  herd2,
  kammerraum,
  saeulenreihe,
  stufenVon,
  torVonHand,
  torZu,
  toepfe,
  torsaeulen,
  treppen,
} from './jecheskel.js';
import { BRONZE, DACH, GLUT, GOLD, HELL, INNEN, MAUERTON, PLATTEN, ROT, SCHATTEN, SCHNITTFLAECHE, SIMS, STEIN, TUERGOLD, ZEDER } from './hausfarben.js'; // prettier-ignore
import { hausbau, kammer, kueche, waschkammer } from './innenbau.js';

const { min, max, floor } = Math;

/** Sammelt Formen auf dem Blatt des Hauses. schnitt = Höhe, über der nichts mehr entsteht (das aufgeschnittene Haus) */
function blatt(schnitt = Infinity, [stein, glatt] = [new Form(), new Form()]) {
  const p = (x, y, h) => [ORT.x + x, ORT.y + y, GIPFEL + h],
    kasten = (f) => (x0, x1, y0, y1, h0, h1, ton, dach) => {
      if (h0 >= schnitt) return;
      if (h1 > schnitt) [h1, dach] = [schnitt, SCHNITTFLAECHE];
      const [a, b, c, d] = [min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)];
      f.quader({ x: ORT.x + (a + b) / 2, y: ORT.y + (c + d) / 2, l: b - a, t: d - c }, GIPFEL + h0, GIPFEL + h1, ton, dach === undefined ? {} : { dach }); // prettier-ignore
    },
    [q, g] = [kasten(stein), kasten(glatt)],
    walze = (f, x, y, h0, h1, r, ton, n = 10, r1 = r) =>
      h0 < schnitt && f.walze(p(x, y, h0), p(x, y, min(h1, schnitt)), r, r1, h1 > schnitt ? SCHNITTFLAECHE : ton, n);
  /** Unterseite: von unten sichtbare Fläche */
  const decke = (x0, x1, y0, y1, h, ton) => {
    if (h > schnitt) return;
    const [a, b, c, d] = [min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)];
    stein.viereck(p(a, c, h), p(b, c, h), p(b, d, h), p(a, d, h), ton);
  };
  /** Säule mit Fuß und Palmen am Kopf (40:16; Raschi: Palmzweige an den Säulen) */
  const saeule = (x, y, h0, h1, r, palme = false) => {
    walze(stein, x, y, h0, h0 + r * 1.2, r * 1.35, SIMS, 10);
    walze(stein, x, y, h0 + r * 1.2, h1 - r * 2.4, r, HELL, 12, r * 0.9);
    walze(stein, x, y, h1 - r * 2.4, h1, r * 0.95, palme ? GOLD : SIMS, 10, r * 1.7);
    if (palme && h1 < schnitt)
      for (let i = 0; i < 8; i++) {
        const w = (i * Math.PI) / 4,
          a = (d, h) => p(x + d * Math.cos(w), y + d * Math.sin(w), h);
        glatt.walze(a(r * 0.8, h1 - r * 4.5), a(r * 2.1, h1 - r * 0.6), r * 0.28, r * 0.1, TUERGOLD, 5);
      }
  };
  return { stein, glatt, p, q, g, decke, saeule, walze, schnitt };
}

/** Haus und Höfe in der gewählten Lesart → { stein, glatt }. offen: das Haus selbst aufgeschnitten, so dass man hineinsieht */
export function haus(art, { offen = false } = {}) {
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
  hofmauer(B, ha, hi);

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
      // Oben gehen dünne Säulen weiter und tragen ein Dach über dem Gang (Annahme)
      const [u, v] = aufBlatt(aussentor[f.seite], s, -G.tief + 0.2);
      saeule(u, v, oben + 1.9, oben + G.dachhoch, 0.26);
    }
    a(q, f.s0, f.s1, -G.tief - 0.3, -G.kammervor, oben + G.dachhoch, oben + G.dachhoch + 0.5, SIMS, DACH);
    a(decke, f.s0, f.s1, -G.tief - 0.3, -G.kammervor, oben + G.dachhoch, ZEDER);
  }
  // Treppentürme an den Enden der Galerie: unten und oben eine Tür (Annahme)
  for (const { seite, s0, s1, m, zu } of treppen(art)) {
    const a = amTor(seite),
      w = 0.6,
      tuer = (bau, von, bis) => (bau(von, m - 1.3), bau(m + 1.3, bis));
    a(q, s0, s0 + w, -TREPPE, 0, ha, oben - 2, HELL);
    a(q, s1 - w, s1, -TREPPE, 0, ha, oben - 2, HELL);
    tuer((u, v) => a(q, u, v, -TREPPE, -TREPPE + w, ha, ha + 6.4, HELL), s0 + w, s1 - w);
    a(q, s0 + w, s1 - w, -TREPPE, -TREPPE + w, ha + 6.4, oben - 2, HELL);
    a(q, m - 1.7, m + 1.7, -TREPPE - 0.25, -TREPPE, ha + 6.4, ha + 7.2, SIMS);
    for (let h = 14; h < 46; h += 10) a(g, m - 0.45, m + 0.45, -TREPPE - 0.05, -TREPPE + 0.1, ha + h, ha + h + 3.4, SCHATTEN); // prettier-ignore
    // Die Spindel mit den ersten Stufen; weiter oben ist es dunkel
    const [x, y] = aufBlatt(aussentor[seite], m, -TREPPE / 2);
    walze(stein, x, y, ha, ha + 7, 0.35, SIMS, 10);
    for (let i = 0; i < 12; i++) {
      const u = (i * Math.PI) / 6;
      q(x + Math.cos(u) * 1.3 - 0.8, x + Math.cos(u) * 1.3 + 0.8, y + Math.sin(u) * 1.3 - 0.8, y + Math.sin(u) * 1.3 + 0.8, ha, ha + 0.5 * (i + 1), STEIN, SIMS); // prettier-ignore
    }
    // Oben ein Häuschen über der Treppe, offen zum Gang hin
    const [c, d] = zu > 0 ? [s0 + 0.5, s1] : [s0, s1 - 0.5],
      nah = zu > 0 ? [c, c + 0.4] : [d - 0.4, d],
      [q0, q1] = [-G.tief + 0.4, -G.kammervor - 0.05],
      mitte = (q0 + q1) / 2;
    a(q, ...nah, q0, mitte - 1.2, oben, oben + 6.4, HELL);
    a(q, ...nah, mitte + 1.2, q1, oben, oben + 6.4, HELL);
    a(q, ...nah, mitte - 1.2, mitte + 1.2, oben + 5.2, oben + 6.4, HELL);
    a(q, c, d, q0, q0 + 0.35, oben, oben + 6.4, HELL);
    a(g, zu > 0 ? c + 1.6 : c, zu > 0 ? d : d - 1.6, q0 + 0.35, q1, oben, oben + 6.4, SCHATTEN);
  }
  for (const k of dreissig(art)) {
    const a = amTor(k.seite),
      R = kammerraum(k, art),
      { m, front, hinten, hoch, wand: w } = R,
      [s0, s1, q0, q1] = R.raum,
      [t0, t1] = R.tuer,
      h = ha + R.h,
      hof = L.galerie ? 1 : 0.7; // so groß sind Tür und Fenster
    // Wände mit offener Tür und zwei Fenstern; innen Boden, Decke, Tische und Bänke
    const fenster = [-1, 1].map((v) => (L.galerie ? [m + v * 6 - 1, m + v * 6 + 1] : [m + v * 2.1 - 0.35, m + v * 2.1 + 0.35])), // prettier-ignore
      [f0, f1] = [h + 3, h + 6 * hof],
      vorn = (u, v, a0, a1) => a(q, u, v, front, q0, a0, a1, HELL);
    vorn(s0 - w, fenster[0][0], h, h + hoch);
    vorn(fenster[0][1], t0, h, h + hoch);
    vorn(t1, fenster[1][0], h, h + hoch);
    vorn(fenster[1][1], s1 + w, h, h + hoch);
    for (const [u, v] of fenster) (vorn(u, v, h, f0), vorn(u, v, f1, h + hoch));
    vorn(t0, t1, f1, h + hoch);
    for (const [u, v] of [[s0 - w, s0], [s1, s1 + w]]) a(q, u, v, q0, hinten, h, h + hoch, HELL); // prettier-ignore
    if (L.galerie) a(q, s0, s1, q1, hinten, h, h + hoch, HELL);
    a(q, s0 - w, s1 + w, front, hinten, h + hoch - 0.4, h + hoch, HELL, DACH);
    a(decke, s0, s1, q0, q1, h + hoch - 0.42, ZEDER);
    a(q, s0, s1, q0, q1, h, h + 0.05, SIMS);
    for (const [u, v] of [[t0 - 0.35, t0], [t1, t1 + 0.35]]) a(g, u, v, front - 0.12, q0 + 0.05, h, f1 + 0.35, ZEDER); // prettier-ignore
    a(g, t0 - 0.35, t1 + 0.35, front - 0.12, q0 + 0.05, f1, f1 + 0.35, ZEDER);
    for (const [u, v, c, d] of R.tische) {
      a(g, u, v, c, d, h + 1.7, h + 1.9, ZEDER);
      for (const s of [u + 0.3, v - 0.5]) a(g, s, s + 0.2, c + 0.15, d - 0.15, h, h + 1.7, ZEDER);
    }
    for (const [u, v, c, d] of R.baenke) a(q, u, v, c, d, h, h + 0.88, STEIN, SIMS);
    if (!L.galerie)
      for (let i = 1; i < 3; i++) {
        // Darüber zwei Geschosse (42:6 nach Malbim)
        const u = h + i * hoch;
        a(q, s0 - w, s1 + w, front, 0, u, u + hoch, HELL, DACH);
        a(g, m - 1.2, m + 1.2, front - 0.1, front + 0.1, u, u + 3.6, SCHATTEN);
        a(q, s0 - w, s1 + w, front - 0.3, front, u - 0.5, u, SIMS);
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
    // »Und eine Reihe ringsum, und Kochherde waren unter den Reihen«: Steine mit Löchern für die Töpfe, darunter das Feuer (46:23)
    const alle = toepfe(e);
    for (const [[x0, x1, y0, y1], quer] of [
      [herd(e), false],
      [herd2(e), true],
    ]) {
      const reihe = alle.filter((t) => !!t[2] === quer),
        vorn = reihe[0][quer ? 2 : 3], // wohin die Feuerlöcher offen sind
        [l0, l1, t0, t1] = quer ? [y0, y1, x0, x1] : [x0, x1, y0, y1],
        mitte = (t0 + t1) / 2,
        teil = (a, b, c, d, h0, h1) => (quer ? q(c, d, a, b, h0, h1, STEIN, DACH) : q(a, b, c, d, h0, h1, STEIN, DACH));
      teil(l0, l1, t0, t1, ha + 1.3, ha + 2);
      teil(l0, l1, vorn > 0 ? t0 : mitte, vorn > 0 ? mitte : t1, ha, ha + 1.3);
      let von = l0;
      for (const t of [...reihe, null]) {
        const m = t ? t[quer ? 1 : 0] : l1 + 0.9;
        teil(von, m - 0.9, vorn > 0 ? mitte : t0, vorn > 0 ? t1 : mitte, ha, ha + 1.3);
        von = m + 0.9;
      }
    }
    for (const [x, y, dx, dy] of alle) {
      const [u, v] = [x + dx * 0.05, y + dy * 0.05],
        [b, l] = dx ? [0.05, 0.9] : [0.9, 0.05];
      g(u - b, u + b, v - l, v + l, ha, ha + 1.3, GLUT); // der Ruß hinten im Feuerloch
      walze(glatt, x, y, ha + 2, ha + 3.3, 0.8, BRONZE, 9, 1);
    }
  }
  // Der Tisch des Nassi in der Halle des Osttors (44:3), dahinter eine Bank
  {
    const [x0, x1, y0, y1] = NASSITISCH;
    g(x0, x1, y0, y1, ha + 1.75, ha + 1.95, ZEDER);
    g(x0 - 0.05, x1 + 0.05, y0 + 0.5, y1 - 0.5, ha + 1.95, ha + 1.98, HELL);
    for (const x of [x0 + 0.15, x1 - 0.35]) for (const y of [y0 + 0.2, y1 - 0.4]) g(x, x + 0.2, y, y + 0.2, ha, ha + 1.75, ZEDER); // prettier-ignore
    g(x1 + 0.7, x1 + 1.7, -1.1, 1.1, ha, ha + 0.88, ZEDER);
    g(x1 + 1.5, x1 + 1.7, -1.1, 1.1, ha + 0.88, ha + 3, ZEDER);
    g(x1 + 0.72, x1 + 1.5, -1.05, 1.05, ha + 0.88, ha + 1, ROT);
  }

  // ---------- Vier lange Häuser (42:1–14) ----------
  const R = KAMMERRAUM;
  for (const k of KAMMERN) {
    const s = k.y0 < 0 ? -1 : 1, // »ihre Türen nach Norden« (42:4): beim nördlichen die Hofseite
      [nah, fern] = s < 0 ? [k.y1, k.y0] : [k.y0, k.y1];
    for (let i = 0; i < 3; i++) {
      const h0 = ha + (i ? KAMMERHOCH[i - 1] : 0),
        h1 = ha + KAMMERHOCH[i],
        weg = i === 2 ? KAMMERSCHMAL : 0; // das oberste Geschoss tritt zurück (42:5–6)
      if (!i && k.id === 'nordwest') {
        // In diesem Haus ist eine Kammer eingerichtet; rings um sie bleibt es geschlossen
        q(k.x0, R.x0, nah, fern, h0, h1, HELL);
        q(R.x1, k.x1, nah, fern, h0, h1, HELL);
      } else q(k.x0, k.x1, nah, fern - s * weg, h0, h1, HELL, DACH);
      q(k.x0, k.x1, fern - s * weg - 0.01 * s, fern - s * weg + s * 0.7, h1 - 1.2, h1, SIMS);
      if (weg) q(k.x0, k.x1, fern - 0.5 * s, fern, h0, h0 + 1.8, SIMS); // Brüstung vor dem Umgang
      for (let x = k.x0 + 5; x < k.x1; x += 10) {
        const y = fern - s * weg,
          tuer = !i && floor((x - k.x0) / 10) % 3 === 1;
        if (!i && k.id === 'nordwest' && x > R.x0 && x < R.x1) continue; // hier öffnet sich die Kammer
        g(x - (tuer ? 2 : 1), x + (tuer ? 2 : 1), y - 0.08, y + 0.08, h0 + (tuer ? 0 : 3.5), h0 + (tuer ? 7.5 : 7), tuer ? ZEDER : SCHATTEN); // prettier-ignore
        if (tuer) q(x - 2.8, x + 2.8, y + s * 0.01, y + s * 0.5, h0 + 7.5, h0 + 8.5, SIMS);
      }
      for (const x of [k.x0, k.x1]) // prettier-ignore
        for (let y = k.y0 + 9; y < k.y1 - 6; y += 11) g(x - 0.08, x + 0.08, y - 1, y + 1, h0 + 3.5, h0 + 7, SCHATTEN); // prettier-ignore
    }
  }

  // ---------- Das Haus (40:48–41:26) ----------
  hausbau(offen ? blatt(hu + 4.3, [stein, glatt]) : B);
  kammer(B);
  kueche(B);

  // ---------- Altar (43:13–17) ----------
  const { halb: a2, jesod, sowew, hoch, hoerner, rampe } = ALTAR;
  // Der Jesod fehlt im Südosten: nur je eine Elle im Süden und Osten (Middot 3:1)
  q(-a2, a2 - 1, -a2, a2 - 1, hi, hi + jesod, HELL);
  q(-a2, -a2 + 1, a2 - 1, a2, hi, hi + jesod, HELL);
  q(a2 - 1, a2, -a2, -a2 + 1, hi, hi + jesod, HELL);
  // Zwei Löcher »wie zwei feine Nasenlöcher« im Südwesten, und daneben im Boden die Platte mit dem Ring (Middot 3:2–3)
  for (const [x, y] of LOECHER) {
    g(x - 0.13, x + 0.13, y - 0.13, y + 0.13, hi + jesod, hi + jesod + 0.008, SIMS);
    g(x - 0.08, x + 0.08, y - 0.08, y + 0.08, hi + jesod, hi + jesod + 0.02, SCHATTEN);
  }
  g(-a2 - 1.9, -a2 - 0.9, a2 - 0.95, a2 + 0.05, hi, hi + 0.04, HELL);
  walze(glatt, -a2 - 1.4, a2 - 0.45, hi + 0.04, hi + 0.07, 0.2, BRONZE, 14);
  walze(glatt, -a2 - 1.4, a2 - 0.45, hi + 0.04, hi + 0.072, 0.14, HELL, 14);
  q(-a2 + 1, a2 - 1, -a2 + 1, a2 - 1, hi + jesod, hi + sowew, HELL);
  q(-a2 + 2, a2 - 2, -a2 + 2, a2 - 2, hi + sowew, hi + hoch, HELL);
  // Der rote Faden in der Mitte der Höhe (Middot 3:1)
  for (const s of [-1, 1]) {
    g(-a2 + 0.95, a2 - 0.95, s * (a2 - 1) - 0.05, s * (a2 - 1) + 0.05, hi + 4.9, hi + 5.1, ROT);
    g(s * (a2 - 1) - 0.05, s * (a2 - 1) + 0.05, -a2 + 0.95, a2 - 0.95, hi + 4.9, hi + 5.1, ROT);
    for (const v of [-1, 1]) q(s * (a2 - 2), s * (a2 - 3), v * (a2 - 2), v * (a2 - 3), hi + hoch, hi + hoerner, HELL);
  }
  for (const [x0, y0, x1, y1] of Object.values(MAARACHA)) g(x0, x1, y0, y1, hi + hoch, hi + hoch + 0.15, GLUT);
  {
    const r = rampe.halb,
      [u, o, y0, y1] = [hi, hi + hoch, a2 - 2, rampe.y1];
    stein.viereck(p(-r, y1, u), p(r, y1, u), p(r, y0, o), p(-r, y0, o), SIMS);
    for (const v of [-1, 1]) stein.dreieck(p(v * r, y1, u), p(v * r, y0, u), p(v * r, y0, o), HELL, [v, 0, 0]);
    for (const k of KLEINE_RAMPEN) {
      const oben = hi + k.hoch;
      stein.viereck(p(k.x0, k.y1, u), p(k.x1, k.y1, u), p(k.x1, k.y0, oben), p(k.x0, k.y0, oben), SIMS);
      for (const [x, v] of [[k.x0, -1], [k.x1, 1]]) stein.dreieck(p(x, k.y1, u), p(x, k.y0, u), p(x, k.y0, oben), HELL, [v, 0, 0]); // prettier-ignore
    }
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
    if (l.id === 'waschen') {
      waschkammer(B, l);
      continue;
    }
    q(l.x0, l.x1, l.y0, l.y1, hi, hi + LISCHKAHOCH, HELL, DACH);
    q(l.x0 - 0.4, l.x1 + 0.4, l.y0 - 0.4, l.y1 + 0.4, hi + LISCHKAHOCH - 1, hi + LISCHKAHOCH, SIMS);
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

/** Mauer des inneren Hofes: unten mit Nischen (40:30), am Ulam mit dem Durchlass von einer Elle (42:4) */
function hofmauer({ q, decke, saeule }, ha, hi) {
  const { innen: I, innenAussen: IA } = HOF,
    { s0, s1, tief, hoch } = NISCHE,
    oben = hi + INNENMAUER,
    D = DURCHLASS,
    e = 0.3; // greift in die Ecke
  /** bau(a, b, c, d, …): a, b längs der Mauer, c, d von der Hofseite nach außen */
  const seite = (bau, unter, von) => {
    bau(q, von, s0, 0, WAND, ha - 1, oben, MAUERTON);
    bau(q, s0, s1, tief, WAND, ha - 1, hi + hoch, MAUERTON);
    bau(q, s0, s1, 0, WAND, hi + hoch, oben, MAUERTON);
    bau(unter, s0, s1, 0, tief, hi + hoch, SIMS);
    for (let k = 1; k < 5; k++) bau((x0, x1, y0, y1) => saeule((x0 + x1) / 2, (y0 + y1) / 2, hi, hi + hoch, 0.4), s0 + k * 5 - 0.4, s0 + k * 5 + 0.4, 0.05, 0.85); // prettier-ignore
  };
  for (const s of [-1, 1]) {
    const quer = (bau, a, b, c, d, ...r) => bau(a, b, s * (I + c), s * (I + d), ...r),
      ost = (bau, a, b, c, d, ...r) => bau(I + c, I + d, s * a, s * b, ...r);
    seite(quer, decke, TOR.halb);
    seite(ost, decke, TOR.halb);
    quer(q, s1, IA, 0, WAND, ha - 1, oben, MAUERTON);
    ost(q, s1, I + e, 0, WAND - e, ha - 1, oben - 0.01, MAUERTON);
    // nach Westen bis zum Ulam, am Ende der schmale Durchlass
    quer(q, D.x1, -TOR.halb, 0, WAND, ha - 1, oben, MAUERTON);
    quer(q, D.x0, D.x1, D.bis - I, WAND, ha - 1, oben, MAUERTON);
    quer(q, D.x0, D.x1, 0, D.bis - I, hi + 7, oben, MAUERTON);
    quer(decke, D.x0, D.x1, 0, D.bis - I, hi + 7, SIMS);
    for (const [a, b] of [[D.x0, -TOR.halb], [TOR.halb, IA + 0.5]]) quer(q, a, b, -0.5, WAND + 0.5, oben - 1.6, oben, SIMS); // prettier-ignore
    ost(q, TOR.halb, IA - 0.1, -0.5, WAND + 0.4, oben - 1.61, oben - 0.01, SIMS);
  }
}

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
  for (const v of torVonHand() === t.id ? [] : [-1, 1]) {
    const fluegel = (a, b, c, d, ton, h0, h1) => f(g, a, b, c, d, h + h0, h + h1, ton);
    if (zu) {
      // Zwanzig Ellen hoch (Middot 2:3); ist das Tor höher, bleibt es darüber offen: Der Kohen auf dem Ölberg sieht den Eingang des
      // Ulam (Middot 2:4; Annahme, wo Jecheskel nichts sagt)
      const hoch = aussen ? min(L.tor, 20) : L.tor;
      fluegel(0, v * TOR.halb, 2.6, 3.4, ZEDER, 0, hoch);
      if (hoch < L.tor) fluegel(0, v * TOR.halb, 2.3, 3.7, SIMS, hoch, hoch + 1);
      for (let k = 4; k < hoch; k += 7.5) fluegel(0, v * TOR.halb, 2.5, 3.5, TUERGOLD, k, k + 0.8);
    } else if (!aussen && t.seite === 'sued') {
      // Vor dem inneren Südtor beginnt schon die Rampe: Hier liegen die Flügel flach an der Wand
      fluegel(v * TOR.halb, v * (TOR.halb + 4.5), -1.4, -0.8, ZEDER, 0, L.tor);
      for (let k = 4; k < L.tor; k += 7.5) fluegel(v * (TOR.halb + 0.1), v * (TOR.halb + 4.5), -1.5, -0.8, TUERGOLD, k, k + 0.8); // prettier-ignore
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
        f(q, v * (s + 5), v * (s + 11), WAND, WAND + 0.9, h, h + 0.88, STEIN, SIMS); // eine Bank für die Wächter (Annahme)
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
  q(-150, -65, -35, 35, hi, hi + BAU.sockel + BAU.zellhoch, HELL, DACH);
  q(-138, -60, -14, 14, hi, H, HELL, DACH);
  q(-60, -50, -50, 50, hi, H, HELL, DACH);
  for (const t of TORE) {
    const h = t.hof === 'aussen' ? ha : hi,
      [a, b] = [aufBlatt(t, -11, -8), aufBlatt(t, 11, 17)];
    q(a[0], b[0], a[1], b[1], h, h + 56, HELL);
  }
  return stein.fertig();
}
