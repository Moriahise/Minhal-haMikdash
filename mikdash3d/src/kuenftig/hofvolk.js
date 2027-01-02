// Wer im äußeren Hof ist, wenn der Tag von selbst läuft: die Köche an den Herden in den vier Ecken (46:21–24), die Gäste beim Mahl in
// den dreißig Kammern (40:17), die Wächter in den Zellen der Tore (40:7) und der Nassi an seinem Tisch im verschlossenen Osttor (44:3).
// Reine Rechnung auf dem Blatt des Hauses; tagbau.js und vorhof.js zeichnen es.
//
// Belegt: Schelamim isst man zwei Tage und die Nacht dazwischen (Sewachim 5:7), auch im äußeren Hof (Radak zu 46:24). Am Schabbat und
// an Jom Kippur kocht man nicht; am Schabbat isst man, was am Freitag gekocht wurde. Die Kleider des Dienstes trägt hier niemand
// (44:19). Annahme: Uhrzeiten, wie viele es sind und wer wo sitzt.
import { BRONZE, GOLDM } from '../mikdash/stoffe.js';
import { sunlight } from '../simulation/tagesablauf.js';
import {
  ECKHOEFE,
  GALERIE,
  HOCH,
  LESARTEN,
  NASSITISCH,
  TORE,
  TREPPE,
  aufBlatt,
  dreissig,
  felder,
  kammerraum,
  toepfe,
  welcheLesart,
} from './jecheskel.js';

const { PI, atan2, abs, hypot, sin } = Math,
  ha = HOCH.aussen,
  K = 1.13,
  NAH = 125, // weiter weg erkennt man niemanden mehr
  tor = (seite) => TORE.find((t) => t.id === `aussen-${seite}`);

/** Ein Platz an der Mauer und die Richtung, wenn man nach außen (vor = 1) oder zum Hof (−1) schaut: [x, y, dreh] */
function an(seite, s, q, vor) {
  const T = tor(seite),
    [x, y] = aufBlatt(T, s, q),
    [u, v] = aufBlatt(T, s, q + vor);
  return [x, y, atan2(u - x, v - y)];
}
/** Die Gäste einer Kammer: { x, y, dreh, modell, nr }; frei = Nummer eines Platzes, der leer bleibt */
export const gaeste = (R, nr = 0, frei = -1) =>
  R.plaetze.flatMap(([s, q, vor], i) => {
    if (i === frei || (nr * 5 + i * 3) % 7 === 6) return [];
    const [x, y, dreh] = an(R.seite, s, q, vor);
    return [{ x, y, dreh, nr: i, modell: (nr + i) % 5 === 4 ? 'levi' : (nr + i) % 3 === 1 ? 'pilgerin' : 'pilger' }];
  });
/** Was auf den Tischen einer Kammer steht: Brot, Schüsseln mit Fleisch, Becher; h = Höhe des Bodens über dem Gipfel */
export function speisen(m, R, h) {
  for (const [s0, s1, q0, q1] of R.tische) {
    const z = h + 1.91,
      mitte = (q0 + q1) / 2;
    for (let s = s0 + 0.9, i = 0; s < s1 - 0.5; s += 1.3, i++) {
      const [x, y] = an(R.seite, s, mitte, 1);
      if (i % 2) {
        m.ellipsoid(x, y, z + 0.05, 0.36, 0.36, 0.07, '#d3a765', 16, 6);
        m.ellipsoid(x + 0.06, y - 0.05, z + 0.13, 0.33, 0.33, 0.06, '#dcb677', 16, 6);
      } else {
        m.cylinder(x, y, z, 0.26, 0.14, '#b0713a', 18, 0.42, BRONZE);
        m.ellipsoid(x, y, z + 0.16, 0.34, 0.34, 0.11, '#8a4632', 14, 6);
      }
      const [a, b] = an(R.seite, s + 0.62, mitte + (i % 2 ? 0.3 : -0.3), 1);
      m.cylinder(a, b, z, 0.09, 0.24, '#b0713a', 12, 0.12, BRONZE);
    }
  }
}
/** Der Tisch des Nassi: Brot, eine Schüssel, ein Becher */
export function nassitisch(m, z = ha) {
  const [x0, x1] = NASSITISCH,
    x = (x0 + x1) / 2,
    h = z + 1.98;
  for (const y of [-0.5, 0.45]) m.ellipsoid(x + 0.1, y, h + 0.1, 0.42, 0.34, 0.15, '#d3a765', 18, 8);
  m.cylinder(x, -1.35, h, 0.3, 0.16, '#e0b04a', 20, 0.5, GOLDM);
  m.ellipsoid(x, -1.35, h + 0.17, 0.4, 0.4, 0.11, '#8a4632', 14, 6);
  m.cylinder(x + 0.2, 1.2, h, 0.1, 0.3, '#e0b04a', 16, 0.15, GOLDM);
}
/** Er sitzt mit dem Rücken zum verschlossenen Tor und schaut zum Haus */
export const NASSI = { x: NASSITISCH[1] + 0.98, y: 0, dreh: -PI / 2 };

/** Die Köche eines Eckhofs und wer auf sein Fleisch wartet: { x, y, dreh, modell, clip } */
export function koeche(e) {
  const T = toepfe(e),
    quer = T.filter((t) => t[3]),
    laengs = T.filter((t) => t[2]),
    vor = ([x, y, dx, dy], neben = 0) => ({ x: x + dx * 2.55 + dy * neben, y: y + dy * 2.55 + dx * neben, dreh: atan2(-dx, -dy) }), // prettier-ignore
    m = (e.y0 + e.y1) / 2,
    innen = e.tuer < 0 ? 1 : -1, // vom Eingang hinein
    tuer = e.tuer < 0 ? e.x0 : e.x1;
  return [
    { ...vor(quer[1]), modell: 'levi', clip: 'Work' },
    { ...vor(quer[3], 0.6), modell: 'levi', clip: 'Work' },
    { ...vor(quer[5]), modell: 'levi', clip: 'Work' },
    { ...vor(laengs[1]), modell: 'levi', clip: 'Work' },
    { ...vor(laengs[3] ?? laengs[2], 0.4), modell: 'levi', clip: 'Idle' },
    { x: tuer + innen * 8, y: m + 2.2, dreh: (innen * PI) / 2, modell: 'pilger', clip: 'Idle' },
    { x: tuer + innen * 9.4, y: m + 3.6, dreh: (innen * PI) / 2, modell: 'pilgerin', clip: 'Idle' },
  ];
}
/** Das Feuer unter den Reihen: unter jedem Topf eine Flamme [x, y, h] */
export const glut = (e) => toepfe(e).map(([x, y, dx, dy]) => [x + dx * 0.8, y + dy * 0.8, ha + 0.15]);
/** Was in den Töpfen kocht */
export function toepfeVoll(m, e, h = ha) {
  for (const [x, y] of toepfe(e)) {
    m.cylinder(x, y, h + 3.3, 0.84, 0.02, '#7a3f2c', 20, 0.84);
    for (let i = 0; i < 6; i++) m.ellipsoid(x + 0.48 * sin(i * 2.4), y + 0.48 * sin(i * 2.4 + PI / 2), h + 3.32, 0.22, 0.16, 0.1, i % 2 ? '#8a4632' : '#a8604a', 10, 6); // prettier-ignore
  }
}
/** Die Wächter in den Zellen der drei Tore (40:7): { x, y, dreh, sitzt } */
export const torwachen = (() => {
  let alle = null;
  return () =>
    (alle ??= ['ost', 'nord', 'sued'].flatMap((seite) =>
      [-1, 1].flatMap((v) =>
        [0, 1, 2].map((i) => {
          const T = tor(seite),
            sitzt = (i + (v > 0 ? 1 : 0)) % 2 === 1,
            s = 15.5 + i * 11,
            // Wer sitzt, hat die Mauer im Rücken; wer steht, schaut zum Durchgang
            [x, y] = aufBlatt(T, v * (sitzt ? s : s - 1.6), sitzt ? 6.78 : 11),
            [u, w] = sitzt ? aufBlatt(T, v * s, 9) : aufBlatt(T, 0, 11);
          return { x, y, dreh: atan2(u - x, w - y), sitzt };
        }),
      ),
    ));
})();

/** Ab wann gekocht und gegessen wird, und bis wann: Stunden des Tages */
export function hofzeiten({ iso, liste, plan }) {
  const code = plan?.fest?.code ?? [],
    { set } = sunlight(iso),
    opfer = liste?.find((e) => /^Korbanot Yachid/.test(e.title))?.h ?? 9.5;
  return {
    feuer: code.includes('shabbat') || code.includes('yk') ? null : [opfer + 0.2, set - 0.5],
    mahl: code.includes('yk') ? null : [opfer + 0.25, set - 0.2],
    // »Am Schabbat und am Neumond« tritt er ans Tor (46:1–3); danach isst er hier (Stunde: Annahme)
    nassi: !code.includes('yk') && (code.includes('shabbat') || code.includes('rc') || plan?.fest?.yomTov) ? [opfer + 1, opfer + 3] : null, // prettier-ignore
  };
}
const inZeit = (von, h) => !!von && h > von[0] && h < von[1];

/**
 * Alle, die man von (x, y) in der Höhe h (über dem Gipfel) aus sieht, in der Form der Figuren aus dem Tageslauf.
 * @returns { leute, flammen, rauch, dinge: Kennung dessen, was auf Tischen und Herden steht, lege(m) zeichnet es }
 */
export function hofvolk(tag, t, [x, y, h]) {
  const stunde = t / 3600,
    Z = hofzeiten(tag),
    leute = [],
    flammen = [],
    rauch = [],
    kennung = [],
    lege = [],
    nah = (a, b, weit = NAH) => hypot(a - x, b - y) < weit,
    steh = (id, p, mehr) => leute.push({ k: K, z: ha, props: [], clip: 'Idle', weich: 0.5, id, ...p, ...mehr });
  const { rise, set } = sunlight(tag.iso);
  if (stunde < rise - 0.3 || stunde > set + 0.2) return { leute, flammen, rauch, dinge: '', lege: () => {} };
  const kocht = inZeit(Z.feuer, stunde),
    oben = LESARTEN[welcheLesart()].galerie;
  ECKHOEFE.forEach((e, i) => {
    const mitte = [(e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2];
    if (!kocht) return;
    // Die Höfe haben kein Dach, damit der Rauch abzieht (Middot 2:5); man sieht ihn auch von weitem
    rauch.push({ x: mitte[0], y: e.y0 < 0 ? e.y0 + 3 : e.y1 - 3, z: ha + 5, breite: 7, hoehe: 46 });
    if (!nah(...mitte) || h > 20) return;
    koeche(e).forEach((p, n) => steh(6000 + i * 10 + n, p));
    for (const [a, b, c] of glut(e)) flammen.push({ x: a, y: b, z: c, breite: 0.6, hoehe: 0.9 });
    if (nah(...mitte, 60))
      for (const [a, b] of toepfe(e)) rauch.push({ x: a, y: b, z: ha + 3.5, breite: 0.9, hoehe: 5 });
    kennung.push(`k${i}`);
    lege.push((m) => toepfeVoll(m, e));
  });
  if (inZeit(Z.mahl, stunde)) {
    const boden = ha + (oben ? LESARTEN[welcheLesart()].mauer : GALERIE.stufe);
    if (abs(h - boden) < 12)
      dreissig(welcheLesart()).forEach((k, i) => {
        const R = kammerraum(k, welcheLesart()),
          [a, b] = an(k.seite, R.m, 0, 1);
        if (!nah(a, b, 62)) return;
        gaeste(R, i).forEach((g) => steh(6100 + i * 8 + g.nr, g, { z: boden + 0.05, clip: 'Sit' }));
        kennung.push(`m${i}`);
        lege.push((m) => speisen(m, R, boden));
      });
  }
  // Im Gang der Galerie geht man auf und ab und schaut in den Hof
  if (oben && h > 30)
    felder(welcheLesart()).forEach((f, i) => {
      const lang = f.s1 - f.s0 - 2 * TREPPE - 10;
      if (lang < 20) return;
      for (const n of [0, 1]) {
        const s = (t * 1.9 + n * lang * 0.9 + i * 17) % (2 * lang),
          hin = s < lang,
          [a, b] = an(f.seite, f.s0 + TREPPE + 5 + (hin ? s : 2 * lang - s), -GALERIE.tief + 1.5 + n * 0.9, 1),
          [c, d] = an(f.seite, f.s0 + TREPPE + 5 + (hin ? s + 1 : 2 * lang - s - 1), -GALERIE.tief + 1.5 + n * 0.9, 1);
        if (nah(a, b)) steh(6400 + i * 2 + n, { x: a, y: b, dreh: atan2(c - a, d - b) }, { modell: n ? 'pilgerin' : 'pilger', z: ha + LESARTEN[welcheLesart()].mauer, clip: 'Walk' }); // prettier-ignore
      }
    });
  torwachen().forEach((w, i) => {
    if (h < 25 && nah(w.x, w.y, 90)) steh(6420 + i, w, { modell: 'levi', clip: w.sitzt ? 'Sit' : 'Idle', dreh: w.dreh + (w.sitzt ? 0 : 0.3 * sin(t / 19 + i)) }); // prettier-ignore
  });
  if (inZeit(Z.nassi, stunde) && nah(NASSI.x, 0, 90) && h < 25) {
    steh(6450, NASSI, { modell: 'gelehrter', clip: 'Sit' });
    kennung.push('n');
    lege.push((m) => nassitisch(m));
  }
  return { leute, flammen, rauch, dinge: kennung.join(), lege: (m) => lege.forEach((f) => f(m)) };
}
/** Zu welcher Kammer ein Platz gehört: { nr, R } oder null */
export function kammerBei(x, y, art = welcheLesart()) {
  const nr = dreissig(art).findIndex((k) => {
    const [a, b] = an(k.seite, (k.s0 + k.s1) / 2, 0, 1),
      laengs = k.seite === 'ost' ? abs(y - b) : abs(x - a),
      quer = k.seite === 'ost' ? abs(x - a) : abs(y - b);
    return laengs < (k.s1 - k.s0) / 2 && quer < 6;
  });
  return nr < 0 ? null : { nr, R: kammerraum(dreissig(art)[nr], art) };
}
