// Menschen, die es nur gibt, solange man ihren Tag mitlebt (daten/ganzer-tag.js): der Mann des Maamad im Hof Jisraels und der
// Sänger, der mittags lehrt. Mit ihnen erscheinen die, von denen dort die Rede ist: die Leser mit der Rolle, die Schüler und
// die Knaben am Duchan. Wer keinen solchen Tag lebt, sieht den Hof wie immer.
// ANNAHME sind alle Plätze und Wege; belegt ist nur, dass der Maamad im Hof beim Korban steht (Taanit 4:2; Middot 2:6) und dass
// die Knaben am Boden stehen, die Köpfe zwischen den Füßen der Levi’im (Arachin 2:6).
import { GAST } from '../daten/gaeste.js';
import { planen, stelle } from './handlung.js';
import { AUGE, M, T, WEST, male, verneige, zeige } from './szene.js';

const DUCHAN = 3000; // die zwölf Sänger (tageslauf.js)
const PLATZ = [179.5, 40]; // im Norden des Hofs Jisraels: Von hier sieht man die Ringe und am Altar vorbei den Ulam

/** o = { hof, dunkel, lesen: [von, bis], singen: [[von, bis], …] } in Sekunden dieses Bildes */
export function gaeste({ hof, dunkel, lesen, singen }) {
  if (AUGE.id === GAST.maamad) maamad(hof, dunkel, lesen);
  else if (AUGE.id === GAST.lehrer) lehre(hof);
  else if (AUGE.id >= DUCHAN && AUGE.id < DUCHAN + 12) knaben(singen);
}
function maamad(hof, dunkel, [von, bis]) {
  const p = stelle(
    planen(
      [201, M + 0.6],
      [
        { b: hof + 22, d: WEST }, // vor den Flügeln, bis sie offen sind
        { w: [[196, M], [184.5, M], [180.4, M - 6], PLATZ], v: 2.6 },
        { b: dunkel - 0.1 * 3600, d: WEST },
        {
          w: [
            [180.4, M - 6],
            [184.5, M],
            [190, M],
            [201, M],
          ],
          v: 1.7,
          n: 'hinaus',
        },
      ],
      hof - 60,
    ),
    T,
  );
  if (p && !p.geht && T > hof + 60 && verneige()) p.s = { ...p.s, clip: 'Prostrate' };
  male(GAST.maamad, p, { role: 'visitor' });
  // Drei lesen, einer hält die Rolle (Taanit 4:3)
  [
    [178, 35.8, 0.4, 'rolle'],
    [176.9, 38, 1.1],
    [180.6, 35.4, -0.2],
  ].forEach(
    ([x, y, d, prop], i) =>
    zeige(GAST.maamad + 10 + i, von + i, bis, [x, y - 6], [
      { w: [[x, y]], prop },
      { b: bis - 6, d, min: 0 },
      { w: [[x, y - 6]] },
    ], { role: i ? 'visitor' : 'scholar' }), // prettier-ignore
  );
}
/** Vor der Kammer der Instrumente, unter dem Hof Jisraels, zur Esrat Naschim hin (Middot 2:6) */
function lehre(hof) {
  const mittag = [hof + 3600, hof + 12 * 3600];
  zeige(GAST.lehrer, ...mittag, [197.6, 46.4], [{ b: mittag[1], d: Math.atan2(3.6, -3) }], { role: 'singer' });
  [
    [201.2, 43.4, 'levi'],
    [202.4, 46.2, 'levi'],
    [200, 41.6, 'singer'],
  ].forEach(([x, y, role], i) =>
    zeige(GAST.lehrer + 20 + i, ...mittag, [x, y], [{ b: mittag[1], d: Math.atan2(197.6 - x, 46.4 - y) }], { role }),
  );
}
function knaben(singen) {
  for (const [von, bis] of singen)
    [59.3, 61.9, 64.5, 70.6, 73.2, 75.8].forEach(
      (y, i) =>
      zeige(GAST.maamad + 30 + i, von + i * 0.7, bis, [177, y > M ? 86 : 49], [
        { w: [[176.2, y]], v: 2.6 },
        { b: bis - 14, d: WEST + (i % 2 ? 0.25 : -0.25), clip: 'Sing' },
        { w: [[177, y > M ? 86 : 49]], v: 2.6 },
      ], { role: 'levi', k: 0.66, jung: true }), // prettier-ignore
    );
}
