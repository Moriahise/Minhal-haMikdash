// Zwei Orte außerhalb der Höfe, die Sukkot und der Rüsttag des Schabbat brauchen: der Teich Schiloach und das Haus der Tekia
// auf der Mauer des Berges. Maße und Belege stehen in masse.js.
//
// Belegt:
// - »Einen goldenen Krug, der drei Log fasst, füllte er aus dem Schiloach« (Sukka 4:9; Rambam, Temidin 10:7).
// - Das Wasser kommt von der Gichonquelle durch den Tunnel des Königs Chiskijahu (II Könige 20:20; II Chronik 32:30). Es sind
//   »die Wasser des Schiloach, die sacht dahingehen« (Jeschajahu 8:6).
// - Am Rüsttag des Schabbat bläst man von einem hohen Ort (Rambam, Schabbat 5:20; Schabbat 35b). Josephus nennt das Dach der
//   Kammern (Bell. 4,9,12); an der Südwestecke des Berges lag ein Stein mit der Inschrift »Zum Haus der Tekia«.
// - Der Weg: »Straße mit Stufen« vom Teich durch das Stadttal bis an den Berg, etwa acht Meter breit, in großen Platten gelegt,
//   zwei Stufen und ein langer Absatz im Wechsel; am Teich dreimal fünf Stufen mit Absätzen, eine Seite rund 69 Meter lang
//   (Grabungen seit 1894 und seit 2004). Die Mischna nennt den Weg nicht, nur dass man schöpfte und heraufkam.
// ANNAHME: Umriss des Teichs, Wasserstand, gerader Lauf der Straße und ihre niedrigen Mauern; Aufgang und Brüstung am Haus der Tekia.
import {
  CHULDATREPPE as C,
  SCHILOACH as S,
  STRASSE as G,
  TEKIAHAUS as H,
  BERG,
  chuldahoehe,
  chuldastufen,
  schiloachtiefe,
  strassenhoehe,
} from './masse.js';
import { F, MARMOR, PFLASTER, QUADER, WASSER } from './stoffe.js';

const [PX0, PX1, PY0, PY1] = S.platz;
export const imSchiloach = (x, y) => x > PX0 && x < PX1 && y > PY0 && y < PY1;
/** Hier wachsen keine Bäume: um den Teich, an der Straße und vor den Chulda-Toren */
export const freiFuersWasser = (x, y) =>
  (y > PY0 - 26 && y < PY1 + 26 && x > PX0 - 26 && x < PX1 + 26) ||
  (y > 385 && y < PY0 && x > G.x0 - 32 && x < G.x1 + 32);

/** Tritt einer Stufe mit ihrer Stirn nach Süden; unten = wie tief die Stirn reicht */
function stufe(m, x0, x1, y0, y1, z, unten, farbe) {
  m.quad([x0, z, y0], [x0, z, y1], [x1, z, y1], [x1, z, y0], farbe, PFLASTER, [0, 1, 0]);
  m.quad([x0, unten, y1], [x1, unten, y1], [x1, z, y1], [x0, z, y1], farbe, PFLASTER, [0, 0, 1]);
}
const STEINE = ['#d3c6a8', '#cbbd9d', '#d8ccb1'];
/** 52 Stufen vor einem Chulda-Tor, kurze und lange Tritte im Wechsel; x = Mitte des Tors */
export function baueChuldatreppe(m, x) {
  const [a, b] = [x - C.halb, x + C.halb],
    z = (n) => chuldahoehe(x, C.y0) + ((G.oben - chuldahoehe(x, C.y0)) * n) / C.stufen;
  stufe(m, a, b, BERG.y1 + 6, C.y0, z(0), z(1), F.sims);
  for (let i = 0; i < C.stufen; i++) {
    const n = Math.floor(i / 2),
      von = C.y0 + n * C.paar + (i % 2 ? C.paar / 4 : 0),
      bis = C.y0 + n * C.paar + (i % 2 ? C.paar : C.paar / 4);
    stufe(m, a, b, von, bis, z(i + 1), z(Math.min(C.stufen, i + 2)) - (i === C.stufen - 1 ? 1 : 0), i % 2 ? F.sims : '#cfc3a8'); // prettier-ignore
  }
  // Wangen aus Quadern zu beiden Seiten
  for (const [w0, w1] of [
    [a - 1.6, a],
    [b, b + 1.6],
  ])
    // prettier-ignore
    for (let y = BERG.y1 + 6; y < C.y1 - 0.1; y += 6) {
      const bis = Math.min(C.y1, y + 6);
      m.box(w0, y, G.oben - 8, w1 - w0, bis - y, z(chuldastufen(y + 0.01)) + 1.6 - G.oben + 8, F.stein, QUADER);
    }
}
/** Die Straße mit Stufen vom Fuß dieser Treppe bis zum Teich, zu beiden Seiten eine niedrige Mauer */
export function baueStrasse(m) {
  const paar = 1 / G.gefaelle;
  // Unten an der Treppe ein schmaler Vorplatz, zur Straße hin offen
  for (const [a, b] of [
    [190 - C.halb - 1.6, G.x0],
    [G.x1, 190 + C.halb + 1.6],
  ])
    m.box(a, G.y0, G.oben - 6, b - a, 1.4, 7.6, F.stein, QUADER);
  for (let n = 0; ; n++) {
    const unten = G.y1 - n * paar,
      oben = Math.max(G.y0, unten - paar),
      z = S.z + n + 1;
    if (unten < G.y0 + 0.01) break;
    stufe(m, G.x0, G.x1, unten - G.tritt, unten, z - 0.5, z - 1.4, STEINE[2]);
    stufe(m, G.x0, G.x1, oben, unten - G.tritt, z, z - 0.5, STEINE[n % 2]);
    for (const x of [G.x0 - 1.4, G.x1])
      m.box(x, oben, z - 4, 1.4, unten - oben, 6, n % 3 ? F.stein : '#c9bc9c', QUADER);
  }
}

export function baueSchiloach(m) {
  const { x0, x1, y0, y1, z, tritt, stufen, laeufe, absatz, hoch, tief } = S,
    unten = z - tief - 1,
    platte = (a, b, c, d, oben, farbe, stoff = PFLASTER) => b > a && d > c && m.box(a, c, unten, b - a, d - c, oben - unten, farbe, stoff); // prettier-ignore
  // Der Platz ringsum
  platte(PX0, PX1, PY0, y0, z, F.boden);
  platte(PX0, PX1, y1, PY1, z, F.boden);
  platte(PX0, x0, y0, y1, z, F.boden);
  platte(x1, PX1, y0, y1, z, F.boden);
  // Dreimal fünf Stufen mit Absätzen an drei Seiten; der letzte Tritt jedes Laufs ist der Absatz
  for (let i = 0; i < laeufe * stufen; i++) {
    const lang = stufen * tritt + absatz,
      a = Math.floor(i / stufen) * lang + (i % stufen) * tritt,
      b = i % stufen === stufen - 1 ? tritt + absatz : tritt,
      oben = z - (i + 1) * hoch,
      farbe = i % 2 ? '#d8cbb0' : '#cfc0a2';
    platte(x0, x1 - a, y0 + a, y0 + a + b, oben, farbe);
    platte(x0, x1 - a, y1 - a - b, y1 - a, oben, farbe);
    platte(x1 - a - b, x1 - a, y0 + a + b, y1 - a - b, oben, farbe);
  }
  const innen = laeufe * (stufen * tritt + absatz);
  platte(x0, x1 - innen, y0 + innen, y1 - innen, z - tief, '#a59a82');
  // Westwand mit dem Austritt des Wassers
  const M = (y0 + y1) / 2,
    b = 1.6;
  m.box(x0 - 2, y0, z, 2, M - b - y0, 5.2, F.stein, QUADER);
  m.box(x0 - 2, M + b, z, 2, y1 - M - b, 5.2, F.stein, QUADER);
  m.box(x0 - 2, M - b, z + 3.2, 2, 2 * b, 2, F.stein, QUADER);
  m.box(x0 - 2.3, y0 - 0.3, z + 5.2, 2.6, y1 - y0 + 0.6, 0.6, F.sims, MARMOR);
  m.box(x0 - 2.1, M - b, z, 0.2, 2 * b, 3.2, '#1a1613', 0);
  // Es tritt sacht aus und füllt das Becken (Jeschajahu 8:6)
  const w = z - S.wasser,
    farbe = '#6fa3ad';
  m.box(x0 - 2, M - 1.1, z + 0.28, 2, 2.2, 0.04, farbe, WASSER);
  let vor = null;
  for (let i = 0; i <= 8; i++) {
    const u = i / 8,
      p = [x0 + 0.05 + 1.5 * u, z + 0.3 - (0.3 + S.wasser) * u * u];
    if (vor) m.quad([vor[0], vor[1], M - 1.05], [vor[0], vor[1], M + 1.05], [p[0], p[1], M + 1.05 + 0.12 * u], [p[0], p[1], M - 1.05 - 0.12 * u], i > 6 ? '#b9d7da' : '#8fbcc4', WASSER, [0.4, 0.9, 0]); // prettier-ignore
    vor = p;
  }
  let n = 0; // so weit vom Rand beginnt das Wasser
  while (schiloachtiefe(x0 + 30, y0 + n + 0.01) < S.wasser) n += tritt / 6;
  m.box(x0, y0 + n, w - 0.02, x1 - n - x0, y1 - y0 - 2 * n, 0.02, farbe, WASSER);
}

/** Auf der Mauer: ein kleiner Turm mit dem Aufgang, am Eck die Brüstung mit der Inschrift */
export function baueTekiahaus(m) {
  const x0 = BERG.x0 - 6,
    y1 = BERG.y1 + 6,
    { z, turm } = H;
  m.box(x0, turm - 7, z, 6, 7, 7.5, F.stein, QUADER);
  m.box(x0 - 0.3, turm - 7.3, z + 7.5, 6.6, 7.6, 0.6, F.sims, MARMOR);
  m.box(x0 + 1.6, turm - 0.05, z, 2.8, 0.1, 5, '#2b231c', 0);
  // Brüstung nach außen, eineinhalb Ellen hoch; nach innen niedriger
  m.box(x0, turm, z, 0.7, y1 - turm, 1.5, F.stein, QUADER);
  m.box(x0 + 0.7, y1 - 0.7, z, 11.3, 0.7, 1.5, F.stein, QUADER);
  m.box(BERG.x0 - 0.5, turm, z, 0.5, BERG.y1 - turm, 1.1, F.stein, QUADER);
}
