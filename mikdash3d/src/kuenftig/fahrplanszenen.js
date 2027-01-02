// Was der Fahrplan im künftigen Haus selbst zeichnet, weil es dort anders steht als im Zweiten Tempel: das Bad im Eckhof, die
// dreizehn Kästen, der goldene Tisch auf den Stufen des Ulam und das Wasser auf dem Boden des Hofes. Gerufen von opferbau.js.
// B sind die Helfer aus eigenbau.js, t die Sekunden seit Beginn (−1 davor).
import { bauhelfer, schulchan } from '../mikdash/bau.js';
import { HOEHE, SCHOFAROT } from '../mikdash/masse.js';
import { BRONZE, F, HOLZ, WASSER } from '../mikdash/stoffe.js';
import { HOCH } from './jecheskel.js';
import { eckbad } from './mikwen.js';

const { PI, sin, min, max } = Math,
  OST = PI / 2,
  { innen: hi, ulam: hu } = HOCH;
const klemme = (v) => max(0, min(1, v));

export const SZENE = {
  eckbad: ({ m }) => eckbad(bauhelfer(m, () => true)),
  /** Dreizehn Kästen, unten weit und oben eng (Schekalim 6:5), in einer Reihe; der dritte ist der für die Tauben */
  schofarot({ m }) {
    const [x0, y] = SCHOFAROT[0],
      z = HOEHE.nashim;
    for (let i = 0; i < 13; i++) {
      const x = x0 + i * 2.6;
      m.box(x - 0.6, y - 0.6, z, 1.2, 1.2, 1.2, F.zeder, HOLZ);
      m.cylinder(x, y, z + 1.2, 0.5, 1.1, F.bronze, 10, 0.16, BRONZE);
    }
  },
  /** Vier Kohanim tragen den goldenen Tisch vor den Ulam und heben ihn hoch (Chagiga 26b) */
  tisch(B, t) {
    const u = max(0, t),
      x = -58 + min(1, u / 8) * 10.4,
      hoch = 0.55 + klemme((u - 8.5) / 1.8) * 1.1;
    schulchan(B.m, x, 0, hu + hoch);
    for (const [i, [a, b]] of [
      [-1.15, -1.15],
      [1.15, -1.15],
      [-1.15, 1.15],
      [1.15, 1.15],
    ].entries())
      // prettier-ignore
      B.steh(6130 + i, x + a, b, { modell: 'kohen', dreh: OST, geht: u > 0 && u < 8, clip: 'CarryIdle', hoehe: hu });
    B.steh(6135, -47.4, 4.4, { modell: 'kohen', dreh: OST + 0.4, clip: u > 9 ? 'Point' : 'Idle', hoehe: hu });
  },
  /** Das Wasser steigt über das Pflaster und läuft wieder ab (Tosefta Pessachim 4:10) */
  spuelen({ m }, t) {
    if (t < 0 || t > 15.9) return;
    const h = hi + 0.03 + 0.2 * sin(min(1, t / 16) * PI);
    m.quad([-34, h, -50], [-34, h, 50], [30, h, 50], [30, h, -50], '#7fa9b4', WASSER, [0, 1, 0]);
  },
};
