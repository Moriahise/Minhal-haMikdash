// Schlechtes Netz zum Ausprobieren: steht zwischen Browser und Server und macht die Leitung langsam, ruckelig oder tot.
//   npm run server            (Port 8787)
//   node werkzeuge/schlechtesnetz.mjs <zug|dorf|funkloch|gut>      (Port 8788 → 8787)
// Dann ?server=ws://127.0.0.1:8788. Ein verlorenes Paket hält bei TCP alles Folgende auf, bis es noch einmal kam; darum ist
// Verlust hier eine Lücke (stau), nach der alles auf einmal eintrifft.
import { connect, createServer } from 'node:net';

export const NETZE = {
  gut: { weg: 20, streut: 10 },
  dorf: { weg: 120, streut: 80, stau: 300, alle: 3 }, // schwaches Mobilnetz
  zug: { weg: 150, streut: 150, stau: 1200, alle: 6 }, // im fahrenden Zug
  funkloch: { weg: 60, streut: 40, stau: 15000, alle: 40 },
};
/** @param netz { weg, streut (ms je Richtung), stau (ms), alle (Sekunden im Mittel) } @returns { port, netz, tot, schneide(), schliesse() } */
export async function erzeugeNetz(ziel, netz = {}, port = 0) {
  const paare = new Set(),
    n = { port: 0, netz, tot: false, sperre: false };
  function leite(von, nach) {
    let um = 0,
      bis = 0; // Ende der laufenden Lücke
    const reihe = []; // Timer laufen nicht immer der Reihe nach ab, TCP schon
    von.on('data', (d) => {
      if (n.tot) return; // Funkloch: Niemand erfährt etwas, auch nicht vom Schließen
      const { weg = 0, streut = 0, stau = 0, alle = 5 } = n.netz,
        jetzt = Date.now();
      if (stau && jetzt > bis && Math.random() < 1 / (alle * 10)) bis = jetzt + stau;
      um = Math.max(um, bis, jetzt + weg + Math.random() * streut);
      reihe.push(d);
      setTimeout(() => {
        const naechstes = reihe.shift();
        if (!n.tot && !nach.destroyed) nach.write(naechstes);
      }, um - jetzt);
    });
    von.on('error', () => {});
    von.on('close', () => !n.tot && setTimeout(() => nach.destroy(), Math.max(0, um - Date.now()) + 5));
  }
  const s = createServer((a) => {
    if (n.sperre) return a.destroy();
    const b = connect(ziel, '127.0.0.1'),
      paar = [a, b];
    for (const x of paar) x.setNoDelay(true);
    paare.add(paar);
    a.on('close', () => paare.delete(paar));
    leite(a, b);
    leite(b, a);
  });
  await new Promise((r) => s.listen(port, '127.0.0.1', r));
  n.port = s.address().port;
  /** Reißt alle Verbindungen ab */
  n.schneide = () => {
    for (const x of [...paare].flat()) x.destroy();
  };
  n.schliesse = () => (n.schneide(), s.close());
  return n;
}
if (import.meta.main ?? process.argv[1]?.endsWith('schlechtesnetz.mjs')) {
  const [, , art = 'dorf', von = 8788, nach = 8787] = process.argv;
  if (!NETZE[art]) throw new Error(`Es gibt: ${Object.keys(NETZE).join(', ')}`);
  await erzeugeNetz(+nach, NETZE[art], +von);
  console.log(`Netz »${art}«: ws://127.0.0.1:${von} → ${nach}`);
}
