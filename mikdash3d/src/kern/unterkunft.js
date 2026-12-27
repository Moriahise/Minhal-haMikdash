// Der Hof in Jerusalem, in dem man sich auf das Opfer vorbereitet und abends isst, südlich des Tempelbergs. ANNAHME ist
// alles daran: Lage, Größe und Einrichtung; belegt ist nur, dass man in Jerusalem wohnt, isst und über Nacht bleibt
// (Devarim 16:7; Sewachim 5:6–8). Reine Rechnung; gezeichnet wird er in mikdash/unterkunft.js.
export const HOF = { x0: 172, x1: 206, y0: 440, y1: 468, z: -8.5, mauer: 4.8 };
const M = (HOF.x0 + HOF.x1) / 2;
/** Was im Hof steht: Mitte, halbe Breite und Tiefe. Gehege und Vorrat stehen im Westen, da liegt morgens die Sonne. */
export const DINGE = {
  mikwe: { x: 201.5, y: 446, b: 2.6, t: 3.6 },
  gehege: { x: 177, y: 447, b: 4.2, t: 4.4 },
  vorrat: { x: 175.4, y: 456.6, b: 2, t: 3 },
  feuer: { x: 201, y: 463.8, b: 1.7, t: 1.7 },
  mahl: { x: M, y: 463, b: 4.2, t: 2.5 },
  lager: { x: 177, y: 463, b: 3.4, t: 3 },
  lehrer: { x: 202.6, y: 454.6, b: 1.3, t: 1.6 },
};
const { mikwe, gehege, vorrat, feuer, mahl, lager, lehrer } = DINGE;
const zu = (x, y, ziel, neige = 0) => [x, y, Math.atan2(ziel.x - x, ziel.y - y), neige];
/** Stationen im Hof: [x, y, Blick, Neigung]. Zwischen ihnen ist der Boden frei, man geht geradeaus. */
export const HOFORTE = {
  lehrer: zu(197.6, 454.2, lehrer, -0.12),
  mikwe: zu(196, 449.4, mikwe, -0.4),
  gehege: zu(184.4, 449.4, gehege, -0.24),
  vorrat: zu(180.4, 455.6, vorrat, -0.34),
  feuer: zu(196.4, 460.4, feuer, -0.24),
  mahl: zu(189.4, 457.6, mahl, -0.3),
  lager: zu(182.6, 459, lager, -0.3),
  hoftor: [M, 444.2, Math.PI, 0.12],
};
export const imHof = (y) => y > HOF.y0 - 12;

/** Das Gelände des Modells, um den Hof erweitert. Im Hof gibt es nur Mauern und die Dinge darin. */
export function mitHof(g) {
  const kasten = Object.values(DINGE);
  function platz(x, y, r) {
    x = Math.min(HOF.x1 - r, Math.max(HOF.x0 + r, x));
    y = Math.min(HOF.y1 - r, Math.max(HOF.y0 + r, y));
    for (const k of kasten) {
      const dx = x - k.x,
        dy = y - k.y,
        ux = k.b + r - Math.abs(dx),
        uy = k.t + r - Math.abs(dy);
      if (ux <= 0 || uy <= 0) continue;
      if (ux < uy) x = k.x + (dx < 0 ? -1 : 1) * (k.b + r);
      else y = k.y + (dy < 0 ? -1 : 1) * (k.t + r);
    }
    return [x, y];
  }
  return {
    ...g,
    boden: (x, y) => (imHof(y) ? HOF.z : g.boden(x, y)),
    bewege(p, dx, dy, o) {
      if (!imHof(p.y)) return g.bewege(p, dx, dy, o);
      const [x, y] = platz(p.x + dx, p.y + dy, o?.r ?? 0.6);
      return { x, y, z: HOF.z, an: null };
    },
    frei: (x, y, o) => (imHof(y) ? platz(x, y, o?.r ?? 0.6) : g.frei(x, y, o)),
    stoesst(x, y, z, o) {
      if (!imHof(y)) return g.stoesst(x, y, z, o);
      const [a, b] = platz(x, y, o?.r ?? 0.6);
      return (a !== x || b !== y) && z < HOF.z + HOF.mauer ? { art: 'mauer', was: 'Mauer' } : null;
    },
  };
}
/** Wege: im Hof geradeaus, sonst wie im Modell; zwischen beiden führt keiner, dort hilft der Sprung. */
export const wegeMitHof = (w) => ({
  ...w,
  weg: (von, nach) =>
    imHof(von[1]) || imHof(nach[1]) ? (imHof(von[1]) && imHof(nach[1]) ? [von, nach] : null) : w.weg(von, nach),
});
