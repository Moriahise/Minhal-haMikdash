// Die Häuser der Blaupause von nah: Quader mit Fenstern, Bögen, Brüstung und Sonnentafeln. Benutzt von den Vierteln
// Jerusalems (szene.js) und von den Städten im Land (ortbau.js).
import { Form, JOCH, farbe } from './formen.js';

const { sin, cos, max, floor } = Math;
// prettier-ignore
const HAUSTON = { misch: ['#e8d3a6', '#efdcb4'], hoch: ['#ecdcb8', '#e4cfa3'], mittel: ['#efe0c0', '#e6d2a8', '#f1e6cb'], niedrig: ['#f0e4c8', '#e9d7b2', '#f3ead2'], gewerbe: ['#dccba6', '#e2d3b0'], gemein: ['#f4ead0', '#f0e2c0'] };
export const PV = farbe('#22364f'),
  DACH = farbe('#d9cdb2'),
  BLOCK = { platz: farbe('#e9ddc1'), gewerbe: farbe('#cbbf9f'), gemein: farbe('#e2d3ad') },
  HOFTON = farbe('#d8c9a4');
export const hauston = (h, i) => {
  const r = HAUSTON[h.zone];
  return farbe(r[i % r.length]);
};
/** Von nah: Fenster, Erdgeschoss mit Bögen, Brüstung (Dewarim 22:8) und schräge Tafeln, die nirgends überstehen */
export function viertelNah(plan) {
  const SOCKEL = farbe('#cdb98f'),
    [bodenf, wand, erd, oben] = [new Form(), new Form(), new Form(), new Form()],
    BORD = farbe('#b7a883'),
    ERD = 6.875,
    BRUEST = 2.1; // zehn Tefachim hoch (Bawa Batra 61a) sind 1⅔ Ellen; etwas mehr ist Annahme
  for (const b of plan.bloecke) {
    bodenf.flaeche(b.p, 0.4, BLOCK[b.zone] ?? HOFTON);
    b.p.forEach((a, i) => {
      const c = b.p[(i + 1) % b.p.length];
      bodenf.viereck([...a, 0], [...c, 0], [...c, 0.4], [...a, 0.4], BORD);
      bodenf.viereck([...c, 0], [...a, 0], [...a, 0.4], [...c, 0.4], BORD);
    });
  }
  plan.haeuser.forEach((h, i) => {
    const t = hauston(h, i),
      joche = (l) => max(1, Math.round(l / JOCH)) / 4;
    const b0 = h.b ?? 0; // Fußboden; am Hang steht das Haus auf einem Sockel
    if (h.unten !== undefined) oben.quader({ ...h, l: h.l + 1.2, t: h.t + 1.2 }, h.unten, b0, SOCKEL);
    erd.quader(h, b0, b0 + ERD, t, { dach: null, wand: (l) => [i % 4 / 4, 0, i % 4 / 4 + joche(l), 1] }); // prettier-ignore
    if (h.h > b0 + ERD + 1) wand.quader(h, b0 + ERD, h.h, t, { dach: null, wand: (l, k) => [i % 4 / 4, 0, i % 4 / 4 + joche(l), Math.round(k / ERD) / 4] }); // prettier-ignore
    const innen = { ...h, l: h.l - 1.6, t: h.t - 1.6 },
      [c, s] = [cos(h.w), sin(h.w)],
      p = (a, b, z) => [h.x + a * c - b * s, h.y + a * s + b * c, z];
    oben.quader(h, h.h, h.h + BRUEST, t, { dach: null });
    // Innenseite und Krone der Brüstung
    for (const [k, q] of [
      [innen, h.h + BRUEST],
      [h, h.h + BRUEST],
    ]) {
      if (k !== innen) continue;
      const e = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; // prettier-ignore
      e.forEach(([a, b], j) => {
        const [a2, b2] = e[(j + 1) % 4],
          I = (u, v, z) => p((u * innen.l) / 2, (v * innen.t) / 2, z),
          A = (u, v, z) => p((u * h.l) / 2, (v * h.t) / 2, z);
        oben.viereck(I(a2, b2, h.h), I(a, b, h.h), I(a, b, q), I(a2, b2, q), t);
        oben.viereck(A(a, b, q), A(a2, b2, q), I(a2, b2, q), I(a, b, q), DACH);
      });
    }
    oben.viereck(...[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => p((a * innen.l) / 2, (b * innen.t) / 2, h.h)), DACH); // prettier-ignore
    // Tafeln in Reihen quer zum Dach
    const n = floor((innen.l * (h.dach ? 0.45 : 1) - 6) / 5.2); // neben Garten oder Laube nur halb so viele
    for (let k = 0; k < n; k++) {
      const a = -innen.l / 2 + 4 + k * 5.2,
        b = innen.t / 2 - 2.6;
      // Wie kleine Zelte: Hälfte nach der einen, Hälfte nach der anderen Seite, von überall dunkel
      oben.viereck(p(a, b, h.h + 0.5), p(a + 2.4, b, h.h + 1.5), p(a + 2.4, -b, h.h + 1.5), p(a, -b, h.h + 0.5), PV);
      oben.viereck(p(a + 2.4, b, h.h + 1.5), p(a + 4.8, b, h.h + 0.5), p(a + 4.8, -b, h.h + 0.5), p(a + 2.4, -b, h.h + 1.5), PV); // prettier-ignore
    }
    // Treppenhaus auf dem Dach
    oben.quader({ ...h, x: p(innen.l / 2 - 2.4, 0, 0)[0], y: p(innen.l / 2 - 2.4, 0, 0)[1], l: 4, t: 5 }, h.h, h.h + 4.6, t, { dach: DACH }); // prettier-ignore
  });
  return [bodenf, wand, erd, oben].map((f) => f.fertig());
}
