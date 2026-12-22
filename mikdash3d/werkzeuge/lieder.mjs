// Erzeugt src/data/lieder.js: liest die Liederlisten aller Sammlungen und übernimmt die in musik.js verwendeten Lieder.
// Aufruf: node werkzeuge/lieder.mjs   (Internet nötig; nach Änderungen an musik.js oder an den Sammlungen)
import { writeFileSync } from 'node:fs';
import { alleLieder } from '../src/data/musik.js';

const DOMAIN = 'https://moriahise.github.io/',
  SAMMLUNGEN = {
    G: ['Ge-ulla-Mikdasch', 'Ge’ulla & Mikdasch'],
    N: ['Nigunei-HaMo-adim-veSeder-Ha-Avodot', 'Nigunei HaMo’adim'],
    K: ['korbanot-bamikdash', 'Korbanot baMikdash'],
    S: ['Niggun', 'Niggun'],
    A: ['Shirei-Torah-u-Nevi-im-Part-A', 'Shirei Torah u-Nevi’im A'],
    B: ['Shirei-Torah-u-Nevi-im-Part-B', 'Shirei Torah u-Nevi’im B'],
    C: ['Shirei-Torah-u-Nevi-im-Part-C', 'Shirei Torah u-Nevi’im C'],
    D: ['Shirei-Torah-u-Nevi-im-Part-D', 'Shirei Torah u-Nevi’im D'],
  };
const lieder = {},
  gesucht = alleLieder();
for (const [k, [ordner]] of Object.entries(SAMMLUNGEN)) {
  const html = await (await fetch(DOMAIN + ordner + '/')).text(),
    roh = JSON.parse(html.match(/<script id="seed" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  for (const e of Array.isArray(roh) ? roh : roh.entries) {
    const id = `${k}:${e.sig}`;
    if (!gesucht.includes(id) || !e.audio) continue;
    if (lieder[id]) throw Error('doppelte Signatur ' + id);
    lieder[id] = [
      e.title.replace(/^.*-Parashat_/, 'Parshat '),
      e.titleHe || '',
      Math.round(e.stats?.duration || 0),
      e.audio,
      e.page || '',
    ];
  }
}
const fehlt = gesucht.filter((id) => !lieder[id]);
if (fehlt.length) throw Error('nicht gefunden: ' + fehlt.join(', '));
writeFileSync(
  new URL('../src/data/lieder.js', import.meta.url),
  `// Erzeugt mit werkzeuge/lieder.mjs – nicht von Hand ändern.
export const DOMAIN = ${JSON.stringify(DOMAIN)};
export const SAMMLUNGEN = ${JSON.stringify(SAMMLUNGEN)};
/** Kennung: [Titel, hebräischer Titel, Sekunden, Tondatei, Liedseite] */
export const LIEDER = {
${gesucht
  .sort()
  .map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(lieder[id])},`)
  .join('\n')}
};
`,
);
console.log(gesucht.length, 'Lieder');
