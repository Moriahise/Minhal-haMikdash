// Zwei der privaten Korbanot im Tageslauf, die kein Tier vom Ring sind: die Mincha und das Taubenpaar; dazu der Gang um den
// Sowew zu den vier Hörnern. Die übrigen stehen in tageslauf.js (korbanJachid). Belege: src/dienste/mincha.js, ken.js,
// chatat.js. ANNAHME: Wege, Tempo, Zahl der Helfer und der Tisch, an dem der Komez genommen wird.
import { ECKEN, HOERNER, HORNFOLGE, RESTORT, blickZu, glied, hornspur } from './blutdienst.js';
import { hoehe, planen, stelle } from './handlung.js';
import { ALTAR, HOEHE } from './masse.js';
import {
  AUGE,
  HEIM,
  HINAB,
  HINAUF,
  KAMMER,
  M,
  NORD,
  OST,
  SUED,
  T,
  VOR_KAMMER,
  WEST,
  m,
  male,
  max,
  min,
  w,
} from './szene.js';
import { VOGELORT, VOGELZEIT, VOGEL_UNTEN, vogelfolge, vogelkohen, zeichneTaube } from './vogeldienst.js';

const { sin, cos, PI } = Math,
  BODEN = HOEHE.kohanim,
  FEUER = BODEN + ALTAR.maaracha + 3.1,
  WURF = { clip: 'Throw', einmal: 2.6 },
  UMGANG = 1.283; // so weit vom Rand geht man auf dem Sowew
const klemme = (v) => max(0, min(1, v));

// ---------- Auf dem Sowew ----------
/** Vom Boden im Osten über die kleine Rampe auf den Sowew (Rambam, Beit HaBechira 2:14) */
const AUF_DEN_SOWEW = [[163.4, 111.6], [158.7, 111.4], [158.7, 91.8], [159.2, ALTAR.y1 - UMGANG]]; // prettier-ignore
const vorHorn = (e) => {
  const h = HOERNER[e],
    p = [ECKEN[e].x - h.sx * 0.45, ECKEN[e].y - h.sy * 0.45];
  return { p, d: blickZu(p, h) };
};
/**
 * Mit dem Blut der Chatat zu den vier Hörnern: Südost, Nordost, Nordwest, Südwest, rechts herum (Sewachim 5:3). Danach
 * über die Rampe hinab (6:3); wo man vom Sowew auf sie tritt, ist Annahme.
 */
export const hoernergang = () => [
  { w: [[168.4, 60], [168.4, 109], ...AUF_DEN_SOWEW, vorHorn('suedost').p], prop: ['misrak', 'blut'], n: 'traegt' }, // prettier-ignore
  ...HORNFOLGE.flatMap((e, i) => {
    const { p, d } = vorHorn(e);
    return [
      ...(i ? [{ w: [p], prop: 'misrak_links' }] : []),
      { h: 7, min: 5, d, clip: 'Smear', einmal: 7, prop: 'misrak_links', n: e },
    ];
  }),
  { w: [[138.8, ALTAR.y1 - UMGANG]], prop: 'misrak' },
  { w: [[141.4, ALTAR.y1 - UMGANG]], v: 1 },
  { w: [[145, 97], HINAB[1], [137, 126], [131.4, 122], [131.4, 98], RESTORT.stand] },
];
/** Höhe unter den Füßen auf diesem Gang: Vom Sowew auf die Rampe ist es ein hoher Schritt; er steigt, statt zu springen. */
export function hornboden({ x, y }) {
  if (y > 90.9 && y < 91.5 && x > 138.8 && x < 141.4) {
    const u = klemme((x - 138.8) / 2.6),
      sowew = ALTAR.z + ALTAR.sowew;
    return sowew + (hoehe(141.4, y) - sowew) * u * u * (3 - 2 * u);
  }
  return hoehe(x, y);
}
export function blutAnHoernern(zeit, trocken) {
  for (const e of HORNFOLGE) {
    const seit = T - zeit[e] - 2.8;
    if (seit > 0) hornspur(m, e, seit / 1.8, klemme(seit / trocken));
  }
}

// ---------- Mincha und Taubenpaar ----------
const TUER = [331, 64.5], // hier betritt der Eigentümer das Bild: Tor der Esrat Naschim
  GIBT = [177.2, 78], // im Hof Jisraels, an der Grenze zum Hof der Kohanim (Middot 2:6)
  NIMMT = [175.2, 78],
  ZUM_OSTEN = [VOR_KAMMER, [170.4, 124], [170.4, 78], NIMMT],
  NACH_WESTEN = [[170.4, 78], [170.4, 124], [160, 127.2], [131.6, 126]], // prettier-ignore
  FEUERPLATZ = [151.9, 77];
/** Der Eigentümer bringt etwas bis an den Hof der Kohanim und gibt es dem Kohen. */
function eigentuemer(id, t0, prop, gibt) {
  const hin = [[318, 65.5], [206, M], [189, M], [184, M], [177.2, 71]], // prettier-ignore
    p = T < t0 ? null : stelle(planen(TUER, [
      { w: [...hin, GIBT], v: 2.9, prop },
      { b: gibt, d: WEST },
      { h: 26, d: WEST, prop: undefined },
      { w: [...hin.toReversed(), TUER] },
    ], t0), T); // prettier-ignore
  return male(id, p, { role: 'visitor', frau: false });
}

/** Von der Südwestseite an: Hagascha an der Ecke, Kemiza am Tisch, hinauf und ins Feuer; auch für den Omer (omer.js) */
export const kemizaschritte = () => [
  { w: [[130.8, 97], [ALTAR.x0 - 0.98, ALTAR.y1 + 0.98]] }, // prettier-ignore
  { h: 6, d: 0.75 * PI, n: 'hagascha' },
  { w: [[130.8, 98], [132.4, 106.4], [136.6, 106.7]] }, // prettier-ignore
  { h: 3, d: SUED, clip: 'Work', prop: undefined, n: 'setzt' },
  { h: 9, d: SUED, clip: 'Work', n: 'kemiza' },
  { h: 6, d: SUED, clip: 'Work', n: 'kidusch' },
  { w: [[133.6, 107], [133.2, 122], [148, 127], ...HINAUF, [152.6, 88], FEUERPLATZ], prop: 'solet', n: 'fort' }, // prettier-ignore
  { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
  { h: 2, d: OST, prop: undefined },
  { w: [[147, 90.4], ...HINAB, ...HEIM] },
];
/** Mincha: Hagascha an der Südwestecke, Kemiza, Haktara (Menachot 5:5–6; Rambam, Maasse HaKorbanot 13:12) */
export function minchaJachid(id, t0) {
  const gibt = t0 + 66;
  eigentuemer(id, t0, 'solet', gibt);
  const plan = planen(
    KAMMER,
    [{ w: ZUM_OSTEN }, { b: gibt, d: OST }, { h: 2, d: OST, prop: 'solet' }, { w: NACH_WESTEN }, ...kemizaschritte()],
    t0 + 32,
  );
  if (T >= plan.ab) male(id + 1, stelle(plan, T));
  zeigeKemiza(id + 2, plan.zeit);
}
/** Die beiden Gefäße, die Handvoll, das Feuer und der Zweite (id), der das Übrige zum Essen fortträgt */
export function zeigeKemiza(id, { setzt, kemiza, kidusch, fort, wirft }) {
  const z = BODEN + 2,
    nehmen = fort + 4;
  if (T > setzt + 1 && T < nehmen) glied(m, 'solet', 136.4, 108.6, z, 1.25);
  if (T > kidusch + 1 && T < fort) glied(m, 'solet', 138, 108.6, z, 0.8);
  if (T > kemiza - 2 && T < kidusch + 1) m.cylinder(138, 108.6, z, 0.14, 0.13, '#e8b84a', 16, 0.23, 5); // das zweite Gefäß, noch leer
  // Die Handvoll steigt aus der ersten Schale und kommt in die zweite.
  const u = klemme((T - kemiza - 4) / 2),
    hin = klemme((T - kidusch + 1) / 2);
  if (u > 0 && hin < 1) m.ellipsoid(136.4 + 1.6 * hin, 108.5, z + 0.3 + 0.3 * u - 0.3 * hin, 0.1, 0.09, 0.07, '#f2e6c4', 10, 6); // prettier-ignore
  const liegt = T - wirft - 1.3;
  if (liegt > 0 && liegt < 200) glied(m, 'solet', 155.4, 77, FEUER, max(0.25, 1 - liegt / 40), false);
  // Ein zweiter steht dabei und trägt das Übrige zum Essen fort (Sewachim 6:1).
  const zweiter = planen(
    KAMMER,
    [
      { w: [VOR_KAMMER, [148, 129], [133.4, 121], [133.4, 111.6], [136.8, 111.6]] },
      { b: nehmen, d: NORD },
      { w: [[133.4, 111.6], [133.4, 121], ...HEIM], prop: 'solet' },
    ],
    setzt - 45,
  );
  if (T >= zweiter.ab) male(id, stelle(zweiter, T));
}

/** Zwei Tauben: Chatat unten im Südwesten, Ola oben im Südosten (Sewachim 6:2–5); die Handgriffe stehen in vogeldienst.js. */
export function kenJachid(id, t0, art) {
  const gibt = t0 + 66,
    korb = [131.2, 97.4],
    tut = (n, o = {}) => ({ h: VOGELZEIT[n], d: /^(melika|hasaa|mizui)$/.test(n) ? VOGEL_UNTEN.d : VOGELORT.d, vogel: 'tut', n, ...o }); // prettier-ignore
  const plan = planen(
    KAMMER,
    [
      { w: ZUM_OSTEN },
      { b: gibt, d: OST },
      { h: 2, d: OST, prop: 'korb' },
      { w: [...NACH_WESTEN, [131.2, 99]], n: 'traegt' },
      { h: 3, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' },
      { w: [[VOGEL_UNTEN.x, VOGEL_UNTEN.y]], v: 1.8, vogel: 'ganz' },
      tut('melika', { clip: 'Work' }),
      tut('hasaa'),
      tut('mizui'),
      { w: [[131.2, 99]], v: 1.8, vogel: 'haengt' },
      { h: 4, d: NORD, clip: 'Work', n: 'zweite' },
      { w: [[131.4, 124], [146, 127.2], [163.4, 126.6], ...AUF_DEN_SOWEW, vorHorn('suedost').p, [VOGELORT.x, VOGELORT.y]], vogel: 'ganz', n: 'hinauf' }, // prettier-ignore
      tut('melika2', { clip: 'Work' }),
      tut('dam'),
      tut('rosch'),
      tut('mura'),
      tut('schissua', { clip: 'Work' }),
      // »Sie steigen hinauf und kehren auf der Ferse um«: Die Ola vom Vogel gehört zu den dreien (Sewachim 6:3)
      { w: [vorHorn('suedost').p, ...AUF_DEN_SOWEW.toReversed(), [168.6, 122], VOR_KAMMER, KAMMER] },
    ],
    t0 + 32,
  );
  const z = plan.zeit,
    chef = eigentuemer(id, t0, 'korb', gibt),
    p = T < plan.ab ? null : stelle(plan, T),
    { vogel, n } = p?.s ?? {};
  // Wer mit seinen Augen sieht, hält den Vogel selbst (haende.js).
  if (vogel && AUGE.id === id + 1) male(id + 1, { ...p, prop: 'taube' });
  else if (vogel === 'tut') vogelkohen(m, { steh: w.steh, id: id + 1, art, zeit: T }, n, p.vor);
  else if (vogel) {
    const h = hoehe(p.x, p.y);
    w.steh(id + 1, p.x, p.y, { z: h, dreh: p.d, clip: 'Carry', bewegt: true });
    zeichneTaube(m, p.x + sin(p.d) * 0.86, p.y + cos(p.d) * 0.86, h + 2.2, p.d, art, 1.25, { kopf: vogel });
  } else male(id + 1, p);
  const imKorb = (q, anzahl) => {
    if (!q || q.prop !== 'korb') return;
    const h = hoehe(q.x, q.y) + 2.18;
    for (let i = 0; i < anzahl; i++)
      zeichneTaube(m, q.x + sin(q.d) * 0.95 + cos(q.d) * (i ? 0.2 : -0.2), q.y + cos(q.d) * 0.95 - sin(q.d) * (i ? 0.2 : -0.2), h, q.d + (i ? 0.6 : -0.7), art); // prettier-ignore
  };
  imKorb(chef, 2);
  imKorb(p, 2);
  if (T > z.stellt + 1 && T < z.ende) {
    const [x, y] = korb;
    m.cylinder(x, y, BODEN, 0.3, 0.2, '#a67c45', 18, 0.42);
    if (T < z.zweite + 2) zeichneTaube(m, x, y, BODEN + 0.08, 0.5, art);
    if (T > z.zweite) zeichneTaube(m, x + 0.16, y + 0.05, BODEN + 0.06, 2.4, art, 1, { kopf: 'haengt' }); // die Chatat; sie wird gegessen
  }
  if (T < z.ende) vogelfolge(m, (name) => T - z[name], art, T);
}
