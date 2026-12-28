// Korban Pessach in wirklicher Zeit: am 14. Nissan drei Gruppen, am 14. Ijar (Pessach Scheni) nur eine.
//
// Belegt:
// - Nach dem Tamid und dem Ketoret des Nachmittags; eine Gruppe tritt ein, der Hof füllt sich, die Tore gehen zu, man bläst
//   Tekia, Terua, Tekia (Pessachim 5:1; 5:5). Abaje lernt »sie schlossen sich« von selbst, Rawa »man schloss sie« (64b).
// - Die Kohanim stehen in Reihen, eine ganz mit silbernen, eine ganz mit goldenen Schalen, unten ohne Boden, damit sie
//   niemand hinstellt und das Blut nicht gerinnt (5:5).
// - Ein Jisrael schlachtet, der Kohen empfängt, gibt es seinem Nächsten und der seinem Nächsten; »er nimmt die volle und gibt
//   die leere zurück«. Der Kohen, der dem Altar am nächsten steht, gibt es mit einer Gabe gegen den Jesod (5:6).
// - Dazu das Hallel; man bläst zu jedem Lesen (5:7; Rambam, Korban Pessach 1:12).
// - Aufhängen und Enthäuten: an eisernen Haken an Mauern und Säulen; wer keinen Platz hat, legt sich mit seinem Nächsten einen
//   glatten Stab über die Schultern. Die Fettteile kommen in ein Gefäß und auf den Altar (5:9–10), von jedem für sich (Rambam 1:14).
// - Man legt sein Pessach in die Haut und wirft es hinter sich über die Schulter (65b).
// - Am Schabbat geht es ebenso zu, nur geht keiner heim: Die erste Gruppe sitzt auf dem Tempelberg, die zweite im Chel, die
//   dritte bleibt stehen; wenn es dunkel ist, gehen sie hinaus und braten (5:10).
// - Danach spült man den Hof (5:8; Tosefta Pessachim 4:12).
// - »Das erste Pessach in drei Gruppen, das zweite nicht« (Tosefta Pessachim 4:10); auch beim zweiten sagt man das Hallel (9:3).
//
// ANNAHME: Zeiten, Wege, wie viele man sieht, und welche Ringe und Haken man nimmt. In Wirklichkeit war der Hof voll.
import { KITA } from '../simulation/tagesablauf.js';
import { HAKEN, amHaken, amRing, fell, guss, kleinglied, rumpf, wandspur } from './blutdienst.js';
import { blaeser } from './festlauf.js';
import { hoehe, planen, stelle } from './handlung.js';
import { ALTAR } from './masse.js';
import { M_BODEN, WURF, amRingLiegend, behalte, getragen } from './ringdienst.js';
import { HOLZ, WASSER } from './stoffe.js';
import {
  HEIM,
  HINAB,
  HINAUF,
  KAMMER,
  KORBANTOR,
  M,
  NIZOZ,
  NORD,
  OST,
  SCHUSCHAN,
  SUED,
  T,
  VOR_KAMMER,
  WEST,
  beginne,
  f,
  floor,
  m,
  male,
  max,
  min,
  reihe,
  w,
  zeige,
  zeigeTier,
} from './szene.js';

/** Nummern der Dienenden; daten/pessach.js zählt darauf */
export const REIHE = 3900, // Reihe r, Platz j: REIHE + r * 9 + j; Platz 0 empfängt, Platz 8 steht am Altar
  EMURIM = 3930,
  VOLK = 7000, // je Gruppe 60: 2q schlachtet das Tier q, 2q + 1 hilft ihm; ab 36 die Dritten mit dem Stab
  SPUELT = 7200;
const TIER = 1000,
  RINGE = [142.1, 151.3, 160.5], // die oberste Ringreihe
  RY = 31.5,
  STUFE = 3.2,
  TAKT = 1.3, // von Hand zu Hand
  GANG = 28.2, // zwischen den Tischen und den Ringen
  klemme = (v) => max(0, min(1, v));
/** Platz j der Reihe r */
export const reihenplatz = (r, j) =>
  j ? [RINGE[r] - 1.6, 32.1 + j * STUFE] : amRing([RINGE[r], RY]).empfaengt.slice(0, 2);
const SCHALE = ['basich_silber', 'basich_gold', 'basich_silber'],
  FARBE = ['#c9ccd0', '#d9a531', '#c9ccd0'];

// ---------- Zeiten ----------
/** Wann sich die Tore hinter der Gruppe schließen und wieder öffnen; a = Beginn, Zeiten in Bildsekunden */
const tore = (a) => [a + KITA.zu * KITA.lang * f, a + KITA.auf * KITA.lang * f];
/** Alles, was in einer Gruppe geschieht. nr = 0 … 2; aus = was sie danach tut: 'heim' | 'berg' | 'chel' | 'bleibt' */
function kita(nr, a, zu, auf, aus, dunkel) {
  return behalte(['pessach', nr, a, zu, auf, aus, dunkel].join(), () => {
    const lang = auf - zu,
      n = lang > 700 ? 18 : lang > 200 ? 9 : 3, // so viele Tiere zeigt das Bild
      haeuten = lang > 700 ? 190 : lang > 200 ? 60 : 24,
      takt = n > 3 ? min(44, (lang - haeuten - 96) / (n - 1)) : 10;
    const tiere = Array.from({ length: n }, (_, q) => einTier(nr, q, zu + 15 + q * takt, haeuten));
    // Wer wo wartet: Paare mit ihrem Tier, im Westen des nördlichen Hofs
    const leute = Array.from({ length: 36 }, (_, i) => mensch(nr, i, a, auf, tiere, aus, dunkel));
    tiere.forEach((t) => t.stab && leute.push(mensch(nr, 36 + floor(t.q / 6), a, auf, tiere, aus, dunkel)));
    for (const t of tiere) t.traeger = [leute[t.q * 2], leute[t.q * 2 + 1]];
    return { nr, a, zu, auf, aus, tiere, leute };
  });
}
/** da = Schechita; q zählt die Tiere der Gruppe, je drei stehen nebeneinander in den drei Reihen */
function einTier(nr, q, da, haeuten) {
  const r = q % 3,
    stab = q % 6 === 5, // die Haken reichen nicht für alle
    nummer = stab ? [2, 4, 5][floor(q / 6) % 3] : [6, 4, 2, 7, 3, 1, 0][q % 7],
    h = HAKEN(nummer),
    haken = stab ? { x: 133.1 + nummer * 5.2, y: 4.1, z: M_BODEN + 2.98 } : h,
    haengt = da + (stab ? 45 : 41),
    offen = haengt + haeuten; // Fell ab und geöffnet
  const emurim = planen(
    KAMMER,
    [
      { w: [VOR_KAMMER, [169, 124], [169, 27.2], [h.tisch[0] + 1.2, 26.2]] },
      { b: offen, d: NORD },
      { h: 3, d: NORD, clip: 'Work', n: 'nimmt' }, // Rambam 1:14: In ein Gefäß, gesalzen
      { w: [[166, 27.4], [170.8, 31], [170.8, 124], [160, 126.4], ...HINAUF, [152.6, 88], [152 - (q % 2) * 0.7, q % 2 ? 74 : 77.6]], prop: 'basach' }, // prettier-ignore
      { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
      { h: 2, d: OST, prop: undefined },
      { w: [[147, 90.4], ...HINAB, ...HEIM] },
    ],
    offen - 62,
  );
  return {
    nr,
    q,
    r,
    art: q % 4 === 2 ? 'goat' : 'sheep', // »von den Schafen und von den Ziegen« (Schemot 12:5)
    da,
    stab,
    haken,
    tisch: h.tisch,
    haengt,
    offen,
    ab: offen + 7,
    emurim,
  };
}
const TORE = [
  [NIZOZ, [[122, 6]]],
  [KORBANTOR, [[80, 7], [113.4, 8.6]]], // prettier-ignore
];
/** Wartende Paare stehen in drei Reihen zu sechs, die zuerst drankommen am nächsten. */
const zelle = (q) => [126.4 - (q % 6) * 2.4, 11.4 + floor(q / 6) * 6.4];
/** Ein Mensch: herein, warten, schlachten oder helfen, enthäuten, mit dem Pessach über der Schulter hinaus */
function mensch(nr, i, a, auf, tiere, aus, dunkel) {
  const dritter = i >= 36,
    q = dritter ? (i - 36) * 6 + 5 : floor(i / 2),
    k = dritter ? 2 : i % 2,
    t = tiere[q],
    [tor, rein] = TORE[q % 2],
    [cx, cy] = zelle(q),
    platz = [cx + [0, 1, 0.5][k], cy + [0, -1.5, 1.9][k]],
    kommt = a + 1 + q * 0.7 + k * 0.5,
    schritte = [{ w: [...rein, platz], v: 3 }];
  if (t) {
    const { da, haken, haengt, offen, ab, stab, r } = t,
      ring = amRing([RINGE[r], RY]),
      { x, y } = haken,
      weg = [[RINGE[r] - 0.4 + k, GANG], [t.stab ? x : x + 1.3, GANG]], // prettier-ignore
      hin = k
        ? [[126.8, GANG + 0.9], [RINGE[r] - 3, GANG + 0.9]] // prettier-ignore
        : [[126.8, GANG], [RINGE[r] + 2.6, GANG]]; // prettier-ignore
    if (dritter)
      schritte.push(
        { b: haengt - 26, d: OST },
        { w: [[126.8, GANG], [x + 1.7, GANG], [x + 1.7, 14], [x + 1.7, y]], v: 3 }, // prettier-ignore
        { b: ab, d: WEST, n: 'haelt' },
        { w: [[x + 1.4, 14], [x + 1.4, 26.4]], v: 2.4 }, // prettier-ignore
      );
    else {
      schritte.push(
        { b: da - 21, d: OST },
        { w: hin, v: 2.8, ...(k ? {} : { prop: 'messer' }) },
        { b: da - (k ? 8 : 6), d: k ? OST : WEST },
        { w: [(k ? ring.haelt[0] : ring.schochet).slice(0, 2)], v: 1.8 },
        ...(k
          ? [{ b: da - 3, d: OST }, { b: da + 14, d: OST, clip: 'Hold' }]
          : [{ b: da, d: WEST }, { h: 5, min: 5, d: WEST, clip: 'Slaughter', einmal: 5, n: 'schechita' }, { b: da + 15, d: WEST }]), // prettier-ignore
      );
      if (stab)
        schritte.push(
          { w: [...weg, [x, 14], [x + (k ? -1.7 : 0), k ? y : y + 2.3]], clip: 'CarryIdle', prop: undefined, n: 'hebt' }, // prettier-ignore
          { b: haengt, d: k ? OST : NORD, n: 'haengt' },
          ...(k
            ? []
            : [
                { b: offen, d: NORD, clip: 'Work' },
                { b: ab, d: NORD },
              ]), // der Eine enthäutet, die beiden anderen halten
          ...(k ? [{ b: ab, d: OST }] : []),
          { w: [[x + k, 14], [x + k, 26.4]], v: 2.4, n: 'fort' }, // prettier-ignore
        );
      else
        schritte.push(
          { w: [...weg, [x + 1.3, 15], [x + (k ? -1.1 : 1.3), 12.2]], clip: 'CarryIdle', prop: undefined, n: 'hebt' }, // prettier-ignore
          { b: haengt, d: NORD, n: 'haengt' },
          { b: offen, d: k ? 2.6 : -2.6, clip: 'Work' },
          { b: ab, d: k ? 2.6 : -2.6 },
          { w: [[x + 1.3, 15 + k], [x + 1.3, 26.4 + k * 0.7]], v: 2.4, n: 'fort' }, // prettier-ignore
        );
    }
    schritte.push({ w: [[126.8, GANG - k * 0.8], platz], v: 2.6 });
  }
  const los = auf + 2 + (floor(q / 6) + (q % 6) * 3) * 0.9 + k * 0.6,
    hinaus = [...rein].reverse();
  if (aus === 'bleibt')
    schritte.push({ b: dunkel + q * 0.9 + k * 0.5, d: k ? WEST : OST }, { w: [...hinaus, tor], v: 2.8 });
  else {
    schritte.push({ b: los, d: k ? WEST : OST }, { w: [...hinaus, tor], v: 3 });
    if (aus !== 'heim') {
      const [x, y] = tor,
        berg = aus === 'berg',
        [sx, sy] = berg ? [355 + (i % 12) * 2, 4 + floor(i / 12) * 5] : [128 + (i % 13) * 3, -35.6 + floor(i / 13) * 4],
        chel = berg
          ? [[x, -20], [x + 6, -28], [348, -28], [348, M - 1], [355, M - 1], [355, sy + 2], [sx, sy + 2], [sx, sy]] // prettier-ignore
          : [[x, y - 14], [x + 4, -24], [sx, -24], [sx, sy]]; // prettier-ignore
      schritte.push(
        { w: chel, v: 3 },
        { b: dunkel + q * 0.9 + k * 0.5, d: berg ? WEST : SUED, clip: 'Sit', n: 'sitzt' },
        { w: berg ? [[sx, sy + 2], [385, sy + 2], [385, M], SCHUSCHAN] : [[sx, -24], [348, -26], [348, M - 1], [356, M], SCHUSCHAN], v: 2.8 }, // prettier-ignore
      );
    }
  }
  return planen(tor, schritte, kommt);
}

// ---------- Die Reihen der Kohanim ----------
/** Alle Schalen, die durch die Reihe r wandern: Sekunde, zu der der Empfangende sie weitergibt */
function reihenplan(r, j, kitot, ab, bis) {
  const wellen = kitot.flatMap((k) => k.tiere.filter((t) => t.r === r).map((t) => ({ t, los: t.da + 14 })));
  const [x, y] = reihenplatz(r, j),
    ruht = r === 1 ? OST : r ? WEST : OST,
    prop = SCHALE[r],
    voll = [prop, 'blut'],
    schritte = [
      { w: [VOR_KAMMER, [133, 121], [137.5, 116.6]], v: 3.4 }, // prettier-ignore
      { h: 2.5, min: 1, d: NORD, clip: 'Work' }, // vom Silbertisch und vom Goldtisch westlich der Rampe (Schekalim 6:4)
      { w: [[133, 118], [130.8, 100], [130.8, 58.2], [x + 0.9, 58.2], [x + 0.9, y - 0.6], [x, y]], v: 3.4, prop }, // prettier-ignore
    ];
  wellen.forEach(({ t, los }, i) => {
    const ein = kitot[t.nr].nr + '_' + t.q;
    if (!j)
      schritte.push(
        { b: t.da - 2, d: OST },
        { b: t.da + 1.5, d: OST, clip: 'Receive' },
        { b: los - 1.6, d: OST, clip: 'Receive', prop: voll, n: 'faengt' + ein },
        { b: los, d: SUED },
        { h: TAKT, min: TAKT, d: SUED, clip: 'CarryIdle', prop: undefined, n: 'gibt' + ein },
        { h: 0, prop },
      );
    else
      schritte.push(
        { b: los + (j - 1) * TAKT - 1.2, d: ruht },
        { h: 1.2, min: 0.5, d: NORD },
        { h: TAKT, min: TAKT, d: NORD, clip: 'CarryIdle', prop: undefined, n: 'nimmt' + ein },
        ...(j < 8
          ? [{ h: TAKT, min: TAKT, d: SUED, clip: 'CarryIdle', prop: undefined, n: 'gibt' + ein }, { h: 0.6, d: SUED, prop }] // prettier-ignore
          : [{ h: 0.7, min: 0.5, d: SUED, prop: voll }, { h: 2.1, min: 2.1, d: SUED, clip: 'Pour', einmal: 2.1, prop: voll, n: 'giesst' + ein }, { h: 2.9, min: 2.9, d: SUED, clip: 'Pour', einmal: 2.9, ab: 2.1, prop }]), // prettier-ignore
      );
    if (i === wellen.length - 1) schritte.push({ b: bis, d: ruht });
  });
  schritte.push({ w: [[x + 0.9, 58.2], [130.8, 58.2], [130.8, 100], [133, 118], [137.5, 116.6]], v: 3 }, { h: 2, d: NORD, clip: 'Work' }, { w: [[133, 121], ...HEIM], prop: undefined }); // prettier-ignore
  return planen(KAMMER, schritte, ab + (8 - j) * 0.9 + r * 0.4);
}
/** Eine Schale: unten spitz, damit niemand sie abstellt */
function schale(x, y, z, farbe, voll) {
  m.cylinder(x, y, z, 0.03, 0.13, farbe, 14, 0.19, 1);
  m.cylinder(x, y, z + 0.13, 0.19, 0.12, farbe, 14, 0.27, 1);
  m.cylinder(x, y, z + 0.25, 0.235, 0.004, voll ? '#7d1114' : '#6f6858', 14, 0.235); // innen: Blut oder die leere Schale
  // prettier-ignore
}

// ---------- Zeichnen ----------
function zeigeTierPessach(t) {
  const { nr, q, r, art, da, haken, haengt, offen, ab, emurim, traeger, stab } = t,
    id = TIER + nr * 20 + q,
    ring = [RINGE[r], RY],
    hebt = traeger[0].zeit.hebt,
    lager = amRing(ring);
  if (T < hebt) amRingLiegend(art, id, ring, da, hebt, 0.92);
  else if (T < haengt - 1) getragen(art, id, traeger, 0.8);
  else if (T < ab) {
    if (stab) m.beam([haken.x - 2, haken.z, haken.y + 0.35], [haken.x + 2, haken.z, haken.y + 0.35], 0.055, '#8a6a3f', 8, HOLZ); // prettier-ignore
    const u = klemme((T - haengt) / (offen - haengt));
    if (u < 0.5) {
      const h = amHaken(haken);
      w.tier(art, id, h.x, h.y, h.dreh, false, h.z, { k: h.k, clip: h.clip, neige: h.neige });
    } else {
      rumpf(m, haken); // Er wird ganz gebraten: Man nimmt nur die Fettteile heraus (Schemot 12:9).
      fell(m, haken);
    }
  }
  if (T > hebt && T < haengt + 220) {
    // Was am Ring auf den Marmor kam, bis man den Hof spült
    const [hx, hy] = lager.hals;
    m.ellipsoid(hx - 0.02, hy + 0.05, M_BODEN + 0.066, 0.3, 0.24, 0.007, '#5c1512', 12, 3);
  }
  if (T > offen - 8 && T < emurim.zeit.nimmt + 1.5)
    kleinglied(m, 'basach', t.tisch[0] + 1.2, t.tisch[1] + 1, M_BODEN + 1.82); // prettier-ignore
}
/** Das Pessach in seiner Haut, hinten über der Schulter, »wie die arabischen Händler« (Pessachim 65b) */
function buendel({ x, y, d, geht }, z) {
  const hinten = (v, s = 0) => [x - Math.sin(d) * v + Math.cos(d) * s, y - Math.cos(d) * v - Math.sin(d) * s],
    [bx, by] = hinten(0.72, 0.1),
    [cx, cy] = hinten(0.86, 0.12),
    wippt = geht ? 0.03 * Math.sin(T * 6) : 0;
  m.ellipsoid(bx, by, z + 1.72 + wippt, 0.42, 0.42, 0.66, '#e9dfcc', 12, 8);
  m.ellipsoid(cx, cy, z + 1.24 + wippt, 0.38, 0.38, 0.4, '#f1eadb', 11, 7);
  const [sx, sy] = hinten(-0.16, 0.42);
  m.beam([bx, z + 2.3 + wippt, by], [sx, z + 2.86, sy], 0.09, '#ddd0b8', 7);
}
function zeigeKita(k) {
  const { nr, tiere, leute, a } = k;
  if (T < a || T > max(...leute.map((p) => p.ende), ...tiere.map((t) => t.emurim.ende)) + 5) return;
  leute.forEach((p, i) => {
    const s = stelle(p, T);
    if (!s) return;
    const id = VOLK + nr * 60 + i;
    male(id, s, { role: 'visitor', frau: false });
    const t = tiere[floor(i / 2)];
    if (i < 36 && i % 2 === 0 && t && T > p.zeit.fort) {
      if (s.s.clip === 'Sit') m.ellipsoid(s.x + 1, s.y, hoehe(s.x, s.y), 0.7, 0.55, 0.4, '#e9dfcc', 12, 6);
      else buendel(s, hoehe(s.x, s.y));
    }
    if (s.s.clip === 'Sit' && i % 2 === 0) m.box(s.x - 0.8, s.y - 0.5, hoehe(s.x, s.y), 3.6, 1, 0.86, '#cbbf9f', 1);
  });
  for (const t of tiere) {
    const { da, r, art, q } = t,
      [cx, cy] = zelle(q),
      [tor, rein] = TORE[q % 2];
    zeigeTier(art, TIER + nr * 20 + q, a + 0.6 + q * 0.7, da - 5, tor, [
      { w: [...rein, [cx - 0.7, cy + 1]], v: 3 },
      { b: da - 21.5, d: OST },
      { w: [[126.8, GANG + 1.4], [RINGE[r] - 1.2, GANG + 1.4], [RINGE[r] + 0.3, RY - 1.7]], v: 2.6 }, // prettier-ignore
      { b: da - 9, d: WEST },
      { w: [[RINGE[r], amRing([RINGE[r], RY]).lamm.y]], v: 0.9 },
      { b: da - 5, d: SUED },
    ]);
    if (T < da - 6) continue;
    zeigeTierPessach(t);
    const p = t.emurim;
    male(EMURIM + ((nr % 2) * 18 + q), stelle(p, T));
    const liegt = T - p.zeit.wirft - 1.3;
    if (liegt > 0 && liegt < 240)
      kleinglied(m, 'basach', 155.2 + (q % 4) * 1.2, 73.6 + (q % 5) * 1.1, M_BODEN + ALTAR.maaracha + 3.1, 1 - liegt / 400); // prettier-ignore
  }
}
/** Die Schalen auf dem Weg von Hand zu Hand, und was sie an den Fuß des Altars gießen */
function zeigeBlut(kitot) {
  let frisch = [0, 0, 0].map(() => []);
  for (const k of kitot)
    for (const { r, da } of k.tiere) {
      const los = da + 14,
        n = floor((T - los) / TAKT);
      if (n >= 0 && n < 8) {
        const u = klemme((T - los) / TAKT - n),
          [x0, y0] = reihenplatz(r, n),
          [x1, y1] = reihenplatz(r, n + 1),
          s = u * u * (3 - 2 * u),
          v = 0.3 + s * 0.4, // zwischen den Händen beider
          punkt = (z) => [x0 + (x1 - x0) * z, y0 + (y1 - y0) * z];
        const [ax, ay] = punkt(v),
          [bx, by] = punkt(1 - v);
        schale(ax - 0.34, ay, M_BODEN + 2.02, FARBE[r], true); // »er nimmt die volle …
        schale(bx + 0.34, by, M_BODEN + 2.02, FARBE[r], false); // … und gibt die leere zurück«
      }
      const gibt = los + 8 * TAKT + 0.7,
        s = T - gibt,
        [x, y] = reihenplatz(r, 8);
      if (s > 1.8 && s < 3.4) guss(m, [x, y + 1.1, M_BODEN + 1.8], [x, ALTAR.y0 + 0.3, ALTAR.z + ALTAR.jesod + 0.4]);
      if (s > 2.2) frisch[r].push([x, s]);
    }
  frisch.forEach((l) => l.slice(-2).forEach(([x, s], i) => wandspur(m, x + (i - 0.5) * 0.5, (s - 2.2) / 1.8, min(1, s / 5400)))); // prettier-ignore
}
/**
 * Nach der letzten Gruppe: Man verstopft den Kanal, das Wasser läuft über den Marmor, bis er rein ist wie Milch, und wieder
 * ab (Pessachim 5:8; Tosefta Pessachim 4:12); am Schabbat ebenso, aber nicht mit dem Willen der Weisen.
 */
function spuelung(ab) {
  const lang = f > 1000 ? 150 : 40,
    u = (T - ab) / lang;
  if (T < ab - 60 || T > ab + lang + 90) return;
  if (u > 0 && u < 1) {
    const h = M_BODEN + 0.02 + 0.32 * klemme(min(u / 0.35, (1 - u) / 0.3)),
      x1 = 172.2;
    for (const [p, q, r, s] of [
      [130, 1, x1, 60.4],
      [130, 92.6, x1, 134],
      [112, 1, 130, 16],
      [165.1, 60.4, x1, 92.6],
    ])
      // prettier-ignore
      m.quad([p, h, q], [p, h, s], [r, h, s], [r, h, q], u < 0.4 ? '#b7bdb8' : '#c4d6d8', WASSER, [0, 1, 0]);
  }
  reihe(6, (i) =>
    zeige(SPUELT + i, ab - 50 + i, ab + lang + 80, KAMMER, [
      { w: [VOR_KAMMER, [170, 124 - i], ...(i < 4 ? [[170, 57 - i], [140 + i * 8, 56], [140 + i * 8, 46 - (i % 2) * 8]] : [[158 - (i - 4) * 20, 126.4]])] }, // prettier-ignore
      { b: ab + lang * 0.2, d: i % 2 ? WEST : NORD },
      { b: ab + lang * 0.8, d: i % 2 ? WEST : OST, clip: 'Stoke', prop: 'magrefa' },
      { h: 3, d: SUED },
      { w: [...(i < 4 ? [[140 + i * 8, 56], [170, 57 - i]] : []), [170, 124 - i], VOR_KAMMER, KAMMER] }, // prettier-ignore
    ]),
  );
}

function zeigeReihen(kitot) {
  const ab = kitot[0].a;
  reihe(27, (i) => {
    const r = floor(i / 9),
      j = i % 9,
      p = behalte(['pessachreihe', ab, f, i].join(), () => reihenplan(r, j, kitot, ab - 50, kitot.at(-1).auf + 6 + j * 0.5)); // prettier-ignore
    male(REIHE + i, stelle(p, T));
  });
}

/**
 * gruppen: die Einträge »Korban Pessach« des Tages; schabbat: Der 14. Nissan ist ein Schabbat; dunkel: wann es Nacht ist. Gibt
 * zurück, wann die Levi’im das Hallel sagen.
 */
export function korbanPessach(gruppen, { schabbat = false, dunkel }) {
  const lang = KITA.lang * f,
    kitot = gruppen.map(({ a }, i) =>
      kita(i, a, ...tore(a), schabbat ? ['berg', 'chel', 'bleibt'][i] : 'heim', schabbat ? dunkel : 0),
    ),
    anfang = kitot[0].a,
    schluss = kitot.at(-1).a + lang;
  // Man bläst zu jedem Lesen des Hallel. Die ersten beiden Gruppen lesen es zweimal; »nie in ihren Tagen dreimal«. Die
  // dritte kam nach R. Jehuda nicht einmal bis »ich liebe«, weil sie klein war (Pessachim 5:7).
  const lesen = kitot.flatMap(({ zu, auf, nr }) => {
      const kurz = auf - zu < 400,
        mal = kurz || (nr === 2 && kitot.length > 1) ? 1 : 2,
        ende = nr === 2 && !kurz ? zu + (auf - zu) * 0.55 : auf - 3,
        je = (ende - zu) / mal;
      return Array.from({ length: mal }, (_, i) => [zu + i * je + 1, zu + (i + 1) * je - 4]);
    }),
    hallel = { bis: schluss, teile: lesen.map(([a, e]) => [a + 10, e]) };
  if (T < anfang - 60 || T > max(schluss + 400, schabbat ? dunkel + 300 : 0)) return hallel;
  if (T < schluss + 120) zeigeReihen(kitot);
  zeigeBlut(kitot);
  kitot.forEach(zeigeKita);
  spuelung(schluss + 70);
  blaeser(3866, lesen.map(([a]) => a), kitot.at(-1).auf); // prettier-ignore
  return hallel;
}

/** Eine Gruppe für die schnellen Stufen, in wirklicher Bewegung und danach von vorn: Sie beginnt, wenn sich die Tore schließen. */
export function zeigePessach(zeug, zeit) {
  beginne(zeug, { h: (1e5 + (zeit % 900)) / 3600, speed: 86400 });
  const a = 1e5 - KITA.zu * KITA.lang * 3600 - 6,
    kitot = [kita(0, a, ...tore(a), 'heim', 0)];
  zeigeReihen(kitot);
  zeigeBlut(kitot);
  zeigeKita(kitot[0]);
}
