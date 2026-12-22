// Prüft, ob jede in lieder.js genannte Tondatei und Liedseite online erreichbar ist (Internet nötig).
import { DOMAIN, LIEDER, SAMMLUNGEN } from '../src/data/lieder.js';
const adressen = Object.entries(LIEDER).flatMap(([id, [, , , ton, seite]]) =>
  [ton, seite].filter(Boolean).map((n) => [id, DOMAIN + SAMMLUNGEN[id[0]][0] + '/' + encodeURIComponent(n), n === ton]),
);
let bytes = 0,
  fehler = 0;
const eine = async ([id, url, ton]) => {
  let r;
  for (let i = 0; i < 3; i++)
    try {
      r = await fetch(url, { method: 'HEAD' });
      if (r.ok) break;
    } catch (e) {
      r = { status: e.message };
    }
  const typ = r.headers?.get('content-type') || '';
  if (r.ok && (!ton || typ.startsWith('audio/'))) return ton && (bytes += +r.headers.get('content-length'));
  fehler++;
  console.log('FEHLT', id, r.status, typ, decodeURIComponent(url));
};
const reihe = [...adressen];
await Promise.all(
  Array.from({ length: 16 }, async () => {
    while (reihe.length) await eine(reihe.pop());
  }),
);
console.log(
  `${adressen.length} Adressen geprüft, ${fehler} Fehler, im Mittel ${(bytes / Object.keys(LIEDER).length / 1e6).toFixed(1)} MB je Lied`,
);
process.exit(fehler ? 1 : 0);
