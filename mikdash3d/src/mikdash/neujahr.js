// Rosch HaSchana: ein Schofar in der Mitte, zwei silberne Trompeten zu beiden Seiten.
//
// Belegt:
// - »Ein Schofar und zwei Trompeten an den Seiten; das Schofar lang, die Trompeten kurz, denn das Gebot des Tages ist das
//   Schofar« (Rosch HaSchana 3:3; Rambam, Schofar 1:2), nach Tehillim 98:6. So nur »vor dem König«: im Mikdasch, an den östlichen Toren
//   und auf dem Berg (Rosch HaSchana 27a).
// - Tekia, Terua, Tekia, dreimal (4:9); nach Malchujot, nach Sichronot und nach Schofarot (Rabbi Akiwa, 4:5; Rambam 3:7).
// - Auch am Schabbat bläst man im Mikdasch (4:1).
// - Das Horn: gebogen, vom Widder (Rambam 1:1, wie Rabbi Jehuda, 26b); die Mischna nennt das gerade Horn des Ja’el, mit Gold belegt. Gold
//   darf nicht dort sein, wo der Mund anliegt (27a): Der Ring sitzt dahinter.
//
// ANNAHME: dass es nach dem Mussaf und seinem Lied geschieht, auf der obersten Stufe vor Nikanor, dem Volk in der Esrat
// Naschim zugewandt; dass alle drei Kohanim sind, denn die Trompeten sind den Kohanim gegeben (Bamidbar 10:8); Tempo und Tonhöhe.
import { planen, stelle } from './handlung.js';
import { behalte } from './ringdienst.js';
import { HOEHE } from './masse.js';
import { KAMMER, M, OST, T, VOR_KAMMER, WEST, m, male } from './szene.js';

/** Wer das Schofar bläst; die beiden mit den Trompeten sind +1 und +2 */
export const BAAL_TEKIA = 3990;
/** Eine Reihe, Tekia, Terua, Tekia, dauert so lange (ton/klaenge.js, schofar) */
export const REIHE = 9;
const VORN = 201,
  SPRECHEN = 26, // so lange die Berachot vor jeder Reihe dauern; Annahme
  WEG = 52,
  BERACHOT = [
    ['Malchujot', 'dass Er König ist'],
    ['Sichronot', 'dass Er gedenkt'],
    ['Schofarot', 'der Klang des Schofars'],
  ];
export const REIHEN = BERACHOT.length;
/** Wann die Reihe k beginnt, wenn sie um a aus der Kammer gehen */
export const reiheAb = (a, k) => a + WEG + SPRECHEN + k * (REIHE + SPRECHEN);
export const schofarEnde = (a) => reiheAb(a, REIHEN - 1) + REIHE + 40;
export const schofarplan = (a) =>
  behalte(['schofar', a].join(), () =>
    [0, -1, 1].map((s, i) => {
      const ort = [VORN - (s ? 0.6 : 0), M + s * 2.1];
      return planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [168.6, 124], [169.6, M + 6], [179, M + s * 1.6], [190, M + s * 2.1], ort], v: 3, prop: s ? 'chazozra' : 'schofar' }, // prettier-ignore
          ...BERACHOT.flatMap((_, k) => [
            { b: reiheAb(a, k), d: OST, n: 'steht' + k },
            { h: REIHE, min: REIHE, d: OST, clip: 'Trumpet', ...(s ? {} : { klang: 'schofar', klangNach: 0.4 }), n: 'reihe' + k },
          ]), // prettier-ignore
          { h: 5, d: OST },
          { h: 1, d: WEST },
          { w: [[179, M + s * 1.6], [169.6, M + 6], [168.6, 124], VOR_KAMMER, KAMMER], v: 2.8 }, // prettier-ignore
        ],
        a + i * 0.8,
      );
    }),
  );
export function schofarblasen(a) {
  if (T < a || T > schofarEnde(a) + 60) return;
  schofarplan(a).forEach((p, i) => male(BAAL_TEKIA + i, stelle(p, T)));
  BERACHOT.forEach(([name, was], k) => {
    const ab = reiheAb(a, k),
      schild = (text) => m.label('schofar', text, VORN + 1, M, HOEHE.kohanim + 9, 'mikdash', 'women');
    if (T > ab - SPRECHEN + 2 && T < ab) schild(`${name}: ${was}`);
    else if (T >= ab && T < ab + REIHE) schild('Tekia · Terua · Tekia');
  });
}
/** Für die schnellen Stufen: vom Schritt durch das Tor bis nach der letzten Reihe */
export const SCHOFAR_RUNDE = { ab: 30, dauer: schofarEnde(0) - 45 };
