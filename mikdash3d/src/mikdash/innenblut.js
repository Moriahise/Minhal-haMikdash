// Das Blut im Haus an Jom Kippur, soweit es zu sehen ist: Tropfen auf der Parochet, die zwei goldenen Ständer, der goldene
// Altar, der Rest auf dem westlichen Jesod (Joma 5:3–6; Rambam, Awodat Jom HaKippurim 3:5–6; 4:2). Was im Kodesch
// HaKodaschim geschieht, wird nicht gezeigt. Dass Tropfen auf der Parochet blieben, bezeugt Rabbi Elasar bar Jose, der sie in
// Rom sah (Joma 57a). ANNAHME sind Form und Platz der Ständer, Größe und Lage der Tropfen.
import { FRISCH, guss } from './blutdienst.js';
import { ALTAR, ASARA, HEICHAL, HOEHE } from './masse.js';
import { GOLDM, SILBER } from './stoffe.js';

const M = ASARA.mitte,
  B = HOEHE.heichal,
  TROCKEN = '#6c1514',
  TUCH = HEICHAL.traksin[1] + 0.06; // die Außenseite der äußeren Parochet
const klemme = (v) => Math.max(0, Math.min(1, v));

/** Die zwei Ständer vor der Parochet: im Süden der für das Blut des Stiers, im Norden der für das des Bocks */
export const STAENDER = [
  [52.1, 71.6],
  [52.1, 63.4],
];
/** Wo er an den Ecken des goldenen Altars steht: Nordost, Nordwest, Südwest, Südost (Joma 5:5) */
export const INNENHORN = { x: 78, y: M, folge: [[1, -1], [-1, -1], [-1, 1], [1, 1]] }; // prettier-ignore
export const vorInnenhorn = (i, weit = 1.42) => {
  const [sx, sy] = INNENHORN.folge[i];
  return [INNENHORN.x + sx * weit, INNENHORN.y + sy * weit];
};

export function zeichneStaender(m, i, voll) {
  const [x, y] = STAENDER[i];
  m.cylinder(x, y, B, 0.36, 0.07, '#e8b84a', 20, 0.33, GOLDM);
  m.cylinder(x, y, B + 0.07, 0.07, 1.62, '#e8b84a', 12, 0.06, GOLDM);
  m.ellipsoid(x, y, B + 0.9, 0.13, 0.13, 0.11, '#f2ca66', 12, 7, GOLDM);
  m.cylinder(x, y, B + 1.68, 0.1, 0.12, '#e8b84a', 18, 0.24, GOLDM);
  if (!voll) return;
  m.cylinder(x, y, B + 1.76, 0.09, 0.2, '#cfd4d8', 20, 0.26, SILBER);
  m.ellipsoid(x, y, B + 1.92, 0.22, 0.22, 0.015, FRISCH, 16, 3);
}
/** Eine Haza’a fliegt vom Finger zur Parochet; von = [x, y, z], u 0 … 1 */
const hoehe = (n) => (n ? B + 4.35 - n * 0.27 : B + 5.1);
export function parochetflug(m, [vx, vy, vz], seite, n, u) {
  if (u <= 0 || u >= 1) return;
  const [zx, zy, zz] = [TUCH, M + seite * 0.42, hoehe(n)];
  for (let i = 0; i < 3; i++) {
    const w = klemme(u * 1.15 - i * 0.07);
    m.ellipsoid(vx + (zx - vx) * w, vy + (zy - vy) * w, vz + (zz - vz) * w + Math.sin(w * Math.PI) * 0.35, 0.045, 0.045, 0.045, FRISCH, 7, 5); // prettier-ignore
  }
}
/** n Tropfen: der erste oben, sieben darunter; seite −1 = Bock, 1 = Stier */
export function parochetspur(m, seite, n, alt = 0) {
  for (let i = 0; i < n; i++) {
    const y = M + seite * 0.42 + Math.sin(i * 2.7 + seite) * 0.05,
      z = hoehe(i),
      f = alt > 0.3 ? TROCKEN : FRISCH;
    m.ellipsoid(TUCH, y, z, 0.02, 0.07, 0.075, f, 10, 6);
    m.ellipsoid(TUCH, y + 0.012, z - 0.14, 0.014, 0.018, 0.11, f, 6, 5);
    m.ellipsoid(TUCH, y - 0.13, z + 0.05, 0.012, 0.022, 0.022, f, 6, 4);
  }
}
/** Horn i ist mit Blut bestrichen; u 0 … 1 von unten nach oben, am letzten von oben nach unten */
export function innenhornspur(m, i, u) {
  const k = klemme(u),
    [sx, sy] = INNENHORN.folge[i];
  if (!k) return;
  const x = INNENHORN.x + sx * 0.41,
    y = INNENHORN.y + sy * 0.41,
    lang = 0.2 * k,
    z = i === 3 ? B + 1.98 - lang : B + 1.78;
  m.box(x + (sx > 0 ? 0.095 : -0.107), y - 0.05, z, 0.012, 0.1, lang, FRISCH, 0);
  m.box(x - 0.05, y + (sy > 0 ? 0.095 : -0.107), z, 0.1, 0.012, lang, FRISCH, 0);
}
/** Kohlen und Asche sind zur Seite geschoben, das Gold liegt frei; darauf n von sieben Haza’ot, an der Südseite (Joma 5:6) */
export function altarflaeche(m, frei, n) {
  if (frei <= 0) return;
  const k = klemme(frei),
    { x, y } = INNENHORN;
  m.box(x - 0.31, y + 0.5 - 0.55 * k, B + 1.75, 0.62, 0.55 * k, 0.125, '#f3cc68', GOLDM);
  for (let i = 0; i < n; i++) m.ellipsoid(x - 0.21 + (i % 4) * 0.13, y + 0.12 + Math.floor(i / 4) * 0.17, B + 1.877, 0.036, 0.03, 0.007, FRISCH, 9, 3); // prettier-ignore
}
/** Der Rest auf dem westlichen Jesod des äußeren Altars, »denn auf ihn trifft er zuerst, wenn er hinausgeht« (Rambam, Maasse HaKorbanot 5:11) */
export function restImWesten(m, [x, y], s) {
  if (s > 1.8 && s < 3.6) guss(m, [x + 1.1, y, HOEHE.kohanim + 1.7], [ALTAR.x0 + 0.4, y, ALTAR.z + ALTAR.jesod]);
  if (s <= 2.4) return;
  const k = klemme((s - 2.4) / 2),
    z = ALTAR.z + ALTAR.jesod + 0.012;
  m.quad([ALTAR.x0 + 0.1, z, y - 0.5 * k], [ALTAR.x0 + 0.75, z, y - 0.35 * k], [ALTAR.x0 + 0.75, z, y + 0.4 * k], [ALTAR.x0 + 0.1, z, y + 0.55 * k], '#7c1415', 0, [0, 1, 0]); // prettier-ignore
}
