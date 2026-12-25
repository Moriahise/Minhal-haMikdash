// Prüft die Rechnung des Lichtraums am wirklichen Bau: Wo ist es hell, wo dunkel? Ohne Browser.
import { baueMikdash } from './modell.mjs';
import { HEICHAL, MOKED } from '../src/mikdash/masse.js';
import { dichte, himmelslicht, offen, packe, raster } from '../src/scene/three/lichtrechnung.js';

let fehler = 0,
  zahl = 0;
const pruefe = (name, gut, wert) => {
  zahl++;
  if (!gut) fehler++;
  console.log(gut ? 'ok    ' : 'FEHLT ', name, '→', typeof wert === 'number' ? +wert.toFixed(3) : wert);
};

const kiste = (l, [x0, x1], [y0, y1], [z0, z1]) => {
  const v = (a, b, c, d) => l.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (const y of [y0, y1]) v([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  for (const z of [z0, z1]) v([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  for (const x of [x0, x1]) v([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]);
};
const lies = (netz, licht) => (x, h, y) => {
  const [a, b, c] = [x, h, y].map((v, i) => Math.floor((v - netz.ab[i]) / netz.z));
  return licht[(a + netz.n[0] * (b + netz.n[1] * c)) * 4 + 3];
};

// 1. Leerer Raum: überall offener Himmel
{
  const netz = raster([0, 0, 0], [40, 20, 40], 2),
    licht = himmelslicht(new Float32Array(20 * 10 * 20), netz),
    [mittel, hoch] = offen();
  let ab = 0;
  for (let i = 0; i < licht.length; i += 4) ab = Math.max(ab, Math.abs(licht[i + 3] - mittel), Math.abs(licht[i + 1] - hoch)); // prettier-ignore
  pruefe('im leeren Raum ist überall offener Himmel', ab < 1e-4, ab);
  const b = packe(licht);
  pruefe('gepackt bleibt der Wert erhalten', Math.abs(b[3] / 255 - mittel) < 0.003, b[3] / 255);
}
// 2. Ein geschlossener Kasten ist innen dunkel
{
  const l = [],
    netz = raster([0, -4, 0], [60, 28, 60], 2);
  kiste(l, [0, 60], [-2, 0], [0, 60]);
  kiste(l, [20, 40], [0, 14], [20, 40]);
  const bei = lies(netz, himmelslicht(dichte(new Float32Array(l), netz), netz));
  pruefe('im geschlossenen Kasten ist es dunkel', bei(30, 7, 30) < 0.12, bei(30, 7, 30));
  pruefe('daneben ist es hell', bei(8, 5, 8) > 0.5, bei(8, 5, 8));
  pruefe('an seiner Mauer liegt es dazwischen', bei(17, 3, 30) > 0.2 && bei(17, 3, 30) < bei(8, 5, 8), bei(17, 3, 30));
}
// 3. Das Mikdash
{
  const m = baueMikdash({ schnitt: false, kammern: 'mischna', simcha: false, torOffen: true }),
    d = m.data ?? m.vertices,
    orte = new Float32Array((d.length / 10) * 3);
  for (let i = 0, k = 0; i < d.length; i += 10) for (let j = 0; j < 3; j++) orte[k++] = d[i + j];
  const netz = raster([-16, 2, -34], [340, 74, 152], 2),
    t = performance.now(),
    bei = lies(netz, himmelslicht(dichte(orte, netz), netz)),
    ms = performance.now() - t,
    M = (HEICHAL.innen[0] + HEICHAL.innen[1]) / 2,
    b = HEICHAL.boden;
  const hof = bei(250, 10, 67.5);
  pruefe('Hof der Ezrat Naschim: offener Himmel', hof > 0.5, hof);
  pruefe('Heichal bei den Parochot: dunkel', bei(56, b + 4, M) < 0.25 * hof, bei(56, b + 4, M));
  pruefe('Heichal am Tor: heller als hinten', bei(86, b + 4, M) > bei(56, b + 4, M), bei(86, b + 4, M));
  pruefe('Ulam: zwischen Haus und Hof', bei(100, b + 4, M) > bei(80, b + 4, M) && bei(100, b + 4, M) < hof, bei(100, b + 4, M)); // prettier-ignore
  pruefe('Beit HaMoked: dunkler als der Hof', bei(35, MOKED.z + 4, -12) < 0.45 * hof, bei(35, MOKED.z + 4, -12));
  pruefe('gerechnet in weniger als acht Sekunden', ms < 8000, Math.round(ms));
}
console.log(`Licht: ${zahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
