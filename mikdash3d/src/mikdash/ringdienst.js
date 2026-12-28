// Handgriffe am Ring, an den Haken und am Mizbeach, die der Tamid, die privaten Korbanot und der Mussaf gemeinsam haben:
// niederlegen, schächten, empfangen, an zwei Ecken sprengen, den Rest ausgießen, zu den Haken tragen, enthäuten, zerlegen.
// Orte und Zeichnung stehen in blutdienst.js, die Belege bei den Diensten (tageslauf.js, mussaf.js).
import {
  ECKEN,
  RESTORT,
  restguss,
  STAND,
  amHaken,
  amRing,
  blickZu,
  fell,
  liegend,
  rest,
  rumpf,
  schnittblut,
  stufe,
  wurfspur,
  wurfstrahl,
} from './blutdienst.js';
import { stelle } from './handlung.js';
import { ALTAR, HOEHE } from './masse.js';
import { NORD, SUED, T, m, w } from './szene.js';

export const M_BODEN = HOEHE.kohanim;
/** Vor den acht Marmortischen; der neunte steht daneben */
export const tischplatz = (i) => [i < 8 ? 130.5 + i * 5.2 : 169.4, 26.2];
/** Vom Ring zwischen zwei Tischen hindurch zu den Haken */
export const zumHaken = (h, ry, dy) => [[h.x + 1.3, 31 + dy], [h.x + 1.3, 15 + dy], [h.x + 0.9, 12.4 + dy * 0.5]]; // prettier-ignore
export const RING = { nw: [137.5, 37.5], no: [160.5, 37.5] }; // zweiter Ring (Tamid 4:1): morgens Nordwest, abends Nordost
/** Pläne, die auch außerhalb ihrer Zeit gebraucht werden (Blut an den Ecken, Glieder auf der Rampe); je Aufruf einer */
export const plaene = new Map();
export function behalte(schluessel, bau) {
  if (!plaene.has(schluessel)) {
    if (plaene.size > 140) plaene.clear();
    plaene.set(schluessel, bau());
  }
  return plaene.get(schluessel);
}
/** Einmal ablaufende Bewegungen des Dienstes: Clip und seine Länge in Sekunden (werkzeuge/figuren.mjs) */
export const WURF = { clip: 'Throw', einmal: 2.6 },
  GUSS = { clip: 'Pour', einmal: 5 },
  /** Anteil der Bewegung, bei dem das Blut das Gefäß verlässt, und so lange fliegt es */
  WURF_AB = 0.34,
  FLUG = 0.42;
/** Vom Ring aus empfangen, an zwei Ecken sprengen, den Rest auf den südlichen Jesod gießen: Schritte des Trägers */
export const blutgang = (rx, ry, ab, bis, weiter = null, gassen = false) => {
  const [ex, ey, ed] = amRing([rx, ry]).empfaengt,
    ne = STAND.nordost,
    sw = STAND.suedwest;
  return [
    { w: [[ex, ey]], v: 1.8, prop: 'misrak' },
    { b: ab + 1.5, d: ed },
    { b: ab + 6, d: ed, clip: 'Receive' },
    { b: bis, d: ed, clip: 'Receive', prop: ['misrak', 'blut'] },
    { h: 1.5, min: 0.3, d: ed },
    ...(weiter ?? [
      {
        w:
          gassen
          ? [[rx - 2.6, ry + 2], [rx - 2.6, 55.6], [163, 56.4], ne] // zwischen den Tieren an den anderen Ringen hindurch
          : ry > 95
          ? [[161, 98.6], [168.4, 98.6], [168.4, 60], ne]
          : rx > 150
          ? [[166.8, 50], ne]
          : [[ex, 46], [152, 56.8], [165.5, 57], ne], // prettier-ignore
        n: 'traegt',
      },
      { h: 1.2, min: 0.4, d: blickZu(ne, ECKEN.nordost) },
      { h: 2.6, min: 2.6, d: blickZu(ne, ECKEN.nordost), ...WURF, n: 'nordost' },
      { h: 1.5, min: 0.3, d: blickZu(ne, ECKEN.nordost) },
      { w: [[152, 56.8], [131.2, 56.8], [130.4, 90], sw] }, // prettier-ignore
      { h: 1.2, min: 0.4, d: blickZu(sw, ECKEN.suedwest) },
      { h: 2.6, min: 2.6, d: blickZu(sw, ECKEN.suedwest), ...WURF, n: 'suedwest' },
      { h: 1.2, min: 0.3, d: blickZu(sw, ECKEN.suedwest) },
      { w: [RESTORT.stand], v: 2 },
    ]),
    { h: 5, min: 4, d: NORD, ...GUSS, n: 'rest' },
    { h: 1, min: 0.3, d: NORD, prop: 'misrak' },
  ];
};
/** Wann ein Wurf des Plans das Gefäß verlässt und wann er trifft */
export const flug = (t0) => [t0 + WURF_AB * 2.6, t0 + WURF_AB * 2.6 + FLUG];
/**
 * Das Blut am Mizbeach nach einem Plan mit blutgang(): der Wurf in der Luft, die Winkel an beiden Ecken, der Rest auf dem
 * Jesod. Es trocknet und bleibt; »jeden Vorabend des Schabbat wischt man es mit einem Tuch ab, wegen des Blutes« (Middot 3:4).
 */
const SPUREN = new Map();
/** Was an der Wand herabgelaufen ist, ändert nur noch die Farbe: Diese Ecken werden einmal gerechnet und dann angehängt. */
function trockeneSpur(ecke, alt, saat) {
  const k = [ecke, alt, saat].join();
  if (!SPUREN.has(k)) {
    if (SPUREN.size > 200) SPUREN.clear();
    const netz = new m.constructor(); // ein leeres Netz derselben Art; so lädt diese Datei auch ohne Browser
    wurfspur(netz, ecke, 1.5, alt, saat);
    SPUREN.set(k, new Float32Array(netz.data));
  }
  return SPUREN.get(k);
}
export function blutAmMisbeach(zeit, saat, trocken = 5400) {
  for (const e of ['nordost', 'suedwest']) {
    const [los, da] = flug(zeit[e]);
    if (T < los) return;
    const [x, y] = STAND[e],
      d = blickZu([x, y], ECKEN[e]);
    wurfstrahl(m, e, [x + Math.sin(d) * 1.15, y + Math.cos(d) * 1.15, M_BODEN + 2.45], (T - los) / FLUG);
    if (T > da + 2.4) m.haenge(trockeneSpur(e, stufe((T - da) / trocken), saat));
    else if (T > da) wurfspur(m, e, (T - da) / 1.6, (T - da) / trocken, saat);
  }
  restAmJesod(zeit, trocken);
}
/** Er gießt den Rest auf den südlichen Jesod (Joma 5:6). */
export function restAmJesod(zeit, trocken) {
  const s = T - zeit.rest;
  if (s > 2 && s < 3.8) restguss(m);
  if (s > 2.3) rest(m, (s - 2.3) / 3, (s - 5) / trocken);
}
/** Der Hals liegt im Ring, zwei bis vier halten, einer schächtet. Zeichnet Tier und Blut vom Niederlegen bis zum Forttragen. */
export function amRingLiegend(art, id, ring, da, bis, groesse = 1) {
  if (T < da - 5 || T >= bis) return;
  const { lamm, hals } = amRing(ring),
    l = liegend(lamm, (T - da + 5) / 1.8, T > da + 9);
  w.tier(art, id, l.x, l.y, l.dreh, false, l.z, { k: l.k * groesse, clip: l.clip, roll: l.roll });
  if (T > da + 3) schnittblut(m, hals, (T - da - 3) / 6, T < da + 11);
}
/** Zwei tragen das Tier zwischen sich zu den Haken. */
export function getragen(art, id, traeger, k) {
  const [a, b] = traeger.map((p) => stelle(p, T));
  if (a && b)
    w.tier(art, id, (a.x + b.x) / 2 - 0.55, (a.y + b.y) / 2, SUED, false, M_BODEN + 1.45, { k, clip: 'Still', roll: -Math.PI / 2 }); // prettier-ignore
}
export const FELL_AB = 0.32,
  KEULEN_AB = 0.55;
/** Am Haken: im Fell, dann enthäutet, dann sind Kopf und Keulen abgenommen; u von 0 bis 1 */
export function amHakenZerlegt(art, id, haken, u) {
  if (u < FELL_AB) {
    const h = amHaken(haken);
    w.tier(art, id, h.x, h.y, h.dreh, false, h.z, { k: h.k, clip: h.clip, neige: h.neige });
    return;
  }
  fell(m, haken);
  if (u < 0.9) rumpf(m, haken, u > KEULEN_AB);
}
