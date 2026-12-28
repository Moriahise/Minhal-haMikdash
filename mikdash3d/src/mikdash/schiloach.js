// Zwei Orte außerhalb der Höfe, die Sukkot und der Rüsttag des Schabbat brauchen: der Teich Schiloach und das Haus der Tekia
// auf der Mauer des Berges. Maße und Belege stehen in masse.js.
//
// Belegt:
// - »Einen goldenen Krug, der drei Log fasst, füllte er aus dem Schiloach« (Sukka 4:9; Rambam, Temidin 10:7).
// - Das Wasser kommt von der Gichonquelle durch den Tunnel des Königs Chiskijahu (II Könige 20:20; II Chronik 32:30). Es sind
//   »die Wasser des Schiloach, die sacht dahingehen« (Jeschajahu 8:6).
// - Am Rüsttag des Schabbat bläst man von einem hohen Ort (Rambam, Schabbat 5:20; Schabbat 35b). Josephus nennt das Dach der
//   Kammern (Bell. 4,9,12); an der Südwestecke des Berges lag ein Stein mit der Inschrift »Zum Haus der Tekia«.
// ANNAHME: Umriss des Teichs, Ablauf im Osten, Aufgang und Brüstung auf der Mauer.
import { SCHILOACH as S, TEKIAHAUS as H, BERG } from './masse.js';
import { F, MARMOR, PFLASTER, QUADER, WASSER } from './stoffe.js';

const [PX0, PX1, PY0, PY1] = S.platz;
export const imSchiloach = (x, y) => x > PX0 && x < PX1 && y > PY0 && y < PY1;
/** Hier wachsen keine Bäume: um den Teich und auf dem Weg hinauf zu den Chulda-Toren */
export const freiFuersWasser = (x, y) => x > PX0 - 26 && x < PX1 + 26 && y > 400 && y < PY1 + 24;

export function baueSchiloach(m) {
  const { x0, x1, y0, y1, z, tritt, stufen, hoch, tief } = S,
    unten = z - tief - 1,
    platte = (a, b, c, d, oben, farbe, stoff = PFLASTER) => b > a && d > c && m.box(a, c, unten, b - a, d - c, oben - unten, farbe, stoff); // prettier-ignore
  // Der Platz ringsum
  platte(PX0, PX1, PY0, y0, z, F.boden);
  platte(PX0, PX1, y1, PY1, z, F.boden);
  platte(PX0, x0, y0, y1, z, F.boden);
  platte(x1, PX1, y0, y1, z, F.boden);
  // Stufen an drei Seiten
  for (let i = 0; i < stufen; i++) {
    const a = i * tritt,
      oben = z - (i + 1) * hoch,
      farbe = i % 2 ? '#d8cbb0' : '#cfc0a2';
    platte(x0, x1 - a, y0 + a, y0 + a + tritt, oben, farbe);
    platte(x0, x1 - a, y1 - a - tritt, y1 - a, oben, farbe);
    platte(x1 - a - tritt, x1 - a, y0 + a + tritt, y1 - a - tritt, oben, farbe);
  }
  const innen = stufen * tritt;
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
    farbe = '#6fa3ad',
    rand = S.wasser / hoch - 1; // so viele Stufen stehen trocken
  m.box(x0 - 2, M - 1.1, z + 0.28, 2, 2.2, 0.04, farbe, WASSER);
  let vor = null;
  for (let i = 0; i <= 8; i++) {
    const u = i / 8,
      p = [x0 + 0.05 + 1.5 * u, z + 0.3 - (0.3 + S.wasser) * u * u];
    if (vor) m.quad([vor[0], vor[1], M - 1.05], [vor[0], vor[1], M + 1.05], [p[0], p[1], M + 1.05 + 0.12 * u], [p[0], p[1], M - 1.05 - 0.12 * u], i > 6 ? '#b9d7da' : '#8fbcc4', WASSER, [0.4, 0.9, 0]); // prettier-ignore
    vor = p;
  }
  const n = Math.ceil(rand) * tritt;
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
