// Die Geräte des Dienstes an ihren Plätzen, jedes mit Karte. Was jemand in der Hand hält, fehlt an seinem Platz; wer es
// zurücklegt, bei dem liegt es wieder da. Dazu das Wasser aus dem Kijor. Gezeichnet wird in die bewegte Schicht.
//
// Belegt sind Gerät, Stoff, Platz und Gebrauch, soweit die Karte eine Quelle nennt. ANNAHME sind Umriss, Größe und Zahl
// der gezeigten Stücke: »Sie brachten dreiundneunzig Geräte aus Silber und Gold heraus« (Tamid 3:4), hier stehen acht.
import { Mesh3D } from '../scene/mesh3d.js';
import { ASARA, HEICHAL, HOEHE } from './masse.js';
import { AUF_DEM_TISCH, GERAETE, KIJOR, LEHNE, TISCH } from './geraetekarten.js';
import { BRONZE, F, GOLDM, SILBER, WASSER } from './stoffe.js';

const Z = HOEHE.kohanim,
  B = HEICHAL.boden,
  M = ASARA.mitte,
  { sin, cos, PI, hypot, floor, max } = Math;

const stelle = (i) => [TISCH.x + 0.5 + (i % 4), TISCH.y + 0.5 + floor(i / 4)];

// ---------- Formen, einmal gebaut ----------
const FORMEN = {
  // Wie ein flaches, rundes Becken (figuren.mjs, »misrak«)
  misrak(m) {
    m.cylinder(0, 0, 0, 0.1, 0.05, F.silber, 14, 0.16, SILBER);
    m.cylinder(0, 0, 0.05, 0.16, 0.17, F.silber, 18, 0.27, SILBER);
    m.cylinder(0, 0, 0.22, 0.24, 0.005, '#8f959c', 18, 0.24, SILBER);
  },
  krug_gold: (m) => krug(m, F.gold, GOLDM, 1),
  krug_silber: (m) => krug(m, F.silber, SILBER, 0.92),
  becher(m) {
    m.cylinder(0, 0, 0, 0.13, 0.04, F.gold, 14, 0.13, GOLDM);
    m.cylinder(0, 0, 0.04, 0.04, 0.16, F.gold, 10, 0.05, GOLDM);
    m.cylinder(0, 0, 0.2, 0.08, 0.26, F.gold, 16, 0.17, GOLDM);
  },
  kaf(m) {
    m.cylinder(0, 0, 0, 0.12, 0.12, F.gold, 16, 0.24, GOLDM);
    m.beam([0, 0.1, 0.2], [0, 0.16, 0.44], 0.03, F.gold, 7, GOLDM);
    m.cylinder(0, 0, 0.06, 0.1, 0.12, '#f1c75f', 14, 0.13, GOLDM);
  },
  schuessel(m) {
    m.cylinder(0, 0, 0, 0.16, 0.14, F.silber, 18, 0.36, SILBER);
    m.cylinder(0, 0, 0.13, 0.33, 0.005, '#9aa0a7', 18, 0.33, SILBER);
  },
  /** Blatt mit Rand nach Norden, der Stiel liegt nach Süden, damit man ihn greift. */
  machta(m) {
    const s = F.silber;
    m.box(-0.3, -0.62, 0.02, 0.6, 0.72, 0.03, s, SILBER);
    for (const x of [-0.3, 0.27]) m.box(x, -0.62, 0.05, 0.03, 0.72, 0.11, s, SILBER);
    m.box(-0.3, 0.07, 0.05, 0.6, 0.03, 0.11, s, SILBER);
    m.beam([0, 0.1, 0.08], [0, 0.07, 1.25], 0.04, s, 8, SILBER);
    m.ellipsoid(0, 1.27, 0.07, 0.06, 0.06, 0.06, s, 8, 5, SILBER);
  },
  /** Lehnt nach Osten an der Rampe; vom Boden zwei und eine halbe Elle hoch */
  schaufel(m) {
    m.beam([-0.95, 0.05, 0], [-0.08, 3.1, 0], 0.045, F.bronze, 7, BRONZE);
    m.box(-0.36, -0.24, 2.6, 0.24, 0.48, 0.62, F.bronze, BRONZE);
  },
  gabel(m) {
    m.beam([-0.95, 0.05, 0], [-0.12, 2.95, 0], 0.045, F.bronze, 7, BRONZE);
    m.beam([-0.16, 2.85, -0.2], [-0.16, 2.85, 0.2], 0.04, F.bronze, 6, BRONZE);
    for (const y of [-0.2, 0, 0.2]) m.beam([-0.16, 2.85, y], [-0.06, 3.4, y], 0.03, F.bronze, 6, BRONZE);
  },
  topf(m) {
    m.cylinder(0, 0, 0, 0.26, 0.55, F.bronze, 16, 0.4, BRONZE);
    m.cylinder(0, 0, 0.55, 0.4, 0.05, F.bronze, 16, 0.43, BRONZE);
    m.ellipsoid(0, 0, 0.52, 0.36, 0.36, 0.05, '#8d867d', 12, 4);
  },
  pesachter(m) {
    m.cylinder(0, 0, 0, 0.55, 1, F.bronze, 22, 0.68, BRONZE);
    m.cylinder(0, 0, 1, 0.68, 0.07, F.bronze, 22, 0.73, BRONZE);
    m.cylinder(0, 0, 1.03, 0.62, 0.005, '#3b2c1d', 22, 0.62);
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++)
        m.ellipsoid(s * (0.75 + 0.03 * i), 0.05 * (i % 2), 0.95 - i * 0.14, 0.035, 0.05, 0.085, F.bronze, 6, 4, BRONZE);
  },
  teni(m) {
    m.cylinder(0, 0, 0, 0.26, 0.5, F.gold, 20, 0.36, GOLDM);
    m.cylinder(0, 0, 0.5, 0.36, 0.05, '#f3cc68', 20, 0.38, GOLDM);
    m.ellipsoid(0, 0, 0.44, 0.32, 0.32, 0.08, '#8d867d', 12, 4);
  },
  kus: (m) => krug(m, F.gold, GOLDM, 0.85),
  lampenzeug(m) {
    // Zange, zwei Pfännchen und ein Ölkrug auf der untersten Stufe
    m.beam([0.02, 0.03, -0.42], [0.14, 0.03, -0.05], 0.02, F.gold, 6, GOLDM);
    m.beam([0.18, 0.03, -0.42], [0.06, 0.03, -0.05], 0.02, F.gold, 6, GOLDM);
    for (const y of [0.1, 0.3]) m.cylinder(0.1, y, 0, 0.05, 0.04, F.gold, 12, 0.09, GOLDM);
    m.cylinder(0.1, 0.52, 0, 0.06, 0.15, F.gold, 12, 0.08, GOLDM);
    m.cylinder(0.1, 0.52, 0.15, 0.03, 0.08, F.gold, 10, 0.04, GOLDM);
  },
  /** Wasser aus den zwölf Hähnen: Fäden, die sich mit der Zeit verschieben. art = 0 … 2 */
  strahl0: (m) => strahlen(m, 0),
  strahl1: (m) => strahlen(m, 1),
  strahl2: (m) => strahlen(m, 2),
  strahl3: (m) => strahlen(m, 3),
};
function krug(m, farbe, stoff, k) {
  m.cylinder(0, 0, 0, 0.13 * k, 0.05, farbe, 16, 0.12 * k, stoff);
  m.cylinder(0, 0, 0.05, 0.1 * k, 0.24 * k, farbe, 18, 0.22 * k, stoff);
  m.cylinder(0, 0, 0.05 + 0.24 * k, 0.22 * k, 0.18 * k, farbe, 18, 0.09 * k, stoff);
  m.cylinder(0, 0, 0.05 + 0.42 * k, 0.09 * k, 0.14 * k, farbe, 16, 0.13 * k, stoff);
  const h = [
    [0.1, 0.5],
    [0.27, 0.46],
    [0.29, 0.3],
    [0.2, 0.2],
  ];
  for (let i = 0; i < 3; i++)
    m.beam([h[i][0] * k, 0.05 + h[i][1] * k, 0], [h[i + 1][0] * k, 0.05 + h[i + 1][1] * k, 0], 0.024 * k, farbe, 6, stoff); // prettier-ignore
}
const HELL = '#a9d3dc';
function strahlen(m, art) {
  const oben = 2.55,
    n = 7;
  let vor = [0.04, oben, 0];
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      w = 0.018 * sin(i * 2.1 + art * 1.7),
      p = [0.04 + 0.2 * Math.sqrt(u) + w, oben * (1 - u * u) + 0.05, 0.018 * cos(i * 1.7 + art * 2.3)];
    m.beam(vor, p, 0.075 * (1 - 0.4 * u) * (1 + 0.25 * sin(i * 2.6 - art * 1.57)), HELL, 6, WASSER);
    vor = p;
  }
  // Wo es auftrifft
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + art * 0.6,
      r = 0.07 + 0.05 * ((i + art) % 3);
    m.ellipsoid(0.24 + cos(a) * r, sin(a) * r, 0.07, 0.045, 0.045, 0.02 + 0.025 * ((i + art) % 2), HELL, 6, 3, WASSER);
  }
}
const fertig = new Map();
/** Setzt eine Form an ihren Platz; gedreht um d (0 = wie gebaut). Jede Stellung wird nur einmal gerechnet. */
function setze(m, form, x, y, z, d = 0) {
  const key = `${form} ${x} ${y} ${z} ${d}`;
  let ecken = fertig.get(key);
  if (!ecken) {
    const n = new Mesh3D();
    FORMEN[form](n);
    ecken = n.finish().vertices.slice();
    const [s, c] = [sin(d), cos(d)];
    for (let i = 0; i < ecken.length; i += 10) {
      const [a, , b, p, , q] = ecken.subarray(i, i + 6);
      ecken[i] = x + a * c + b * s;
      ecken[i + 1] += z;
      ecken[i + 2] = y - a * s + b * c;
      ecken[i + 3] = p * c + q * s;
      ecken[i + 5] = -p * s + q * c;
    }
    fertig.set(key, ecken);
  }
  m.haenge(ecken);
}

// ---------- Was gerade fehlt ----------
/** Wer trägt was: die Figuren des Bildes und die eigene, die man nicht sieht */
function getragen(m, ich) {
  const zahl = {};
  for (const a of [...(m.agenten ?? []), ...(ich ? [ich] : [])])
    for (const p of [a.props ?? a.prop ?? []].flat()) {
      const name = { machta_leer: 'machta', misrak_links: 'misrak' }[p] ?? p;
      zahl[name] = (zahl[name] ?? 0) + 1;
    }
  return zahl;
}
/**
 * Was der Tagesablauf über die Geräte weiß; tageslauf.js und dienst.js stellen es für jedes Bild ein. tisch = so viele sind
 * schon herausgebracht; teni, kus = stehen im Heichal; asche = jemand hebt gerade die Asche; kijor = Wasser im Becken
 */
export const lage = { tisch: 8, teni: false, kus: false, asche: false, kijor: true };
/** Was zuletzt gezeichnet wurde, für Schilder und Prüfungen: { machta: 1, misrak: 2, … } */
export const stand = {};

/**
 * @param m bewegte Schicht, nachdem alle Figuren darin sind
 * @param o.zeit Sekunden des Bildes
 * @param o.ich eigene Figur zu Fuß oder null
 */
export function zeigeGeraete(m, { zeit, ich = null }) {
  const weg = getragen(m, ich),
    { machta: pfannen = 0, misrak: becken = 0, magrefa = 0 } = weg;
  for (const k of Object.keys(stand)) delete stand[k];
  const setz = (name, ...o) => {
    stand[name] = (stand[name] ?? 0) + 1;
    setze(m, ...o);
  };
  // Nur wer die Asche hebt, trägt die Pfanne aus dem Winkel; die des Ketoret kommen aus der Kammer.
  if (!(lage.asche && pfannen)) setz('machta', 'machta', 137, 95.75, Z);
  LEHNE.y
    .slice(0, max(1, LEHNE.y.length - magrefa))
    .forEach((y, i) => setz('schaufeln', i % 2 ? 'gabel' : 'schaufel', LEHNE.x, y, Z));
  setz('topf', 'topf', 139.4, 105.6, Z);
  setz('topf', 'topf', 140.3, 105.7, Z);
  setz('pesachter', 'pesachter', 139.6, 107, Z);
  let fehlen = becken;
  AUF_DEM_TISCH.slice(0, lage.tisch).forEach((form, i) => {
    if (form === 'misrak' && fehlen-- > 0) return;
    setz(form, form, ...stelle(i), TISCH.z, form.startsWith('krug') ? 0.6 : 0);
  });
  if (lage.teni) setz('teni', 'teni', 79.5, 66.3, B + 0.08);
  if (lage.kus) setz('kus', 'kus', 77.28, 75, B + 0.6);
  setz('lampenzeug', 'lampenzeug', 77.6, 74.9, B + 0.3);
  if (lage.kijor) zeigeWasser(m, zeit);
}
/** Alle zwölf Hähne laufen, solange jemand am Kijor steht, sonst drei; das Wasser sammelt sich in der Rinne ringsum. */
function zeigeWasser(m, zeit) {
  const { x, y, hahn } = KIJOR,
    voll = (m.agenten ?? []).some((a) => a.modell !== 'schaf' && hypot(a.x - x, a.y - y) < 7),
    art = floor(zeit * 9);
  stand.hahn = 0;
  for (let i = 0; i < 12; i++) {
    if (!voll && i % 4 !== 1) continue;
    const a = (i / 12) * 2 * PI;
    stand.hahn++;
    setze(m, 'strahl' + ((art + i) % 4), x + cos(a) * (hahn - 0.02), y + sin(a) * (hahn - 0.02), Z + 0.02, -a);
  }
}
const NAH = 9;
/** Schilder nur dort, wo man die Geräte auch erkennt: zu Fuß auf wenige Ellen, sonst dicht mit der Kamera davor */
export function geraeteschilder(m, [x, y], weit) {
  const nah = weit === null ? NAH : weit < 34 ? weit * 0.5 : 0,
    liste = GERAETE.map((g) => [g, hypot(g.pos[0] - x, g.pos[1] - y)])
      .filter(
        ([g, w]) =>
          w < nah &&
          (!g.stueck || stand[g.stueck]) &&
          g.pos[2] > B - 1 === (x > HEICHAL.x0 && x < HEICHAL.x1 && y > 50 && y < 85),
      )
      .sort((a, b) => a[1] - b[1]);
  for (const [g] of liste.slice(0, 4)) m.label('mikdash_' + g.id, g.name, ...g.pos, 'mikdash', g.id);
}
/** Vor welchem Gerät man zu Fuß steht, oder null */
export function geraetVor([x, y], d) {
  let bestes = null,
    wert = 4.2;
  for (const g of GERAETE) {
    const [dx, dy] = [g.pos[0] - x, g.pos[1] - y],
      weit = hypot(dx, dy);
    if (weit < wert && (dx * sin(d) + dy * cos(d)) / (weit || 1) > 0.75) [bestes, wert] = [g, weit];
  }
  return bestes;
}
