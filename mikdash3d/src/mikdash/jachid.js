// Zwei der privaten Korbanot im Tageslauf, die kein Tier vom Ring sind: die Mincha und das Taubenpaar; dazu der Gang um den
// Sowew zu den vier Hörnern. Die übrigen stehen in tageslauf.js (korbanJachid). Belege: src/dienste/mincha.js, ken.js,
// chatat.js. ANNAHME: Wege, Tempo, Zahl der Helfer und der Tisch, an dem der Komez genommen wird.
import { ECKEN, HOERNER, HORNFOLGE, RESTORT, STAND, blickZu, glied, hornspur, rest, wurfspur } from './blutdienst.js';
import { VOGELORT, olaspur, taube, zeichneTaube } from './blutlehre.js';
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
  FEUERPLATZ = [152.2, 80];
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
/** Was vom Umgang oder von oben ins Feuer oder zur Asche fliegt; u 0 … 1 */
function fliegt([x, y, z], [zx, zy, zz], u, r, farbe) {
  if (u > 0 && u < 1)
    m.ellipsoid(x + (zx - x) * u, y + (zy - y) * u, z + (zz - z) * u + 1.4 * sin(PI * u), r, r, r * 0.8, farbe, 8, 5);
}

/** Mincha: Hagascha an der Südwestecke, Kemiza, Haktara (Menachot 5:5–6; Rambam, Maasse HaKorbanot 13:12) */
export function minchaJachid(id, t0) {
  const gibt = t0 + 66,
    ecke = [ALTAR.x0 - 0.98, ALTAR.y1 + 0.98],
    tisch = [136.6, 106.7];
  eigentuemer(id, t0, 'solet', gibt);
  const plan = planen(
    KAMMER,
    [
      { w: ZUM_OSTEN },
      { b: gibt, d: OST },
      { h: 2, d: OST, prop: 'solet' },
      { w: [...NACH_WESTEN, [130.8, 97], ecke] },
      { h: 6, d: 0.75 * PI, n: 'hagascha' },
      { w: [[130.8, 98], [132.4, 106.4], tisch] }, // prettier-ignore
      { h: 3, d: SUED, clip: 'Work', prop: undefined, n: 'setzt' },
      { h: 9, d: SUED, clip: 'Work', n: 'kemiza' },
      { h: 6, d: SUED, clip: 'Work', n: 'kidusch' },
      { w: [[133.6, 107], [133.2, 122], [148, 127], ...HINAUF, [152.6, 88], FEUERPLATZ], prop: 'solet', n: 'fort' }, // prettier-ignore
      { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
      { h: 2, d: OST, prop: undefined },
      { w: [[147, 90.4], ...HINAB, ...HEIM] },
    ],
    t0 + 32,
  );
  if (T >= plan.ab) male(id + 1, stelle(plan, T));
  const { setzt, kemiza, kidusch, fort, wirft } = plan.zeit,
    z = BODEN + 2,
    nehmen = fort + 4;
  if (T > setzt + 1 && T < nehmen) glied(m, 'solet', 136.4, 108.6, z, 1.25);
  if (T > kidusch + 1 && T < fort) glied(m, 'solet', 138, 108.6, z, 0.8);
  if (T > kemiza - 2 && T < kidusch + 1) m.cylinder(138, 108.6, z, 0.14, 0.13, '#e8b84a', 16, 0.23, 5); // das zweite Gefäß, noch leer
  // Die Handvoll steigt aus der ersten Schale und kommt in die zweite.
  const u = klemme((T - kemiza - 4) / 2),
    hin = klemme((T - kidusch + 1) / 2);
  if (u > 0 && hin < 1) m.ellipsoid(136.4 + 1.6 * hin, 108.5, z + 0.3 + 0.3 * u - 0.3 * hin, 0.1, 0.09, 0.07, '#f2e6c4', 10, 6); // prettier-ignore
  const liegt = T - wirft - 1.3;
  if (liegt > 0 && liegt < 200) glied(m, 'solet', 155.4, 80, FEUER, max(0.25, 1 - liegt / 40), false);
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
  if (T >= zweiter.ab) male(id + 2, stelle(zweiter, T));
}

/** Zwei Tauben: Chatat unten im Südwesten, Ola oben im Südosten (Sewachim 6:2–5) */
export function kenJachid(id, t0, art) {
  const gibt = t0 + 66,
    steh = w.steh,
    unten = [STAND.suedwest[0] + 0.6, STAND.suedwest[1] - 0.7],
    dU = blickZu(STAND.suedwest, ECKEN.suedwest),
    korb = [131.2, 97.4],
    oben = [VOGELORT.x, VOGELORT.y],
    dO = VOGELORT.d;
  const plan = planen(
    KAMMER,
    [
      { w: ZUM_OSTEN },
      { b: gibt, d: OST },
      { h: 2, d: OST, prop: 'korb' },
      { w: [...NACH_WESTEN, [131.2, 99]], n: 'traegt' },
      { h: 3, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' },
      { w: [unten], v: 1.8, vogel: 'geht' },
      { h: 7, d: dU, clip: 'Work', vogel: 1, n: 'melika' },
      { h: 3, d: dU, vogel: 1, n: 'hasaa' },
      { h: 7, d: dU, vogel: 1, n: 'mizui' },
      { w: [[131.2, 99]], v: 1.8, vogel: 'geht' },
      { h: 4, d: NORD, clip: 'Work', n: 'zweite' },
      { w: [[131.4, 124], [146, 127.2], [163.4, 126.6], ...AUF_DEN_SOWEW, vorHorn('suedost').p, oben], vogel: 'geht', n: 'hinauf' }, // prettier-ignore
      { h: 7, d: dO, clip: 'Work', vogel: 1, n: 'melika2' },
      { h: 7, d: dO, vogel: 1, n: 'dam' },
      { h: 5, d: dO, vogel: 1, n: 'rosch' },
      { h: 5, d: dO, vogel: 1, n: 'mura' },
      { h: 5, d: dO, clip: 'Work', vogel: 1, n: 'schissua' },
      { h: 3, d: dO, n: 'wirft' },
      // »Sie steigen hinauf und kehren auf der Ferse um«: Die Ola vom Vogel gehört zu den dreien (Sewachim 6:3)
      { w: [vorHorn('suedost').p, ...AUF_DEN_SOWEW.toReversed(), [168.6, 122], VOR_KAMMER, KAMMER] },
    ],
    t0 + 32,
  );
  const z = plan.zeit,
    chef = eigentuemer(id, t0, 'korb', gibt),
    p = T < plan.ab ? null : stelle(plan, T);
  // Wer mit seinen Augen sieht, hält den Vogel selbst (haende.js).
  if (p?.s.vogel && AUGE.id === id + 1) male(id + 1, { ...p, prop: 'taube' });
  else if (p?.s.vogel) {
    taube({ m, steh, id: id + 1, art }, p.x, p.y, hoehe(p.x, p.y), p.d, p.geht ? { clip: 'Carry', bewegt: true } : p.s.clip ? { clip: p.s.clip } : undefined); // prettier-ignore
  } else male(id + 1, p);
  const imKorb = (q, n) => {
    if (!q || q.prop !== 'korb') return;
    const h = hoehe(q.x, q.y) + 2.18;
    for (let i = 0; i < n; i++)
      zeichneTaube(m, q.x + sin(q.d) * 0.95 + cos(q.d) * (i ? 0.2 : -0.2), q.y + cos(q.d) * 0.95 - sin(q.d) * (i ? 0.2 : -0.2), h, q.d + (i ? 0.6 : -0.7), art); // prettier-ignore
  };
  imKorb(chef, 2);
  imKorb(p, 2);
  if (T > z.stellt + 1 && T < z.ende) {
    const [x, y] = korb;
    m.cylinder(x, y, BODEN, 0.3, 0.2, '#a67c45', 18, 0.42);
    if (T < z.zweite + 2) zeichneTaube(m, x, y, BODEN + 0.08, 0.5, art);
    if (T > z.zweite) m.ellipsoid(x + 0.16, y + 0.05, BODEN + 0.16, 0.17, 0.13, 0.09, '#d9d6d0', 10, 5); // die Chatat; sie wird gegessen
  }
  const spur = T - z.hasaa - 1.6,
    trocknet = klemme(spur / 240);
  if (T < z.ende) {
    if (spur > 0) wurfspur(m, 'suedwest', spur / 2.5, trocknet, 8, 0.34);
    if (T > z.mizui + 1.5) rest(m, 0.45 * klemme((T - z.mizui - 1.5) / 4), trocknet);
    olaspur(m, (T - z.dam - 1.4) / 3);
  }
  const hand = [oben[0] + sin(dO) * 0.8, oben[1] + cos(dO) * 0.8, ALTAR.z + ALTAR.sowew + 2.3],
    feuer = [155.4, 81, FEUER],
    asche = [161.6, 114.4, BODEN + 0.03];
  fliegt(hand, feuer, (T - z.rosch - 3) / 1.1, 0.08, '#b9b8b8');
  fliegt(hand, asche, (T - z.mura - 3) / 1.3, 0.1, '#b9a58c');
  fliegt(hand, feuer, (T - z.wirft) / 1.1, 0.18, '#d9d6d0');
  if (T > z.mura + 4.3 && T < z.ende)
    for (let i = 0; i < 9; i++) m.ellipsoid(asche[0] + sin(i * 2.3) * 0.36, asche[1] + cos(i * 1.9) * 0.32, asche[2], i % 2 ? 0.15 : 0.06, i % 2 ? 0.06 : 0.15, 0.02, i % 2 ? '#cfd0d2' : '#a7a9ad', 6, 3); // prettier-ignore
}
