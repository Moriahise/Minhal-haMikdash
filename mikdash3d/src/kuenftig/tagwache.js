// Die Nacht, die von selbst läuft: einundzwanzig Leviim an ihren Posten (Middot 1:1) und der Isch Har HaBajit, der mit brennenden
// Fackeln vor sich von Wache zu Wache geht (Middot 1:2). Plätze wie in den Rollen der Nachtwache (wachorte.js). Reine Rechnung.
import { sunlight } from '../simulation/tagesablauf.js';
import { GIPFEL, stand } from './hebe.js';
import { nachWelt } from './jecheskel.js';
import { LAMPEN, POSTEN, levigelaende } from './wachorte.js';

const { hypot, atan2, sin, cos, floor, min } = Math,
  TEMPO = 2.8, // Ellen je Sekunde
  HALT = 9, // so lange bleibt er vor jeder Wache stehen
  K = 1.13,
  boden = (x, y) => stand(...nachWelt(x, y)) - GIPFEL;
/** Kennung des Isch; die beiden mit den Fackeln folgen ihm */
export const ISCH = 3390;

// Die Wege von Posten zu Posten sucht dieselbe Rechnung wie in der Rolle; je Bild höchstens einen, damit nichts stockt
let gelaende = null;
const wege = [];
function rundweg() {
  if (wege.length < POSTEN.length) {
    gelaende ??= levigelaende();
    const a = POSTEN[wege.length],
      b = POSTEN[(wege.length + 1) % POSTEN.length],
      vor = (p) => [p.x + sin(p.d) * 3.2, p.y + cos(p.d) * 3.2],
      w = gelaende.wege.weg(vor(a), vor(b)) ?? [vor(a), vor(b)],
      bis = [0];
    for (let i = 1; i < w.length; i++) bis.push(bis[i - 1] + hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]));
    wege.push({ w, bis, lang: bis.at(-1) });
  }
  return wege.length === POSTEN.length ? wege : null;
}
/** Wo der Isch nach s Sekunden seiner Runde ist: { x, y, d, geht, bei, noch }; bei = Nummer des Postens, vor dem er steht,
 * noch = Sekunden bis zum nächsten */
export function aufRunde(s, strecken = wege) {
  const dauer = strecken.reduce((n, q) => n + HALT + q.lang / TEMPO, 0);
  s %= dauer;
  for (const [nr, { w, bis, lang }] of strecken.entries()) {
    const p = POSTEN[nr];
    if (s < HALT) return { x: w[0][0], y: w[0][1], d: atan2(p.x - w[0][0], p.y - w[0][1]), geht: false, bei: nr };
    s -= HALT;
    if (s * TEMPO < lang) {
      let i = 1;
      while (i < bis.length - 1 && bis[i] < s * TEMPO) i++;
      const u = min(1, (s * TEMPO - bis[i - 1]) / (bis[i] - bis[i - 1] || 1)),
        [a, b] = [w[i - 1], w[i]];
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, d: atan2(b[0] - a[0], b[1] - a[1]), geht: true, bei: null, noch: lang / TEMPO - s }; // prettier-ignore
    }
    s -= lang / TEMPO;
  }
  return null;
}
/** Alle Wege auf einmal, für die Prüfung */
export function alleWege() {
  while (!rundweg());
  return wege;
}

/** Wie lange seine Runde schon dauert: Sie beginnt, wenn die Nacht beginnt; am Tag null */
const rundenzeit = (iso, t) => {
  const { rise, set } = sunlight(iso),
    h = t / 3600;
  if (h > rise - 0.3 && h < set + 0.2) return null;
  return Math.max(0, h > 12 ? t - (set + 0.3) * 3600 : t + (24 - set - 0.3) * 3600);
};
/** Wo der Isch Har HaBajit eben ist, wie aufRunde(); null am Tag und solange seine Wege noch gesucht werden */
export function woIsch(iso, t) {
  const s = rundenzeit(iso, t);
  return s != null && rundweg() ? aufRunde(s) : null;
}

/**
 * tag = { iso, h, liste, ruhe }; ruhe = Schabbat oder Jom Kippur: Dann trägt niemand eine Fackel, und die Lampen vom Vorabend
 * brennen (Rambam, Beit HaBechira 8:12). t = Sekunde des Tages.
 */
export function wachen({ iso, ruhe }, t) {
  const seit = rundenzeit(iso, t),
    leute = [],
    fackeln = [],
    schemel = [];
  if (seit == null) return { leute, fackeln, schemel, lampen: [] };
  const strecken = rundweg(),
    isch = strecken && aufRunde(seit);
  POSTEN.forEach((p, i) => {
    const nah = isch && hypot(isch.x - p.x, isch.y - p.y) < 14,
      // Auf und ab in großen Abständen, jeder zu seiner Zeit; wer sitzen darf, sitzt zwischendurch
      takt = floor((t + i * 47) / 95),
      sitzt = !nah && p.gruppe !== 'kammer' && (takt * 7 + i * 5) % 3 === 0;
    if (sitzt) schemel.push([p.x, p.y, boden(p.x, p.y), p.d]);
    leute.push({
      modell: 'levi',
      id: 3300 + i,
      x: p.x,
      y: p.y,
      z: boden(p.x, p.y),
      k: K,
      // »Jede Wache, die nicht vor ihm steht« (Middot 1:2): Er steht auf, wendet sich ihm zu und grüßt
      clip: isch?.bei === i ? 'Greet' : sitzt ? 'Sit' : 'Idle',
      dreh: nah ? atan2(isch.x - p.x, isch.y - p.y) : sitzt ? p.d : p.d + 0.25 * sin(t / 23 + i),
      props: [],
      weich: 0.5,
    });
  });
  if (isch) {
    const neben = (vor, quer) => [isch.x + sin(isch.d) * vor + cos(isch.d) * quer, isch.y + cos(isch.d) * vor - sin(isch.d) * quer]; // prettier-ignore
    for (const [n, [vor, quer]] of [
      [0, 0],
      ...(isch.geht
        ? [
            [2.4, -1.1],
            [2.4, 1.1],
          ]
        : [
            [-1.4, -1.8],
            [-1.4, 1.8],
          ]),
    ].entries()) {
      // prettier-ignore
      const [x, y] = neben(vor, quer),
        fackel = n && !ruhe;
      leute.push({
        modell: 'levi',
        id: ISCH + n,
        x,
        y,
        z: boden(x, y),
        k: K,
        clip: fackel ? (isch.geht ? 'TorchWalk' : 'TorchIdle') : isch.geht ? 'StaffWalk' : 'StaffIdle',
        dreh: isch.d,
        props: fackel ? ['fackel'] : n ? [] : ['stab'],
        weich: 0.3,
      });
      if (fackel) fackeln.push([ISCH + n, x, y, boden(x, y), isch.d, K]);
    }
  }
  return { leute, fackeln, schemel, lampen: ruhe ? LAMPEN.map(([x, y]) => [x, y, boden(x, y)]) : [] };
}
export const ganzeRunde = () => alleWege().reduce((n, q) => n + HALT + q.lang / TEMPO, 0);
