// Ein Kohen am frühen Morgen im Rechenkern: untertauchen, den Hof prüfen, losen, die Asche heben, danach die drei übrigen
// Lose (Dienstblätter: src/dienste/vier-lose.js und terumat-hadeschen.js; Joma 2:1–4; Tamid 1:1–4; Rambam, Temidin 4; 6:1).
// Das Los ist echt: Die anderen strecken ihre Finger zufällig aus, die eigene Wahl zählt mit, und wer trifft, den trifft
// es. Trifft es einen anderen, wartet man mit den Brüdern oder geht mit seinen Augen weiter.
// Reine Rechnung. Alles, was sich die Rolle merkt, steht in k.zustand.kohen. Ereignisse:
//   sagt { satz } (Schlüssel aus SAETZE) · klang { klang, x, y, z } · da { id, d } · getan { was } · gewonnen { los }
//   · angehalten { regel } · folge { id } · unten · fertig { los }
import asche from '../../dienste/terumat-hadeschen.js';
import { DIENSTE, ZAHLEN } from '../../dienste/vier-lose.js';
import { ORTE } from '../../dienste/schema.js';
import { GASIT, imNorden } from '../../mikdash/kammern.js';
import { ALTAR, ASARA, MOKED } from '../../mikdash/masse.js';
import { GEHEN, LAUFEN, SCHRITT, winkel } from '../kern.js';
import { mitZugang, zugangsregel } from '../zugang.js';

export const ICH = 'ich';
export const MEMUNE = 'memune';
/** Die übrigen Kohanim des Beit Aw; mit dem Spieler sind es zweiundzwanzig (Dienstblatt, Rolle »kohanim«). */
export const ANDERE = Array.from({ length: 21 }, (_, i) => 'k' + String(i).padStart(2, '0'));
const NORD = Math.PI,
  SUED = 0,
  WEST = -Math.PI / 2,
  OST = Math.PI / 2,
  R = ALTAR.rampe;

// ---------- Plätze ----------
/** Schlafplatz auf dem Boden im profanen Teil des Beit HaMoked (Tamid 1:1; Rosch zu Tamid 26b) */
const LAGER = [31, -21.4, SUED + 0.35],
  ABSTIEG = [24, -22.2, NORD], // vor den Stufen zum Tauchbad
  AM_FEUER = [32, -21.6, OST - 0.4];
/** Hier stehen die anderen, die schon untergetaucht sind; dazwischen bleibt der Weg zum Pförtchen frei. */
const IM_MOKED = [
  ...[-13.2, -11, -8.8].flatMap((y) => [27.5, 29.5, 37, 39, 41, 43].map((x) => [x, y])),
  [28, -6.8],
  [41, -21.6],
  [43, -21.6],
];
const PFORTE = [33.3, 5];
/** Wege der beiden Gruppen durch die Hallen (Tamid 1:3): [x, y]; tempo so, dass sie ungefähr zugleich ankommen */
export const RUNDEN = {
  ost: { weg: [PFORTE, [165, 5], [170.4, 9]], tempo: 1.7, treffen: 44.5, reihe: -1, d: SUED },
  west: {
    weg: [PFORTE, [6, 7], [6, 127], [9, 130], [166, 130], [170.4, 126]],
    tempo: 4.6,
    treffen: 48.7,
    reihe: 1,
    d: NORD,
  },
};
/** Platz j einer Gruppe dort, wo die Chawitin bereitet werden */
export const trifft = (gruppe, j) => {
  const { treffen, reihe, d } = RUNDEN[gruppe];
  return [170.4 - (j % 2) * 1.8, treffen + reihe * Math.floor(j / 2) * 1.7, d];
};
/** Um den Kijor; Ben Katin gab ihm zwölf Hähne, damit alle zugleich waschen können (Joma 3:10; 25b) */
const AM_KIJOR = Array.from({ length: 10 }, (_, i) => {
  const a = -2.6 + i * 0.36; // im Osten bleibt Platz für den Spieler
  return [121 + Math.sin(a) * 4.6, 104 + Math.cos(a) * 4.6];
});
/** Die Lischkat HaGasit in der gewählten Lage: Mitte des Kreises, Weg hinein, Raum */
export function gasit(kammern = 'mischna') {
  const nord = imNorden('gasit', kammern),
    y = (t) => (nord ? -t : ASARA.y1 + t);
  return {
    mitte: [GASIT.los[0], y(GASIT.los[1])],
    tuer: [
      [170.4, nord ? 10 : 124.5],
      [170, y(-1.2)],
      [170, y(4.6)],
    ],
    raum: { x0: 157, x1: 183, y0: nord ? -18 : ASARA.y1 + 3, y1: nord ? -3 : ASARA.y1 + 18 },
    /** Hier stehen die Fackeln, solange gelost wird: Zum Kijor nimmt niemand Licht mit (Tamid 1:4). */
    fackeln: [
      [169.2, y(13)],
      [181.4, y(4)],
    ],
    /** Wer beim dritten Los nicht mitlost, steht im anderen Teil des Raums; der Spieler vorn am Rand. */
    rand: [169.2, y(GASIT.los[1])],
    abseits: Array.from({ length: 13 }, (_, i) =>
      i < 5 ? [167.6, y(6.45 + i * 1.6)] : [166, y(4.6 + (i - 5) * 1.45)],
    ),
  };
}
/** Platz i von n im Kreis, mit Blick zur Mitte */
export function imKreis(i, n, [mx, my]) {
  const a = (i / n) * 2 * Math.PI,
    r = Math.max(3.4, (n * 1.55) / (2 * Math.PI));
  return [mx + Math.cos(a) * r, my + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a))];
}

// ---------- Der Gang des Kohen, der die Asche hebt (Tamid 1:4) ----------
/** Wer auf den Altar steigt, geht rechts hinauf und links hinab (Sewachim 6:3); rechts ist beim Hinaufgehen der Osten. */
const RECHTS = R.x1 - 3,
  LINKS = R.x0 + 3.4;
/** Stationen; ueber = Punkte auf dem Weg dorthin, tut = Schritte des Dienstblatts, die dort geschehen */
export const GANG = [
  { id: 'kijor', ort: [ORTE.kijor.x, ORTE.kijor.y, WEST], tut: ['rad', 'heiligen'] },
  { id: 'schaufel', ort: [ORTE['rampe-west'].x, ORTE['rampe-west'].y, NORD], tut: ['schaufel-nehmen'] },
  {
    id: 'oben',
    ort: [ORTE['altar-oben'].x, ORTE['altar-oben'].y, OST + 0.5],
    ueber: [
      [RECHTS, R.y1 + 2.5],
      [RECHTS, 96],
    ],
    tut: ['raeumen', 'asche-heben'],
  },
  {
    id: 'fuss',
    ort: [ORTE['rampe-fuss'].x, ORTE['rampe-fuss'].y, NORD],
    ueber: [
      [LINKS, 92],
      [LINKS, R.y1 - 1],
    ],
    tut: [],
  },
  { id: 'ost', ort: [R.x1 + 2.4, ORTE['rampe-ost'].y, WEST], ueber: [[R.x1 + 2.6, R.y1 + 2]], tut: ['ablegen'] },
  {
    id: 'zurueck',
    ort: [ORTE['rampe-west'].x, ORTE['rampe-west'].y, NORD],
    ueber: [[R.x1 + 2.6, R.y1 + 2]],
    tut: ['schaufel-zurueck'],
  },
];
const FUSS = GANG.findIndex((s) => s.id === 'fuss');
/** Wo die Kohlen liegen: östlich der Rampe, drei Tefachim (eine halbe Elle) von ihr entfernt */
export const HAUFEN = [R.x1 + 1, ORTE['rampe-ost'].y];

/**
 * Das Haus, in dem dieser Morgen spielt. Ohne Angabe der Zweite Tempel; der dritte bringt seine eigenen Plätze mit
 * (kuenftig/wachorte.js). Plätze sind [x, y, Blickrichtung].
 *   lager, abstieg, amFeuer der eigene Schlafplatz, vor dem Tauchbad, danach · schlafraum die Plätze der anderen 21
 *   tuer    vor der Tür klopft der Memune, hier tritt er ein · tafel die Marmorplatte mit den Schlüsseln
 *   runden, trifft die Wege der beiden Gruppen und wo sie sich finden
 *   raum    (kammern) => wo gelost wird, wie gasit() · gang, haufen der Weg des Kohen, der die Asche hebt
 *   amKijor wo die anderen sich waschen; sued = sie kommen von Süden · sprung wohin das Vorausspringen führt
 *   takt    Sekunden zwischen zweien, die aus der Kammer gehen
 *   stufe   Stufe der Heiligkeit eines Ortes (zugang.js); ohne Angabe die des Zweiten Tempels
 */
export const ZWEITER = {
  lager: LAGER,
  abstieg: ABSTIEG,
  amFeuer: AM_FEUER,
  schlafraum: IM_MOKED,
  blickt: [34, -17],
  tuer: { klopft: [MOKED.tor.x, MOKED.y0 - 0.5], innen: [MOKED.tor.x, MOKED.y0 + 3.4, SUED] },
  tafel: [MOKED.tafel[0] + 1.5, MOKED.tafel[1], WEST],
  runden: RUNDEN,
  trifft,
  raum: gasit,
  gang: GANG,
  haufen: HAUFEN,
  kijor: [121, 104],
  amKijor: AM_KIJOR,
  sued: (raum) => raum.mitte[1] > ASARA.mitte,
  takt: 1.1,
  sprung: {
    kijor: [133.3, 113, NORD], // er ist gleich am Kijor
    oben: [LINKS, 104, SUED], // er kommt schon herab
    ost: [RUNDEN.ost.weg.at(-1)[0], 26, SUED],
    west: [RUNDEN.west.weg.at(-1)[0], 70, NORD],
  },
};
const BLATT = new Map(asche.ablauf.map((s) => [s.id, s]));
const CLIP = { raeumen: 'Stoke', 'asche-heben': 'Stoke' };

const DA = 1.7, // so nah gilt ein Ort als erreicht
  VORAUS = 22,
  WEIT = 60, // ab hier lohnt es sich, vorauszugehen,
  EBEN = new Set(['pruefen', 'gasit', 'kijor']), // und nur auf ebenen Wegen
  // Sekunden (Dienstblätter, dauerAnnahme)
  RUF = 6,
  SCHLUESSEL = 6,
  WAHL = 25, // dann geht man mit der östlichen Gruppe
  MIZNEFFET = 6.5,
  SAMMELN = 20, // länger wartet man nicht auf Nachzügler
  REDET = 5,
  RING = new Set(['kreis', 'mizneffet', 'zahl', 'finger', 'zeigen', 'zaehlen', 'gewonnen', 'aufruf']);
const rund = (v) => Math.round(v * 4096) / 4096;
const weit = (a, [x, y]) => Math.sqrt((a.x - x) * (a.x - x) + (a.y - y) * (a.y - y));

// ---------- Das Los ----------
/** Alle Finger der Reihe nach, beginnend bei dem, dessen Mizneffet abgehoben wurde: für jeden Finger, wem er gehört */
export function fingerreihe(z) {
  const n = z.ring.length;
  return Array.from({ length: n }, (_, i) => z.ring[(z.beginn + i) % n]).flatMap((id) => Array(z.finger[id]).fill(id));
}
/** Wen der Finger mit dieser Nummer trifft; nach dem letzten fängt man wieder vorn an. */
export function beiWem(z, nummer) {
  const reihe = fingerreihe(z);
  return reihe[(nummer - 1) % reihe.length];
}

/**
 * @param o.los mit welchem der vier Lose man beginnt; beim ersten schon in der Nacht davor, im Beit HaMoked
 * @param o.kammern nach welcher Meinung die Kammern der Asara liegen
 * @param o.fackeln in der Nacht des Schabbat und an Jom Kippur trägt niemand eine (Rambam, Beit HaBechira 8:12)
 * @param o.jomKippur Dann gibt es nur das erste Los; alles Weitere tut der Kohen Gadol.
 * @param o.haus Plätze des Hauses, siehe ZWEITER
 * @returns für erzeugeKern(); gelaende(g) = dasselbe Gelände mit den Grenzen, die für diesen Kohen gelten
 */
export function erzeugeKohen({ los = 1, kammern = 'mischna', fackeln = true, jomKippur = false, haus = ZWEITER } = {}) {
  const {
      lager: LAGER,
      schlafraum: IM_MOKED,
      runden: RUNDEN,
      trifft,
      gang: GANG,
      amKijor: AM_KIJOR,
      kijor,
      tuer,
    } = haus,
    raum = haus.raum(kammern),
    hinaus = raum.hinaus ?? [...raum.tuer].reverse(), // der Weg vom Kreis zum Kijor
    mensch = { herkunft: 'kohen', anlass: 'dienst', getaucht: los > 1, geheiligt: los > 1 },
    menschen = { [ICH]: mensch },
    grenze = zugangsregel(menschen, kammern, haus.stufe);
  let sperre = null; // { x0, x1, y0, y1 }: weiter geht man gerade nicht; jedes Mal neu aus dem Zustand berechnet

  const figuren = [
    { id: ICH, art: 'spieler', steuert: 'spieler', rolle: 'priest', x: LAGER[0], y: LAGER[1], d: LAGER[2] },
    ...ANDERE.map((id, i) => ({
      id,
      rolle: 'priest',
      x: IM_MOKED[i][0],
      y: IM_MOKED[i][1],
      d: Math.atan2(haus.blickt[0] - IM_MOKED[i][0], haus.blickt[1] - IM_MOKED[i][1]),
    })),
  ];

  const seit = (k) => (k.zustand.nr - k.zustand.kohen.ab) * SCHRITT;
  const phase = (k, was) => Object.assign(k.zustand.kohen, { phase: was, ab: k.zustand.nr });
  const sagt = (k, wer, satz) => k.melde('sagt', wer, { satz });
  const klang = (k, art, [x, y]) => k.melde('klang', null, { klang: art, x, y, z: rund(k.gelaende.boden(x, y) + 2) });
  const schau = (k, id, [x, y]) => {
    const f = k.zustand.figuren[id];
    k.jetzt({ art: 'schau', wer: id, d: Math.atan2(x - f.x, y - f.y) });
  };
  const ort = (f) => [f.x, f.y];
  /** Stellt jemanden ohne Weg an einen Platz */
  function setze(k, id, [px, py, d]) {
    const f = k.zustand.figuren[id],
      [x, y] = k.gelaende.frei?.(px, py) ?? [px, py];
    delete k.zustand.kohen.wege[id];
    Object.assign(f, { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), vx: 0, vy: 0, auftrag: null });
    if (d !== undefined) f.d = rund(winkel(d));
    delete f.blick;
  }

  function lege(k, zustand) {
    zustand.kohen = {
      los,
      phase: 'liegt',
      ab: zustand.nr,
      ziel: null, // wohin man gerade geht: { id, ort, ueber, tempo }
      folgt: false, // geht von selbst
      wege: {}, // Wege der anderen: Kennung → { ab, punkte: [[x, y, tempo]…], d }
      getaucht: los > 1,
      geheiligt: los > 1,
      gruppe: null, // 'ost' oder 'west'
      halt: null, // { regel, bis }
      ring: [], // Kennungen in der Reihe des Kreises
      beginn: 0, // bei wem das Zählen beginnt
      zahl: 0,
      finger: {},
      abgestellt: false, // die Fackeln stehen in der Gasit
      gezaehlt: 0,
      naechster: 0, // Schritt, in dem weitergezählt wird
      gewinner: null,
      dienst: -1, // zweites Los: welcher der dreizehn Dienste einem zufällt
      neu: null, // drittes Los: hat man das Ketoret noch nie dargebracht?
      getauscht: false, // sieht mit den Augen dessen, der gewonnen hat
      gang: null, // { wer, nr, i }: der Weg zur Asche
      glut: false, // die Schaufel ist gefüllt
      haufen: false, // die Kohlen liegen neben der Rampe
      irrtum: 0,
      getan: [],
    };
    if (los > 1) beginneLos(k, los);
    else {
      zustand.figuren[ICH].haltung = { steht: 'Sleep' };
      k.jetzt({ art: 'tue', wer: ICH, was: 'liegen', clip: 'Sleep' });
    }
  }

  // ---------- Wohin man selbst geht ----------
  function geheNach(k, id, ziel, { ueber = [], tempo = GEHEN, folgt = false } = {}) {
    Object.assign(k.zustand.kohen, { ziel: { id, ort: ziel, ueber: ueber.map((p) => [...p]), tempo }, folgt });
    phase(k, 'geht');
  }
  function unterwegs(k, z, f) {
    const { ort: ziel, ueber, tempo, id } = z.ziel;
    // Wer selbst geht, muss die Zwischenpunkte nicht treffen.
    const alle = [...ueber, ziel];
    for (let i = alle.length - 1; i > 0; i--)
      if (weit(f, alle[i]) < (i === alle.length - 1 ? 9 : 5)) {
        z.ziel.ueber = ueber.slice(i);
        break;
      }
    if (z.ziel.ueber.length && weit(f, z.ziel.ueber[0]) < 2.5) z.ziel.ueber = z.ziel.ueber.slice(1);
    if (weit(f, ziel) < DA && Math.abs(f.z - k.gelaende.boden(ziel[0], ziel[1])) < 1.5) {
      if (f.auftrag) k.jetzt({ art: 'halt', wer: ICH });
      k.jetzt({ art: 'schau', wer: ICH, d: ziel[2] });
      z.folgt = false;
      phase(k, 'da');
      k.melde('da', ICH, { id, d: ziel[2] });
      return;
    }
    if (f.auftrag?.art === 'gehe') z.folgt = false; // wer selbst geht, führt wieder selbst
    if (!z.folgt || f.tut) return;
    const naechster = (z.ziel.ueber[0] ?? ziel).slice(0, 2).map(rund);
    if (f.auftrag?.art === 'geheZu' && f.auftrag.ziel[0] === naechster[0] && f.auftrag.ziel[1] === naechster[1]) return;
    k.jetzt({ art: 'geheZu', wer: ICH, ziel: naechster, tempo });
  }

  // ---------- Die anderen ----------
  const schicke = (k, id, punkte, { nach = 0, d } = {}) =>
    (k.zustand.kohen.wege[id] = {
      ab: k.zustand.nr + Math.round(nach / SCHRITT),
      punkte,
      ...(d !== undefined && { d }),
    });
  function fuehreAndere(k, z) {
    for (const id of Object.keys(z.wege).sort()) {
      const w = z.wege[id],
        f = k.zustand.figuren[id];
      if (k.zustand.nr < w.ab || f.tut) continue;
      if (w.los && (!f.auftrag || (w.punkte.length > 1 && weit(f, w.punkte[0]) < 2.4))) {
        w.punkte = w.punkte.slice(1);
        w.los = false;
      }
      if (!w.punkte.length) {
        delete z.wege[id];
        if (w.d !== undefined) k.jetzt({ art: 'schau', wer: id, d: w.d });
        continue;
      }
      if (w.los) continue;
      const [x, y, tempo = GEHEN] = w.punkte[0];
      k.jetzt({ art: 'geheZu', wer: id, ziel: [x, y], tempo });
      w.los = true;
    }
  }
  const alleDa = (z) => !ANDERE.some((id) => z.wege[id]) && !z.wege[MEMUNE];
  /** Wer in dieser Gruppe geht, vorn zuerst; der Letzte gleicht aus, wohin der Spieler geht. */
  function gruppe(z, welche) {
    const l = welche === 'ost' ? ANDERE.slice(0, 10) : ANDERE.slice(10, 20);
    if (z.gruppe !== welche) l.push(ANDERE[20]);
    return l;
  }
  function brichAuf(k, z) {
    for (const welche of ['ost', 'west']) {
      const { weg, tempo, d } = RUNDEN[welche],
        mit = [...(welche === 'ost' ? [MEMUNE] : []), ...gruppe(z, welche)];
      mit.forEach((id, i) => {
        // Der Platz 0 vorn gehört dem Spieler, wenn er mitgeht.
        const p = trifft(welche, i + (z.gruppe === welche ? 1 : 0));
        const punkte = [...weg.map(([x, y], j) => [x + (i % 2 && j ? 1.2 : 0), y, j ? tempo : GEHEN]), [p[0], p[1], tempo]]; // prettier-ignore
        schicke(k, id, punkte, { nach: 0.4 + i * haus.takt + (welche === 'west' ? haus.takt / 2 : 0), d });
      });
    }
    const { weg, tempo } = RUNDEN[z.gruppe];
    geheNach(k, 'pruefen', trifft(z.gruppe, 0), { ueber: weg, tempo: tempo + 0.2 });
  }
  function stelleTreffen(k, z) {
    for (const welche of ['ost', 'west'])
      [...(welche === 'ost' ? [MEMUNE] : []), ...gruppe(z, welche)].forEach((id, i) =>
        setze(k, id, trifft(welche, i + (z.gruppe === welche ? 1 : 0))),
      );
  }
  function zumLos(k, z) {
    z.ring = [ICH, ...ANDERE];
    const n = z.ring.length;
    // Wer dem Eingang am nächsten steht, geht zuerst; im Kreis nehmen sie die hinteren Plätze zuerst.
    const nah = [...ANDERE].sort((a, b) => weit(k.zustand.figuren[a], raum.tuer[0]) - weit(k.zustand.figuren[b], raum.tuer[0])); // prettier-ignore
    const plaetze = Array.from({ length: n - 1 }, (_, i) => i + 1).sort(
      (a, b) => weit(p2(imKreis(b, n, raum.mitte)), raum.tuer[2]) - weit(p2(imKreis(a, n, raum.mitte)), raum.tuer[2]),
    );
    nah.forEach((id, i) => {
      z.ring[plaetze[i]] = id;
      const [x, y, d] = imKreis(plaetze[i], n, raum.mitte);
      schicke(k, id, [...raum.tuer, [x, y]].map((p) => [...p, 3.4]), { nach: 1 + i * 0.5, d }); // prettier-ignore
    });
    schicke(k, MEMUNE, [...raum.tuer, raum.mitte], { nach: 0.5, d: OST });
    geheNach(k, 'gasit', imKreis(0, n, raum.mitte), { ueber: raum.tuer, tempo: 3.2 });
  }
  const p2 = ([x, y]) => ({ x, y });
  function stelleKreis(k, z) {
    z.ring.forEach((id, i) => setze(k, id, imKreis(i, z.ring.length, raum.mitte)));
    setze(k, MEMUNE, [...raum.mitte, OST]);
  }

  // ---------- Die Lose ----------
  function beginneLos(k, nr) {
    const z = k.zustand.kohen,
      f = k.zustand.figuren;
    if (!f[MEMUNE]) k.jetzt({ art: 'dazu', figur: { id: MEMUNE, rolle: 'priest', x: raum.mitte[0], y: raum.mitte[1] } }); // prettier-ignore
    for (const id of [ICH, MEMUNE, ...ANDERE]) {
      if (f[id].tut) f[id].tut = null;
      delete f[id].haltung;
      delete f[id].prop;
    }
    Object.assign(z, { los: nr, ziel: null, folgt: false, gewinner: null, dienst: -1, finger: {}, gang: null, halt: null }); // prettier-ignore
    Object.assign(z, {
      getaucht: true,
      geheiligt: true,
      abgestellt: false,
      neu: null,
      getauscht: false,
      glut: false,
      gezaehlt: 0,
    });
    z.ring = [ICH, ...ANDERE];
    stelleKreis(k, z);
    phase(k, 'aufruf');
    if (nr === 3) sagt(k, MEMUNE, 'neue');
    if (nr === 4) sagt(k, MEMUNE, 'alle');
  }
  /** Drittes Los: Nur wer noch nie Ketoret dargebracht hat, tritt in den Kreis; neun sind es hier (Annahme). */
  function sammleNeue(k, z) {
    const neue = z.neu ? [ICH, ...ANDERE.slice(0, 8)] : ANDERE.slice(0, 9),
      rest = [ICH, ...ANDERE].filter((id) => !neue.includes(id));
    z.ring = neue;
    neue.forEach((id, i) => setze(k, id, imKreis(i, neue.length, raum.mitte)));
    rest.forEach((id, i) => {
      const [x, y] = id === ICH ? raum.rand : raum.abseits[i];
      setze(k, id, [x, y, Math.atan2(raum.mitte[0] - x, raum.mitte[1] - y)]);
    });
    phase(k, 'kreis');
  }
  const dabei = (z) => z.ring.includes(ICH);
  function hebeMizneffet(k, z) {
    z.beginn = Math.floor(k.zufall() * z.ring.length);
    phase(k, 'mizneffet');
    for (const id of ANDERE)
      if (k.zustand.figuren[id].prop === 'fackel') {
        delete k.zustand.figuren[id].prop;
        z.abgestellt = true;
      }
    const f = k.zustand.figuren[z.ring[z.beginn]],
      [mx, my] = raum.mitte,
      l = weit(f, raum.mitte);
    schicke(k, MEMUNE, [[f.x - ((f.x - mx) / l) * 1.5, f.y - ((f.y - my) / l) * 1.5, 2.6]], { d: Math.atan2(f.x - mx, f.y - my) }); // prettier-ignore
  }
  function einige(k, z, zahl) {
    z.zahl = zahl;
    phase(k, 'finger');
    sagt(k, MEMUNE, 'finger');
  }
  function strecke(k, z, eigene) {
    z.finger = {};
    for (const id of z.ring) z.finger[id] = id === ICH ? eigene : k.zufall() < 0.5 ? 1 : 2;
    for (const id of z.ring) k.jetzt({ art: 'tue', wer: id, was: 'finger', clip: 'Point' });
    z.gezaehlt = 0;
    phase(k, 'zeigen');
  }
  function entscheide(k, z) {
    z.gezaehlt = z.zahl;
    z.gewinner = beiWem(z, z.zahl);
    const n = z.ring.length;
    if (z.los === 2) {
      const platz = (z.ring.indexOf(ICH) - z.ring.indexOf(z.gewinner) + n) % n;
      z.dienst = platz < DIENSTE.length ? platz : -1;
    }
    for (const id of z.ring) if (k.zustand.figuren[id].tut) k.jetzt({ art: 'lass', wer: id });
    if (z.gewinner !== ICH) k.jetzt({ art: 'tue', wer: z.gewinner, was: 'gruessen', dauer: 2.8, clip: 'Greet' });
    schau(k, MEMUNE, ort(k.zustand.figuren[z.gewinner]));
    phase(k, 'gewonnen');
    k.melde('gewonnen', z.gewinner, { los: z.los });
  }

  // ---------- Die Asche ----------
  /** Der Kreis macht auf der Seite der Tür Platz: Wer dort steht, tritt nach innen zur Seite. @returns Weg bis vor die Tür */
  function oeffneKreis(k, z) {
    const [mx, my] = raum.mitte,
      [offen, vor] = hinaus,
      innen = [mx + (offen[0] - mx) * 0.45, my + (offen[1] - my) * 0.45],
      zurTuer = Math.atan2(offen[1] - my, offen[0] - mx);
    for (const id of ANDERE) {
      const f = k.zustand.figuren[id],
        ab = winkel(Math.atan2(f.y - my, f.x - mx) - zurTuer);
      if (id === z.gewinner || Math.abs(ab) > 0.36) continue;
      const a = zurTuer + (ab < 0 ? -0.56 : 0.56),
        [x, y] = [mx + Math.cos(a) * 3.8, my + Math.sin(a) * 3.8];
      schicke(k, id, [[x, y, 1.8]], { d: Math.atan2(mx - x, my - y) });
    }
    return [innen, offen, vor];
  }
  /** Zur nächsten Station des Gangs, für den Spieler wie für einen anderen */
  function geheGang(k, z) {
    const s = GANG[z.gang.nr];
    if (z.gang.wer === ICH) geheNach(k, s.id, s.ort, { ueber: s.ueber, tempo: GEHEN });
    else schicke(k, z.gang.wer, [...(s.ueber ?? []), s.ort.slice(0, 2)], { d: s.ort[2] });
  }
  function tueSchritt(k, z, was) {
    const f = k.zustand.figuren[z.gang.wer];
    k.jetzt({ art: 'tue', wer: f.id, was, dauer: BLATT.get(was).dauer, clip: CLIP[was] ?? 'Work' });
    if (was === 'rad') klang(k, 'rad', ort(f));
  }
  /** Was sich durch einen Schritt ändert */
  function wirke(k, z, was) {
    const f = k.zustand.figuren[z.gang.wer];
    if (was === 'heiligen' && f.id === ICH) z.geheiligt = true;
    if (was === 'schaufel-nehmen') f.prop = 'machta';
    if (was === 'asche-heben') z.glut = true;
    if (was === 'ablegen') [z.glut, z.haufen] = [false, true];
    if (was === 'schaufel-zurueck') delete f.prop;
    if (f.id === ICH) z.getan.push(was);
    k.melde('getan', f.id, { was });
  }
  /** Sie sehen ihn herabsteigen, laufen herbei und waschen sich eilig (Tamid 2:1). */
  function rufeBrueder(k, z) {
    z.unten = true;
    k.melde('unten', z.gang.wer);
    const [offen] = hinaus,
      frei = ANDERE.filter((id) => id !== z.gang.wer) // wer der Tür am nächsten steht, läuft zuerst
        .sort((a, b) => weit(k.zustand.figuren[a], offen) - weit(k.zustand.figuren[b], offen))
        .slice(0, AM_KIJOR.length);
    frei.forEach((id, i) => {
      delete k.zustand.figuren[id].prop;
      const [x, y] = AM_KIJOR[haus.sued(raum) ? i : AM_KIJOR.length - 1 - i];
      schicke(
        k,
        id,
        [...hinaus, [x, y]].map((p) => [...p, LAUFEN]),
        {
          nach: 0.3 + i * 0.45,
          d: Math.atan2(kijor[0] - x, kijor[1] - y),
        },
      );
    });
  }
  /** Einer der anderen hat gewonnen und geht allein; hier läuft sein Weg von selbst. */
  function fuehreGewinner(k, z) {
    const g = z.gang,
      f = k.zustand.figuren[g.wer];
    if (z.wege[g.wer] || f.tut || !GANG[g.nr]) return;
    const s = GANG[g.nr];
    if (g.tut) {
      wirke(k, z, g.tut);
      delete g.tut;
      g.i++;
    }
    if (g.i < s.tut.length) {
      g.tut = s.tut[g.i];
      return void tueSchritt(k, z, g.tut);
    }
    if (g.nr === FUSS && !z.unten) rufeBrueder(k, z);
    Object.assign(g, { nr: g.nr + 1, i: 0 });
    if (GANG[g.nr]) geheGang(k, z);
  }

  // ---------- Was in jeder Lage von selbst geschieht ----------
  const PHASEN = {
    steht(k, z, f) {
      if (!f.tut) geheNach(k, 'tewila', haus.abstieg);
    },
    geht: unterwegs,
    da(k, z) {
      const { id } = z.ziel;
      if (id === 'pruefen' && alleDa(z)) phase(k, 'friede');
      else if (id === 'gasit') {
        k.jetzt({ art: 'geheZu', wer: ICH, ziel: z.ziel.ort.slice(0, 2), tempo: 1.6 }); // genau an seinen Platz
        phase(k, 'kreis');
      } else if (id === 'fuss' && seit(k) > 2) {
        rufeBrueder(k, z);
        z.gang.nr++;
        geheGang(k, z);
      }
    },
    wartet(k) {
      if (seit(k) < 3.5) return;
      phase(k, 'klopft');
    },
    klopft(k) {
      // Er klopft wieder, bis jemand öffnet.
      const n = k.zustand.nr - k.zustand.kohen.ab;
      if (n % 14 === 1 && n % 120 < 40) klang(k, 'stab', tuer.klopft);
    },
    ruf(k) {
      if (seit(k) < RUF) return;
      schicke(k, MEMUNE, [haus.tafel.slice(0, 2)], { d: haus.tafel[2] });
      phase(k, 'schluessel');
    },
    schluessel(k, z) {
      const m = k.zustand.figuren[MEMUNE];
      if (z.wege[MEMUNE] || m.tut) return;
      if (!z.schluessel) {
        z.schluessel = true; // unter der Marmorplatte, an einer Kette (Middot 1:9)
        k.jetzt({ art: 'tue', wer: MEMUNE, was: 'schluessel', dauer: SCHLUESSEL, clip: 'Work' });
        return;
      }
      if (!z.gruppe && seit(k) > WAHL) z.gruppe = 'ost';
      if (z.gruppe) brichAuf(k, z);
    },
    gegruesst(k, z) {
      if (seit(k) > REDET) zumLos(k, z);
    },
    kreis(k, z) {
      const ruhig = alleDa(z);
      if (!ruhig && seit(k) < SAMMELN) return;
      if (seit(k) < 1) return;
      if (!ruhig) {
        stelleKreis(k, z);
        ANDERE.filter((id) => !z.ring.includes(id)).forEach((id) => delete z.wege[id]);
      }
      if (dabei(z)) k.jetzt({ art: 'schau', wer: ICH, d: imKreis(z.ring.indexOf(ICH), z.ring.length, raum.mitte)[2] });
      hebeMizneffet(k, z);
    },
    aufruf(k, z) {
      if (z.los !== 3 && seit(k) > REDET) phase(k, 'kreis');
    },
    mizneffet(k, z) {
      const m = k.zustand.figuren[MEMUNE];
      if (!z.wege[MEMUNE] && !m.tut && !z.hebt) {
        z.hebt = true;
        k.jetzt({ art: 'tue', wer: MEMUNE, was: 'mizneffet', dauer: 3, clip: 'Work' });
      } else if (z.hebt && !m.tut && seit(k) > MIZNEFFET) {
        delete z.hebt;
        schicke(k, MEMUNE, [[...raum.mitte, 2.2]]);
        phase(k, 'zahl');
      }
    },
    zahl(k, z) {
      if (!dabei(z) && seit(k) > 3.5) einige(k, z, ZAHLEN[Math.floor(k.zufall() * ZAHLEN.length)]);
    },
    finger(k, z) {
      if (!dabei(z) && seit(k) > 2.5) strecke(k, z, 0);
    },
    zeigen(k, z) {
      if (seit(k) < 2) return;
      delete z.wege[MEMUNE];
      z.naechster = k.zustand.nr;
      phase(k, 'zaehlen');
    },
    zaehlen(k, z) {
      if (k.zustand.nr < z.naechster) return;
      if (z.gezaehlt >= z.zahl) return entscheide(k, z);
      z.gezaehlt++;
      const rest = z.zahl - z.gezaehlt;
      z.naechster = k.zustand.nr + (rest > 12 ? 4 : rest > 4 ? 9 : 15);
      schau(k, MEMUNE, ort(k.zustand.figuren[beiWem(z, z.gezaehlt)]));
    },
    gewarnt(k, z) {
      if (seit(k) < REDET + 1.5) return;
      z.gang = { wer: ICH, nr: 0, i: 0 };
      geheNach(k, GANG[0].id, GANG[0].ort, { ueber: [...oeffneKreis(k, z), hinaus[2]] });
    },
    warten(k, z) {
      if (z.unten) geheNach(k, 'laufen', GANG[0].ort, { ueber: hinaus, tempo: LAUFEN });
    },
    tut(k, z, f) {
      if (f.tut) return;
      const was = z.tat;
      delete z.tat;
      if (z.ziel.id === 'laufen') {
        z.geheiligt = true;
        z.getan.push(was);
        k.melde('getan', ICH, { was });
        return fertig(k, z);
      }
      wirke(k, z, was);
      const g = z.gang,
        s = GANG[g.nr];
      if (++g.i < s.tut.length) return phase(k, 'da');
      Object.assign(g, { nr: g.nr + 1, i: 0 });
      if (GANG[g.nr]) geheGang(k, z);
      else fertig(k, z);
    },
  };
  function fertig(k, z) {
    phase(k, 'fertig');
    k.melde('fertig-los', ICH, { los: z.los });
  }
  /** Wie weit man sich gerade bewegen darf: im Kreis nur an seinem Platz, beim Warten nur in der Gasit. */
  function sperreFuer(z) {
    if (z.phase === 'warten') return raum.raum;
    if (!RING.has(z.phase) || z.phase === 'aufruf' || !dabei(z)) return z.los > 1 ? raum.raum : null;
    const [x, y] = imKreis(z.ring.indexOf(ICH), z.ring.length, raum.mitte);
    return { x0: x - 1, x1: x + 1, y0: y - 1, y1: y + 1 };
  }

  function regel(k) {
    const zustand = k.zustand;
    if (!zustand.kohen) lege(k, zustand);
    const z = zustand.kohen,
      f = zustand.figuren[ICH];
    mensch.getaucht = z.getaucht;
    mensch.geheiligt = z.geheiligt;
    sperre = sperreFuer(z);
    grenze(k);
    const m = zustand.zugang[ICH];
    if (m?.gemeldet === zustand.nr) {
      z.halt = { regel: m.regel, bis: zustand.nr + 120 };
      z.folgt = false;
    }
    if (z.halt && zustand.nr > z.halt.bis) z.halt = null;
    fuehreAndere(k, z);
    if (z.gang && z.gang.wer !== ICH) fuehreGewinner(k, z);
    PHASEN[z.phase]?.(k, z, f);
  }

  // ---------- Was der Spieler tut ----------
  const NICHT = 'Hier nicht';
  function tueGang(k, z, was) {
    const s = z.gang && GANG[z.gang.nr];
    if (z.phase !== 'da' || !s || z.gang.wer !== ICH || s.tut[z.gang.i] !== was) return NICHT;
    z.tat = was;
    phase(k, 'tut');
    tueSchritt(k, z, was);
  }
  const befehle = {
    kohen(f, { was }, k) {
      const z = k.zustand.kohen;
      if (!f || f.id !== ICH || !z) return 'Kein Kohen';
      switch (was) {
        case 'aufstehen':
          if (z.phase !== 'liegt') return NICHT;
          delete f.haltung;
          k.jetzt({ art: 'tue', wer: ICH, was, dauer: 3, clip: 'StandUp' });
          return void phase(k, 'steht');
        case 'tauchen':
          if (z.phase !== 'da' || z.ziel.id !== 'tewila') return NICHT;
          z.getaucht = true;
          z.getan.push(was);
          setze(k, ICH, haus.amFeuer);
          k.melde('getan', ICH, { was });
          return void phase(k, 'wartet');
        case 'oeffnen':
          if (z.phase !== 'klopft') return NICHT;
          k.jetzt({
            art: 'dazu',
            figur: { id: MEMUNE, rolle: 'priest', x: tuer.innen[0], y: tuer.innen[1], d: tuer.innen[2] },
          });
          if (fackeln) for (const i of [0, 10]) k.zustand.figuren[ANDERE[i]].prop = 'fackel';
          for (const id of ANDERE) schau(k, id, tuer.innen);
          sagt(k, MEMUNE, 'aufruf');
          return void phase(k, 'ruf');
        case 'ost':
        case 'west':
          if (z.phase !== 'schluessel' || z.gruppe) return NICHT;
          z.gruppe = was;
          return;
        case 'friede':
          if (z.phase !== 'friede') return NICHT;
          for (const id of [MEMUNE, ANDERE[10], ANDERE[0]])
            k.jetzt({ art: 'tue', wer: id, was: 'gruessen', dauer: 2.8, clip: 'Greet' });
          return void phase(k, 'gegruesst');
        case 'neu':
        case 'alt':
          if (z.phase !== 'aufruf' || z.los !== 3) return NICHT;
          z.neu = was === 'neu';
          return void sammleNeue(k, z);
        case 'achtzig':
        case 'hundert':
          if (z.phase !== 'zahl' || !dabei(z)) return NICHT;
          return void einige(k, z, was === 'achtzig' ? 80 : 100);
        case 'eins':
        case 'zwei':
          if (z.phase !== 'finger' || !dabei(z)) return NICHT;
          return void strecke(k, z, was === 'eins' ? 1 : 2);
        case 'gewand':
          if (z.phase !== 'gewonnen' || z.los !== 1 || z.gewinner !== ICH) return NICHT;
          z.getan.push(was);
          for (const id of ANDERE) schau(k, id, ort(f));
          return void phase(k, 'gewarnt');
        case 'tauschen': {
          // Man geht mit den Augen dessen weiter, den das Los getroffen hat: Beide wechseln den Platz im Kreis.
          if (z.phase !== 'gewonnen' || z.los !== 1 || z.gewinner === ICH) return NICHT;
          const g = z.gewinner,
            [a, b] = [z.ring.indexOf(ICH), z.ring.indexOf(g)];
          [z.ring[a], z.ring[b]] = [g, ICH];
          [z.finger[ICH], z.finger[g]] = [z.finger[g], z.finger[ICH]];
          Object.assign(z, { gewinner: ICH, getauscht: true });
          k.zustand.figuren[g].tut = null;
          setze(k, ICH, imKreis(b, z.ring.length, raum.mitte));
          setze(k, g, imKreis(a, z.ring.length, raum.mitte));
          z.getan.push('gewand');
          for (const id of ANDERE) schau(k, id, ort(f));
          return void phase(k, 'gewarnt');
        }
        case 'warten':
          if (z.phase !== 'gewonnen' || z.los !== 1 || z.gewinner === ICH) return NICHT;
          z.gang = { wer: z.gewinner, nr: 0, i: 0 };
          schicke(k, z.gewinner, [...oeffneKreis(k, z), hinaus[2], GANG[0].ort.slice(0, 2)], {
            nach: 5,
            d: GANG[0].ort[2],
          });
          return void phase(k, 'warten');
        case 'greifen': // nach der Schaufel, ehe man sich geheiligt hat
          if (!greifbar(k.zustand, GANG)) return NICHT;
          z.irrtum++;
          k.jetzt({ art: 'halt', wer: ICH });
          k.melde('folge', ICH, { id: BLATT.get('schaufel-nehmen').sonst });
          return void phase(k, 'folge');
        case 'noch-einmal': {
          if (z.phase !== 'folge') return NICHT;
          const [x, y] = hinaus[1];
          setze(k, ICH, [x, y, haus.sued(raum) ? NORD : SUED]);
          z.gang = { wer: ICH, nr: 0, i: 0 };
          return void geheGang(k, z);
        }
        case 'folgen':
          if (z.phase !== 'geht') return 'Hier ist noch etwas zu tun';
          z.halt = null;
          z.folgt = true;
          return;
        case 'voraus':
          return voraus(k, z, f);
        case 'los2':
        case 'los3':
        case 'los4': {
          const nr = +was[3];
          if (jomKippur || z.los !== nr - 1 || !(z.phase === 'fertig' || (z.phase === 'gewonnen' && z.los > 1))) return NICHT; // prettier-ignore
          for (const id of [MEMUNE, ...ANDERE]) delete z.wege[id];
          return void beginneLos(k, nr);
        }
        default:
          return BLATT.has(was) && GANG.some((s) => s.tut.includes(was)) ? tueSchrittVon(k, z, f, was) : 'Unbekannt';
      }
    },
  };
  function tueSchrittVon(k, z, f, was) {
    if (was === 'heiligen' && z.phase === 'da' && z.ziel.id === 'laufen') {
      z.tat = was;
      phase(k, 'tut');
      return void k.jetzt({ art: 'tue', wer: ICH, was, dauer: 9, clip: 'Work' }); // »sie eilten«
    }
    return tueGang(k, z, was);
  }
  /** Die Zeit vergeht: bis kurz vor das Ziel, bis zum Ende des Zählens oder bis zum nächsten Zeichen des Gewinners */
  function voraus(k, z, f) {
    if (z.phase === 'zaehlen') return void entscheide(k, z);
    if (z.phase === 'warten') {
      const g = z.gang,
        vor = g.nr || g.i || g.tut ? FUSS : 0;
      if (!vor && g.nah) return 'Er ist gleich am Kijor';
      g.nah = true;
      if (k.zustand.figuren[g.wer].tut) k.zustand.figuren[g.wer].tut = null;
      if (g.nr >= FUSS) return 'Er kommt schon herab';
      if (vor) {
        k.zustand.figuren[g.wer].prop = 'machta';
        z.glut = true;
      }
      Object.assign(g, { nr: vor, i: 0 });
      delete g.tut;
      setze(k, g.wer, vor ? haus.sprung.oben : haus.sprung.kijor);
      geheGang(k, z);
      return;
    }
    if (z.phase !== 'geht') return NICHT;
    if (z.ziel.id === 'pruefen') {
      stelleTreffen(k, z);
      setze(k, ICH, haus.sprung[z.gruppe]);
      z.ziel.ueber = [];
      z.folgt = true;
      return;
    }
    const ziel = z.ziel.ort,
      l = weit(f, ziel);
    if (l < WEIT * 0.6 || !EBEN.has(z.ziel.id)) return 'Es ist nicht mehr weit';
    const u = 1 - VORAUS / l,
      [x, y] = [f.x + (ziel[0] - f.x) * u, f.y + (ziel[1] - f.y) * u];
    setze(k, ICH, [x, y, Math.atan2(ziel[0] - x, ziel[1] - y)]);
    z.ziel.ueber = [];
    z.folgt = true;
  }

  const drin = (s, { x, y }) => x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1;
  return {
    figuren,
    regel,
    befehle,
    gelaende(g) {
      const mit = mitZugang(g, menschen, kammern, haus.stufe);
      return {
        ...mit,
        bewege(p, dx, dy, o) {
          const n = mit.bewege(p, dx, dy, o);
          if (p.id !== ICH || !sperre || drin(sperre, n) || !drin(sperre, p)) return n;
          return { x: p.x, y: p.y, z: p.z, an: { art: 'grenze', was: 'Platz' } };
        },
      };
    },
  };
}
/** Steht man vor der Schaufel, ohne Hände und Füße geheiligt zu haben? */
function greifbar(z, GANG) {
  const w = z.kohen;
  return w.phase === 'geht' && w.gang?.wer === ICH && !w.geheiligt && weit(z.figuren[ICH], GANG[1].ort) < 3.2;
}

/**
 * Was der Kohen gerade tun kann: die Lage in einem Wort und ein oder zwei Knöpfe dazu.
 * @returns {{lage: string, knopf: string|null, zweiter: string|null, station: string|null, nah: number, frist: number|null}}
 *   Knöpfe = Worte für den Befehl »kohen«
 */
export function lageDesKohen(z, { gang: GANG } = ZWEITER) {
  const w = z.kohen,
    ist = (lage, knopf = null, zweiter = null, mehr = {}) => ({ lage, knopf, zweiter, station: w?.ziel?.id ?? null, nah: 0, frist: null, ...mehr }); // prettier-ignore
  if (!w) return ist('liegt');
  const f = z.figuren[ICH],
    imRing = w.ring.includes(ICH);
  switch (w.phase) {
    case 'liegt':
      return ist('liegt', 'aufstehen');
    case 'klopft':
      return ist('klopft', 'oeffnen');
    case 'schluessel':
      return w.gruppe ? ist('schluessel') : ist('schluessel', 'ost', 'west');
    case 'friede':
      return ist('friede', 'friede');
    case 'aufruf':
      return w.los === 3 ? ist('aufruf', 'neu', 'alt') : ist('aufruf');
    case 'zahl':
      return imRing ? ist('zahl', 'achtzig', 'hundert') : ist('zusehen');
    case 'finger':
      return imRing ? ist('finger', 'eins', 'zwei') : ist('zusehen');
    case 'zaehlen':
      return ist('zaehlen', 'voraus', null, { frist: w.gezaehlt / w.zahl });
    case 'gewonnen': {
      const ich = w.gewinner === ICH;
      if (w.los === 1) return ich ? ist('gewonnen', 'gewand') : ist('verloren', 'tauschen', 'warten');
      const lage = ich || w.dienst >= 0 ? 'gewonnen' : 'verloren';
      return ist(lage, w.los < 4 ? `los${w.los + 1}` : 'beenden');
    }
    case 'warten': {
      const g = w.gang;
      if (!g.nr && !g.tut && !g.i) return ist('warten', g.nah ? null : 'voraus');
      return ist(g.nr ? 'oben' : 'gehoert', g.nr < FUSS ? 'voraus' : null);
    }
    case 'folge':
      return ist('folge', 'noch-einmal');
    case 'fertig':
      return ist('fertig');
    case 'tut':
      return ist(w.tat);
    case 'geht': {
      const punkte = [...w.ziel.ueber, w.ziel.ort];
      let nah = weit(f, punkte[0]);
      for (let i = 1; i < punkte.length; i++) nah += weit({ x: punkte[i][0], y: punkte[i][1] }, punkte[i - 1]);
      if (greifbar(z, GANG)) return ist('greifen', 'greifen', null, { nah });
      if (w.halt) return ist('halt', 'folgen', null, { nah });
      return ist('gehen', !w.folgt ? 'folgen' : nah > WEIT && EBEN.has(w.ziel.id) ? 'voraus' : null, null, { nah });
    }
    case 'da': {
      const { id } = w.ziel;
      if (id === 'tewila') return ist('tewila', 'tauchen');
      if (id === 'laufen') return ist('eilen', 'heiligen');
      const s = w.gang?.wer === ICH && GANG[w.gang.nr],
        was = s && s.id === id ? s.tut[w.gang.i] : null;
      return was ? ist(`vor-${was}`, was) : ist(id);
    }
    default:
      return ist(w.phase);
  }
}
