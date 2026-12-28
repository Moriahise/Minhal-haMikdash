// Der Omer in wirklicher Zeit: der Schnitt in der Nacht nach dem ersten Tag Pessach, die Zubereitung in der Asara und die
// Darbringung am Morgen des 16. Nissan. Sein Lamm steht in mussaf.js (omerlamm), das Feld in feld.js.
//
// Belegt:
// - Drei schneiden mit drei Sicheln in drei Körbe, drei Sea zusammen; auch am Schabbat (Menachot 10:1; Rambam, Temidin 7:11).
//   Alle Orte der Umgebung kommen zusammen, »damit er mit großem Aufsehen geschnitten wird« (10:3).
// - Wenn es dunkel ist, fragen sie jedes dreimal, und jedes Mal antwortet man: »Ist die Sonne untergegangen?« – »Ja.« »Diese
//   Sichel?« – »Ja.« »Dieser Korb?« – »Ja.« »Soll ich schneiden?« – »Schneide!« Wegen der Baitusim (10:3; Rambam 7:11).
// - In Körben bringt man ihn in die Asara, schlägt ihn mit Rohren und Stängeln, damit das Korn nicht zerdrückt wird, gibt ihn
//   in das durchlöcherte Abuw, damit das Feuer ihn ganz erfasst, breitet ihn in der Asara aus, der Wind weht darüber, man
//   mahlt ihn in der Mühle für Graupen und gewinnt daraus ein Zehntel, gesiebt mit dreizehn Sieben (10:4; Rambam 7:12). Der
//   Schatzmeister prüft das Mehl mit der Hand auf Staub (Menachot 8:2; 85a).
// - Ein Log Öl darauf und eine Handvoll Lewona; Tenufa im Osten, hin und zurück, hinauf und hinab; Hagascha an der Ecke im
//   Südwesten; Kemiza; die Handvoll wird geräuchert, das Übrige essen die Kohanim (10:4; Rambam 7:12).
// - Reihenfolge: Mussaf, der Omer, sein Lamm (Rambam, Temidin 9:9); nach 7:12 nimmt man die Handvoll erst nach dem Mussaf und
//   dem Lamm. Gezeigt wird 9:9.
// ANNAHME: Uhrzeiten und Dauer, wie viele zusehen, Weg vom Feld, Platz der Arbeiten im Südosten des Hofs, wer sie tut, Tisch
// und Geräte, wer Öl und Lewona reicht. Dass man wartet, bis die Tore der Asara offen sind, ist gefolgert.
import { HOEHE, talboden } from './masse.js';
import { BRONZE, F, GOLDM, HOLZ, KALK, MARMOR } from './stoffe.js';
import { BUESCHEL, FELD, SCHNITTER, bueschel, garbe, kuppa } from './feld.js';
import { glied } from './blutdienst.js';
import { planen, stelle } from './handlung.js';
import { kemizaschritte, zeigeKemiza } from './jachid.js';
import { behalte } from './ringdienst.js';
import { HEIM, KAMMER, M, NORD, OST, SUED, T, VOR_KAMMER, WEST, floor, m, male, max, min } from './szene.js';

/** Nummern: +0 … 2 die drei Boten, ab +10 die Umstehenden; daten/omer.js zählt darauf */
export const BOTEN = 7600,
  VOLK = 7610,
  WERKER = 7660, // Kohanim bei der Arbeit in der Nacht
  DARBRINGER = 3950; // +0 bringt dar, +1 reicht Öl und Lewona, +2 trägt das Übrige fort
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  { sin, cos, PI } = Math;

// ---------- Der Schnitt ----------
export const FRAGEN = [
  ['Ist die Sonne untergegangen?', 'Ja!'],
  ['Mit dieser Sichel?', 'Ja!'],
  ['In diesen Korb?', 'Ja!'],
  ['Soll ich schneiden?', 'Schneide!'],
];
const RUF = 1.7, // Sekunden für eine Frage, ebenso viel für die Antwort
  WEG_VOM_FELD = [556, 384], // nach Süden, zur Stadt und zu den Chulda-Toren
  STEHT = FELD.saat[1] + 0.35,
  KORB = (i) => [SCHNITTER[i] + 3.4, FELD.saat[1] + 1.6];
function schnittplan(a) {
  return behalte(['omerschnitt', a].join(), () => {
    const fragt = a + 84,
      schneidet = fragt + FRAGEN.length * 3 * 2 * RUF + 1.5;
    const boten = SCHNITTER.map((x, i) => {
      const [kx, ky] = KORB(i),
        dran = (k) => [bueschel(i, k)[0], STEHT];
      return planen(
        WEG_VOM_FELD,
        [
          { w: [[554, 330], [554, 212], [kx, 211], [kx, ky + 1.2]], v: 2.9, prop: 'korb' }, // prettier-ignore
          { h: 1.6, min: 1.2, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' },
          { w: [[x, STEHT + 3.4]], prop: 'sichel' }, // prettier-ignore
          { b: fragt, d: SUED },
          { b: schneidet - 1.5, d: SUED, clip: 'Point', n: 'fragt' },
          { w: [dran(0)], v: 2.4 },
          ...Array.from({ length: BUESCHEL }, (_, k) => [
            ...(k ? [{ w: [dran(k)], v: 1.6 }] : []),
            { h: 3.2, min: 3.2, d: NORD, clip: 'Ernten', einmal: 3.2, n: 'schneidet' + k },
          ]).flat(),
          { h: 1, d: NORD, n: 'geschnitten' },
          // Dann sammelt er die Garben in seinen Korb.
          ...Array.from({ length: BUESCHEL }, (_, r) => BUESCHEL - 1 - r).flatMap((k) => [
            { w: [[dran(k)[0] + 0.5, STEHT + 0.3]], v: 1.8, prop: undefined },
            { h: 1.3, min: 1.2, d: NORD, clip: 'Work', n: 'hebt' + k },
            { w: [[kx - 0.9, ky + 0.8]], v: 2.4 },
            { h: 0.9, min: 0.8, d: OST + 0.75, clip: 'Work', n: 'legt' + k },
          ]),
          { w: [[kx, ky + 1.2]] }, // prettier-ignore
          { h: 1.4, d: NORD, clip: 'Work', n: 'nimmt' },
          { w: [[kx, 211], [554, 212], [554, 330], WEG_VOM_FELD], v: 2.7, prop: 'korb' }, // prettier-ignore
        ],
        a + i * 1.7,
      );
    });
    const los = max(...boten.map((p) => p.zeit.nimmt)) - 6;
    // Die Leute der Umgebung stehen auf dem Rain und auf dem gepflügten Feld, einige mit Fackeln.
    const volk = Array.from({ length: 30 }, (_, i) => {
      const reihe = floor(i / 10),
        x = 571 + (i % 10) * 3.5 + (reihe % 2) * 1.6 + ((i * 7) % 5) * 0.2,
        y = 215.4 + reihe * 2.7 + ((i * 3) % 4) * 0.25;
      return planen(
        WEG_VOM_FELD,
        [
          { w: [[552 + (i % 4) * 1.6, 330], [552 + (i % 4) * 1.6, 224 + (i % 5)], [x, y]], v: 2.75 + (i % 4) * 0.08, ...(i % 6 === 2 ? { prop: 'fackel' } : {}) }, // prettier-ignore
          { b: los + (i % 7) * 1.1 + i * 0.35, d: NORD, n: 'steht' },
          { w: [[552 + (i % 4) * 1.6, 224 + (i % 5)], [552 + (i % 4) * 1.6, 330], WEG_VOM_FELD], v: 2.65 }, // prettier-ignore
        ],
        a - 22 + i * 1.1,
      );
    });
    return { a, fragt, schneidet, boten, volk, bis: max(...volk.map((p) => p.ende), ...boten.map((p) => p.ende)) };
  });
}
/** Ob der Schnitter i das Büschel k schon geschnitten hat */
export const istAb = (P, i, k) => T > P.boten[i].zeit['schneidet' + k] + 2;
export function omerSchnitt({ a }) {
  const P = schnittplan(a);
  if (T < P.a - 30 || T > P.bis) return P;
  const { fragt, boten, volk } = P,
    n = floor((T - fragt) / RUF), // gerade: Frage, ungerade: Antwort
    ruft = n >= 0 && n < FRAGEN.length * 6;
  boten.forEach((p, i) => {
    male(BOTEN + i, stelle(p, T), { role: 'visitor', frau: false, gewand: ['#cdbb94', '#b9a27a', '#d8cba9'][i] });
    const { stellt, nimmt } = p.zeit,
      [kx, ky] = KORB(i);
    let voll = 0;
    for (let k = 0; k < BUESCHEL; k++) {
      const [x, y] = bueschel(i, k);
      if (istAb(P, i, k) && T < p.zeit['hebt' + k] + 0.8) garbe(m, x + 0.1, y + 0.75, talboden(x, y + 0.75) + 0.12, OST + 0.3 * (k % 2)); // prettier-ignore
      if (T > p.zeit['legt' + k] + 0.5) voll += 1 / BUESCHEL;
    }
    if (T > stellt + 0.8 && T < nimmt + 0.9) kuppa(m, kx, ky, talboden(kx, ky) + 0.12, voll);
  });
  volk.forEach((p, i) => {
    const q = stelle(p, T);
    if (q?.s.n === 'steht' && ruft && n % 2 && (i + n) % 3) q.s = { ...q.s, clip: 'Point' };
    male(VOLK + i, q, { role: 'visitor', frau: i % 3 === 1 });
  });
  if (ruft) {
    const [frage, antwort] = FRAGEN[floor(n / 6)],
      z = talboden(588, 210);
    if (n % 2) m.label('omerantwort', `»${antwort}«`, 588, 217, z + 5.4, 'mikdash', 'omerfeld');
    else m.label('omerfrage', `»${frage}«`, 588, 208.5, z + 5.4, 'mikdash', 'omerfeld');
  }
  return P;
}

// ---------- Die Zubereitung in der Nacht ----------
const Z = HOEHE.kohanim;
export const PLATZ = {
  koerbe: [178, 113.6],
  matte: [165.4, 119],
  feuer: [165.4, 110.6],
  tuch: [165.6, 103.4],
  muehle: [163, 97.4],
  sieb: [169, 97.2],
};
const TUER = [331, 64.5];
export const SIEBZEIT = 2.6; // Sekunden je Sieb
/** Alles in der Nacht; Zeiten in Bildsekunden ab a */
function nachtplan(a) {
  return behalte(['omernacht', a].join(), () => {
    const [kx, ky] = PLATZ.koerbe,
      [mx, my] = PLATZ.matte,
      [fx, fy] = PLATZ.feuer,
      [tx, ty] = PLATZ.tuch,
      [qx, qy] = PLATZ.muehle,
      [sx, sy] = PLATZ.sieb;
    const boten = [0, 1, 2].map((i) =>
      planen(
        TUER,
        [
          { w: [[318, 65.5], [206, M], [189, M], [184, M], [180, M + 1.5], [180, 100], [kx + 1.5, ky + i * 2.2]], v: 2.8, prop: 'korb' }, // prettier-ignore
          { h: 1.6, min: 1.4, d: WEST, clip: 'Work', prop: undefined, n: 'stellt' },
          { h: 26 - i * 2, d: WEST },
          { w: [[180, 100], [180, M + 1.5], [184, M], [189, M], [206, M], [318, 65.5], TUER], v: 2.7 }, // prettier-ignore
        ],
        a + i * 2.2,
      ),
    );
    const holt = max(...boten.map((p) => p.zeit.stellt)) + 3,
      drischt = holt + 17,
      worfelt = drischt + 27.2,
      roestet = worfelt + 17,
      breitet = roestet + 22,
      mahlt = breitet + 22,
      siebt = mahlt + 26,
      prueft = siebt + 13 * SIEBZEIT + 2;
    const start = holt - 36;
    const leute = [
      // Zwei schlagen, einer wendet; dann worfelt er und röstet.
      ...[0, 1, 2].map((i) => {
        const steht = [[mx - 2.4, my], [mx + 2.4, my], [mx, my + 2.2]][i], // prettier-ignore
          d = [OST, WEST, NORD][i];
        return planen(
          KAMMER,
          [
            { w: [VOR_KAMMER, [171, 122], [kx - 0.9, ky + i * 2.2]] },
            { b: holt + i * 0.4, d: OST },
            { h: 1.4, min: 1.2, d: OST, clip: 'Work', n: 'hebt' },
            { w: [[171, ky + i], steht], prop: 'korb' },
            { h: 1.8, min: 1.4, d, clip: 'Work', prop: undefined, n: 'schuettet' },
            ...(i < 2
              ? [
                  { b: drischt, d },
                  { b: worfelt, d, clip: 'Schlagen', prop: 'rohr' },
                  { h: 1, d, prop: undefined },
                  ...(i
                    ? [
                        // Er schürt schon das Feuer und dreht das Abuw.
                        {
                          w: [
                            [fx + 2.6, my - 3],
                            [fx + 2.3, fy],
                          ],
                        },
                        { b: roestet, d: WEST },
                        { b: breitet - 3, d: WEST, clip: 'Work', n: 'dreht' },
                        {
                          w: [
                            [tx + 2.6, fy],
                            [tx + 2.4, ty],
                          ],
                        },
                        { b: breitet, d: WEST },
                        { h: 10, d: WEST, clip: 'Work' },
                        { b: mahlt + 4, d: WEST },
                        { w: [[170.6, ty], [170.8, 122], VOR_KAMMER, KAMMER] },
                      ]
                    : [
                        {
                          w: [
                            [mx - 3.2, 114],
                            [qx - 2.2, 106],
                            [qx - 1.6, qy + 1.6],
                          ],
                        },
                        { b: mahlt, d: OST + 0.78 },
                        { b: siebt - 3, d: OST + 0.78, clip: 'Work', n: 'mahlt' },
                        { b: siebt + 6, d: OST },
                        { w: [[qx - 2.2, 106], [161, 124], ...HEIM.slice(1)] },
                      ]),
                ]
              : [
                  { b: drischt, d },
                  { b: worfelt, d, clip: 'Work' },
                  { h: 1.2, d, clip: 'Work', prop: undefined, n: 'fasst' },
                  { b: roestet - 5, d, clip: 'Tenufa', prop: 'korb', n: 'worfelt' },
                  {
                    w: [
                      [fx - 2.4, my - 1],
                      [fx - 2.2, fy],
                    ],
                  },
                  { b: roestet, d: OST },
                  { h: 2, d: OST, clip: 'Work', prop: undefined, n: 'fuellt' },
                  { b: breitet - 4, d: OST },
                  { h: 1.4, d: OST, clip: 'Work', n: 'leert' },
                  {
                    w: [
                      [tx - 2.6, fy - 2],
                      [tx - 2.4, ty],
                    ],
                    prop: 'korb',
                  },
                  { b: breitet, d: OST },
                  { h: 10, d: OST, clip: 'Work', prop: undefined, n: 'streut' },
                  { b: mahlt - 7, d: OST },
                  { h: 2.4, d: OST, clip: 'Work', n: 'sammelt' },
                  {
                    w: [
                      [tx - 1.4, ty - 2.6],
                      [qx + 1.7, qy + 2],
                    ],
                    prop: 'korb',
                  },
                  { b: siebt - 6, d: WEST - 0.6, clip: 'CarryIdle' },
                  { h: 2, d: WEST - 0.6, clip: 'Work', prop: undefined, n: 'mehl' },
                  { w: [[sx - 2, sy + 1.9]], prop: 'korb' },
                  { h: 1.6, d: OST + 0.75, clip: 'Work', prop: undefined, n: 'bringt' },
                  { b: prueft + 4, d: OST + 0.75 },
                  { w: [[167, 106], [170.8, 122], VOR_KAMMER, KAMMER] },
                ]),
          ],
          start + i * 1.4,
        );
      }),
      // Einer siebt.
      planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [171, 122], [171.4, 104], [sx, sy + 2]] },
          { b: siebt, d: NORD },
          { b: prueft - 1, d: NORD, clip: 'Work', n: 'siebt' },
          { b: prueft + 8, d: NORD },
          { h: 1.6, d: NORD, clip: 'Work', n: 'nimmt' },
          { w: [[171.4, 104], [171, 122], VOR_KAMMER, KAMMER], prop: 'solet' },
        ],
        siebt - 34,
      ),
      // Der Schatzmeister steckt die Hand hinein; kommt Staub mit herauf, siebt man noch einmal (85a).
      planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [171.2, 122], [171.6, sy + 1.4], [171.5, sy + 0.4]] },
          { b: prueft, d: WEST },
          { h: 6, min: 6, d: WEST, clip: 'Work', n: 'prueft' },
          { b: prueft + 13, d: WEST },
          { w: [[171.6, 104], [171.2, 122], VOR_KAMMER, KAMMER] },
        ],
        prueft - 26,
      ),
    ];
    return { a, boten, leute, holt, drischt, worfelt, roestet, breitet, mahlt, siebt, prueft, bis: max(...leute.map((p) => p.ende)) }; // prettier-ignore
  });
}
const KORN = '#c79a4a',
  streu = (i, k = 0) => {
    const x = sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - floor(x);
  };
export function koerner(n, bx, by, x, y, z, farbe = KORN) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      r = Math.sqrt((i + 0.5) / n);
    m.ellipsoid(x + cos(a) * r * bx, y + sin(a) * r * by, z + 0.02 * streu(i), 0.045, 0.03, 0.022, i % 3 ? farbe : '#e0bd74', 5, 3); // prettier-ignore
  }
}
/** Handmühle: zwei Steine, der obere wird gedreht; mehl = 0 bis 1, was ringsum herausfällt */
export function zeichneMuehle(x, y, z, dreht, mehl) {
  m.cylinder(x, y, z, 0.95, 0.5, '#8f8778', 22, 0.95);
  m.cylinder(x, y, z + 0.5, 0.72, 0.36, '#6f6a60', 20, 0.66);
  m.cylinder(x, y, z + 0.861, 0.13, 0.004, '#201a15', 12, 0.13);
  m.cylinder(x + cos(dreht) * 0.5, y + sin(dreht) * 0.5, z + 0.86, 0.045, 0.42, '#7a5230', 8, 0.04, HOLZ);
  if (mehl > 0.05)
    for (let i = 0; i < 14; i++) m.ellipsoid(x + cos(i * 0.45) * 0.84, y + sin(i * 0.45) * 0.84, z + 0.5, 0.13, 0.13, 0.09 * mehl, '#e6d3a4', 7, 4, KALK); // prettier-ignore
}
/**
 * Marmortisch mit so vielen Sieben, eines feiner als das andere: rechts, was noch kommt, links, was schon dran war. ab = Beginn
 * des Siebens, voll = in der Schale liegt Mehl. Gibt die Nummer des Siebs zurück, das gerade geschüttelt wird, sonst −1.
 */
export function zeichneSiebe(x, y, z, zahl, ab, voll) {
  m.box(x - 1.7, y - 0.65, z + 1.32, 3.4, 1.3, 0.13, F.marmor, MARMOR);
  for (const s of [-1.4, 1.2]) m.box(x + s, y - 0.5, z, 0.24, 1, 1.32, F.marmor, MARMOR);
  const n = floor((T - ab) / SIEBZEIT),
    gerade = n >= 0 && n < zahl,
    sieb = (a, b, c, i) => {
      m.cylinder(a, b, c, 0.4, 0.1, '#a87a45', 18, 0.42, HOLZ);
      m.cylinder(a, b, c + 0.101, 0.37, 0.003, ['#8d7a58', '#b3a27c', '#cfc2a0'][floor(i / 4.4)], 18, 0.37);
    };
  for (let i = 0; i < zahl; i++) {
    if (gerade && i === n) continue;
    const fertig = i < n,
      k = fertig ? i : zahl - 1 - i;
    sieb(x + (fertig ? -1.2 : 1.2), y, z + 1.45 + k * 0.085, i);
  }
  const u = klemme((T - ab) / (zahl * SIEBZEIT));
  m.cylinder(x, y, z + 1.45, 0.24, 0.18, F.gold, 18, 0.4, GOLDM);
  if (voll) m.ellipsoid(x, y, z + 1.58, 0.36, 0.36, 0.05 + 0.1 * u, u > 0.6 ? '#f3e8c8' : '#e2cf9f', 14, 5, KALK);
  if (!gerade) return -1;
  sieb(x + sin(T * 9) * 0.13, y + 0.1, z + 2.05, n);
  for (let i = 0; i < 12; i++) m.ellipsoid(x + (streu(i) - 0.5) * 0.5, y + (streu(i, 1) - 0.5) * 0.4, z + 1.68 + 0.36 * (1 - ((T * 2 + i * 0.13) % 1)), 0.014, 0.014, 0.02, '#f3e8c8', 4, 3); // prettier-ignore
  return n;
}
export function omerNacht({ a }) {
  const P = nachtplan(a);
  if (T < a || T > P.bis) return;
  const { boten, leute, drischt, worfelt, roestet, breitet, mahlt, siebt, prueft } = P,
    schild = (id, text, [x, y], hoch = 5) => m.label('omer' + id, text, x, y, Z + hoch, 'mikdash', 'altar');
  boten.forEach((p, i) => {
    male(BOTEN + i, stelle(p, T), { role: 'visitor', frau: false, gewand: ['#cdbb94', '#b9a27a', '#d8cba9'][i] });
    const [x, y] = [PLATZ.koerbe[0], PLATZ.koerbe[1] + i * 2.2];
    if (T > p.zeit.stellt + 0.8 && T < leute[i].zeit.hebt + 0.8) kuppa(m, x + 0.2, y, HOEHE.jisrael, 1);
  });
  leute.forEach((p, i) => male(WERKER + i, stelle(p, T)));

  // Matte: Garben, dann Korn und Stroh
  const [mx, my] = PLATZ.matte,
    geschuettet = leute[0].zeit.schuettet + 1,
    fasst = leute[2].zeit.fasst + 0.6;
  if (T > P.holt - 20 && T < siebt) {
    m.box(mx - 1.7, my - 1.3, Z, 3.4, 2.6, 0.05, '#c8b07a', HOLZ);
    if (T > geschuettet) {
      const u = klemme((T - drischt) / (worfelt - drischt));
      if (T < worfelt)
        for (let i = 0; i < 8; i++) garbe(m, mx + ((i % 4) - 1.5) * 0.66, my + (i < 4 ? -0.4 : 0.4), Z + 0.05 + 0.03 * i * (1 - u), i % 2 ? 0.2 : PI - 0.2, 0.75); // prettier-ignore
      else
        for (let i = 0; i < 4; i++)
          garbe(m, mx - 2.6 + (i % 2) * 0.5, my + 2.4 + floor(i / 2) * 0.5, Z + 0.05, OST, 0.6); // das Stroh liegt daneben
      if (T < fasst) koerner(floor(70 * u), 1.4, 1, mx, my, Z + 0.07);
    }
  }
  // Worfeln: Der Wind nimmt die Spreu mit, das Korn fällt zurück.
  const wo = leute[2].zeit.worfelt;
  if (T > wo && T < roestet - 5)
    for (let i = 0; i < 44; i++) {
      const u = (((T - wo) * 0.6 + i * 0.27) % 1.3) / 1.3,
        leicht = i % 2;
      m.ellipsoid(mx + (streu(i) - 0.5) * 0.8 + (leicht ? 2.4 * u * u : 0), my + 0.9 + (streu(i, 2) - 0.5) * 0.7, Z + (leicht ? 2.9 + 0.5 * sin(u * 3) - 1.8 * u * u : 2.4 + 2.2 * u - 3 * u * u), 0.026, 0.016, 0.012, leicht ? '#efe2b8' : KORN, 4, 3); // prettier-ignore
    }

  // Abuw: ein Rohr aus Kupfer voller Löcher über der Glut
  const [fx, fy] = PLATZ.feuer;
  if (T > drischt - 8 && T < siebt + 10) {
    const glut = klemme((T - drischt + 6) / 5) * (T > breitet ? klemme(1 - (T - breitet) / 14) : 1),
      dreht = T > roestet && T < breitet - 3 ? (T - roestet) * 1.7 : 0;
    m.box(fx - 1.15, fy - 0.6, Z, 2.3, 1.2, 0.12, '#6d635a');
    for (let i = 0; i < 16; i++) m.ellipsoid(fx + (streu(i) - 0.5) * 1.8, fy + (streu(i, 1) - 0.5) * 0.8, Z + 0.15, 0.11, 0.09, 0.07, glut > 0.4 && i % 3 ? '#d8571f' : '#2c2521', 6, 4); // prettier-ignore
    if (glut > 0.1) m.fuege('flammen', { x: fx, y: fy, z: Z + 0.16, breite: 0.9 * glut, hoehe: 0.55 * glut, licht: 0.6 * glut }); // prettier-ignore
    for (const s of [-1, 1]) {
      m.beam([fx + s * 1.25, Z, fy - 0.4], [fx + s * 1.25, Z + 1.25, fy], 0.05, F.bronze, 6, BRONZE);
      m.beam([fx + s * 1.25, Z, fy + 0.4], [fx + s * 1.25, Z + 1.25, fy], 0.05, F.bronze, 6, BRONZE);
    }
    const h = Z + 1.2;
    m.beam([fx - 1.6, h, fy], [fx + 1.6, h, fy], 0.045, '#7d5a34', 7, BRONZE);
    m.beam([fx - 0.95, h, fy], [fx + 0.95, h, fy], 0.36, '#c27f45', 18, BRONZE);
    for (let r = 0; r < 7; r++)
      for (let k = 0; k < 9; k++) {
        const w = dreht + (k / 9) * 2 * PI + (r % 2) * 0.35;
        m.ellipsoid(fx - 0.78 + r * 0.26, fy + cos(w) * 0.36, h + sin(w) * 0.36, 0.035, 0.028, 0.028, '#2a1a10', 5, 4);
      }
    if (dreht) schild(1, 'Abuw: das Feuer erfasst alles', PLATZ.feuer, 4.6);
  }
  if (T > drischt && T < worfelt) schild(0, 'Schlagen mit Rohren, damit das Korn ganz bleibt', PLATZ.matte, 4.9);
  if (T > wo && T < roestet - 5) schild(0, 'Worfeln', PLATZ.matte, 5.4);

  // Ausgebreitet auf dem Boden der Asara, der Wind weht darüber
  const [tx, ty] = PLATZ.tuch,
    streut = leute[2].zeit.streut,
    sammelt = leute[2].zeit.sammelt + 1.2,
    [qx, qy] = PLATZ.muehle;
  if (T > streut && T < sammelt) {
    const u = weich((T - streut) / 8);
    m.ellipsoid(tx, ty, Z, 0.4 + 1.1 * u, 0.35 + 0.75 * u, 0.24 - 0.2 * u, '#b98a3c', 18, 5, KALK);
    koerner(floor(30 + 60 * u), 0.4 + 1.2 * u, 0.35 + 0.85 * u, tx, ty, Z + 0.03, '#a97a33');
    if (u >= 1) schild(2, 'Ausgebreitet: der Wind weht darüber', PLATZ.tuch, 4.6);
  }
  // Die Mühle für Graupen: zwei Steine, der obere wird gedreht
  if (T > P.holt - 20 && T < P.bis) {
    const dreht = T > mahlt && T < siebt - 3 ? (T - mahlt) * 2.4 : 0,
      u = klemme((T - mahlt) / (siebt - mahlt));
    zeichneMuehle(qx, qy, Z, dreht, T < leute[2].zeit.mehl + 1 ? u : 0);
    if (dreht) schild(3, 'Grob gemahlen', PLATZ.muehle, 4.4);
  }
  // Dreizehn Siebe, eines feiner als das andere (Menachot 6:7; 76b)
  const [sx, sy] = PLATZ.sieb,
    nimmt = leute[3].zeit.nimmt;
  if (T > P.holt - 20 && T < P.bis) {
    const n = zeichneSiebe(sx, sy, Z, 13, siebt, T > leute[2].zeit.bringt + 1 && T < nimmt + 1);
    if (n >= 0) schild(4, `Sieb ${n + 1} von 13`, PLATZ.sieb, 4.9);
    if (T > prueft && T < prueft + 6) schild(4, 'Der Schatzmeister prüft: kein Staub', PLATZ.sieb, 4.9);
  }
}

// ---------- Die Darbringung ----------
export const MISCHT = [169.9, 76]; // im Osten des Altars, wo er danach schwingt
function omerplan(a) {
  return behalte(['omer', a].join(), () => {
    const [tx, ty] = MISCHT,
      da = a + 34,
      weg = [VOR_KAMMER, [168.6, 122]]; // prettier-ignore
    const kohen = planen(
      KAMMER,
      [
        { w: [...weg, [168.2, 80], [168.2, ty]], prop: 'solet' },
        { b: da - 2, d: OST },
        { h: 1.6, d: OST, clip: 'Work', prop: undefined, n: 'stellt' },
        { b: da + 9, d: OST },
        { h: 6, min: 6, d: OST, clip: 'Work', n: 'mischt' },
        { b: da + 22, d: OST },
        { h: 1.4, d: OST, clip: 'Work', n: 'hebt' },
        { h: 1, d: WEST, prop: 'solet' },
        { h: 8, min: 8, d: WEST, clip: 'Tenufa', einmal: 8, prop: 'solet', n: 'tenufa' },
        { w: [[168.6, 122], [160, 126], [131.6, 126]] }, // prettier-ignore
        ...kemizaschritte(),
      ],
      a,
    );
    const hilft = planen(
      KAMMER,
      [
        {
          w: [
            [169.8, 130.5],
            [171, 122],
            [171.4, 80],
            [171.4, ty - 1.3],
          ],
          prop: 'gefaess',
        },
        { b: da + 2, d: WEST + 0.9 },
        { h: 5, min: 5, d: WEST + 0.9, clip: 'Pour', prop: 'gefaess', n: 'giesst' },
        { b: da + 16, d: WEST + 0.9, prop: 'kaf' },
        { h: 2.4, d: WEST + 0.9, clip: 'Work', prop: 'kaf', n: 'lewona' },
        { b: da + 34, d: WEST },
        { w: [[171.4, 80], [171, 122], VOR_KAMMER, KAMMER], prop: 'gefaess' },
      ],
      a + 3,
    );
    return { a, kohen, hilft, tisch: [tx, ty], brennt: kohen.zeit.wirft + 3 };
  });
}
/** Wann die Handvoll brennt; danach kommt das Lamm */
export const omerBrennt = (a) => omerplan(a).brennt;
export function omerMincha({ a }) {
  const { kohen, hilft, tisch } = omerplan(a);
  if (T < a || T > kohen.ende + 220) return;
  const [tx, ty] = tisch,
    { stellt, hebt, mischt } = kohen.zeit,
    { giesst, lewona } = hilft.zeit;
  male(DARBRINGER, stelle(kohen, T));
  male(DARBRINGER + 1, stelle(hilft, T));
  if (T > a + 20 && T < hebt + 60) {
    m.cylinder(tx, ty, Z, 0.34, 1.5, F.marmor, 14, 0.3, MARMOR);
    m.cylinder(tx, ty, Z + 1.5, 0.62, 0.12, F.marmor, 20, 0.62, MARMOR);
  }
  if (T > stellt + 0.9 && T < hebt + 0.8) {
    glied(m, 'solet', tx, ty, Z + 1.62, 1.35);
    const z = Z + 1.62 + 0.26,
      oel = klemme((T - giesst - 1) / 3);
    if (oel > 0) m.ellipsoid(tx, ty, z - 0.02, 0.26 * oel, 0.26 * oel, 0.045, T > mischt + 3 ? '#e9d08c' : '#d9b640', 12, 4); // prettier-ignore
    if (oel > 0 && oel < 1) m.beam([tx + 0.5, z + 0.75, ty - 0.45], [tx + 0.05, z + 0.03, ty], 0.025, '#d9b640', 6);
    if (T > lewona + 1.2) for (let i = 0; i < 9; i++) m.ellipsoid(tx + 0.1 + cos(i * 2.4) * 0.028 * i ** 0.6, ty + sin(i * 2.4) * 0.028 * i ** 0.6, z + 0.03 + 0.012 * (i % 3), 0.035, 0.03, 0.028, '#f6eeda', 6, 4); // prettier-ignore
  }
  zeigeKemiza(DARBRINGER + 2, kohen.zeit);
}
// ---------- Für die schnellen Stufen ----------
export const RUNDEN = {
  schnitt: () => ({ ab: 40, dauer: schnittplan(0).bis - 60 }),
  nacht: () => ({ ab: 50, dauer: nachtplan(0).bis - 60 }),
};
