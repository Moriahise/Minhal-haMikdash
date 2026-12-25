// VORLÄUFIG – nur zum Bauen, wird durch Paket 2.2 ersetzt
import { standhoehe } from '../mikdash/masse.js';
export const erzeugeGelaende = () => ({
  hindernisse: [],
  tore: [],
  boden: standhoehe,
  stoesst: () => null,
  bewege: (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy, z: standhoehe(p.x + dx, p.y + dy), an: null }),
});
