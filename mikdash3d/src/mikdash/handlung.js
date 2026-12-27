// Grundbausteine für Handlungen in wirklicher Zeit: Eine Figur bekommt eine Folge von Schritten (gehen, stehen,
// warten bis) und steht zu jeder Zeit an genau einer Stelle dieser Folge. Nichts wird gespeichert; dieselbe Zeit
// ergibt immer dasselbe Bild.
//
// Zeiten sind Bildsekunden seit Mitternacht: in Echtzeit wirkliche Sekunden, in der Stufe Ruhig (10-fach) ein Zehntel
// davon. So gehen die Figuren in beiden Stufen gleich schnell, und nur das Warten dazwischen wird kürzer.
import { ALTAR, standhoehe } from './masse.js';

export const TEMPO = 2.8; // Ellen je Sekunde, ruhiges Gehen (Annahme)
export const LAUF = 5.8; // höchstens zügiges Laufen, wenn die Zeit knapp ist
const STEIGT = 1.2; // Sekunden, um auf einen Tisch oder eine Stufe zu steigen

export function laenge(p) {
  let s = 0;
  for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return s;
}
export function aufWeg(p, s) {
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (s <= l || i === p.length - 1) {
      const u = l ? Math.min(1, s / l) : 0;
      return [
        p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u,
        p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u,
        Math.atan2(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
      ];
    }
    s -= l;
  }
  return [...p.at(-1), 0];
}
/** Fester Zufall aus Nummern statt Math.random: gleiche Figur, gleiche Zeit, gleiches Bild. */
export function zufall(a, b = 0) {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
/** Kleine Kopf- und Körperwendung eines Stehenden: alle 8 bis 15 Sekunden eine andere ruhige Haltung. */
export function schau(id, t, weit = 0.45) {
  const takt = 8 + zufall(id, 1) * 7,
    n = Math.floor(t / takt + zufall(id, 2)),
    r = zufall(id, n + 3);
  return r < 0.45 ? 0 : (r - 0.725) * 2 * weit * 1.8;
}

/**
 * Rechnet eine Schrittfolge in Zeiten um. Schritte:
 *   { w: [[x, y], …], v }  gehen, v = Ellen je Sekunde; blick = Richtung, wenn er dabei nicht nach vorn sieht
 *   { h: Sekunden, min }   stehen; ist die Zeit knapp, höchstens bis min gekürzt
 *   { r: Gewicht }         stehen, füllt den freien Rest der Zeit
 *   { b: Zeit }            stehen bis zu diesem Zeitpunkt
 * Dazu Haltung (clip, prop, d = Blickrichtung, hub = Höhe über dem Boden, fern = verborgen) und n = Name des Schritts.
 * Reicht die Zeit nicht, werden zuerst Pausen gekürzt, dann wird bis LAUF schneller gegangen.
 */
export function planen(start, schritte, ab, bis = Infinity) {
  const teile = [],
    zeit = {},
    linie = [start];
  let t = ab,
    ort = start,
    strecke = 0,
    i = 0;
  while (i < schritte.length) {
    let j = i;
    while (j < schritte.length && schritte[j].b === undefined) j++;
    const grenze = j < schritte.length ? schritte[j].b : bis,
      gruppe = [];
    let gehen = 0,
      stehen = 0,
      kurz = 0,
      gewicht = 0,
      hoechst = 0,
      p = ort;
    for (let k = i; k < j; k++) {
      const s = schritte[k];
      if (s.w) {
        const l = laenge([p, ...s.w]),
          v = s.v || TEMPO;
        gruppe.push({ s, l, dauer: l / v, von: p });
        gehen += l / v;
        hoechst = Math.max(hoechst, v / LAUF);
        p = s.w.at(-1);
      } else {
        const h = s.h || 0,
          min = s.min ?? h * 0.35;
        gruppe.push({ s, l: 0, dauer: h, min, von: p });
        stehen += h;
        kurz += min;
        gewicht += s.r || 0;
      }
    }
    const frei = grenze - t;
    let lam = 1,
      k = 1,
      rest = 0;
    if (gehen + stehen > frei) {
      lam = stehen > kurz ? Math.max(0, Math.min(1, (frei - gehen - kurz) / (stehen - kurz))) : 1;
      const g = gehen + kurz + (stehen - kurz) * lam;
      if (g > frei) k = Math.max(hoechst, frei / g, 0.05);
    } else if (gewicht && Number.isFinite(frei)) rest = frei - gehen - stehen;
    for (const g of gruppe) {
      const { s } = g;
      let dauer = s.w ? g.dauer * k : (g.min + (g.dauer - g.min) * lam) * k;
      if (s.r) dauer += (rest * s.r) / gewicht;
      if (s.n) zeit[s.n] = t;
      teile.push({ s, t0: t, dauer, von: g.von, l: g.l, strecke });
      if (s.w) linie.push(...s.w);
      strecke += g.l;
      t += dauer;
    }
    ort = p;
    if (j < schritte.length) {
      const s = schritte[j],
        dauer = Math.max(0, s.b - t);
      if (s.n) zeit[s.n] = t;
      teile.push({ s, t0: t, dauer, von: ort, l: 0, strecke });
      t += dauer;
    }
    i = j + 1;
  }
  zeit.ende = t;
  return { teile, zeit, ab, ende: t, linie, strecke };
}
/** Stelle und Haltung zur Zeit t; null vor dem Beginn, nach dem Ende und solange die Figur verborgen ist. */
export function stelle(plan, t) {
  if (t < plan.ab || t >= plan.ende) return null;
  let prop,
    d,
    hub = 0;
  for (const g of plan.teile) {
    const { s } = g,
      jetzt = t < g.t0 + g.dauer,
      ziel = s.hub ?? (s.w ? 0 : hub);
    if ('prop' in s) prop = s.prop;
    if (!jetzt) {
      if (s.w) {
        const v = s.w.length > 1 ? s.w.at(-2) : g.von,
          e = s.w.at(-1);
        if (Math.hypot(e[0] - v[0], e[1] - v[1]) > 0.01) d = Math.atan2(e[0] - v[0], e[1] - v[1]);
      }
      if (s.d !== undefined) d = s.d;
      hub = ziel;
      continue;
    }
    if (s.fern) return null;
    const vor = t - g.t0,
      hoch = hub + (ziel - hub) * Math.min(1, vor / (s.w ? Math.max(0.01, g.dauer) : STEIGT));
    if (s.w) {
      const [x, y, r] = aufWeg([g.von, ...s.w], g.dauer ? (g.l * vor) / g.dauer : g.l);
      return {
        x,
        y,
        d: s.blick ?? r,
        hub: hoch,
        geht: true,
        s,
        prop,
        vor,
        dauer: g.dauer,
        strecke: g.strecke + (g.l * vor) / g.dauer,
        plan,
      };
    }
    return {
      x: g.von[0],
      y: g.von[1],
      d: s.d ?? d ?? 0,
      hub: hoch,
      geht: false,
      s,
      prop,
      vor,
      dauer: g.dauer,
      strecke: g.strecke,
      plan,
    };
  }
  return null;
}
/** Denselben Weg um (dx, dy) versetzt gehen, damit mehrere nicht in einer Spur laufen. */
export const versetzt = (weg, dx, dy = dx) => weg.map(([x, y]) => [x + dx, y + dy]);
/**
 * Standhöhe wie in masse.js; am Duchan aber auf dem Pflaster, das dort bis zur Kante bei x = 175 auf 16 Ellen liegt, und
 * auf der Schräge der kleinen Rampe im Osten, über die man zum Sowew geht (bau.js).
 */
export const hoehe = (x, y) =>
  x > 172.2 && x <= 175 && y >= 0 && y <= 135
    ? 16
    : x > KLEIN.x0 && x < KLEIN.x1 && y > KLEIN.y0 && y < KLEIN.y1
      ? ALTAR.z + (ALTAR.sowew * (KLEIN.y1 - y)) / (KLEIN.y1 - KLEIN.y0)
      : standhoehe(x, y);
const KLEIN = { x0: ALTAR.rampe.x1 + 0.1, x1: ALTAR.rampe.x1 + 3.1, y0: ALTAR.y1 - ALTAR.einzug, y1: ALTAR.y1 + 20 };
