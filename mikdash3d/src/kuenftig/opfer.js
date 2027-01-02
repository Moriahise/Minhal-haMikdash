// Die Opfer und Feste im künftigen Haus: Ablauf und Handgriffe sind die des Zweiten Tempels (daten/mitdienen.js,
// mikdash/tageslauf.js), hier steht nur, wohin sie nach Jecheskel rücken. Reine Rechnung ohne Zeichnung.
//
// Der Tageslauf rechnet in den Maßen der Mischna (Middot). Ein Ort verschiebt alles, was um einen herum geschieht, im Ganzen: So
// bleiben Hände, Gerät, Tier und Helfer beieinander. Altar und Rampe messen in beiden Häusern 32 und 32 Ellen, darum liegt der
// Hof um den Altar hier genau wie dort. Was im Tageslauf weiter weg geschieht, wird weggelassen.
import { DIENST, naechsterTag } from '../daten/mitdienen.js';
import { erzeugeTamid } from '../kern/rollen/tamid.js';
import { standVon } from '../mikdash/begleiten.js';
import { FELD } from '../mikdash/feld.js';
import { LEUCHTER, standhoehe, talboden } from '../mikdash/masse.js';
import { tagesplan } from '../simulation/kalender.js';
import { schedule } from '../simulation/tagesablauf.js';
import { AUGE, TIEF, aufZug, hoeheBei } from './dienst.js';
import { EIGENE, dauerVon, grundBei, wo } from './eigen.js';
import { istPlan, plandienst } from './fahrplan.js';
import { GIPFEL, OMERFELD, VERSATZ } from './hebe.js';
import { ALTAR, DUCHAN, GALERIE, HOCH, HOF, INNEN, LESARTEN, nachHaus, versperrt, welcheLesart } from './jecheskel.js';
import { OPFER } from './opferliste.js';

const { PI, sin, cos, atan2, hypot, max, min, abs, floor } = Math,
  { innen: hi, ulam: hu, aussen: ha } = HOCH;

// ---------- Die Orte ----------
// blick = wohin man sieht, in Maßen des Zweiten Tempels
// zug = ein eigener Weg in diesem Haus: So weit der Dienende im Tageslauf gegangen ist, so weit geht man auf ihm
// d = Verschiebung [x, y, Höhe]; dreh = Vierteldrehungen nach links um »um«; weit = so weit reicht, was man mitnimmt;
// hier = [Art, Satz, Stelle]: warum es an diesem Ort geschieht
/** Der Hof um den Altar */
const ALTARHOF = [-149, -76.5, hi - 16],
  OBEN = hi + 9 - (16 + 53 / 6);
const ZEDER = ['annahme', 'Jecheskel nennt für dieses Gerät keinen Platz; es steht wie in der Mischna.', 'Schekalim 6:4'],
  RINGE = ['vers', '»Zwei Tische … um darauf das Ganzopfer, das Sündopfer und das Schuldopfer zu schächten.« Geschächtet wird im Norden, am Nordtor.', 'Jecheskel 40:39'], // prettier-ignore
  ECKE = ['vers', '»Das sind die Maße des Altars.« Die vier Ecken, an die man sprengt, liegen hier wie dort: zweiunddreißig Ellen im Geviert.', 'Jecheskel 43:13–16; Middot 3:1'], // prettier-ignore
  RAND = ['vers', 'Der Umgang, auf dem man zu den Hörnern geht, ist »der große Absatz«: sechs Ellen über dem Hof.', 'Jecheskel 43:14, 20'], // prettier-ignore
  HERD = ['vers', '»Und der Ariel: vier Ellen, und vom Ariel aufwärts die Hörner, vier.« Auf ihm brennt das Feuer.', 'Jecheskel 43:15'], // prettier-ignore
  HAKEN = ['vers', '»Und die Haken, eine Handbreit, ringsum im Haus bereitet; und auf die Tische das Fleisch des Opfers.«', 'Jecheskel 40:43'], // prettier-ignore
  INNERES = ['vers', 'Die zwei Räume des Hauses stehen hier wie einst: der Heichal vierzig Ellen lang und zwanzig breit.', 'Jecheskel 41:2'], // prettier-ignore
  STUFEN = ['vers', 'Vor dem Haus führen Stufen zum Ulam hinauf.', 'Jecheskel 40:49'],
  ULAM = ['annahme', 'Die beiden Tische im Ulam nennt die Mischna; Jecheskel beschreibt nur die Halle.', 'Schekalim 6:4; Jecheskel 40:48–49'], // prettier-ignore
  LOSE = ['annahme', 'Eine Quaderhalle beschreibt Jecheskel nicht. Gelost wird hier im Süden des inneren Hofes.', 'Joma 2:1'], // prettier-ignore
  SAENGER = ['vers', '»Kammern der Sänger im inneren Hof, an der Seite des Nordtors.«', 'Jecheskel 40:44'],
  LEVIIM = ['weise', 'Zwischen dem Platz Israels und dem der Kohanim steht auch hier der Duchan.', 'Middot 2:6'],
  HOFAUSSEN = ['annahme', 'Ein Frauenhof kommt bei Jecheskel nicht vor. Das Volk steht im äußeren Hof.', 'Jecheskel 44:19; 46:3, 9'], // prettier-ignore
  OSTTOR = ['vers', '»Das Tor des inneren Hofes, das nach Osten schaut … am Tag des Neumonds soll es geöffnet werden.« Der erste Tischrei ist auch Neumond.', 'Jecheskel 46:1'], // prettier-ignore
  NORDTOR = ['annahme', 'Das äußere Osttor bleibt geschlossen. Der Bock geht hier durch das Nordtor hinaus.', 'Jecheskel 44:2'], // prettier-ignore
  SUEDTOR = ['annahme', 'Das Wassertor lag im Süden. Hier ist es das innere Südtor.', 'Middot 2:6; Jecheskel 40:28'],
  VOLKSTOR = ['vers', '»Wer durch das Nordtor hereinkommt, geht durch das Südtor hinaus, und wer durch das Südtor hereinkommt, durch das Nordtor.«', 'Jecheskel 46:9'], // prettier-ignore
  WASSER = ['annahme', 'Schiloach und Stufenweg stehen in dieser Ansicht südlich des Berges, gebaut wie im Zweiten Tempel.', 'Sukka 4:9'], // prettier-ignore
  KUECHE = ['annahme', 'Ein Haus Awtinas nennt Jecheskel nicht. Die Werkstatt steht hier im Süden des inneren Hofes.', 'Joma 3:11'], // prettier-ignore
  SCHMA = ['annahme', 'Die Kammer aus behauenem Stein nennt Jecheskel nicht. Gelesen wird hier im Süden des inneren Hofes.', 'Tamid 4:3; 5:1'], // prettier-ignore
  mauerkrone = () => {
    const { mauer, galerie } = LESARTEN[welcheLesart()];
    return ha + mauer + (galerie ? GALERIE.kammerhoch : 0);
  },
  HOEHE = ['annahme', 'Von welchem Platz man nach dem Morgen sieht, sagt Jecheskel nicht. Hier stehst du über der äußeren Mauer im Osten, nach Raschi auf dem Dach der Kammern.', 'Joma 3:1; Jecheskel 40:5'], // prettier-ignore
  PLATZ = ['weise', 'Israel steht im Osten des inneren Hofes auf seinem Platz, siebzehn Ellen tief.', 'Zurat Beit HaMikdasch 26'], // prettier-ignore
  TIERE = ['annahme', 'Die Kammer der Lämmer nennt Jecheskel nicht. Hier warten sie am Nordtor, wo die Tische stehen.', 'Tamid 3:3; Jecheskel 40:39–41']; // prettier-ignore

/** Der Jesod ist hier zwei Ellen hoch (43:14), dort fünf Handbreit. Wer unten steht und darauf gießt, hebt das Gefäß höher und
 *  steht etwas weiter westlich, damit das Becken die zwei Löcher nicht verdeckt. */
const SIMS = 16 + 5 / 6,
  GUSSPLATZ = [132.35, 94.9],
  /** Der Rand des Jesod, eine Elle breit: ganz im Westen und Norden, im Süden und Osten nur an der Ecke (Middot 3:1) */
  amRand = (x, y) =>
    (x > 132.9 && x < 134.1 && y > 60.4 && y < 93) ||
    (y > 60.4 && y < 61.6 && x > 132.9 && x < 165.1) ||
    (y > 91.3 && y < 93 && x > 132.9 && x < 134.4);
/** Was im Tageslauf auf dem Jesod liegt, das Blut und der Wein an den zwei Löchern, liegt auch hier darauf; sonst null */
export const aufJesod = (x, y, h) =>
  h > SIMS - 0.04 && h < SIMS + 0.2 && amRand(x, y) ? hi + ALTAR.jesod + h - SIMS : null;

/** Der Strahl zu den zwei Löchern: Unten liegt er auf dem höheren Jesod, oben beginnt er am Gefäß; dazwischen hebt es ihn mit */
const HUB = hi + ALTAR.jesod - (SIMS + hi + 0.7 - 16);
export const hub = (ort, x, y, h) =>
  ort.platz === GUSSPLATZ && h > SIMS && hypot(x - 133.24, y - 92.1) < 1.8 ? HUB * max(0, min(1, 1 - (h - SIMS - 0.2) / 0.75)) : 0; // prettier-ignore

const Z = {
  rest: { d: [-149, -76.5, hi + 0.7 - 16], weit: 4.5, platz: GUSSPLATZ, blick: [133.24, 92.1, SIMS], hier: ECKE },
  boden: { d: ALTARHOF, hier: ECKE },
  tisch: { d: ALTARHOF, hier: ZEDER },
  oben: { d: [-149, -76.5, OBEN], hier: HERD },
  sowew: { d: [-149, -76.5, OBEN], hier: RAND },
  ringe: { d: [-149, -75, hi - 16], hier: RINGE },
  rauchaltar: { d: [INNEN.rauchaltar.x - 78, INNEN.rauchaltar.y - 67.5, hu - 22], weit: 9, hier: INNERES },
  menora: { d: [INNEN.menora.x - 76, INNEN.menora.y - 75, hu - 22], weit: 9, hier: INNERES },
  brottisch: { d: [INNEN.tisch.x - 76, INNEN.tisch.y - 60, hu - 22 + INNEN.tisch.hoch - 1.5], weit: 9, hier: INNERES },
  ulammarmor: { d: [-159, -66, hu - 22], weit: 7, hier: ULAM },
  ulamgold: { d: [-159, -68, hu - 22], weit: 7, hier: ULAM },
  wasser: {
    d: [nachHaus(VERSATZ.weg.x, 0)[0], nachHaus(0, VERSATZ.weg.y)[1], VERSATZ.weg.h - GIPFEL],
    fern: true,
    weit: 70,
    hier: WASSER,
  },
  /** Das Gerstenfeld; es liegt auf dem Gelände, darum wird hier nur die Höhe über dem Boden mitgenommen */
  feld: {
    d: [nachHaus(OMERFELD.x - FELD.x0, 0)[0], nachHaus(0, OMERFELD.y - FELD.saat[0])[1], 0],
    flur: true,
    fern: true,
    weit: 190,
    hier: ['vers', '»Und sein Ertrag dient denen zum Brot, die an der Stadt arbeiten«: das Land neben der Stadt. Den Omer bringt man möglichst aus der Nähe.', 'Jecheskel 48:18; Menachot 10:2'], // prettier-ignore
  },
  leuchter: { d: [115 - LEUCHTER[0][0], -22.5 - LEUCHTER[0][1], ha - 6], weit: 60, hier: HOFAUSSEN },
  osttor: { nach: [77.5, 0], weit: 45, hier: OSTTOR },
  duchan: { d: [-142, -76.5, hi + 2.5 - 16], weit: 30, hier: LEVIIM },
};
/** Was nicht im Hof um den Altar liegt: dienst/schritt oder dienst/* → Ort; nach = wo man dort steht */
const EIGEN = {
  'beit-haschoewa/leuchter-licht': { ...Z.leuchter, blick: [246, 41, 52.6] },
  'tamid-nachmittag/lamm': {
    zug: [
      [0, -70],
      [0, -40],
      [-1, -36],
    ],
    hier: TIERE,
  },
  'tamid-nachmittag/traenken': { nach: [0, -71], hier: TIERE },
  '*/los-ketoret': { nach: [-25, 38], weit: 14, hier: LOSE },
  '*/erstes-los': { nach: [-25, 38], weit: 14, hier: LOSE },
  '*/nicht-noch-einmal': { nach: [-25, 38], weit: 14, hier: LOSE },
  'tamid/los': { nach: [-25, 38], weit: 14, hier: LOSE },
  'tamid/schma': { nach: [-25, 34], weit: 12, hier: SCHMA },
  'tamid/barkai': { nach: [HOF.aussen + 3, -60], boden: mauerkrone, fern: true, weit: 14, hier: HOEHE },
  'tamid/lamm': {
    zug: [
      [0, -70],
      [0, -40],
      [-1, -36],
    ],
    hier: TIERE,
  },
  'tag-saenger/lehrjahre': { nach: [-16, -35], weit: 8, hier: SAENGER },
  'tag-maamad/maamad-tor': { nach: [0, -82], dreh: 1, weit: 12, hier: VOLKSTOR },
  'tag-maamad/*': { d: [-139.5, -76.5, hi - 13.5], weit: 11, hier: PLATZ },
  'mussaf-schabbat/segen-mischmar': { nach: [-25, 38], weit: 14, hier: LOSE },
  'segen/ruf': {
    zug: [
      [-22, 38],
      [-21, 24],
      [-29, 3],
      [-33, 0],
    ],
    weit: 14,
    hier: LOSE,
  },
  'saenger/ruf': {
    zug: [
      [-16, -36],
      [-17.5, -28],
      [-17.5, -20.5],
      [24, -21],
    ],
    weit: 8,
    hier: SAENGER,
  },
  'omer-schnitt/*': Z.feld,
  'schofar-rosch-haschana/*': Z.osttor,
  'chazozrot/tore': { nach: [39, -3], weit: 9, hier: ['vers', '»Am Tag des Schabbat soll es geöffnet werden.« An Werktagen bleibt das innere Osttor zu; geblasen wird trotzdem, wenn man die Tore öffnet.', 'Jecheskel 46:1; Sukka 5:5'] }, // prettier-ignore
  'isch-iti/geleit': { nach: [-2, -49], dreh: 1, weit: 16, hier: NORDTOR },
  'isch-iti/speise-wasser': { nach: [-3, -200], dreh: 1, weit: 30, boden: 0, hier: NORDTOR },
  'segan-jom-kippur/segan-kalpi': { nach: [23, -23], weit: 12, hier: RINGE },
  'segan-jom-kippur/segan-ruft': { nach: [23, -23], weit: 12, hier: RINGE },
  'segan-jom-kippur/segan-rolle': { nach: [112, -1], weit: 30, blick: [226, 67.5, 8.8], hier: HOFAUSSEN },
  'beit-haschoewa/*': Z.leuchter,
  'nisuch-hamajim/wasser-fass': { nach: [14, 47], weit: 7, hier: SUEDTOR },
  'goldenes-fass/fass-kammer': { nach: [16, 47.6], weit: 9, hier: SUEDTOR },
  'goldenes-fass/*': Z.wasser,
  'bikkurim/zug': Z.wasser,
  'bikkurim/auf-schulter': {
    zug: [
      [-2, 133],
      [-1, 100],
      [-1, 60],
    ],
    weit: 22,
    hier: VOLKSTOR,
  },
  'ketoret-herstellen/*': { d: [-95, -86, hi - 16], weit: 16, hier: KUECHE },
  'pessach-reihe/fettteile': { d: [7.2 - 151, -44.8 - 24, hi - 16], weit: 6, hier: HAKEN },
  'pessach-reihe/spuelen': { nach: [-19, -22], weit: 7, hier: RINGE },
  // Der Jesod ist hier höher als dort: Der Strahl beginnt an der Schale und fällt auf ihn
  'pessach-reihe/jesod': {
    d: ALTARHOF,
    hier: RINGE,
    weit: 16,
    ueberall: true,
    strahl: [hi + ALTAR.jesod + 0.02, hi + 2.72],
  },
  'pessach-reihe/*': { d: ALTARHOF, hier: RINGE, weit: 16, ueberall: true },
  'pessach-jisrael/gruppe': { nach: [-28, -31], weit: 14, hier: RINGE },
  'pessach-jisrael/schechita': { nach: [-3.3, -38], weit: 9, hier: RINGE },
  'pessach-jisrael/heim': { nach: [-28, -31], weit: 9, hier: VOLKSTOR },
  'lechem-hapanim/chilluk': { nach: [-27, -32], weit: 9, hier: HAKEN },
  'segen/zurueck': { nach: [26, -24], weit: 8, hier: LEVIIM },
  'helfer-jom-kippur/an-der-stange': { nach: [9, -24], weit: 12, hier: NORDTOR },
  '*/reihe': { nach: [-18, -24], weit: 12, hier: HAKEN },
  'segen/stufen': { d: [-157.6, -64, hu - 22], hier: STUFEN },
};
/**
 * Wohin man hier besser sieht als im Zweiten Tempel, in den Maßen des Tageslaufs: Der Altar steht dichter bei allem. Die Trompeten
 * wenden sich den Singenden auf dem Duchan zu; wer dem Kohen Gadol etwas gereicht hat, sieht ihm nach, wie er hineingeht.
 */
const ZUM_DUCHAN = { blick: [180.7, 52, 21.4] },
  HINEIN = { dann: { ab: 2.6, schau: [108, 75, 27] } },
  // Die Brüder mit den Leiern, und über ihnen das Feuer auf dem Altar, wo der Wein gegossen wird
  ZUM_ALTAR = { w: 3.93 };
const BLICK = {
  'chazozrot/perek': ZUM_DUCHAN,
  'chazozrot/dritter-perek': ZUM_DUCHAN,
  'chazozrot/mussaf-perek': ZUM_DUCHAN,
  ...Object.fromEntries(['stimme', 'zwoelf', 'einsatz', 'psalm', 'perek', 'schluss'].map((id) => [`saenger/${id}`, ZUM_ALTAR])), // prettier-ignore
  'tamid/schma': { w: 5.98 }, // zu den Stufen des Ulam
  'helfer-jom-kippur/kaf-reichen': HINEIN,
  'helfer-jom-kippur/blut-geben': HINEIN,
};
const ortVon = (dienst, s, p) => {
  const ort = platzFuer(dienst, s, p),
    blick = BLICK[`${dienst}/${s.id}`];
  return blick ? { ...ort, ...blick } : ort;
};
/** An welchem Ort ein Schritt geschieht, wenn man im Tageslauf bei p = [x, y, Höhe] steht */
function platzFuer(dienst, s, p) {
  const [x, y, z] = p,
    eigen = EIGEN[`${dienst}/${s.id}`] ?? EIGEN[`*/${s.id}`] ?? EIGEN[`${dienst}/*`];
  if (eigen && !(eigen.ueberall && z > 17)) {
    if (!eigen.nach && !eigen.zug) return eigen;
    const [a, b] = eigen.nach ?? eigen.zug[0];
    return {
      ...eigen,
      d: [a - x, b - y, (typeof eigen.boden === 'function' ? eigen.boden() : (eigen.boden ?? hoeheBei(a, b))) - z],
      um: [x, y],
    };
  }
  if (x < 91) {
    const [sx, sy] = s.schau ?? p;
    return sy > 72 ? Z.menora : s.schau && sx < 77 && sy < 62 ? Z.brottisch : Z.rauchaltar;
  }
  if (x < 105) return y < 67.5 ? Z.ulammarmor : Z.ulamgold;
  if (x < 126 && y > 50) {
    // Die Stufen sind hier anders geteilt: Der Boden unter den Füßen gilt
    const [a, b] = [x - 157.6, y - (y > 78 ? 76 : 64)];
    return { d: [a - x, b - y, hoeheBei(a, b) - z], weit: 12, hier: STUFEN };
  }
  // Die Haken: dort acht in einer Reihe (Middot 3:5), hier vier und vier (40:43)
  if (y < 20 && x < 172) return { d: [(x < 150 ? -4 - 137 : 4 - 163), -41.7, hi - 16], weit: 7.5, hier: HAKEN }; // prettier-ignore
  // Auf dem Boden enthäutet man neben den Haken, wo Platz ist
  if (y > 41 && y < 52 && s.id === 'hafschata') return { d: [-20 - x, -30 - y, hi - 16], weit: 11, hier: HAKEN };
  if (y < 52 && x < 170) return x > 160 && s.id !== 'schechita' ? { d: ALTARHOF, hier: RINGE } : Z.ringe;
  if (x > 171 && y < 66 && z < 18) return { ...Z.duchan, d: [-142, -76.5, hi + 2.5 - z] };
  if (z > 24) return Z.oben;
  if (z > 21 && y < 92) return Z.sowew;
  if (x < 140 && y > 104 && y < 120) return Z.tisch;
  if (z < 17 && s.schau && s.schau[2] < 18 && amRand(s.schau[0], s.schau[1])) return Z.rest;
  return { ...Z.boden, ...(z < 15.9 && { d: [-149, -76.5, hi - z] }) };
}
/** Ein Punkt aus dem Tageslauf an seinem Ort auf dem Blatt des Hauses */
export function rueck(ort, x, y, h) {
  const [dx, dy, dz] = ort.d;
  if (ort.flur) return [x + dx, y + dy, h - talboden(x, y) + grundBei(x + dx, y + dy)];
  if (!ort.dreh) return [x + dx, y + dy, h + dz];
  const [ux, uy] = ort.um,
    w = (-ort.dreh * PI) / 2,
    [a, b] = [x - ux, y - uy];
  return [ux + dx + a * cos(w) - b * sin(w), uy + dy + a * sin(w) + b * cos(w), h + dz];
}
/** Wohin man sieht: wie rueck(), nur dass auch hier oben auf dem Jesod liegt, was dort darauf liegt */
export function blickpunkt(ort, x, y, h) {
  const p = rueck(ort, x, y, h);
  return [p[0], p[1], (!ort.fern && aufJesod(x, y, h)) || p[2]];
}
/** Der Strahl aus der Pessachschale: wie weit ein Punkt von ihm auf dem Weg von unten nach oben ist; sonst null */
export const imStrahl = (ich, x, y, h) =>
  abs(x - ich[0]) < 0.2 && y > 58.6 && y < 61 && h > 17.1 && h < 17.95 ? max(0, min(1, (h - 17.23) / 0.57)) : null;
/** Und zurück: was auf dem Blatt des Hauses bei (x, y, h) ist, in den Maßen des Tageslaufs */
export function rueckwaerts(ort, x, y, h) {
  const [dx, dy, dz] = ort.d;
  if (ort.flur) return [x - dx, y - dy, h - grundBei(x, y) + talboden(x - dx, y - dy)];
  if (!ort.dreh) return [x - dx, y - dy, h - dz];
  const [ux, uy] = ort.um,
    w = (ort.dreh * PI) / 2,
    [a, b] = [x - ux - dx, y - uy - dy];
  return [ux + a * cos(w) - b * sin(w), uy + a * sin(w) + b * cos(w), h - dz];
}
/** Der Ort eines Schritts, wenn der Dienende im Tageslauf bei stand ist: Auf einem eigenen Weg wandert er mit */
export function ortJetzt(s, t, stand) {
  const { zug } = s.ort;
  if (!zug || !stand) return s.ort;
  const [x, y, , d] = aufZug(zug, s.gegangen(t)),
    [a, b] = [stand.x, stand.y];
  // Die Richtung des Weges dreht sich weich um die Ecken
  const vor = aufZug(zug, s.gegangen(t) - 1.5)[3],
    nach = aufZug(zug, s.gegangen(t) + 1.5)[3],
    neu = atan2(sin(vor) + sin(d) + sin(nach), cos(vor) + cos(d) + cos(nach));
  return { ...s.ort, d: [x - a, y - b, bodenFuer(x, y) - stand.z], um: [a, b], dreh: (neu - s.richtung(t)) / (PI / 2) };
}
/** Worauf man auf dem Blatt des Hauses steht; auf dem Altar und seinem Umgang gilt die Höhe aus dem Tageslauf */
export const bodenFuer = (x, y) =>
  x >= DUCHAN.x0 && x <= DUCHAN.x1 && abs(y) >= DUCHAN.y0 && abs(y) <= DUCHAN.y1 ? hi + DUCHAN.hoch : hoeheBei(x, y);
/** Wo jemand steht, der im Tageslauf bei (x, y, h) steht: Wer dort auf dem Boden steht, steht auch hier darauf */
export function stelle(ort, x, y, h) {
  const p = rueck(ort, x, y, h);
  if (ort.fern || (p[2] > hi + 1 && versperrt(p[0], p[1], 0.2) === 'altar')) return p;
  const boden = bodenFuer(p[0], p[1]),
    ueber = h - standhoehe(x, y);
  if (boden !== null) p[2] = boden + (boden !== hi + DUCHAN.hoch && abs(ueber) > 0.05 && ueber < 60 ? ueber : 0);
  return p;
}
/** Richtungen in der Zählung der Figuren (0 = Süden, π/2 = Osten) drehen mit */
export const drehung = (ort) => ((ort.dreh ?? 0) * PI) / 2;

// ---------- Die Dienste ----------
/** Ein gewöhnlicher Sonntag: So steht ein Dienst da, wenn niemand einen Tag nennt */
const WERKTAG = '2026-09-20';
const gebaut = new Map();
/**
 * Ein Dienst mit seinen Schritten, wie ihn erzeugeDienst() (dienst.js) braucht. Wo und wann ein Schritt geschieht, rechnet er erst,
 * wenn man hinkommt: steht, w, neigung, dauer, ort, zeit.
 */
export function opferdienst(id, tag = null) {
  if (EIGENE[id]) {
    // Der Weg durch den äußeren Hof hängt davon ab, ob die Kammern oben (Raschi) oder unten (Malbim) stehen
    const name = EIGENE[id].nachLesart ? `${id} ${welcheLesart()}` : id;
    return gebaut.get(name) ?? gebaut.set(name, eigenerDienst(id)).get(name);
  }
  if (istPlan(id)) return gebaut.get(id + tag) ?? gebaut.set(id + tag, plandienst(id, tag)).get(id + tag);
  const dienst = DIENST.get(id),
    iso =
      tag ??
      OPFER.find((o) => o.id === id)?.iso ??
      (dienst.gesperrt(WERKTAG) ? naechsterTag(dienst, WERKTAG) : WERKTAG),
    fach = `${id}@${iso}@${welcheLesart()}`; // die Mauer ist nach Raschi höher als nach Malbim
  if (gebaut.has(fach)) return gebaut.get(fach);
  const liste = schedule(tagesplan(iso)),
    roh = dienst.schritteAm(iso),
    kern = erzeugeTamid({ dienste: liste, schritte: roh, standVon: (wer, t) => standVon(wer, iso, t) });
  const schritte = roh.map((s, nr) => {
    let fertig = null;
    const rechne = () => {
      if (fertig) return fertig;
      const zeit = kern.zeit(nr),
        p = zeit && standVon(s.wer, iso, zeit.halt);
      if (!p) throw new Error(`${id}/${s.id}: Platz nicht gefunden`);
      let { x, y } = p;
      const ort = ortVon(s.kennung?.includes('/') ? s.kennung.split('/')[0] : id, s, [x, y, p.z]);
      if (s.platz ?? ort.platz) [x, y] = s.platz ?? ort.platz;
      else if (s.nah) {
        const weit = hypot(s.schau[0] - x, s.schau[1] - y),
          k = max(0, weit - s.nah) / weit;
        [x, y] = [x + (s.schau[0] - x) * k, y + (s.schau[1] - y) * k];
      }
      const steht = stelle(ort, x, y, p.z),
        ziel = ort.blick ?? s.blick ?? s.schau,
        z = ziel && blickpunkt(ort, ...ziel);
      return (fertig = {
        ort,
        zeit,
        platz: [x, y, p.z],
        steht,
        dauer: zeit.ende - zeit.halt,
        w: ort.zug
          ? PI - aufZug(ort.zug, 0.5)[3]
          : (ort.w ?? (z ? atan2(z[0] - steht[0], steht[1] - z[1]) : PI - p.d - drehung(ort))),
        neigung: (ort.blick ? null : s.neige) ?? (z ? max(-TIEF, min(0.6, atan2(z[2] - steht[2] - AUGE, hypot(z[0] - steht[0], z[1] - steht[1])))) : -0.06), // prettier-ignore
      });
    };
    // Wie weit der Dienende t Sekunden nach dem Beginn gegangen ist und wohin er dabei sieht
    let schritte = null;
    const gang = (t) => {
      if (!schritte) {
        schritte = [];
        for (let i = 0, s0 = 0, alt = null; i <= rechne().dauer * 4 + 8; i++) {
          const p = standVon(s.wer, iso, rechne().zeit.halt + i / 4) ?? alt;
          if (alt) s0 += hypot(p.x - alt.x, p.y - alt.y);
          schritte.push([s0, sin(p.d), cos(p.d)]);
          alt = p;
        }
      }
      const i = max(0, min(schritte.length - 1.001, t * 4)),
        [a, b] = [schritte[floor(i)], schritte[floor(i) + 1]];
      return a.map((v, k) => v + (b[k] - v) * (i - floor(i)));
    };
    const aus = {
      nr,
      id: s.id,
      roh: s,
      gegangen: (t) => gang(t)[0],
      richtung: (t) => {
        const r = [-0.75, 0, 0.75].map((u) => gang(t + u));
        return atan2(r[0][1] + r[1][1] + r[2][1], r[0][2] + r[1][2] + r[2][2]);
      },
    };
    for (const k of ['ort', 'zeit', 'platz', 'steht', 'dauer', 'w', 'neigung'])
      Object.defineProperty(aus, k, { get: () => rechne()[k], enumerable: true });
    return aus;
  });
  /** Sekunde des Tages, in der ein Schritt beginnt */
  const stunde = (nr) => kern.zeit(nr)?.halt ?? null;
  const aus = { id, iso, dienst, liste, schritte, stunde, gibt: (nr) => kern.gibt(nr) };
  // Jeder Tag ist groß: Nur die letzten bleiben im Speicher
  if (gebaut.size > 24) gebaut.delete(gebaut.keys().next().value);
  gebaut.set(fach, aus);
  return aus;
}

/** Ein Dienst aus eigen.js. Seine Orte stehen dort; nur beim Opfer des Pilgers kommen Zeit und Ort aus dem Tageslauf */
function eigenerDienst(id) {
  const roh = EIGENE[id],
    dienst = roh.nachLesart ? { ...roh, schritte: roh.nachLesart(welcheLesart()) } : roh,
    opfer = dienst.schritte.some((s) => s.tag) ? opferdienst('altardienst') : null;
  const schritte = dienst.schritte.map((roh, nr) => {
    if (roh.tag) return ausDemTag(id, { ...roh, wer: EIGNER }, nr, opfer);
    const [ux, uy] = roh.um ?? [0, 0],
      ort = { d: [ux, uy, roh.um ? grundBei(ux, uy) : 0], weit: Infinity, fern: true, hier: roh.hier },
      dauer = dauerVon(roh),
      [a, b, dreh] = wo(roh, 0),
      steht = [ux + a, uy + b, grundBei(ux + a, uy + b) + (roh.boden ?? 0) + (roh.hoch ?? 0)],
      ziel = rueck(ort, ...roh.schau);
    return {
      nr,
      id: roh.id,
      roh,
      ort,
      eigen: true,
      zeit: { halt: 0, ende: dauer },
      platz: [a, b, steht[2] - ort.d[2]],
      steht,
      dauer,
      w: dreh === null ? atan2(ziel[0] - steht[0], steht[1] - ziel[1]) : PI - dreh,
      neigung: max(-TIEF, min(0.6, atan2(ziel[2] - steht[2] - AUGE, hypot(ziel[0] - steht[0], ziel[1] - steht[1])))),
    };
  });
  return { id, iso: opfer?.iso ?? null, dienst, liste: opfer?.liste, schritte, stunde: () => null, gibt: () => true };
}
const EIGNER = 3710; // wem im Tageslauf das Rind gehört (Schelamim; tageslauf.js, korbanJachid)
function ausDemTag(id, roh, nr, { iso, schritte }) {
  const um = schritte.find((s) => s.id === 'tenufa').zeit.halt,
    zeit = { halt: um + roh.tag[0], ende: um + roh.tag[1] },
    p = standVon(EIGNER, iso, zeit.halt),
    platz = [...(roh.platz ?? [p.x, p.y]), p.z],
    ort = { ...ortVon(id, roh, platz), hier: roh.hier },
    steht = stelle(ort, ...platz),
    z = blickpunkt(ort, ...roh.schau);
  return {
    nr,
    id: roh.id,
    roh,
    ort,
    zeit,
    platz,
    steht,
    dauer: zeit.ende - zeit.halt,
    w: atan2(z[0] - steht[0], steht[1] - z[1]),
    neigung: max(-TIEF, min(0.6, atan2(z[2] - steht[2] - AUGE, hypot(z[0] - steht[0], z[1] - steht[1])))),
  };
}

// ---------- Was um einen herum zu sehen ist ----------
/** So weit sieht man die anderen um den Altar */
export const WEIT = 62;
/**
 * Wohin rückt, was im Tageslauf bei (x, y, h) ist, wenn der Dienende bei ich = [x, y] steht? Der Ort, oder null, wenn es hier keinen Platz
 * hat. Um einen herum gilt der Ort des Schritts, weiter weg der Hof um den Altar.
 */
export function ortFuer(ort, ich, x, y, h) {
  const weit = hypot(x - ich[0], y - ich[1]);
  if (weit < (ort.weit ?? 11)) return ort;
  if (ort.fern || ort.weit > 20) return null;
  const hof = x > 127 && y > 52.6 && y < 128 && h > 13 && h < 40;
  if (hof && x > 171 && x < 177) return { ...Z.duchan, d: [-142, -76.5, hi + 2.5 - standhoehe(x, y)] };
  if (hof && x < 177) return h > 20 && innen(x, y) ? Z.oben : Z.boden;
  // Der Platz Israels liegt hier zehn Ellen weiter im Osten
  if (x >= 177 && x < 187 && h < 20) return { d: [-139.5, -76.5, hi - standhoehe(x, y)] };
  if (ort.ueberall && y > 26 && x > 127) return ort;
  return null;
}
const innen = (x, y) => abs(x - 149) < 16.5 && abs(y - 76.5) < 16.5;
