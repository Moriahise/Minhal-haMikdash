// Der Dienst, der von selbst läuft: wohin alles rückt, was der Tageslauf des Zweiten Tempels (mikdash/tageslauf.js) zu einer
// Sekunde des Tages zeichnet. Reine Rechnung ohne Zeichnung.
//
// Der Tageslauf rechnet in den Maßen der Mischna (Middot). opfer.js verschiebt alles im Ganzen um den einen, dem man zusieht;
// hier ist der ganze Hof zugleich zu sehen. Darum hat jeder Arbeitsplatz einen festen Kern, in dem nichts gegeneinander rückt
// (Hand, Messer, Tier und Helfer bleiben beieinander), und dazwischen gehen die Wege stetig ineinander über.
// Ellen auf dem Blatt des Hauses (jecheskel.js): x = Osten, y = Süden.
import { standhoehe } from '../mikdash/masse.js';
import { hoeheBei } from './dienst.js';
import { BAU, DUCHAN, HAKEN, HOCH, HOF, INNEN, KAMMERRAUM, KIJOR, bodenhoehe, versperrt } from './jecheskel.js';
import { kohenfrei, kohenhoehe } from './wachorte.js';
import { findeWeg, gerade } from './weg.js';

const { min, max, abs, floor, hypot, atan2, sin, cos } = Math,
  KM = (KAMMERRAUM.x0 + KAMMERRAUM.x1) / 2;

// ---------- Die Arbeitsplätze ----------
/** Acht Marmortische stehen zwischen den Säulen mit den Haken (Middot 3:5): Mitte der Platte; i wie im Tageslauf */
export const MARMORTISCHE = [-15.6, -8.9, -7.1, -0.9, 0.9, 7.1, 8.9, 15.6].map((x) => [x, -28.9]);
/** Haken i des Tageslaufs (blutdienst.js) → Säule dieses Hauses: [x, y] */
export const HAKENORT = [0, 1, 4, 5, 6, 7, 2, 3].map((n) => HAKEN[n]);
/** [x0, x1, y0, y1, nach x, nach y, Streckung x, Streckung y]: das Rechteck des Tageslaufs und wohin seine Mitte rückt */
const kern = (x0, x1, y0, y1, dx, dy) => [x0, x1, y0, y1, (x0 + x1) / 2 + dx, (y0 + y1) / 2 + dy, 1, 1];
/** Ein Punkt eines Weges */
const punkt = (x, y, nx, ny) => [x, x, y, y, nx, ny, 1, 1];
/** Die Ringe: an gewöhnlichen Tagen und an Festen; beim Korban Pessach stehen die Reihen bis zum Altar (Pessachim 5:6) */
const RINGE = [
    // Die erste Reihe; die weiteren, die nur an Festen belegt sind, zu beiden Seiten der Säulen. Der ganze Norden zwischen Ulam
    // und Ostmauer gilt zum Schächten (Rambam, Beit HaBechira 5:16)
    kern(133, 167, 30.5, 40, -149, -75.5),
    kern(133, 152.4, 41.4, 51, -178, -78),
    kern(153.4, 167, 41.4, 51, -137, -78),
  ],
  PESSACHRINGE = [kern(128.4, 170, 30.5, 54, -149, -76.5)],
  // Jom Kippur: die zwei Böcke im Norden des Altars mit denen, die sie halten (Joma 3:9)
  BOCKRINGE = [kern(133, 151, 30.5, 40, -149, -75.5), kern(154, 167, 34, 53, -137, -77)];
/** Der Kijor des Tageslaufs (mikdash/geraetekarten.js) */
const KIJOR_2 = [121, 104];
const KERNE = [
  // Altar, Rampe und was ringsum geschieht: beide Häuser messen hier zweiunddreißig im Geviert
  kern(128.4, 170, 54, 98, -149, -76.5),
  kern(133, 166, 98, 111, -149, -76.5),
  kern(139, 159, 111, 124.5, -149, -76.5),
  ...HAKENORT.map(([hx, hy], i) =>
    kern(129.8 + i * 5.2, 133.8 + i * 5.2, 7, 15.5, hx - (131.8 + i * 5.2), hy + 0.7 - 10),
  ),
  ...MARMORTISCHE.map(([tx, ty], i) => kern(128.6 + i * 5.2, 132.4 + i * 5.2, 21.6, 27.6, tx - (130.5 + i * 5.2), ty - 23.8)), // prettier-ignore
  punkt(169.4, 26.2, 18.6, -26.4),
  // Kijor; der Weg zu ihm
  kern(118, 128.2, 100.5, 112, KIJOR[0] - KIJOR_2[0], KIJOR[1] - KIJOR_2[1]),
  // Duchan: alle Singenden auf dem nördlichen Teil, denn in der Achse des Tores ist er unterbrochen
  kern(170.8, 176, 51, 86, -142, -92.5),
  [177.2, 187, 2, 133, 41.6, 0, 1, 0.7], // der Platz Israels, hier hundert Ellen lang statt hundertfünfunddreißig
  // Die Stufen des Ulam, hier zweiunddreißig breit: Die Reihen der Segnenden stehen enger
  [111.6, 123.4, 46, 95, 117.5 - 157.6, 0, 1, 0.64],
  // Ulam und Heichal mit seinem Gerät
  kern(90, 110.6, 56, 79, -161, -67.5),
  punkt(86, 67.5, -76.4, 0),
  kern(72.5, 81, 56, 64, INNEN.tisch.x - 76, INNEN.tisch.y - 60),
  kern(72.5, 81, 72, 79, INNEN.menora.x - 76, INNEN.menora.y - 75),
  kern(74, 83.4, 65.4, 69.6, INNEN.rauchaltar.x - 78, INNEN.rauchaltar.y - 67.5),
  kern(49, 68, 57, 78, -161, -67.5),
  // Im Norden am Haus entlang: aus der Kammer der Kohanim über den Platz der zwanzig Ellen und den Weg von einer Elle
  punkt(22.5, -9, KM, -68),
  punkt(28.5, -9, KM, -61),
  punkt(33.2, -5.5, KM, -54.5),
  punkt(35, 6, KM + 1, -51),
  punkt(60, 7, -74, -51.5),
  punkt(85, 7.5, -60, -52.4),
  punkt(100, 8, -51.4, -52.6),
  punkt(106, 8, -49.5, -50),
  punkt(113, 9, -45.5, -45),
  punkt(122, 9, -33, -37),
  punkt(122, 20, -30, -30),
  punkt(122, 40, -31, -24),
  // Im Süden ebenso zu den Geräten
  punkt(98.6, 141.4, -74, 54),
  punkt(98.6, 135, -66, 52.4),
  punkt(100, 129, -52.4, 52.5),
  punkt(105, 128.6, -49.5, 50.2),
  punkt(111, 127, -45, 46),
  punkt(120, 126, -33, 45),
  punkt(131.6, 130.8, -17, 48.2), // der Vorrat an Holz an der Südmauer
  punkt(132, 124, -17, 46),
  punkt(140, 129.5, -9, 48.6),
  // Das innere Südtor, rechts neben dem Fuß der Rampe
  punkt(148, 129, 0.4, 48.3),
  punkt(153, 126, 4, 48.2),
  punkt(156, 128.4, 1.6, 50.5),
  punkt(160, 129.4, 0.4, 54),
  punkt(165, 130, 0, 60),
  punkt(169.8, 130.5, 0, 65),
  punkt(171, 136.5, 0, 74),
  punkt(172.2, 142.4, 0, 84),
  punkt(169.6, 128, 0.6, 59),
  punkt(169.4, 125.6, 1.6, 54),
  punkt(169, 121, 6, 47.8),
  punkt(168.8, 117, 13, 42),
  punkt(168.5, 112, 18.5, 35),
];
/** Gewogene Mitte der Kerne: In einem Kern gilt nur er, dazwischen zählt, was näher ist */
function rechne(x, y, ringe) {
  let g = 0,
    a = 0,
    b = 0;
  for (const [x0, x1, y0, y1, nx, ny, sx, sy] of [...KERNE, ...ringe]) {
    const qx = max(x0 - x, 0, x - x1),
      qy = max(y0 - y, 0, y - y1),
      w = 1 / (1e-5 + (qx * qx + qy * qy) ** 1.6);
    g += w;
    a += w * (nx + (x - (x0 + x1) / 2) * sx);
    b += w * (ny + (y - (y0 + y1) / 2) * sy);
  }
  return [a / g, b / g];
}
// Die Karte steht fest: Jeder Knoten eines Netzes von einer halben Elle wird höchstens einmal gerechnet
const X0 = 10,
  Y0 = -24,
  BREIT = 366,
  HOCHKANT = 360,
  netze = Object.fromEntries(
    Object.entries({ sonst: RINGE, pessach: PESSACHRINGE, boecke: BOCKRINGE }).map(([art, ringe]) => [
      art,
      { art, ringe, werte: null },
    ]),
  );
let blatt = netze.sonst;
/** Welche Ordnung im Norden gilt: 'pessach' oder 'boecke', sonst die gewöhnliche */
export function setzeOrdnung(art) {
  blatt = netze[art] ?? netze.sonst;
  blatt.werte ??= new Float32Array(BREIT * HOCHKANT * 2).fill(NaN);
}
setzeOrdnung();
/** Die Ordnung zur Stunde h: Das Korban Pessach braucht den ganzen Norden, und an Jom Kippur stehen dort die Böcke */
export function ordnungUm(liste, h) {
  const um = (muster) => liste.find((e) => muster.test(e.title))?.h,
    pessach = um(/^Korban Pesach/),
    [von, bis] = [um(/^Tevila 2/), um(/^Vidui 3/)];
  if (pessach && h > pessach - 0.02 && h < pessach + 1.4) return 'pessach';
  return von && h > von && h < bis + 0.2 ? 'boecke' : 'sonst';
}
function knoten(i, j) {
  const k = (j * BREIT + i) * 2,
    { werte, ringe } = blatt;
  if (Number.isNaN(werte[k])) [werte[k], werte[k + 1]] = rechne(X0 + i / 2, Y0 + j / 2, ringe);
  return k;
}
/** Ein Punkt des Tageslaufs auf dem Blatt des Hauses; schreibt in aus[0], aus[1] */
export function karte(x, y, aus = [0, 0]) {
  const u = max(0, min(BREIT - 1.001, (x - X0) * 2)),
    v = max(0, min(HOCHKANT - 1.001, (y - Y0) * 2)),
    i = floor(u),
    j = floor(v),
    [p, q] = [u - i, v - j],
    netz = blatt.werte,
    [a, b, c, d] = [knoten(i, j), knoten(i + 1, j), knoten(i, j + 1), knoten(i + 1, j + 1)];
  for (let n = 0; n < 2; n++)
    aus[n] = (netz[a + n] * (1 - p) + netz[b + n] * p) * (1 - q) + (netz[c + n] * (1 - p) + netz[d + n] * p) * q;
  return aus;
}

// ---------- Die Blätter ----------
// Nicht jeder geht denselben Weg: Ein Blatt ist eine eigene Regel für einen Teil der Leute.
const IN_DER_KAMMER = (x, y) => y > 136 && x > 162 && x < 187.5;
/** Gelost und Schma gelesen wird im Süden des inneren Hofes, wie in den Rollen (wachorte.js, opfer.js) */
const LOS = [-25 - 175, 38 - 144.7];
const nordtor = (x, y, aus) => {
  aus[0] = max(-3, min(3, (y - 8) * 0.3));
  aus[1] = -50 - max(0, 122 - x) * 0.5 - max(0, 5 - y) * 1.2;
  return aus;
};
/** Was im Frauenhof geschieht, geschieht hier im äußeren Hof vor dem inneren Osttor; einen Frauenhof nennt Jecheskel nicht */
const OSTWEG = [[187.5, 76], [206, 90], [240, 105], [260, 125], [327, 143]], // prettier-ignore
  QUER = [[0, -49], [32, -35.5], [103, 35.5], [135, 49]]; // prettier-ignore
const entlang = (reihe, v) => {
  let i = 1;
  while (i < reihe.length - 1 && v > reihe[i][0]) i++;
  const [[a, p], [b, q]] = [reihe[i - 1], reihe[i]];
  return p + ((q - p) * (v - a)) / (b - a);
};
/** Wer das Wasser, das Fass oder die Arawa bringt (mikdash/sukkot.js), kommt durch das Südtor statt durch das Wassertor */
const HOHEPRIESTER = 3900;
const vomWasser = (id) => id >= 3860 && id < 3916;
/** Was im Tageslauf bei (x, y) steht, auf dem Blatt des Hauses; null = das gibt es hier nicht */
export function ortVon({ x, y, tier = false, volk = false, steht = false, id = 0 }, aus = [0, 0]) {
  // Die zwei, die vor dem Schabbat blasen, standen auf dem Dach der Kammern; hier (Annahme) auf dem Duchan
  if (id === 3868 || id === 3869) {
    aus[0] = 31.6;
    aus[1] = -26 - (id - 3868) * 2.2;
    return aus;
  }
  // Wer nach dem Morgenlicht schaut, stand dort auf dem Dach; hier steht er vor denen, die auf sein Wort warten
  if (id === 3560 || id === 3561) {
    aus[0] = -53.5 - (id - 3560) * 1.5;
    aus[1] = -49.5 + (id - 3560) * 2.5;
    return aus;
  }
  if (x >= 187.5 && x < 327 && y > 0 && y < 135) {
    aus[0] = entlang(OSTWEG, x);
    aus[1] = entlang(QUER, y);
    return aus;
  }
  if (x < 10 || x > 187.5 || y < -24 || y > 150) return null;
  if (IN_DER_KAMMER(x, y) && steht) {
    aus[0] = x + LOS[0];
    aus[1] = y + LOS[1];
    return aus;
  }
  if (id === HOHEPRIESTER && y < 14 && x > 130) {
    // Zur Tewila geht er zum inneren Südtor, in dessen Mauer seine Mikwe liegt (mikwen.js; Joma 3:3)
    aus[0] = 0;
    aus[1] = 48 + (14 - y) * 0.8;
    return aus;
  }
  // »Zwischen Ulam und Altar« steht sein Stier (Joma 3:8)
  if (blatt.art === 'boecke' && x > 128 && x < 140 && y > 49 && y < 60.5) {
    aus[0] = x - 158;
    aus[1] = y - 71;
    return aus;
  }
  // Tiere und wer sie bringt, kommen durch das innere Nordtor, an dem die Tische zum Schächten stehen (40:39–41)
  if ((tier || volk) && x < 122 && y < 30) return nordtor(x, y, aus);
  if (vomWasser(id) && y > 122.5 && x < 147) {
    aus[0] = max(-3, (x - 147) * 0.12);
    aus[1] = 48.3 + max(0, y - 131) * 1.4;
    return aus;
  }
  if (volk && y > 100 && x < 130) return null;
  karte(x, y, aus);
  // Neben dem Nordtor springen zwei Kammern vor (40:38, 44): Auch dort steht man davor
  if (aus[1] < -39.5 && aus[1] > -50 && abs(aus[0]) > 8.5 && abs(aus[0]) < 23.5) {
    if (abs(aus[0]) < 10.2) aus[0] = Math.sign(aus[0]) * 8.5;
    else aus[1] = -39.5;
  }
  // Auf dem Platz Israels steht die Kammer der Söhne Zadoks (40:46): Wer dort stünde, steht davor
  if (x > 177 && aus[1] > 7.6 && aus[1] < 24.4) aus[0] = 35.2 + (aus[0] - 36.6) * 0.34;
  return aus;
}
/** Diese gehören zum Volk; sie dienen nicht und nehmen andere Wege */
export const istVolk = (rolle) => !['priest', 'gadol', 'levite', 'musician', 'singer', 'leviguard'].includes(rolle);
/** Worauf man auf dem Blatt des Hauses steht */
export function boden(x, y) {
  if (x >= DUCHAN.x0 && x <= DUCHAN.x1 && abs(y) >= DUCHAN.y0 && abs(y) <= DUCHAN.y1) return HOCH.innen + DUCHAN.hoch;
  if (y < -54.4 && x < -50) return kohenhoehe(x, y);
  return hoeheBei(x, y) ?? bodenhoehe(x, y) ?? 0;
}
/** Wer im Tageslauf bei (x, y, h) steht, steht hier auf dieser Höhe */
export function hoehe(x, y, h, nx, ny) {
  // Auf dem Duchan: Dort zählt seine oberste Stufe
  if (x > 172 && x < 176 && y > 50 && y < 87 && h > 15.9) return boden(nx, ny) + max(0, h - 16);
  const ueber = h - standhoehe(x, y);
  return boden(nx, ny) + (abs(ueber) > 0.05 && abs(ueber) < 12 ? ueber : 0);
}
/** Wo jemand gehen kann: im inneren Hof und im Haus wie ein Kohen, durch die inneren Tore hinaus */
export function frei(x, y) {
  if (x > DUCHAN.x0 - 0.6 && x < DUCHAN.x1 + 0.6 && abs(y) < DUCHAN.y1 + 0.6) return true; // drei Stufen hinauf
  if (abs(x) < 4.4 && abs(y) > HOF.innen - 2 && abs(y) < 90) return true;
  if (max(abs(x), abs(y)) < HOF.innen || x < -HOF.innen) return kohenfrei(x, y) || imHaus(x, y);
  return !versperrt(x, y, 0.3);
}
const imHaus = (x, y) =>
  (x < BAU.vorn.x1 + 1 && x > INNEN.heichal.x1 && abs(y) < 4.5) ||
  (x <= INNEN.heichal.x1 && x > INNEN.kodesch.x0 && abs(y) < 9.5);

/** Die Richtung d (0 = Süden, π/2 = Osten) an ihrem neuen Ort: wohin ein kleiner Schritt dort führt */
export function richtung(wer, d) {
  const e = 0.4,
    a = ortVon(wer),
    b = ortVon({ ...wer, x: wer.x + sin(d) * e, y: wer.y + cos(d) * e });
  if (!a || !b || hypot(b[0] - a[0], b[1] - a[1]) < 0.05 || hypot(b[0] - a[0], b[1] - a[1]) > 2) return d;
  return atan2(b[0] - a[0], b[1] - a[1]);
}

// ---------- Wer nachkommt ----------
// Nicht jeder Weg des Zweiten Tempels hat hier ein Gegenstück, und manche Tore bleiben zu. Springt der Ort, den der Tageslauf
// nennt, geht die Figur zu Fuß hin; wer auftaucht, kommt durch ein Tor, und wer fertig ist, geht durch eines hinaus.
const TORE = [
    { x: 0, y: -62, volk: true },
    { x: 0, y: 62, volk: true },
    { x: 62, y: 0, volk: true, ost: true },
    { x: KM, y: -62, volk: false },
  ],
  // Vom äußeren Hof geht man durch die Tore im Norden und Süden (46:9)
  AUSSENTORE = [-1, 1].map((v) => ({ x: 0, y: v * 158, volk: true })),
  GEHT = 4.6, // Ellen je Sekunde: zügig, wie Kohanim im Dienst
  FERN = 3; // ab so vielen Ellen wird ein Weg um die Mauern gesucht
const nahe = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
/** @param ostOffen () => boolean: Steht das innere Osttor offen? (Jecheskel 46:1) */
export function erzeugeFolger({ ostOffen = () => false } = {}) {
  const alle = new Map();
  let runde = 0,
    begonnen = false;
  const tor = (p, volk) =>
    (p[0] > 70 || abs(p[1]) > 70 ? AUSSENTORE : TORE).filter((t) => (!t.ost || ostOffen()) && (t.volk || !volk) && (t.volk || p[0] < -20)).reduce((a, t) => (!a || nahe(p, [t.x, t.y]) < nahe(p, a) ? [t.x, t.y] : a), null); // prettier-ignore
  const amTor = (p) =>
    [...TORE, ...AUSSENTORE].some((t) => nahe(p, [t.x, t.y]) < 14) || (abs(p[1]) > 53 && abs(p[0]) < 60) || p[0] < -70;
  function geh(f, ziel, dt) {
    let rest = dt * min(9, GEHT + nahe(f.p, ziel) * 0.07);
    if (nahe(f.p, ziel) <= max(0.02, rest)) {
      f.p = [...ziel];
      f.weg = null;
      return true;
    }
    if (nahe(f.p, ziel) > FERN && (!f.weg || nahe(f.weg.at(-1), ziel) > 2.5)) {
      const anfang = frei(...f.p) ? f.p : f.p.map((v, i) => v + max(-1, min(1, ziel[i] - v)));
      f.weg = gerade(frei, anfang, ziel, 1) ? [ziel] : (findeWeg(frei, anfang, ziel, { hoechstens: 9000 }) ?? [ziel]);
      if (nahe(f.weg.at(-1), ziel) > 1.5) f.weg.push(ziel);
      f.weg = f.weg.map((p) => [...p]);
    } else if (!f.weg) f.weg = [[...ziel]];
    f.weg[f.weg.length - 1] = [...ziel];
    while (rest > 0 && f.weg.length) {
      const [x, y] = f.weg[0],
        weit = nahe(f.p, f.weg[0]);
      if (weit <= rest) {
        f.p = [x, y];
        rest -= weit;
        f.weg.shift();
      } else {
        f.d = atan2(x - f.p[0], y - f.p[1]);
        f.p = [f.p[0] + ((x - f.p[0]) * rest) / weit, f.p[1] + ((y - f.p[1]) * rest) / weit];
        rest = 0;
      }
    }
    if (!f.weg.length) f.weg = null;
    return !f.weg;
  }
  return {
    /** Neuer Tag, Sprung der Uhr oder Zeitraffer: Jeder steht gleich an seinem Platz */
    vergiss() {
      alle.clear();
      begonnen = false;
    },
    /**
     * liste = [{ nr, ort: [x, y], volk, … }]; dt = Sekunden seit dem letzten Bild. Gibt [{ …, ort, geht, d, wer }] zurück: geht = noch
     * auf dem Weg zu seinem Platz. Wer aus der Liste verschwand, ist dabei, bis er durch ein Tor ist.
     */
    folge(liste, dt) {
      runde++;
      const aus = [];
      for (const q of liste) {
        let f = alle.get(q.nr);
        if (!f) {
          const herein = begonnen && dt > 0 && !amTor(q.ort) && !q.bleibt ? tor(q.ort, q.volk) : null;
          alle.set(q.nr, (f = { p: herein ?? [...q.ort], weg: null, d: 0 }));
        }
        f.runde = runde;
        f.q = q;
        const da = geh(f, q.ort, dt);
        aus.push(da ? { ...q, geht: false } : { ...q, ort: [...f.p], geht: true, d: f.d });
      }
      for (const [nr, f] of alle) {
        if (f.runde === runde) continue;
        f.heim ??= amTor(f.p) || f.q.bleibt ? f.p : tor(f.p, f.q.volk);
        if (!(dt > 0) || f.q.bleibt || geh(f, f.heim, dt) || amTor(f.p)) alle.delete(nr);
        else aus.push({ ...f.q, ort: [...f.p], geht: true, heim: true, d: f.d });
      }
      begonnen = true;
      return aus;
    },
    zahl: () => alle.size,
  };
}
