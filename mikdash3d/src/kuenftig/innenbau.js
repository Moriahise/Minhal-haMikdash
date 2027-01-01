// Das Haus und was darin ist (40:38–42; 40:48–42:14; 46:19–20). Maße in jecheskel.js, Quellen in JECHESKEL.md.
// Der Kodesch HaKodaschim bleibt ein geschlossener Körper: »Und er kam hinein« – er allein (41:3, Metzudat David).
// Im aufgeschnittenen Haus liegt ein Tuch darüber; Raum und Stein zeichnen sich nur als Schatten darauf ab.
import * as F from './hausfarben.js';
import {
  BAU,
  FREI,
  GESCHOSS,
  HOCH,
  INNEN,
  KAMMERHOCH,
  KAMMERRAUM,
  KOHANIMKUECHE,
  LISCHKAHOCH,
  STEINTISCHE,
  ULAMTREPPE,
  WENDEL,
  ZELLTUER,
  zellenIm,
} from './jecheskel.js';

const { PI, abs, cos, hypot, max, min, sin } = Math;
const H = HOCH.haus,
  [ha, hi, hu] = [HOCH.aussen, HOCH.innen, HOCH.ulam];

/** Wand mit einer Öffnung [a, b] bis zur Höhe hoch; laengs = 'x' oder 'y': in welcher Richtung die Wand läuft */
function tuerwand({ q, decke }, laengs, [x0, x1, y0, y1], h0, h1, a, b, hoch, ton) {
  const teil = (u, v, unten) => (laengs === 'x' ? q(u, v, y0, y1, unten, h1, ton) : q(x0, x1, u, v, unten, h1, ton)),
    [s, e] = laengs === 'x' ? [x0, x1] : [y0, y1];
  teil(s, a, h0);
  teil(b, e, h0);
  teil(a, b, h0 + hoch);
  if (laengs === 'x') decke(a, b, y0, y1, h0 + hoch, F.SIMS);
  else decke(x0, x1, a, b, h0 + hoch, F.SIMS);
}

// ---------- Cheruwim und Palmen (41:18–20, 25–26) ----------
/**
 * Flache Zeichnung auf einer Wand. ort(u, v) → Punkt, u = längs, v = Höhe über dem Boden; n = wohin die Wand blickt.
 * Die Gestalten sind nur Umriss, ohne Gesichtszüge: links »das Gesicht eines Menschen«, rechts »das Gesicht eines Löwen«, beide
 * zur Palme gewandt (41:19).
 */
function zeichner(glatt, ort, n) {
  // Was später gezeichnet wird, liegt eine Spur weiter vorn, damit sich nichts überlagert
  let lage = 0;
  const eck = (punkte, ton) => {
    lage = (lage + 1) % 16;
    const P = punkte.map((q) => ort(...q).map((a, i) => a + [n[0], n[2], 0][i] * lage * 0.006));
    for (let i = 1; i < P.length - 1; i++) glatt.dreieck(P[0], P[i], P[i + 1], ton, n);
  };
  const scheibe = (u, v, r, ton, zahl = 9) =>
    eck(Array.from({ length: zahl }, (_, i) => [u + r * cos((i * 2 * PI) / zahl), v + r * sin((i * 2 * PI) / zahl)]), ton); // prettier-ignore
  return {
    eck,
    palme(u, v, hoch, [hell, tief]) {
      lage = 0;
      const k = hoch / 6,
        kopf = v + 4.1 * k;
      eck([[u - 0.26 * k, v], [u + 0.26 * k, v], [u + 0.15 * k, kopf], [u - 0.15 * k, kopf]], tief); // prettier-ignore
      for (let i = 0; i < 7; i++) {
        const w = -0.35 + (i * (PI + 0.7)) / 6,
          [c, s] = [cos(w), sin(w)],
          lang = (1.5 + 0.35 * sin(w)) * k;
        eck([[u, kopf], [u + 0.55 * lang * c + 0.2 * k * s, kopf + 0.55 * lang * s - 0.2 * k * c], [u + lang * c, kopf + lang * s - 0.12 * k], [u + 0.55 * lang * c - 0.2 * k * s, kopf + 0.55 * lang * s + 0.2 * k * c]], hell); // prettier-ignore
      }
    },
    cherub(u, v, hoch, [hell, tief]) {
      const k = hoch / 6;
      lage = 0;
      for (const s of [-1, 1]) {
        eck([[u + 0.1 * s * k, v + 3.3 * k], [u + 0.95 * s * k, v + 4.15 * k], [u + 1.35 * s * k, v + 3.3 * k], [u + 1.1 * s * k, v + 1.4 * k], [u + 0.4 * s * k, v + 2.1 * k]], hell); // prettier-ignore
        for (const d of [0.5, 0.85]) eck([[u + d * s * k, v + 3.3 * k], [u + (d + 0.08) * s * k, v + 3.3 * k], [u + (d + 0.06) * s * k, v + 2 * k]], tief); // prettier-ignore
      }
      eck([[u - 0.62 * k, v + 0.1 * k], [u + 0.62 * k, v + 0.1 * k], [u + 0.34 * k, v + 3.5 * k], [u - 0.34 * k, v + 3.5 * k]], tief); // prettier-ignore
      // Zwei Köpfe auf einem Hals, jeder zu seiner Palme: links der Mensch, rechts der junge Löwe mit Mähne und Schnauze
      scheibe(u + 0.34 * k, v + 4.45 * k, 0.56 * k, tief, 12);
      scheibe(u + 0.5 * k, v + 4.45 * k, 0.37 * k, hell);
      scheibe(u + 0.84 * k, v + 4.34 * k, 0.17 * k, hell);
      scheibe(u - 0.36 * k, v + 4.5 * k, 0.44 * k, tief, 12);
      scheibe(u - 0.46 * k, v + 4.44 * k, 0.35 * k, hell);
      eck([[u - 0.77 * k, v + 4.54 * k], [u - 0.94 * k, v + 4.36 * k], [u - 0.77 * k, v + 4.3 * k]], hell); // prettier-ignore
    },
    /** Reihe von a bis b: Cherub, Palme, Cherub … (41:18) */
    reihe(a, b, v, hoch, farben) {
      const zahl = 2 * Math.round((b - a) / (hoch * 0.9)) + 1,
        schritt = (b - a) / zahl;
      for (let i = 0; i < zahl; i++) this[i % 2 ? 'palme' : 'cherub'](a + (i + 0.5) * schritt, v, hoch * 0.9, farben);
    },
  };
}

/** Goldene Täfelung von Boden bis hoch (41:16–17) mit drei Reihen »von der Erde bis über die Tür« (41:20) */
function taefelung({ g, glatt, p, schnitt }, achse, fest, innen, u0, u1, hoch, frei = () => false) {
  const d = innen * 0.12,
    platte = (a, b, v0, v1, ton, t = d) =>
      achse === 'y' ? g(a, b, fest, fest + t, hu + v0, hu + v1, ton) : g(fest, fest + t, a, b, hu + v0, hu + v1, ton);
  const Z = zeichner(
    glatt,
    (u, v) => (achse === 'y' ? p(u, fest + d * 1.35, hu + v) : p(fest + d * 1.35, u, hu + v)),
    achse === 'y' ? [0, 0, innen] : [innen, 0, 0],
  );
  return {
    Z,
    wand(a = u0, b = u1, v0 = 0, v1 = hoch) {
      platte(a, b, v0, v1, F.WANDGOLD);
    },
    zier(a = u0, b = u1, ab = 0) {
      for (const v of [0, 6.8, 13.6, 20.2]) if (v >= ab - 0.01) platte(a, b, v, v + 0.25, F.TIEFGOLD, d * 1.3);
      for (const v of [0, 6.8, 13.6])
        if (v >= ab - 0.01 && hu + v + 6.4 < schnitt && !frei(v)) Z.reihe(a + 0.2, b - 0.2, v + 0.35, 6.2, [F.HELLGOLD, F.TIEFGOLD]); // prettier-ignore
    },
  };
}

/** Ulam, Heichal, die Zellen in drei Geschossen und die Wendeltreppe */
export function hausbau(B) {
  const { glatt, p, q, g, decke, saeule, schnitt } = B,
    { vorn, leib, zellen, tor, torhoch, zellhoch } = BAU,
    { heichal: E, tor: T, ulam: V, kodesch: K, kodeschtor: D, pforte: P } = INNEN,
    U = ULAMTREPPE,
    S = GESCHOSS,
    zd = hu + zellhoch, // Dach der Zellen
    oben = hu + E.hoch;
  // ---------- Stufen, Sockel, Vorderwand ----------
  for (let i = 0; i < U.unten - U.oben; i++) q(-52, U.oben + i + 1, -U.halb, U.halb, hi, hu - 0.5 * (i + 1), F.SIMS);
  q(-66, U.oben, -U.halb, U.halb, hi, hu, F.SIMS, F.INNEN);
  q(zellen.x0, zellen.x1, -zellen.halb, zellen.halb, hi, hu, F.HELL, F.INNEN); // eine Rute hoch (41:8, Malbim)
  q(zellen.x0 - 0.5, zellen.x1 + 0.3, -zellen.halb - 0.5, zellen.halb + 0.5, hi, hi + 0.9, F.SIMS);
  // Vorderwand: fünf dick, das Tor vierzehn breit (40:48), dahinter der Ulam, elf tief und zwanzig lang (40:49)
  for (const v of [-1, 1]) {
    q(vorn.x0 + 5, vorn.x1, v * tor, v * vorn.halb, hi, H, F.HELL);
    q(vorn.x0, vorn.x0 + 5, v * 10, v * vorn.halb, hi, H, F.HELL);
    q(-66, vorn.x0, v * 10, v * leib.halb, hi, zd, F.HELL);
    q(-66, vorn.x0, v * 10, v * (leib.halb - 2), zd, H, F.HELL);
  }
  q(vorn.x0 + 5, vorn.x1, -tor, tor, hu + torhoch, H, F.HELL);
  decke(vorn.x0 + 5, vorn.x1, -tor, tor, hu + torhoch, F.SIMS);
  // Fünf Balken über dem Tor, jeder zwei Ellen breiter als der untere (Middot 3:7)
  for (let i = 0; i < 5; i++) {
    const b = tor + 1 + i,
      y = hu + torhoch + i * 2;
    g(vorn.x1, vorn.x1 + 0.35, -b, b, y, y + 1, F.ZEDER);
    q(vorn.x1, vorn.x1 + 0.25, -b, b, y + 1, y + 2, F.SIMS);
  }
  // Fenster und Palmen an den Schultern des Ulam (41:26)
  {
    const Z = zeichner(glatt, (u, v) => p(vorn.x1 + 0.08, u, hu + v), [1, 0, 0]);
    if (schnitt > H)
      for (const v of [-1, 1]) {
        Z.palme(v * 13.5, 1, 16, [F.DACH, F.STEIN]);
        g(vorn.x1, vorn.x1 + 0.1, v * 12.5, v * 14.5, hu + 22, hu + 29, F.SCHATTEN);
      }
  }
  // Dach, Gesims und die Brüstung mit goldenen Spitzen (Middot 4:6)
  const hl = leib.halb - 2;
  q(vorn.x0 - 0.6, vorn.x1 + 0.8, -vorn.halb - 0.8, vorn.halb + 0.8, H - 4, H - 2.6, F.SIMS);
  q(vorn.x0, vorn.x1, -vorn.halb, vorn.halb, H - 0.5, H, F.HELL, F.DACH);
  q(-66, vorn.x0 + 5, -10, 10, hu + 85, H, F.HELL, F.DACH); // über dem Ulam
  decke(V.x0, V.x1, -10, 10, hu + 85, F.SIMS);
  if (schnitt > H) {
    for (let x = leib.x0 + 3; x < vorn.x0; x += 3) for (const v of [-1, 1]) glatt.walze(p(x, v * (hl - 0.5), H), p(x, v * (hl - 0.5), H + 1.4), 0.22, 0.02, F.GOLD, 5, false); // prettier-ignore
    for (let y = -vorn.halb + 1; y <= vorn.halb; y += 3) glatt.walze(p(vorn.x1 - 0.5, y, H), p(vorn.x1 - 0.5, y, H + 1.4), 0.22, 0.02, F.GOLD, 5, false); // prettier-ignore
    // Zedernstangen halten die Wände von Heichal und Ulam auseinander (41:25, Raschi; Middot 3:8)
    for (const y of [-7.5, -2.5, 2.5, 7.5]) glatt.walze(p(-66, y, hu + 46), p(-55, y, hu + 46), 0.5, 0.5, F.ZEDER, 8);
  }
  // Zwei Säulen an den Pfosten (40:49)
  for (const v of [-1, 1]) saeule(-48.4, v * 9, hu, hu + 23, 1.1, true);

  // ---------- Ostwand des Heichal: Tor zehn breit (41:2), daneben zwei kleine Pforten (Middot 4:2) ----------
  const w = [E.x1, -66], // sechs dick (41:1)
    [ga, gb] = P.gang;
  q(...w, T.halb, 14, hu, zd, F.HELL);
  q(...w, 14, leib.halb, hu, zd - S, F.HELL);
  // Im Norden ist die Mauer hohl: Von der Pforte geht man »zwischen Wand und Wand« zur ersten Zelle (Tamid 3:7)
  const [n0, n1] = [-P.y - P.halb, -P.y + P.halb];
  q(...w, n1, -T.halb, hu, hu + S, F.HELL);
  q(E.x1, ga, -leib.halb, n1, hu, hu + S, F.HELL);
  q(gb, -66, -leib.halb, n0, hu, hu + S, F.HELL);
  q(ga, gb, -leib.halb, n0, hu + P.hoch, hu + S, F.HELL);
  q(ga, -66, n0, n1, hu + P.hoch, hu + S, F.HELL);
  decke(ga, -66, n0, n1, hu + P.hoch, F.SIMS);
  decke(ga, gb, -leib.halb, n0, hu + P.hoch, F.SIMS);
  q(...w, -14, -T.halb, hu + S, zd, F.HELL);
  q(...w, -15, -14, hu + S, hu + 2 * S, F.HELL);
  q(...w, -hl, hl, hu + T.hoch, H - 1, F.HELL);
  for (const v of [-1, 1]) q(...w, v * T.halb, v * hl, zd, hu + T.hoch, F.HELL);
  decke(...w, -T.halb, T.halb, hu + T.hoch, F.WANDGOLD);
  for (const v of [-1, 1]) {
    q(-66, -65.4, v * T.halb, v * 6.4, hu, hu + 21.6, F.HELL);
    // Rahmen der Pforten; die südliche bleibt zu (Middot 4:2), die nördliche steht offen
    for (const s of [-1, 1]) q(-66, -65.7, v * P.y + s * P.halb, v * P.y + s * (P.halb + 0.3), hu, hu + P.hoch + 0.3, F.SIMS); // prettier-ignore
    q(-66, -65.7, v * P.y - P.halb, v * P.y + P.halb, hu + P.hoch, hu + P.hoch + 0.3, F.SIMS);
  }
  g(-66, -65.85, P.y - P.halb, P.y + P.halb, hu, hu + P.hoch, F.ZEDER);
  q(-66, -65.4, -6.4, 6.4, hu + T.hoch, hu + 21.6, F.HELL);
  // Vier Flügel (41:23–24; Middot 4:1): die äußeren liegen in der Laibung, die inneren innen vor der Wand
  for (const v of [-1, 1]) {
    g(-71.6, -66.6, v * (T.halb - 0.3), v * T.halb, hu, hu + T.hoch - 0.2, F.GOLD);
    g(E.x1 - 0.35, E.x1 - 0.05, v * T.halb, v * (2 * T.halb - 0.1), hu, hu + T.hoch - 0.2, F.GOLD);
    const Z = zeichner(glatt, (u, y) => p(u, v * (T.halb - 0.34), hu + y), [0, 0, -v]),
      Y = zeichner(glatt, (u, y) => p(E.x1 - 0.39, u, hu + y), [-1, 0, 0]);
    if (schnitt > H)
      for (const [i, y] of [0.5, 5.3, 10.1, 14.9].entries()) {
        const art = i % 2 ? 'palme' : 'cherub';
        Z[art](-69.1, y, 4.5, [F.HELLGOLD, F.TIEFGOLD]);
        Y[art](v * 7.5, y, 4.5, [F.HELLGOLD, F.TIEFGOLD]);
      }
  }

  // ---------- Heichal, vierzig mal zwanzig (41:2) ----------
  q(leib.x0 + 2, E.x0, -hl, hl, zd, oben, F.HELL); // der Kodesch HaKodaschim: verschlossen
  for (const v of [-1, 1]) q(E.x0, E.x1, v * E.halb, v * hl, zd, oben, F.HELL);
  q(leib.x0 + 2, -66, -hl, hl, oben, H, F.HELL, F.DACH);
  decke(E.x0, E.x1, -E.halb, E.halb, oben, F.ZEDER);
  g(E.x0, E.x1, -E.halb, E.halb, hu, hu + 0.03, F.PLATTEN);
  if (schnitt > H)
    for (let x = E.x0 + 4; x < E.x1; x += 4) g(x - 0.5, x + 0.5, -E.halb, E.halb, oben - 1, oben, F.ZEDER);
  for (const v of [-1, 1]) {
    const W = taefelung(B, 'y', v * E.halb, -v, E.x0, E.x1, E.hoch);
    W.wand();
    W.zier();
    // Fenster über den Zellen, »durchsichtig und verschlossen« (41:16, Malbim 41:26)
    for (let k = 0; k < 4; k++) {
      const x = -77 - k * 10;
      g(x - 0.7, x + 0.7, v * hl - 0.06, v * hl + 0.06, hu + 27, hu + 34, F.SCHATTEN);
      g(x - 0.7, x + 0.7, v * (E.halb - 0.2), v * E.halb, hu + 27, hu + 34, F.LEINEN);
    }
  }
  {
    const W = taefelung(B, 'x', E.x1, -1, -E.halb, E.halb, E.hoch);
    W.wand(-E.halb, E.halb, T.hoch, E.hoch);
    for (const v of [-1, 1]) W.wand(min(v * T.halb, v * E.halb), max(v * T.halb, v * E.halb), 0, T.hoch);
  }
  // Wand vor dem Kodesch HaKodaschim: die Tür sieben breit und sechs hoch (41:3), zwei Flügel (41:23), geschlossen
  {
    const W = taefelung(B, 'x', E.x0, 1, -E.halb, E.halb, E.hoch);
    W.wand();
    W.zier(-E.halb, E.halb, 6.8);
    if (schnitt > H) for (const v of [-1, 1]) W.Z.palme(v * 7, 0.35, 5.6, [F.HELLGOLD, F.TIEFGOLD]);
    for (const v of [-1, 1]) {
      g(E.x0 + 0.1, E.x0 + 0.3, v * 0.06, v * D.halb, hu, hu + D.hoch, F.GOLD);
      g(E.x0 + 0.1, E.x0 + 0.5, v * D.halb, v * (D.halb + 0.5), hu, hu + D.hoch + 0.5, F.TIEFGOLD); // eckige Pfosten (41:21)
      const Z = zeichner(glatt, (u, y) => p(E.x0 + 0.34, u, hu + y), [1, 0, 0]);
      if (schnitt > H) Z.palme(v * 1.78, 0.4, 5, [F.HELLGOLD, F.TIEFGOLD]);
    }
    g(E.x0 + 0.1, E.x0 + 0.5, -D.halb, D.halb, hu + D.hoch, hu + D.hoch + 0.5, F.TIEFGOLD);
  }
  geraete(B);

  // ---------- Zellen: drei Geschosse zu elf (41:5–11) ----------
  const tb = ZELLTUER.breit / 2,
    M = 18; // Mitte der Türen von Zelle zu Zelle
  for (let i = 0; i < 3; i++) {
    const h0 = hu + i * S,
      h1 = h0 + S,
      innen = leib.halb - i; // die Mauer des Hauses tritt je eine Elle zurück (41:6–7, Raschi)
    // Mauer des Hauses und der geschlossene Körper dahinter
    q(leib.x0 + i, E.x0, -innen, innen, h0, h1, F.HELL);
    for (const v of [-1, 1]) q(E.x0, E.x1, v * E.halb, v * innen, h0, h1, F.HELL);
    for (const v of [-1, 1]) {
      const wand = (x0, x1, y0, y1) => [min(x0, x1), max(x0, x1), min(v * y0, v * y1), max(v * y0, v * y1)],
        nord = v < 0;
      // zwischen den Zellen, vorn zum freien Platz (41:11) und hinten geschlossen
      for (let k = 0; k <= 5; k++) {
        const x1 = -65 - 16 * k,
          R = wand(x1 - 5, x1, innen, 20);
        if (k === 5 || (!k && i)) q(...R, h0, h1, F.HELL);
        else tuerwand(B, 'y', R, h0, h1, v * M - tb, v * M + tb, ZELLTUER.hoch, F.HELL);
      }
      // von der hintersten Zelle in die westliche
      tuerwand(B, 'x', wand(-144, leib.x0 + i, 10, innen), h0, h1, -143, -141, ZELLTUER.hoch, F.HELL);
      // Wand der Zellen, sechs stark; im Norden führt eine Tür zur Wendeltreppe
      const Z = wand(zellen.x0, zellen.x1, 20, 26);
      if (nord) tuerwand(B, 'x', Z, h0, h1, WENDEL.tuer - tb, WENDEL.tuer + tb, ZELLTUER.hoch, F.HELL);
      else q(...Z, h0, h1, F.HELL);
      // der Gang von drei Ellen und die äußere Wand
      for (const [a, b] of [[-65, -70], [-145, -150], ...(nord ? [[WENDEL.vorplatz, WENDEL.vorplatz - 1]] : [])]) q(...wand(a, b, 26, 29), h0, h1, F.HELL); // prettier-ignore
      q(...wand(zellen.x0, zellen.x1, 29, zellen.halb), h0, h1, F.HELL);
      q(...wand(-145, zellen.x0, 10, 20), h0, h1, F.HELL);
    }
    q(zellen.x0, -144, -10, 10, h0, h1, F.HELL);
    // Decken; über der Wendeltreppe bleibt ein Loch
    const platte = (x0, x1, y0, y1) => {
      q(x0, x1, y0, y1, h1 - 0.5, h1, F.HELL, i === 2 ? F.DACH : F.INNEN);
      decke(x0, x1, y0, y1, h1 - 0.5, F.ZEDER);
    };
    for (const z of zellenIm(i)) platte(z.x0, z.x1, z.y0, z.y1);
    const loch = [WENDEL.x - WENDEL.r, WENDEL.x + WENDEL.r];
    platte(-145, -70, 26, 29);
    platte(-145, loch[0], -29, -26);
    platte(loch[1], -70, -29, -26);
    if (i === 2) q(zellen.x0, zellen.x1, -zellen.halb, -29, h1 - 0.02, h1, F.HELL, F.DACH);
    // Gesims und Fenster außen, »auch an den Zellen« (41:26, Malbim)
    for (const v of [-1, 1]) {
      q(zellen.x0 - 0.5, zellen.x1 + 0.3, v * zellen.halb, v * (zellen.halb + 0.5), h1 - 0.9, h1, F.SIMS);
      for (let k = 0; k < 5; k++) g(-76.2 - 16 * k, -74.8 - 16 * k, v * zellen.halb - 0.06, v * zellen.halb + 0.06, h0 + 1.7, h0 + 3.6, F.SCHATTEN); // prettier-ignore
    }
    q(zellen.x0 - 0.5, zellen.x0, -zellen.halb - 0.5, zellen.halb + 0.5, h1 - 0.9, h1, F.SIMS);
    g(zellen.x0 - 0.06, zellen.x0 + 0.06, -0.7, 0.7, h0 + 1.7, h0 + 3.6, F.SCHATTEN);
  }
  wendeltreppe(B);
  if (schnitt > H) {
    // Brüstung auf dem Dach der Zellen (Annahme)
    for (const v of [-1, 1]) q(zellen.x0, zellen.x1, v * (zellen.halb - 0.5), v * zellen.halb, zd, zd + 1.8, F.SIMS);
    q(zellen.x0, zellen.x0 + 0.5, -zellen.halb, zellen.halb, zd, zd + 1.8, F.SIMS);
  }
  // Der Platz, der frei blieb (41:9, 11), eine Rute über dem Hof; die Stufen hinauf sind Annahme
  for (const v of [-1, 1]) {
    q(FREI.x0, FREI.x1, v * FREI.y0, v * FREI.y1, hi, hu, F.STEIN, F.INNEN);
    for (let i = 0; i < FREI.stufen; i++) q(FREI.x0, FREI.x1, v * FREI.y1, v * (FREI.y1 + i + 1), hi, hu - 0.5 * (i + 1), F.SIMS); // prettier-ignore
  }
  // Die Decke über dem Kodesch HaKodaschim im aufgeschnittenen Haus: ein Tuch statt eines Blickes hinein
  if (schnitt < H) {
    const n = 48,
      s = (2 * K.halb) / n,
      ecke = (i, k) => p(K.x0 + i * s, -K.halb + k * s, schnitt + 0.1);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        const dunkel = schattenIm((i + 0.5) * s, (k + 0.5) * s - K.halb, K.halb),
          f = F.VORHANG.map((v) => v * (1 - dunkel));
        glatt.dreieck(ecke(i, k), ecke(i + 1, k), ecke(i + 1, k + 1), f, [0, 1, 0]);
        glatt.dreieck(ecke(i, k), ecke(i + 1, k + 1), ecke(i, k + 1), f, [0, 1, 0]);
      }
  }
}

/**
 * Wie dunkel das Tuch über dem Kodesch HaKodaschim an einer Stelle ist: am Rand der Schatten der Wände, im Westen der des
 * Steins (Joma 5:2; Rambam Beit HaBechira 4:1). a = Ellen von der Westwand, b = Ellen von der Mitte nach Süden.
 * Form und Größe des Steins nennen die Quellen nicht.
 */
function schattenIm(a, b, halb) {
  const sanft = (v) => ((v = min(1, max(0, v))), v * v * (3 - 2 * v)),
    rand = min(a, 2 * halb - a, halb - abs(b)),
    stein = hypot((a - 5.2) / 2.5, b / 3.1);
  return 0.2 + 0.34 * (1 - sanft(rand / 1.6)) + 0.42 * (1 - sanft((stein - 0.72) / 0.5));
}

/** Tisch im Norden, Menora im Süden, goldener Altar dazwischen; noch ohne Dienst, darum ohne Brote, Licht und Räucherwerk */
function geraete({ g, glatt, p, walze }) {
  const { tisch: T, menora: M, rauchaltar: A } = INNEN;
  // Tisch aus Holz, drei hoch und zwei lang (41:22); Breite eine Elle wie in der Tora (Schemot 25:23): Annahme
  g(
    T.x - T.lang / 2,
    T.x + T.lang / 2,
    T.y - T.breit / 2,
    T.y + T.breit / 2,
    hu + T.hoch - 0.16,
    hu + T.hoch,
    F.GERAET,
  );
  for (const s of [-1, 1]) {
    g(T.x - 0.95, T.x + 0.95, T.y + s * 0.42, T.y + s * 0.47, hu + T.hoch - 0.45, hu + T.hoch - 0.16, F.TUERGOLD);
    for (const v of [-1, 1]) g(T.x + v * 0.95 - 0.08, T.x + v * 0.95 + 0.08, T.y + s * 0.42 - 0.07, T.y + s * 0.42 + 0.07, hu, hu + T.hoch - 0.16, F.GERAET); // prettier-ignore
  }
  // Goldener Altar: eine Elle im Geviert, zwei hoch, mit Hörnern (Schemot 30:2)
  g(A.x - A.halb, A.x + A.halb, A.y - A.halb, A.y + A.halb, hu, hu + A.hoch - 0.16, F.GERAET);
  g(A.x - A.halb - 0.06, A.x + A.halb + 0.06, A.y - A.halb - 0.06, A.y + A.halb + 0.06, hu + A.hoch - 0.3, hu + A.hoch - 0.16, F.TUERGOLD); // prettier-ignore
  for (const s of [-1, 1]) for (const v of [-1, 1]) g(A.x + s * 0.5, A.x + s * 0.34, A.y + v * 0.5, A.y + v * 0.34, hu + A.hoch - 0.16, hu + A.hoch, F.GERAET); // prettier-ignore
  // Menora, achtzehn Handbreit, die Arme gerade nach der Zeichnung Rambams; Lampen von Norden nach Süden (Rambam 3:7–12)
  const t = 1 / 6,
    arm = (a, b, r) => glatt.walze(p(M.x, M.y + a[0], hu + a[1]), p(M.x, M.y + b[0], hu + b[1]), r, r, F.GERAET, 7),
    ring = (d, h, r, r1 = r) => walze(glatt, M.x, M.y + d, hu + h - 0.06, hu + h + 0.06, r, F.TUERGOLD, 8, r1);
  for (let i = 0; i < 3; i++) glatt.walze(p(M.x, M.y, hu + 3 * t), p(M.x + 0.5 * cos(i * 2.1 + 0.5), M.y + 0.5 * sin(i * 2.1 + 0.5), hu), 0.07, 0.07, F.GERAET, 6); // prettier-ignore
  arm([0, 2 * t], [0, M.hoch - 0.12], 0.075);
  for (const h of [2.6, 5.1, 5.7, 15.2, 16.4]) ring(0, h * t, 0.1, 0.14);
  for (const [i, h] of [8.5, 10.5, 12.5].entries())
    for (const s of [-1, 1]) {
      const d = s * (3 - i) * 0.42;
      arm([0, h * t], [d, M.hoch - 0.12], 0.06);
      for (const u of [0.55, 0.7, 0.86]) ring(d * u, h * t + (M.hoch - 0.12 - h * t) * u, 0.09, 0.12);
    }
  for (let i = -3; i <= 3; i++)
    walze(glatt, M.x, M.y + i * 0.42, hu + M.hoch - 0.14, hu + M.hoch, 0.07, F.GERAET, 8, 0.15);
  // Der Stein mit drei Stufen davor (Tamid 3:9; Rambam 3:11): von Osten hinauf, die oberste liegt an der Menora
  for (let i = 0; i < 3; i++)
    g(M.x + 0.9, M.x + 2.1 - i * 0.4, M.y - 0.7, M.y + 0.7, hu + 0.3 * i, hu + 0.3 * (i + 1), F.STEIN);
}

/** Stufen rund um eine Säule, von Geschoss zu Geschoss je eine Umdrehung, hinauf bis auf das Dach (41:7, Raschi) */
function wendeltreppe({ stein, p, walze, schnitt }) {
  const { x, y, r, kern, jeRunde } = WENDEL,
    zahl = (BAU.zellhoch / GESCHOSS) * jeRunde,
    eck = (w, d, h) => p(x + d * cos(w), y + d * sin(w), h);
  walze(stein, x, y, hu, hu + BAU.zellhoch + 1.8, kern, F.SIMS, 10);
  for (let i = 0; i < zahl; i++) {
    const [a, b] = wendelwinkel(i),
      h1 = hu + (i + 1) * (GESCHOSS / jeRunde),
      h0 = h1 - 0.7;
    if (h1 > schnitt) break;
    const [A, C, D, E] = [eck(a, 0, h1), eck(a, r, h1), eck((a + b) / 2, r, h1), eck(b, r, h1)],
      tiefer = (q) => [q[0], q[1], q[2] - (h1 - max(h0, hu))],
      n = (w) => [cos(w), 0, sin(w)];
    for (const [u, v] of [
      [C, D],
      [D, E],
    ]) {
      // prettier-ignore
      stein.dreieck(A, u, v, F.INNEN, [0, 1, 0]);
      stein.dreieck(tiefer(A), tiefer(u), tiefer(v), F.STEIN, [0, -1, 0]);
      const m = n((a + b) / 2);
      stein.dreieck(u, v, tiefer(v), F.HELL, m);
      stein.dreieck(u, tiefer(v), tiefer(u), F.HELL, m);
    }
    // Stirn und Rückseite der Stufe
    for (const [w, e, s] of [
      [a, C, -1],
      [b, E, 1],
    ]) {
      // prettier-ignore
      const m = [-sin(w) * s, 0, cos(w) * s];
      stein.dreieck(A, e, tiefer(e), F.HELL, m);
      stein.dreieck(A, tiefer(e), tiefer(A), F.HELL, m);
    }
  }
}
/** Winkel [von, bis] der Stufe i; die erste beginnt am Vorplatz im Westen */
export const wendelwinkel = (i) => [PI + (i * 2 * PI) / WENDEL.jeRunde, PI + ((i + 1) * 2 * PI) / WENDEL.jeRunde];

/** Tischplatte auf zwei Wangen */
const tafel = (q, x0, x1, y0, y1, h, hoch, ton) => {
  q(x0, x1, y0, y1, h + hoch - 0.25, h + hoch, ton);
  const laengs = x1 - x0 > y1 - y0;
  for (const s of [0.12, 0.88]) {
    const m = laengs ? x0 + (x1 - x0) * s : y0 + (y1 - y0) * s;
    if (laengs) q(m - 0.15, m + 0.15, y0 + 0.1, y1 - 0.1, h, h + hoch - 0.25, ton);
    else q(x0 + 0.1, x1 - 0.1, m - 0.15, m + 0.15, h, h + hoch - 0.25, ton);
  }
};

/** Kammer zum Waschen am Nordtor (40:38) mit den vier Tischen aus behauenem Stein (40:42) */
export function waschkammer(B, l) {
  const { q, g, decke, glatt, walze } = B,
    my = (l.y0 + l.y1) / 2,
    o = hi + LISCHKAHOCH;
  tuerwand(B, 'y', [l.x0, l.x0 + 1, l.y0, l.y1], hi, o, my - 1.6, my + 1.6, 7, F.HELL);
  q(l.x1 - 1, l.x1, l.y0, l.y1, hi, o, F.HELL);
  q(l.x0 + 1, l.x1 - 1, l.y1 - 1, l.y1, hi, o, F.HELL);
  q(l.x0 + 1, l.x1 - 1, l.y0, l.y0 + 0.3, hi, o, F.HELL);
  q(l.x0, l.x1, l.y0, l.y1, o - 0.5, o, F.HELL, F.DACH);
  q(l.x0 - 0.4, l.x1 + 0.4, l.y0 - 0.4, l.y1 + 0.4, o - 1, o, F.SIMS);
  decke(l.x0 + 1, l.x1 - 1, l.y0, l.y1 - 1, o - 1, F.ZEDER);
  g(l.x0 - 1.8, l.x0 - 0.05, my - 1.9, my - 1.65, hi, hi + 7, F.ZEDER); // der Türflügel steht offen
  for (const [x, y] of STEINTISCHE) {
    q(x - 0.75, x + 0.75, y - 0.75, y + 0.75, hi, hi + 1, F.STEIN, F.HELL);
    // »Darauf legt man die Geräte, mit denen man schlachtet« (40:42)
    g(x - 0.5, x + 0.35, y - 0.35, y - 0.27, hi + 1, hi + 1.04, F.SILBER);
    walze(glatt, x + 0.1, y + 0.25, hi + 1, hi + 1.3, 0.14, F.SILBER, 9, 0.26);
  }
  // Becken zum Abspülen (Annahme)
  q(l.x0 + 3, l.x1 - 2, l.y0 + 0.3, l.y0 + 2, hi, hi + 1.6, F.STEIN);
  g(l.x0 + 3.3, l.x1 - 2.3, l.y0 + 0.6, l.y0 + 1.7, hi + 1.55, hi + 1.62, F.WASSER);
}

/** Eine der heiligen Kammern: vorn essen die Kohanim, hinten liegen die Gewänder (42:13–14). Einrichtung: Annahme */
export function kammer(B) {
  const { q, g, decke } = B,
    R = KAMMERRAUM,
    o = ha + KAMMERHOCH[0],
    mx = (R.x0 + R.x1) / 2;
  // Vom Platz der zwanzig Ellen (46:19, Raschi) geht es vier Ellen hinunter; die acht Stufen sind Annahme
  q(R.x0, R.x1, -56, -55, ha, hi, F.HELL);
  tuerwand(B, 'x', [R.x0, R.x1, -56, -55], hi, o, mx - 1.6, mx + 1.6, 6, F.HELL);
  for (let i = 0; i < 8; i++)
    q(mx - 2, mx + 2, -56 - i, -57 - i, ha, hi - 0.5 * (i + 1) + 0.5 - (i === 7 ? 0.001 : 0), F.SIMS);
  tuerwand(B, 'x', [R.x0, R.x1, -106, -105], ha, o, mx - 1.6, mx + 1.6, 7, F.HELL); // »ihre Türen nach Norden« (42:4)
  g(mx - 1.6, mx + 1.6, -105.9, -105.6, ha, ha + 7, F.ZEDER);
  tuerwand(B, 'x', [R.x0, R.x1, R.wand - 0.5, R.wand + 0.5], ha, o, mx - 1.6, mx + 1.6, 7, F.HELL);
  decke(R.x0, R.x1, R.y0, R.y1, o - 0.5, F.ZEDER);
  for (let y = R.y0 + 4; y < R.y1; y += 6) g(R.x0, R.x1, y - 0.3, y + 0.3, o - 1.2, o - 0.5, F.ZEDER);
  for (const v of [-1, 1]) {
    const x = mx + v * 5.5;
    for (const y of [-63, -71, -79]) {
      tafel(q, x - 1.1, x + 1.1, y - 3, y + 3, ha, 1.8, F.STEIN);
      for (const s of [-1, 1]) q(x + s * 2.1 - 0.4, x + s * 2.1 + 0.4, y - 3, y + 3, ha, ha + 0.95, F.SIMS);
    }
    // Fächer mit gefalteten Gewändern und den bunten Gürteln
    const w = v < 0 ? R.x0 : R.x1,
      d = -v * 1.7;
    q(w, w + d, R.y0 + 1, R.wand - 1.5, ha, ha + 0.5, F.SIMS);
    for (const h of [2.4, 4.3, 6.2]) q(w, w + d, R.y0 + 1, R.wand - 1.5, ha + h - 0.15, ha + h, F.SIMS);
    for (let y = R.y0 + 1; y < R.wand - 1; y += 2.35) q(w, w + d, y - 0.1, y + 0.1, ha, ha + 6.2, F.SIMS);
    for (const h of [0.5, 2.4, 4.3])
      for (let y = R.y0 + 1.5; y < R.wand - 3; y += 2.35) {
        g(w, w + d * 0.8, y, y + 1.4, ha + h, ha + h + 0.5, F.LEINEN);
        g(w, w + d * 0.82, y + 0.5, y + 0.85, ha + h, ha + h + 0.54, F.ROT);
      }
  }
}

/** »Der Ort, wo die Kohanim kochen und backen« (46:19–20), am westlichen Ende des Platzes; Herde und Ofen: Annahme, noch ohne Feuer */
export function kueche({ q, g, glatt, walze }) {
  const { x0, x1, y0, y1 } = KOHANIMKUECHE;
  q(x0, x1, y0, y1, hi, hi + 2, F.STEIN, F.DACH);
  for (let x = x0 + 2.2; x < x1; x += 3.4) {
    g(x - 0.8, x + 0.8, y1 - 0.06, y1 + 0.06, hi + 0.2, hi + 1.3, F.GLUT);
    walze(glatt, x, (y0 + y1) / 2, hi + 2, hi + 3.3, 0.8, F.BRONZE, 10, 1);
  }
  // Ofen zum Backen des Mehlopfers, daneben der Tisch zum Kneten
  walze(glatt, x1 + 4, -52.6, hi, hi + 2.6, 1.5, F.BRONZE, 14, 1.05);
  walze(glatt, x1 + 4, -52.6, hi + 2.55, hi + 2.62, 0.7, F.GLUT, 12);
  tafel(q, x0 + 3, x0 + 12, -40, -37.6, hi, 1.8, F.STEIN);
}
