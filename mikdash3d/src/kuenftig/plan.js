// Der Stadtplan des künftigen Jerusalem. Umriss, Tore und freier Raum kommen aus Jecheskel (masse.js). Alles darin folgt
// den Bauregeln der Blaupause (staedtebau/config.py und entwurf.py), angepasst an die Regeln für Jerusalem: keine Gärten,
// keine Bäume, kein Rauch, keine Vorsprünge über der Straße (Bawa Kamma 82b; Rambam, Beit HaBechira 7:14).
// Reine Rechnung ohne Zufall von außen: Derselbe Plan entsteht immer wieder gleich. Maße in Ellen.
import { ELLE, HALB, STADT, TORACHSEN } from './masse.js';

const m = (meter) => meter / ELLE;
export const FELDER = 9; // Viertel je Seite: 9 × 9
export const FELD = STADT / FELDER;
/** Straßenbreiten. Ringe und Achsen wie in der Blaupause; die Torstraßen sind »Weg des Königs« ohne festes Maß. */
export const STRASSE = { ring: m(12), hauptring: m(18), radial: m(8), achse: m(16), tor: 96 };
export const OEFFENTLICH = 16; // Mindestbreite eines öffentlichen Weges (Bawa Batra 6:7)
const ACHSEN = 8; // Die Blaupause hat sechs; acht treffen die Nachbarn in allen vier Richtungen.
const RINGE = 8,
  KERN = 200, // Halbmesser des Platzes: 96 m
  GESCHOSS = m(3.3);
// Zone → Anteil bebaut, Geschosse, Anteil Wohnen, Länge, Tiefe (Meter); Werte der Blaupause
export const ZONEN = {
  misch: { name: 'Arkadenring mit Läden', grz: 0.45, geschosse: 5, wohnen: 0.65, l: 36, t: 14 },
  hoch: { name: 'Wohnhäuser, vier Geschosse', grz: 0.38, geschosse: 4, wohnen: 1, l: 30, t: 13 },
  mittel: { name: 'Stadthäuser, drei Geschosse', grz: 0.34, geschosse: 3, wohnen: 1, l: 24, t: 12 },
  niedrig: { name: 'Hofhäuser, zwei Geschosse', grz: 0.3, geschosse: 2, wohnen: 1, l: 14, t: 11 },
  gewerbe: { name: 'Werkstätten und Betriebe', grz: 0.4, geschosse: 3, wohnen: 0, l: 48, t: 22 },
  gemein: { name: 'Synagoge, Schule, Mikwe', grz: 0.28, geschosse: 2, wohnen: 0, l: 40, t: 18 },
  platz: { name: 'Offener Platz', grz: 0, geschosse: 0, wohnen: 0, l: 0, t: 0 },
  park: { name: 'Park', grz: 0, geschosse: 0, wohnen: 0, l: 0, t: 0 }, // nur außerhalb Jerusalems
};
/** Die Synagoge ist das höchste Haus ihres Viertels (Rambam, Tefilla 11:2). */
export const SYNAGOGE = { b: 46, t: 60, h: 5 * GESCHOSS + 12 };

// ---------- Ein Viertel ----------
// In der Mitte rund wie in der Blaupause, nach außen immer eckiger, bis die Viertel ohne Rest aneinanderpassen.
const ECKIG = [2, 2.1, 2.4, 3, 4, 6, 10, 20, Infinity];
export const ringweite = (b) => KERN + ((FELD / 2 - KERN) * b) / RINGE;
export function radius(b, w) {
  const [c, s] = [Math.abs(Math.cos(w)), Math.abs(Math.sin(w))],
    n = ECKIG[b];
  return ringweite(b) / (n === Infinity ? Math.max(c, s) : (c ** n + s ** n) ** (1 / n));
}
const ringpunkt = (b, w) => [radius(b, w) * Math.cos(w), radius(b, w) * Math.sin(w)];
function normale(b, w) {
  const [a, c] = [ringpunkt(b, w - 1e-3), ringpunkt(b, w + 1e-3)],
    l = Math.hypot(c[0] - a[0], c[1] - a[1]);
  return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; // nach außen
}
const sektoren = (b) => {
  const mitte = (ringweite(b - 1) + ringweite(b)) / 2,
    ziel = (2 * Math.PI * mitte) / m(150) / ACHSEN;
  return ACHSEN * [1, 2, 3, 4].reduce((a, k) => (Math.abs(k - ziel) < Math.abs(a - ziel) ? k : a));
};
const ringbreite = (b) => (b === 1 || b === RINGE ? STRASSE.hauptring : STRASSE.ring);

/** Ecken eines gedrehten Rechtecks { x, y, l, t, w }; w = Richtung der Länge */
export function ecken({ x, y, l, t, w }) {
  const [c, s] = [Math.cos(w), Math.sin(w)];
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => [x + (a * l * c) / 2 - (b * t * s) / 2, y + (a * l * s) / 2 + (b * t * c) / 2]);
}
/** Überschneiden sich zwei gedrehte Rechtecke? (Trennachsen) */
export function schneidet(a, b) {
  const [p, q] = [ecken(a), ecken(b)];
  for (const w of [a.w, a.w + Math.PI / 2, b.w, b.w + Math.PI / 2]) {
    const auf = (e) => e.map(([x, y]) => x * Math.cos(w) + y * Math.sin(w)),
      [u, v] = [auf(p), auf(q)];
    if (Math.max(...u) <= Math.min(...v) || Math.max(...v) <= Math.min(...u)) return false;
  }
  return true;
}
const flaecheVon = (p) =>
  Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - y * p[(i + 1) % p.length][0], 0)) / 2;

/**
 * Ein Viertel um den Nullpunkt. tor: Welche Achsen Torstraßen sind, 'x' (von Westen nach Osten) und 'y' (Norden nach Süden).
 * landstadt: eine kleine Stadt der Leviim. Dort gelten die Verbote für Jerusalem nicht: Parks wie in der Blaupause, niedriger
 * gebaut. → { bloecke: [{ band, zone, p }], haeuser: [{ x, y, l, t, w, h, zone }], synagogen: [[x, y]], … }
 */
export function viertel(tor = '', landstadt = false) {
  const bloecke = [],
    haeuser = [],
    synagogen = [],
    /** Breite der Straße entlang des Strahls w */
    strahl = (b, i, K) => {
      if (i % (K / 4) === 0) return tor.includes((i / (K / 4)) % 2 ? 'y' : 'x') ? STRASSE.tor : STRASSE.achse;
      return i % (K / ACHSEN) ? STRASSE.radial : STRASSE.achse;
    };
  for (let b = 1; b <= RINGE; b++) {
    const K = sektoren(b),
      schritt = (2 * Math.PI) / K;
    for (let s = 0; s < K; s++) {
      const [wa, wb] = [s * schritt, (s + 1) * schritt],
        [ba, bb] = [strahl(b, s, K) / 2, strahl(b, (s + 1) % K, K) / 2],
        /** Abstand eines Punktes von den beiden Straßenmitten, minus halbe Straße */
        luft = ([x, y]) => Math.min(y * Math.cos(wa) - x * Math.sin(wa) - ba, x * Math.sin(wb) - y * Math.cos(wb) - bb),
        rand = (band, weg) => {
          const reihe = [];
          for (let i = 0; i <= 160; i++) {
            const w = wa + ((wb - wa) * i) / 160,
              [x, y] = ringpunkt(band, w),
              [nx, ny] = normale(band, w),
              p = [x + nx * weg, y + ny * weg];
            if (luft(p) >= 0) reihe.push(p);
          }
          // An den Ecken des äußersten Rings laufen die versetzten Punkte übereinander: dort gilt die wirkliche Ecke.
          const grenze = FELD / 2 - ringbreite(RINGE) / 2;
          return band === RINGE
            ? reihe.map(([x, y]) => [Math.max(-grenze, Math.min(grenze, x)), Math.max(-grenze, Math.min(grenze, y))])
            : reihe;
        },
        innen = rand(b - 1, ringbreite(b - 1 || 2) / 2),
        aussen = rand(b, -ringbreite(b) / 2);
      if (innen.length < 2 || aussen.length < 2) continue;
      const duenn = (r) => r.filter((_, i) => i % 8 === 0 || i === r.length - 1),
        p = [...duenn(aussen), ...duenn(innen).reverse()],
        block = { band: b, sektor: s, von: wa, bis: wb, luft, p, flaeche: flaecheVon(p) };
      const rel = (b - 2) / (RINGE - 2),
        achtel = s / (K / ACHSEN); // in welchem Achtel und wo darin
      block.zone = b === 1 ? 'misch' : rel < 0.34 ? (landstadt ? 'mittel' : 'hoch') : rel < (landstadt ? 0.5 : 0.7) ? 'mittel' : 'niedrig'; // prettier-ignore
      // Vier Zentren in Gehweite, daneben je ein offener Platz. Die Blaupause sieht hier einen Park vor; in Jerusalem
      // pflanzt man keine Gärten, dafür sind seine Plätze voll Kinder (Secharja 8:4–5).
      if (b === 5 && Number.isInteger(achtel)) block.zone = achtel % 2 ? (landstadt ? 'park' : 'platz') : 'gemein';
      if (b === RINGE && achtel >= 7) block.zone = 'gewerbe';
      bloecke.push(block);
    }
  }
  // Häuser in Zeilen entlang der Ringe, jede Zeile für sich gesetzt; dazwischen bleibt der Hof.
  const frei = (h, k) =>
    ecken(h).every((e) => k.luft(e) >= m(1.5)) &&
    !haeuser.some((g) => Math.hypot(g.x - h.x, g.y - h.y) < (g.l + g.t + h.l + h.t) / 2 && schneidet(g, h));
  for (const k of bloecke) {
    const z = ZONEN[k.zone];
    if (!z.grz) continue;
    if (k.zone === 'gemein') {
      const w = (k.von + k.bis) / 2,
        r = (radius(k.band - 1, w) + radius(k.band, w)) / 2;
      synagogen.push([r * Math.cos(w), r * Math.sin(w)]);
      haeuser.push({ x: r * Math.cos(w), y: r * Math.sin(w), l: 62, t: 62, w: 0, h: 0, zone: 'synagoge' }); // Platzhalter
    }
    const [l, t] = [m(z.l), m(z.t)],
      reihen = [[k.band, -1]];
    if (ringweite(k.band) - ringweite(k.band - 1) >= 2 * t + m(20) && k.zone !== 'gemein') reihen.push([k.band - 1, 1]);
    for (const [band, seite] of reihen) {
      const weg = seite * (ringbreite(band || 2) / 2 + m(3) + t / 2);
      for (let w = k.von; w < k.bis;) {
        const [x, y] = ringpunkt(band, w),
          [nx, ny] = normale(band, w),
          h = {
            x: x + nx * weg,
            y: y + ny * weg,
            l,
            t,
            w: Math.atan2(nx, -ny),
            h: z.geschosse * GESCHOSS,
            zone: k.zone,
          };
        const sitzt = frei(h, k);
        if (sitzt) haeuser.push(h);
        w += (sitzt ? l + m(5) : 4) / radius(band, w);
      }
    }
  }
  return { tor, bloecke, haeuser: haeuser.filter((h) => h.zone !== 'synagoge'), synagogen };
}

// ---------- Die ganze Stadt ----------
const istTor = (u) => TORACHSEN.some((a) => Math.abs(a - u) < 1);
/** 81 Viertel: Mitte, Bauart ('' · 'y' · 'xy') und Drehung in Vierteln, damit nicht alle gleich aussehen */
export const VIERTEL = Array.from({ length: FELDER * FELDER }, (_, i) => {
  const [sp, ze] = [i % FELDER, Math.floor(i / FELDER)],
    [x, y] = [(sp + 0.5) * FELD - HALB, (ze + 0.5) * FELD - HALB],
    [ns, ow] = [istTor(x), istTor(y)];
  const art = ns && ow ? 'xy' : ns || ow ? 'y' : '',
    bunt = (sp * 5 + ze * 3) % 4;
  return { i, x, y, art, dreh: art === 'y' ? (ow ? 1 : 0) + (bunt & 2) : bunt };
});
const gebaut = new Map();
/** Der Plan einer Bauart ('' · 'y' · 'xy' · 'levi'), einmal gerechnet */
export function bauart(art) {
  if (!gebaut.has(art)) gebaut.set(art, art === 'levi' ? viertel('', true) : viertel(art));
  return gebaut.get(art);
}
/** Punkt der Stadt → Punkt im ungedrehten Viertel, und zurück */
export function insViertel(v, x, y) {
  let [a, b] = [x - v.x, y - v.y];
  for (let i = 0; i < v.dreh; i++) [a, b] = [b, -a];
  return [a, b];
}
export function ausViertel(v, a, b) {
  for (let i = 0; i < v.dreh; i++) [a, b] = [-b, a];
  return [a + v.x, b + v.y];
}
export function viertelBei(x, y) {
  if (Math.abs(x) >= HALB || Math.abs(y) >= HALB) return null;
  return VIERTEL[Math.floor((y + HALB) / FELD) * FELDER + Math.floor((x + HALB) / FELD)];
}
/** Steht hier ein Haus? Für das Gehen zu Fuß; r = Halbmesser des Menschen */
export function imHaus(x, y, r = 0.8) {
  const v = viertelBei(x, y);
  return !!v && steht(v, x, y, r);
}
/** Dasselbe für ein bestimmtes Viertel, auch außerhalb der Stadt */
export function steht(v, x, y, r = 0.8) {
  const plan = bauart(v.art),
    [a, b] = insViertel(v, x, y);
  for (const [sx, sy] of plan.synagogen) {
    const [gx, gy] = ausViertel(v, sx, sy); // Synagogen stehen immer nach Norden
    if (Math.abs(x - gx) < SYNAGOGE.b / 2 + r && Math.abs(y - gy) < SYNAGOGE.t / 2 + r) return true;
  }
  return plan.haeuser.some((h) => {
    const [dx, dy] = [a - h.x, b - h.y];
    if (Math.abs(dx) + Math.abs(dy) > h.l + h.t) return false;
    const [c, s] = [Math.cos(h.w), Math.sin(h.w)];
    return Math.abs(dx * c + dy * s) < h.l / 2 + r && Math.abs(dy * c - dx * s) < h.t / 2 + r;
  });
}

// ---------- Zahlen ----------
/** Richtwerte: die der Blaupause (config.py, ANNAHMEN); der Verkehr und das Freifeld sind hier dazugekommen. */
export const RICHTWERTE = {
  haushalt: 3.4, // Personen
  wohnung: 110, // m² Geschossfläche
  strom: 4500, // kWh je Person und Jahr, ohne Verkehr
  verkehr: 900, // kWh je Person und Jahr: Bahnen, Busse, Räder, Lieferwagen, Annahme
  ertrag: 1700, // kWh je kWp und Jahr
  dachJeKwp: 5.5, // m²
  dachNutzbar: 0.5,
  feldJeMwp: 1.2, // Hektar Freifläche, Annahme
  speicher: 14, // Stunden, die ohne Sonne zu überbrücken sind, Annahme
};
const M2 = ELLE * ELLE;
/** Menschen, Bedarf und Strom der Dächer für diese Viertel; ohne Angabe für die ganze Stadt */
export function bilanz(orte = VIERTEL) {
  const R = RICHTWERTE;
  let [ew, dach, haeuser, synagogen] = [0, 0, 0, 0];
  for (const v of orte) {
    const p = bauart(v.art);
    for (const h of p.haeuser) {
      const z = ZONEN[h.zone],
        grund = h.l * h.t * M2;
      dach += grund;
      ew += ((grund * z.geschosse * z.wohnen) / R.wohnung) * R.haushalt;
    }
    haeuser += p.haeuser.length;
    synagogen += p.synagogen.length;
    dach += p.synagogen.length * SYNAGOGE.b * SYNAGOGE.t * M2;
  }
  const bedarf = (ew * (R.strom + R.verkehr)) / 1e9, // TWh
    dachstrom = ((dach * R.dachNutzbar) / R.dachJeKwp) * (R.ertrag / 1e9),
    rest = Math.max(0, bedarf - dachstrom);
  return {
    einwohner: ew,
    haeuser,
    synagogen,
    bedarf,
    dachstrom,
    rest,
    anteil: dachstrom / bedarf,
    feldKm2: ((rest * 1e9) / R.ertrag / 1000) * R.feldJeMwp * 0.01,
    speicherGwh: ((bedarf * 1000) / 8760) * R.speicher,
  };
}
