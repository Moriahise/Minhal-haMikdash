// Eine Stadt der Blaupause zum Begehen: Aus dem Entwurf (blaupause/data/staedte/<id>.json) und dem echten Gelände
// (<id>.hoehe) werden Boden, Häuser, Straßen und Wege. Reine Rechnung ohne Bild.
// Achsen wie überall: x = Osten, y = Süden, h = Höhe, alles in Ellen; Nullpunkt ist die Mitte der Stadt.
import { ELLE } from './masse.js';
import { ecken, schneidet } from './plan.js';

const { sin, cos, min, max, abs, PI, hypot, floor, round, atan2, sqrt } = Math;
const m = (meter) => meter / ELLE;
export const GESCHOSS = m(3.3);
export const BREITE = { ring: m(12), hauptring: m(18), radial: m(8), achse: m(16), zufahrt: m(12) };
export const BAUMFREI = 25; // Ellen rund um die Stadt ohne Bäume (Bawa Batra 2:7)
const weich = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const rest = (a, b) => ((a % b) + b) % b;
export const zufall = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
};

/** Entpackt eine .hoehe-Datei: eine Zeile JSON, dann Differenzen als int16 in Dezimetern */
export async function entpacke(puffer) {
  const strom = new Blob([puffer]).stream().pipeThrough(new DecompressionStream('deflate')),
    roh = new Uint8Array(await new Response(strom).arrayBuffer()),
    ende = roh.indexOf(10),
    kopf = JSON.parse(new TextDecoder().decode(roh.subarray(0, ende))),
    werte = new DataView(roh.buffer, roh.byteOffset + ende + 1);
  let k = 0;
  for (const art of ['grob', 'fein']) {
    const { n } = kopf[art],
      z = new Float32Array(n * n);
    let zeile = 0;
    for (let j = 0; j < n; j++) {
      zeile += werte.getInt16(2 * k++, true);
      let v = zeile;
      z[j * n] = v / 10;
      for (let i = 1; i < n; i++) z[j * n + i] = (v += werte.getInt16(2 * k++, true)) / 10;
    }
    kopf[art].z = z;
  }
  return kopf;
}

/** Ein Gitter mit Höhen; zwischen den Punkten gelten genau die Dreiecke, die auch gezeichnet werden */
export function gitter(n, schritt, x0, y0, h) {
  return {
    n,
    schritt,
    x0,
    y0,
    h,
    hoehe(x, y) {
      const u = max(0, min(n - 1.001, (x - x0) / schritt)),
        v = max(0, min(n - 1.001, (y - y0) / schritt)),
        [i, j] = [floor(u), floor(v)],
        [a, b] = [u - i, v - j],
        [p, q, r, s] = [h[j * n + i], h[j * n + i + 1], h[(j + 1) * n + i], h[(j + 1) * n + i + 1]];
      return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b);
    },
  };
}
const paare = (p, X, Y) => Array.from({ length: p.length / 2 }, (_, i) => [X(p[2 * i]), Y(p[2 * i + 1])]);
export function imVieleck([x, y], p) {
  let drin = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
      drin = !drin;
  return drin;
}
/** Linie mit Längen: ort(s) → [x, y, Richtung] */
export function strecke(p) {
  const l = [0];
  for (let i = 1; i < p.length; i++) l.push(l[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return {
    p,
    l: l.at(-1),
    ort(s) {
      const d = max(0, min(l.at(-1), s));
      let [a, b] = [0, l.length - 1];
      while (b - a > 1) {
        const c = (a + b) >> 1;
        if (l[c] <= d) a = c;
        else b = c;
      }
      const t = (d - l[a]) / (l[b] - l[a] || 1),
        [q, r] = [p[a], p[b]];
      return [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t, atan2(r[1] - q[1], r[0] - q[0])];
    },
  };
}

/** Der Hügel von Massada: Stufen um die Mitte, oben die Synagoge. a = nach vorn (zur Hauptachse), Maße Annahme */
export const HUEGEL = {
  r: [262, 234, 206, 178, 150, 122],
  stufe: 17,
  treppe: 13, // halbe Breite der großen Treppe
  krone: { r: 98, h: 34 },
  /** Die Auffahrt auf Stützen: Winkel zur Achse, Halbmesser und Höhe über dem Platz für u von 0 (oben) bis 1 (Platz) */
  auffahrt(u) {
    const w = min(1, u);
    return [((100 * u - 150) * PI) / 180, 168 + 170 * weich(w), 69 * (1 - weich(w))];
  },
};
/** Das Haus der halben Wache in der Ebene von Jericho: ein Halbrund mit Tor, davor Teich und Kanal. Maße Annahme */
export const HALBRUND = { r: [246, 196, 148], tief: [190, 146, 104], h: [24, 40, 56], hinten: -150, tor: { l: 84, vorn: 56, t: 40, h: 74, licht: 15 } }; // prettier-ignore
/** Vorderkante der Stufe i an der Stelle b: am Tor am weitesten vorn */
export const vorderkante = (i, b) => HALBRUND.hinten + HALBRUND.tief[i] * sqrt(max(0, 1 - (b / HALBRUND.r[i]) ** 2));
export const KANAL = { halb: 8, tief: 3.4, teich: { a0: 78, a1: 150, halb: 40 } };
export const RUNDBAU = { r: 26, h: 17 };

/** Berg des Hauses in Länge und Breite: Dorthin zeigt der Schrein jeder Synagoge (Rambam, Tefilla 11:2) */
const HAUSBERG = [35.2354, 31.778];

export function erzeugeOrt(plan, hoehe) {
  const [cx, cy] = plan.georef.zentrum,
    X = (v) => (v - cx) / ELLE,
    Y = (v) => (cy - v) / ELLE,
    { grob, fein } = hoehe,
    halb = (fein.n - 1) * fein.schritt,
    art = plan.leitbild ?? '',
    // Bezugshöhe ist der Boden in der Mitte
    null0 = (() => {
      const g = gitter(fein.n, fein.schritt, 0, 0, fein.z);
      return g.hoehe(cx, halb - cy);
    })(),
    H = (z) => (z - null0) / ELLE,
    weit = gitter(grob.n, m(grob.schritt), -m(((grob.n - 1) / 2) * grob.schritt), -m(((grob.n - 1) / 2) * grob.schritt), Float32Array.from(grob.z, H)), // prettier-ignore
    nah = gitter(fein.n, m(fein.schritt), X(0), Y(halb), Float32Array.from(fein.z, H)),
    fenster = { x0: X(0), x1: X(halb), y0: Y(halb), y1: Y(0) },
    ringe = plan.ringe.map((r) => ({ art: r.kl, breit: BREITE[r.kl], ...strecke(paare(r.p, X, Y)) })),
    aussen = ringe.at(-1).p,
    radius = max(...aussen.map((p) => hypot(...p))),
    platz = m(plan.platz_radius),
    // Hauptachse zuerst: Richtung nach außen
    radiale = plan.radiale.map((r) => ({ art: r.kl, haupt: !!r.haupt, breit: r.b ? m(r.b) : BREITE[r.kl], ...strecke(paare(r.p, X, Y)) })), // prettier-ignore
    haupt = radiale.find((r) => r.haupt) ?? radiale.find((r) => r.art === 'achse'),
    vorn = atan2(haupt.p.at(-1)[1] - haupt.p[0][1], haupt.p.at(-1)[0] - haupt.p[0][0]),
    [vc, vs] = [cos(vorn), sin(vorn)],
    /** Aus dem Bild der Achse (a nach vorn, b nach rechts gesehen von der Mitte) in die Stadt und zurück */
    aus = (a, b) => [a * vc - b * vs, a * vs + b * vc],
    ein = (x, y) => [x * vc + y * vs, y * vc - x * vs],
    innen = (x, y) => hypot(x, y) < radius && imVieleck([x, y], aussen);

  // ---------- Der Boden wird für Platz und Hauptachse geebnet ----------
  const roh = nah.h.slice(),
    rohgitter = gitter(nah.n, nah.schritt, nah.x0, nah.y0, roh),
    rohhoehe = (x, y) => rohgitter.hoehe(x, y),
    eben = art === 'terrassen' ? HUEGEL.r[0] + 12 : art === 'palmen' ? 285 : platz * 0.8,
    kreisel = plan.sonder.find((s) => s.typ === 'kreisel'),
    rondell = kreisel && { x: X(kreisel.x), y: Y(kreisel.y), r: m(kreisel.r) };
  const mittel = (x, y, r) => {
      let [s, n] = [0, 0];
      for (let i = -3; i <= 3; i++)
        for (let j = -3; j <= 3; j++) ((s += rohhoehe(x + (i * r) / 3, y + (j * r) / 3)), n++);
      return s / n;
    },
    h0 = mittel(0, 0, eben * 0.6),
    laenge = haupt.l + hypot(...haupt.p[0]) + 60,
    profil = Array.from({ length: 80 }, (_, i) => {
      const a = (i / 79) * laenge;
      let s = 0;
      for (let k = -4; k <= 4; k++) s += rohhoehe(...aus(a + k * 22, 0));
      return s / 9;
    }),
    laengs = (a) => {
      const u = max(0, min(78.999, (a / laenge) * 79)),
        i = floor(u);
      return profil[i] + (profil[i + 1] - profil[i]) * (u - i);
    },
    hr = rondell && laengs(ein(rondell.x, rondell.y)[0]);
  for (let j = 0; j < nah.n; j++)
    for (let i = 0; i < nah.n; i++) {
      const [x, y] = [nah.x0 + i * nah.schritt, nah.y0 + j * nah.schritt],
        k = j * nah.n + i,
        // Der Rand des Fensters geht in die weite Umgebung über
        d = min(x - fenster.x0, fenster.x1 - x, y - fenster.y0, fenster.y1 - y),
        w = weich((d - 560) / 700);
      let h = w < 1 ? weit.hoehe(x, y) * (1 - w) + roh[k] * w : roh[k];
      const r = hypot(x, y);
      if (r < radius + 200) {
        const [a, b] = ein(x, y),
          quer = art ? haupt.breit / 2 : 0;
        if (quer && a > 0) {
          const u = (1 - weich((abs(b) - quer - 24) / 90)) * (1 - weich((a - laenge) / 160));
          h += (laengs(a) - h) * u;
        }
        if (rondell) h += (hr - h) * (1 - weich((hypot(x - rondell.x, y - rondell.y) - 78) / 80));
        h += (h0 - h) * (1 - weich((r - eben - 30) / 110));
      }
      nah.h[k] = h;
    }
  const [ja, jb] = aus(222, -96),
    rundbau = rondell ?? (art === 'palmen' ? { x: ja, y: jb } : null),
    drin = (x, y) => x > fenster.x0 && x < fenster.x1 && y > fenster.y0 && y < fenster.y1,
    boden = (x, y) => (drin(x, y) ? nah : weit).hoehe(x, y),
    pegel = hoehe.wasser == null ? null : H(hoehe.wasser);

  // ---------- Häuser ----------
  const ZONE = { misch: 'misch', wohnen_hoch: 'hoch', wohnen_mittel: 'mittel', wohnen_niedrig: 'niedrig', gewerbe: 'gewerbe', gemeinbedarf: 'gemein' }, // prettier-ignore
    stufen = max(...plan.gebaeude.map((g) => g[5])),
    lon = plan.georef.zentrum_lonlat,
    // nach Jerusalem, auf der Karte gemessen
    qibla = atan2(lon[1] - HAUSBERG[1], (HAUSBERG[0] - lon[0]) * cos((lon[1] * PI) / 180)),
    bauten = [],
    sonder = plan.sonder.map((s) => ({ ...s, x: X(s.x), y: Y(s.y) })),
    namen = new Map(sonder.filter((s) => s.typ !== 'quartier').map((s) => [`${round(s.x)}/${round(s.y)}`, s]));
  const umrisse = plan.gebaeude.map(([gx, gy, l, t, grad, , , was], i) => ({ x: X(gx), y: Y(gy), l: m(l), t: m(t), w: (-grad * PI) / 180, was, i })); // prettier-ignore
  /** Haus k so weit gekürzt, dass es nicht mehr in das feste ragt; nur das Ende an der Ecke wird eingezogen */
  const kuerze = (haus, fest) => {
    const k = { ...haus },
      [c, s] = [cos(k.w), sin(k.w)],
      weg = (k.x - fest.x) * c + (k.y - fest.y) * s < 0 ? -1 : 1;
    while (schneidet(k, fest) && k.l > 1) {
      k.l -= 1;
      k.x += (weg * c) / 2;
      k.y += (weg * s) / 2;
    }
    return { ...k, rest: k.l / haus.l };
  };
  // Wo sich zwei Zeilen an einer Ecke treffen, berühren sich im Entwurf einzelne Häuser; eines wird dann kürzer
  umrisse.forEach((h, i) => {
    for (let j = 0; j < i; j++) {
      const g = umrisse[j];
      if (hypot(h.x - g.x, h.y - g.y) > (hypot(h.l, h.t) + hypot(g.l, g.t)) / 2) continue;
      if (g.fort || !schneidet(h, g)) continue;
      const wahl = [kuerze(h, g), kuerze(g, h)].filter((k) => k.was !== 's').sort((a, b) => b.rest - a.rest)[0];
      // Bliebe kaum etwas übrig, entfällt es (drei Häuser in allen Städten zusammen)
      Object.assign(wahl.i === i ? h : g, { x: wahl.x, y: wahl.y, l: wahl.l, fort: wahl.rest < 0.4 });
    }
  });
  plan.gebaeude.forEach(([, , , , , geschosse, block, was], i) => {
    if (umrisse[i].fort) return;
    const { x, y } = umrisse[i],
      h = { ...umrisse[i], zone: ZONE[plan.bloecke[block]?.zone] ?? 'gemein' };
    const e = ecken(h).map(([a, b]) => boden(a, b));
    h.unten = min(...e) - 1;
    h.b = max(...e, boden(x, y)) + 0.35;
    h.hoch = was === 's' ? (stufen + 1) * GESCHOSS : geschosse * GESCHOSS;
    h.h = h.b + h.hoch;
    if (was === 's') {
      // Schrein an der Wand, die am ehesten nach Jerusalem zeigt, das Tor gegenüber (Orach Chajim 150:5)
      const wahl = [0, 1, 2, 3].map((k) => [cos(h.w + (k * PI) / 2 - qibla), k]);
      h.schrein = wahl.sort((a, b) => b[0] - a[0])[0][1];
    }
    h.name = namen.get(`${round(x)}/${round(y)}`)?.name;
    bauten.push(h);
  });
  // Dächer: in der Ebene von Jericho Gärten und Lauben, in Massada runde Aufbauten und Grün
  for (const h of bauten) if (art && h.was !== 's') h.dach = zufall(h.i + 3) < 0.62 ? (art === 'palmen' ? 'laube' : 'rund') : zufall(h.i + 9) < 0.5 ? 'gruen' : undefined; // prettier-ignore

  // Alle Häuser in Fächer einordnen, damit das Gehen schnell prüft
  const FACH = 90,
    faecher = new Map(),
    fach = (x, y) => `${floor(x / FACH)}/${floor(y / FACH)}`;
  for (const h of bauten) {
    const r = hypot(h.l, h.t) / 2 + 3;
    for (let a = floor((h.x - r) / FACH); a <= floor((h.x + r) / FACH); a++)
      for (let b = floor((h.y - r) / FACH); b <= floor((h.y + r) / FACH); b++) {
        const k = `${a}/${b}`;
        if (!faecher.has(k)) faecher.set(k, []);
        faecher.get(k).push(h);
      }
  }
  /** Das Haus, das weniger als rand Ellen von (x, y) entfernt steht */
  const hausBei = (x, y, rand = 0) =>
    faecher.get(fach(x, y))?.find((h) => {
      const [dx, dy, c, s] = [x - h.x, y - h.y, cos(h.w), sin(h.w)];
      return abs(dx * c + dy * s) < h.l / 2 + rand && abs(dy * c - dx * s) < h.t / 2 + rand;
    });

  // ---------- Kanal und Stege von Jericho ----------
  const kreuzungen = ringe
    .slice(1)
    .map((r) => {
      let best = [1e9, 0];
      for (const p of r.p) {
        const [a, b] = ein(...p);
        if (a > 0 && abs(b) < best[0]) best = [abs(b), a];
      }
      return { a: best[1], halb: r.breit / 2 };
    })
    .sort((p, q) => p.a - q.a);
  const kanal = art === 'palmen' ? baueKanal() : null;
  function baueKanal() {
    const { a1 } = KANAL.teich,
      ende = haupt.l + hypot(...haupt.p[0]) - 46,
      stege = [],
      decken = kreuzungen.filter((k) => k.a > a1 + 20 && k.a < ende - 20);
    // Zwischen zwei Straßen je ein geschwungener Steg
    const grenzen = [a1, ...decken.map((d) => d.a), ende];
    for (let i = 0; i < grenzen.length - 1; i++)
      if (grenzen[i + 1] - grenzen[i] > 70) stege.push({ a: (grenzen[i] + grenzen[i + 1]) / 2, halb: 4.5 });
    // Stufen des Wassers: Wo die Achse fällt, liegt das Wasser in kurzen, ebenen Becken
    const becken = [];
    for (let a = a1; a < ende - 1;) {
      const b = min(ende, a + 24);
      becken.push({ a0: a, a1: b, h: min(boden(...aus(a, 0)), boden(...aus(b, 0)), boden(...aus((a + b) / 2, 0))) - 1.1 }); // prettier-ignore
      a = b;
    }
    return { a0: a1, a1: ende, stege, decken, becken };
  }
  /** Höhe eines Stegs über dem Boden: ein flacher Bogen über den Kanal */
  const steghoehe = (b) => 2.6 * max(0, 1 - (b / (KANAL.halb + 9)) ** 2);
  const stegBei = (a, b) => kanal?.stege.find((s) => abs(a - s.a) < s.halb && abs(b) < KANAL.halb + 9),
    imWasser = (x, y) => {
      if (!kanal) return false;
      const [a, b] = ein(x, y),
        { teich } = KANAL;
      if (a > teich.a0 && a < teich.a1 && abs(b) < teich.halb) return true;
      if (a < kanal.a0 || a > kanal.a1 || abs(b) > KANAL.halb) return false;
      return !kanal.decken.some((d) => abs(a - d.a) < d.halb) && !stegBei(a, b);
    };

  // ---------- Stehen und Gehen ----------
  /** Höhe über dem Platz auf dem Hügel von Massada, oder null daneben */
  function huegel(x, y) {
    const [a, b] = ein(x, y),
      r = hypot(a, b),
      { r: R, stufe, treppe } = HUEGEL;
    if (a > 0 && abs(b) < treppe) {
      // Die große Treppe: je Stufe ein Lauf und ein Absatz
      for (let i = 0; i < R.length; i++) {
        const fuss = R[i] + 9,
          kopf = R[i] - 11;
        if (a > fuss) return i ? i * stufe : null;
        if (a > kopf) return stufe * (i + (fuss - a) / (fuss - kopf));
      }
      return R.length * stufe;
    }
    if (r > R[0]) return null;
    for (let i = R.length - 1; i >= 0; i--) if (r <= R[i]) return (i + 1) * stufe;
    return null;
  }
  /** Steht hier das Halbrund von Jericho? Mitten hindurch führt der Bogen. */
  function halbrund(x, y) {
    const [a, b] = ein(x, y),
      { r: R, hinten, tor } = HALBRUND;
    if (abs(b) < tor.licht - 1.5 || a < hinten - 2) return false;
    if (abs(b) < tor.l / 2 + 2 && a < tor.vorn + 2) return true;
    return abs(b) < R[0] + 2 && a < vorderkante(0, max(0, abs(b) - 2)) + 2;
  }
  function stand(x, y) {
    const g = boden(x, y);
    if (art === 'terrassen' && hypot(x, y) < HUEGEL.r[0] + 12) return h0 + (huegel(x, y) ?? 0);
    if (rundbau && hypot(x - rundbau.x, y - rundbau.y) < RUNDBAU.r + 4) return g + 1.4;
    if (kanal) {
      const [a, b] = ein(x, y);
      if (stegBei(a, b)) return g + steghoehe(b);
    }
    return g;
  }
  /** Darf man von (vx, vy) nach (x, y) gehen? */
  function frei(x, y, vx = x, vy = y) {
    if (!drin(x, y)) return false;
    if (hausBei(x, y, 1.1)) return false;
    if (abs(stand(x, y) - stand(vx, vy)) > max(0.9, hypot(x - vx, y - vy) * 1.6)) return false;
    if (kanal && (imWasser(x, y) || halbrund(x, y))) return false;
    if (art === 'terrassen') {
      const [a, b] = ein(x, y),
        r = hypot(a, b);
      if (r < HUEGEL.krone.r + 1.5 && !(a > 0 && abs(b) < 9 && a > HUEGEL.krone.r - 14)) return false;
    }
    return !(pegel != null && boden(x, y) < pegel + 1);
  }

  // ---------- Zufahrt: nur das Stück vor der Stadt ----------
  const alle = paare(plan.zufahrt, X, Y);
  let ab = 0;
  alle.forEach((p, i) => innen(...p) && (ab = i));
  const zufahrt = alle.length - ab > 3 ? { breit: BREITE.zufahrt, ...strecke(alle.slice(ab)) } : null;

  const bloecke = plan.bloecke.map((b) => ({ ...b, p: paare(b.p, X, Y) }));
  // Gärten auf dem weiten Platz der beiden Städte mit großem Bau; Achsen, Häuser und der Rundbau bleiben frei
  const gaerten = [];
  if (art) {
    const bogen = (r, w0, w1) => Array.from({ length: 9 }, (_, i) => vorn + w0 + ((w1 - w0) * i) / 8).map((w) => [r * cos(w), r * sin(w)]), // prettier-ignore
      sektor = (r0, r1, w0, w1) => gaerten.push([...bogen(r0, w0, w1), ...bogen(r1, w1, w0)]),
      rand = m(173) - 12;
    for (let j = 0; j < 6; j++) {
      const w = (j * PI) / 3;
      for (const s of [-1, 1]) {
        const [a, b] = [w + s * 0.17, w + s * 0.36].sort((p, q) => p - q);
        if (art === 'terrassen' || (j > 1 && j < 5)) sektor(HUEGEL.r[0] + 24, rand, a, b);
        else sektor(300, rand, a, b);
      }
    }
    if (art === 'palmen')
      for (const s of [-1, 1]) {
        const kante = (von, bis, n = 8) => Array.from({ length: n + 1 }, (_, i) => von + ((bis - von) * i) / n);
        // zwei Gärten je Seite zwischen Halbrund, Teich und Ringweg
        for (const [b0, b1, a1] of [[64, 128, 172], [142, 214, 150]]) // prettier-ignore
          gaerten.push([...kante(b0, b1).map((b) => aus(vorderkante(0, b) + 26, s * b)), ...kante(b1, b0).map((b) => aus(min(a1, sqrt(276 ** 2 - b * b)), s * b))]); // prettier-ignore
      }
  }
  // Wohin es zum Meer geht, falls von hier aus eines zu sehen ist
  let ufer = null;
  if (pegel != null)
    for (let k = 0; k < 24 && !ufer; k++)
      for (let d = 1500; d < 16000; d += 40) {
        const w = ((k % 2 ? 1 : -1) * floor((k + 1) / 2) * PI) / 24;
        if (boden(d * cos(w), d * sin(w)) < pegel - 1) {
          ufer = { x: d * cos(w), y: d * sin(w), w, d };
          break;
        }
      }
  // Fischer am Ufer, »von En Gedi bis En Eglajim« (Jecheskel 47:10): Sie stehen, wo das Trockene endet
  const fischer = [];
  if (ufer)
    for (let i = 0; i < 9; i++) {
      const b = (i - 4) * 31 + zufall(i + 0.2) * 12;
      let a = -400;
      const p = () => [ufer.x + a * cos(ufer.w) - b * sin(ufer.w), ufer.y + a * sin(ufer.w) + b * cos(ufer.w)];
      while (a < 200 && boden(...p()) > pegel + 0.5) a += 2;
      const [x, y] = p();
      fischer.push({ x, y, h: boden(x, y), w: ufer.w, takt: zufall(i + 0.4) * 9, farbe: zufall(i + 7) });
    }
  return {
    fischer,
    id: plan.id,
    plan,
    art,
    nah,
    weit,
    fenster,
    boden,
    pegel,
    ufer,
    stand,
    frei,
    hausBei,
    innen,
    imWasser,
    ringe,
    radiale,
    haupt,
    aus,
    ein,
    vorn,
    radius,
    platz,
    h0,
    kreuzungen,
    kanal,
    steghoehe,
    rondell,
    rundbau,
    bauten,
    sonder,
    bloecke,
    gaerten,
    zufahrt,
    wadis: plan.wadis.map((w) => ({ einzug: w.einzug_km2, p: paare(w.p, X, Y) })),
    denkmale: plan.denkmale.map((d) => ({ ...d, x: X(d.x), y: Y(d.y), r: m(d.r) })),
    qibla,
  };
}
// ---------- Wer unterwegs ist ----------
// Wagen fahren nur auf den Ringen und auf der Zufahrt; alle Ringe sind geschlossen, darum kreuzt nie einer den anderen.
// Die Achsen gehören den Fußgängern (Annahme).
const SPUR = {
  hauptring: [['bus', 5.2, 620], ['wagen', 5.2, 210], ['rad', 13.6, 170]], // prettier-ignore
  ring: [['wagen', 4, 420], ['rad', 8.6, 330]], // prettier-ignore
  zufahrt: [['wagen', 5, 380], ['bus', 5, 1500], ['rad', 9.6, 700]], // prettier-ignore
};
const TEMPO = { hauptring: 18, ring: 9, zufahrt: 24 };
export function fahrende(ort, t, x, y, r) {
  const aus = [];
  const reihe = (linie, art, geschlossen) => {
    const n0 = SPUR[art];
    n0.forEach(([wer, weg, abstand], k) => {
      const v = wer === 'rad' ? 8 : TEMPO[art],
        umlauf = geschlossen ? linie.l : 2 * linie.l,
        n = max(1, floor(umlauf / abstand));
      for (const hin of geschlossen ? [1, -1] : [1])
        for (let i = 0; i < n; i++) {
          // Bus und Wagen teilen eine Spur: der Bus fährt in der Mitte zwischen zwei Wagen
          const s = rest(((i + (wer === 'bus' ? 0.5 / (n || 1) : 0)) * umlauf) / n + v * t + k * 37, umlauf),
            zurueck = geschlossen ? hin < 0 : s > linie.l,
            q = geschlossen ? (hin > 0 ? s : umlauf - s) : zurueck ? umlauf - s : s;
          const [px, py, w0] = linie.ort(q);
          if (abs(px - x) > r || abs(py - y) > r) continue;
          const w = zurueck ? w0 + PI : w0;
          let [fx, fy] = [px - sin(w) * weg, py + cos(w) * weg];
          let wf = w;
          const o = ort.rondell;
          if (o) {
            // Um das Rondell herum: jeder bleibt rechts
            const [dx, dy] = [fx - o.x, fy - o.y],
              bahn = o.r + 11 + weg * 0.5;
            if (hypot(dx, dy) < bahn) {
              const l = dx * cos(w) + dy * sin(w),
                q2 = sqrt(max(0, bahn * bahn - l * l));
              fx = o.x + cos(w) * l - sin(w) * q2;
              fy = o.y + sin(w) * l + cos(w) * q2;
              wf = w - atan2(l, q2);
            }
          }
          if (!ort.hausBei(fx, fy, 1.5)) aus.push({ art: wer, x: fx, y: fy, w: wf, h: ort.boden(fx, fy) + 0.1 });
        }
    });
  };
  for (const ring of ort.ringe.slice(1)) reihe(ring, ring.art, true);
  if (ort.zufahrt) reihe(ort.zufahrt, 'zufahrt', false);
  // Bus und Wagen auf derselben Spur: wer zu nah auffährt, entfällt
  return aus.filter((a, i) => a.art === 'bus' || a.art === 'rad' || !aus.some((b, j) => j !== i && b.art === 'bus' && hypot(a.x - b.x, a.y - b.y) < 22)); // prettier-ignore
}
/** Menschen auf Achsen, Platz und in Parks um (x, y) */
export function menschen(ort, t, x, y, r, schabbat) {
  const reihe = [],
    dichte = schabbat ? 1.8 : 1,
    dazu = (px, py, w, art, farbe, geht = true) => {
      if (hypot(px - x, py - y) < r && !ort.hausBei(px, py, 0.8) && !ort.imWasser(px, py))
        reihe.push({ x: px, y: py, w, geht, art, farbe, h: ort.stand(px, py) });
    };
  ort.radiale.forEach((s, k) => {
    const mitte = s.ort(s.l / 2);
    if (hypot(mitte[0] - x, mitte[1] - y) > r + s.l / 2) return;
    // Abschnitte zwischen den Straßen, damit niemand vor einen Wagen läuft
    const teile = s.art === 'achse' ? abschnitte(ort, s) : [[8, s.l - 8]];
    teile.forEach(([a, b], j) => {
      const l = b - a;
      if (l < 12) return;
      const n = Math.ceil((l / (s.haupt && ort.art ? 5 : s.art === 'achse' ? 13 : 40)) * dichte);
      for (let i = 0; i < n; i++) {
        const z = (q) => zufall(k * 911 + j * 131 + i * 17 + q),
          u = rest(z(1) * 2 * l + t * (2 + z(2) * 1.2), 2 * l),
          hin = u < l ? 1 : -1,
          [px, py, w] = s.ort(a + (hin > 0 ? u : 2 * l - u)),
          rand = s.haupt && ort.kanal ? KANAL.halb + 13 : 0,
          quer = (z(3) < 0.5 ? -1 : 1) * (rand + z(4) * max(1, s.breit / 2 - rand - 3));
        dazu(px - sin(w) * quer, py + cos(w) * quer, hin > 0 ? w : w + PI, z(5) < 0.18 ? 'kind' : 'gross', z(6));
      }
    });
  });
  // Am Schabbat ruhen Fischer und Netze
  if (!schabbat)
    for (const f of ort.fischer) if (hypot(f.x - x, f.y - y) < r) reihe.push({ ...f, geht: false, art: 'gross' });
  // Auf dem Platz und in den Parks spielen Kinder, Ältere sitzen auf den Bänken
  const plaetze = ort.bloecke.filter((b) => b.zone === 'park').map((b) => [...schwerpunkt(b.p), 1]);
  if (!ort.art) plaetze.push([0, 0, 2.2]);
  plaetze.forEach(([mx, my, g], k) => {
    if (hypot(mx - x, my - y) > r + 60) return;
    for (let i = 0; i < 24 * g; i++) {
      const z = (q) => zufall(k * 577 + i * 29 + q),
        kind = i % 4 < 3,
        rr = kind ? 7 + z(1) * 22 * g : 27 * g,
        w = kind ? z(2) * 6.3 + ((i % 2 ? 1 : -1) * t * 4) / rr : (i / (24 * g)) * 6.3;
      dazu(mx + rr * cos(w), my + rr * sin(w), kind ? w + (i % 2 ? PI / 2 : -PI / 2) : w + PI, kind ? 'kind' : 'alt', z(5), kind); // prettier-ignore
    }
  });
  return reihe;
}
export const schwerpunkt = (p) => p.reduce((q, [x, y]) => [q[0] + x / p.length, q[1] + y / p.length], [0, 0]);
/** Stücke einer Achse zwischen den Ringstraßen: [von, bis] */
export function abschnitte(ort, s) {
  if (s.teile) return s.teile;
  const schnitte = [];
  for (const r of ort.ringe) {
    let best = [1e9, 0];
    for (let d = 0; d <= s.l; d += 6) {
      const [x, y] = s.ort(d),
        a = min(...r.p.map((p) => hypot(p[0] - x, p[1] - y)));
      if (a < best[0]) best = [a, d];
    }
    if (best[0] < 12) schnitte.push([best[1] - r.breit / 2 - 2, best[1] + r.breit / 2 + 2]);
  }
  schnitte.sort((a, b) => a[0] - b[0]);
  const teile = [];
  let von = 4;
  for (const [a, b] of schnitte) {
    if (a > von) teile.push([von, a]);
    von = max(von, b);
  }
  if (s.l - 4 > von) teile.push([von, s.l - 4]);
  return (s.teile = teile);
}
