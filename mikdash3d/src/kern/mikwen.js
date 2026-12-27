// Die Mikwen im Rechenkern: Jede liegt auf einem Dach, über einem Tor, unter der Erde oder außerhalb des Berges und hat
// darum ihr eigenes kleines Gelände (gebaut wird es aus mikdash/mikwen.js, wie das Bild). Reine Rechnung.
import { BODEN, EIGEN, baueMikwe, flaeche } from '../mikdash/mikwen.js';
import { gelaendeAus, sammler } from './gelaende.js';

export { EIGEN };
const FELD = 0.5; // Ellen, Maschenweite für die Wege
const gebaut = new Map();
/** Das Gelände eines Ortes, einmal gebaut */
export function gelaendeDerMikwe(id, kammern = 'mischna') {
  const k = id + kammern;
  if (!gebaut.has(k)) {
    const s = sammler();
    baueMikwe(s.helfer(), id, kammern);
    gebaut.set(k, { ...gelaendeAus(s, () => BODEN[id]), kammern });
  }
  return gebaut.get(k);
}
/** Wege auf kleiner Fläche: Breitensuche über ein feines Netz, danach geglättet */
export function wegeInDerMikwe(id, kammern = 'mischna') {
  const g = gelaendeDerMikwe(id, kammern),
    [x0, , y0] = flaeche(id, kammern),
    ort = (i, j) => [x0 + i * FELD, y0 + j * FELD],
    /** Kommt man geradeaus hin? */
    gerade = ([ax, ay], [bx, by]) => {
      const l = Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2),
        n = Math.max(1, Math.ceil(l / 0.4));
      let p = { x: ax, y: ay };
      for (let i = 1; i <= n; i++) {
        const [zx, zy] = [ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n];
        p = g.bewege(p, zx - p.x, zy - p.y);
        if (Math.abs(p.x - zx) + Math.abs(p.y - zy) > 0.05) return false;
      }
      return true;
    };
  function weg(von, nach) {
    const ziel = g.frei(...nach);
    if (gerade(von, ziel)) return [von, ziel];
    const [si, sj] = [Math.round((von[0] - x0) / FELD), Math.round((von[1] - y0) / FELD)],
      gesehen = new Map([[`${si},${sj}`, null]]);
    let rand = [];
    // Der erste Schritt führt auf das Netz.
    for (let i = si - 2; i <= si + 2; i++)
      for (let j = sj - 2; j <= sj + 2; j++) if (gerade(von, ort(i, j))) rand.push([i, j]);
    for (const [i, j] of rand) gesehen.set(`${i},${j}`, null);
    while (rand.length) {
      const neu = [];
      for (const [i, j] of rand) {
        const hier = ort(i, j);
        if (Math.abs(hier[0] - ziel[0]) + Math.abs(hier[1] - ziel[1]) < 2 * FELD && gerade(hier, ziel)) {
          const pfad = [ziel];
          for (let k = `${i},${j}`; k; k = gesehen.get(k)) pfad.unshift(ort(...k.split(',').map(Number)));
          pfad.unshift(von);
          return glatt(pfad);
        }
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [-1, -1],
          [1, -1],
          [-1, 1],
        ]) {
          // prettier-ignore
          const k = `${i + a},${j + b}`;
          if (gesehen.has(k) || !gerade(hier, ort(i + a, j + b))) continue;
          gesehen.set(k, `${i},${j}`);
          neu.push([i + a, j + b]);
        }
      }
      rand = neu;
    }
    return null;
  }
  function glatt(pfad) {
    const aus = [pfad[0]];
    for (let i = 0; i < pfad.length - 1;) {
      let j = pfad.length - 1;
      while (j > i + 1 && !gerade(pfad[i], pfad[j])) j--;
      aus.push(pfad[j]);
      i = j;
    }
    return aus;
  }
  return { weg, gerade };
}
