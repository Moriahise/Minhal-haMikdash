// Prüft die Maße des maßstäblichen Modells gegen Mischna Middot und Rambam, Beit HaBechira.
// Aufruf: node tests/masse.mjs (ohne Browser)
import * as K from '../src/mikdash/masse.js';
let fehler = 0,
  n = 0;
const gleich = (name, ist, soll) => {
  n++;
  if (Math.abs(ist - soll) > 1e-6) {
    fehler++;
    console.log(`FALSCH ${name}: ${ist} statt ${soll}`);
  }
};
const { summe, ASARA, BERG, NASHIM, ALTAR, HEICHAL, HOEHE, TOR } = K,
  T = 1 / 6;
gleich('Middot 5:1 Asara West–Ost', summe(K.KETTE_WO), 187);
gleich('Middot 5:2 Asara Nord–Süd', summe(K.KETTE_NS), 135);
gleich('Middot 4:7 Haus West–Ost', summe(K.HEICHAL_WO), 100);
gleich('Middot 4:7 Haus Nord–Süd', summe(K.HEICHAL_NS), 70);
gleich('Middot 4:6 Haus Höhe', summe(K.HEICHAL_H), 100);
gleich('Middot 3:6 Stufen des Ulam: Auftritte', summe(K.ULAMSTUFEN.map((v) => ['', v])), 19);
gleich('Middot 3:6 zwölf Stufen', K.ULAMSTUFEN.length, 12);
gleich('Middot 2:1 Tempelberg West–Ost', BERG.x1 - BERG.x0, 500);
gleich('Middot 2:1 Tempelberg Nord–Süd', BERG.y1 - BERG.y0, 500);
gleich('Middot 2:5 Ezrat Naschim lang', NASHIM.x1 - NASHIM.x0, 135);
gleich('Asara lang', ASARA.x1 - ASARA.x0, 187);
gleich('Asara breit', ASARA.y1 - ASARA.y0, 135);
gleich('Middot 3:1 Altar West–Ost', ALTAR.x1 - ALTAR.x0, 32);
gleich('Middot 3:1 Altar Nord–Süd', ALTAR.y1 - ALTAR.y0, 32);
gleich('Middot 3:3 Rampe breit', ALTAR.rampe.x1 - ALTAR.rampe.x0, 16);
gleich('Rambam 2:5 Altar mit Hörnern 58 Tefachim', ALTAR.hoerner / T, 58);
gleich('Rambam 2:7 roter Faden auf halber Höhe', ALTAR.faden, ALTAR.hoerner / 2);
gleich('Middot 3:6 zwischen Ulam und Altar', ALTAR.x0 - HEICHAL.x1, 22);
gleich('Middot 5:1 hinter dem Haus', HEICHAL.x0, 11);
gleich('Middot 4:7 vorn breiter: je 15', HEICHAL.hinten[0] - HEICHAL.vorn[0], 15);
gleich('Heichal innen lang', HEICHAL.kodesch[1] - HEICHAL.kodesch[0], 40);
gleich('Heichal innen breit', HEICHAL.innen[1] - HEICHAL.innen[0], 20);
gleich('Kodesch HaKodaschim', HEICHAL.kodaschim[1] - HEICHAL.kodaschim[0], 20);
gleich('Joma 5:1 Traksin', HEICHAL.traksin[1] - HEICHAL.traksin[0], 1);
gleich('Tore breit', TOR.b, 10);
gleich('Tore hoch', TOR.h, 20);
gleich('Middot 2:3 zwölf Stufen im Chel', HOEHE.nashim, 6);
gleich('Middot 2:5 fünfzehn Stufen', HOEHE.jisrael - HOEHE.nashim, 7.5);
gleich('Middot 2:6 Kohanim 2½ höher', HOEHE.kohanim - HOEHE.jisrael, 2.5);
gleich('Middot 3:6 Haus 6 höher', HOEHE.heichal - HOEHE.kohanim, 6);
// Standhöhen an festen Punkten
for (const [x, y, z, name] of [
  [60, 20, HOEHE.kohanim, 'Hof der Kohanim'],
  [181, 20, HOEHE.jisrael, 'Hof Jisraels'],
  [260, 60, HOEHE.nashim, 'Ezrat Naschim'],
  [75, 67.5, HOEHE.heichal, 'Heichal'],
  [149, 76, HOEHE.kohanim + ALTAR.maaracha, 'auf dem Altar'],
  [149, 122.5, HOEHE.kohanim, 'Fuß der Rampe'],
  [370, 200, 0, 'Osten des Tempelbergs'],
])
  gleich('Standhöhe ' + name, K.standhoehe(x, y), z);
console.log(`Maße: ${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
