// Prüft die Grafikautomatik an gedachten Geräten: Endet sie auf der richtigen Sprosse, und bleibt sie dort?
import { Automatik, LEITER } from '../src/scene/three/automatik.js';
const last = [1, 0.7, 0.5, 0.36, 0.22, 0.16, 0.11]; // Rechenlast je Sprosse, bezogen auf »hoch«
function geraet(vollMs, { takt = 1000 / 60, start = 2, sekunden = 90 } = {}) {
  const a = new Automatik(start);
  let ms = 1000,
    wechsel = 0,
    spaet = 0;
  while (ms < sekunden * 1000) {
    ms += Math.max(1, Math.ceil((vollMs * last[a.sprosse]) / takt - 0.02)) * takt;
    if (a.miss(ms)) {
      wechsel++;
      if (ms > (sekunden * 1000) / 2) spaet++;
    }
  }
  return { sprosse: a.sprosse, wechsel, spaet };
}
let fehler = 0;
const pruefe = (name, r, ok) => {
  if (!ok) fehler++;
  console.log(
    ok ? 'ok   ' : 'FEHLT',
    name,
    '→',
    LEITER[r.sprosse].join(' × '),
    `(${r.wechsel} Wechsel, ${r.spaet} in der zweiten Hälfte)`,
  );
};
let r = geraet(8);
pruefe('schneller Rechner steigt auf', r, r.sprosse === 0 && r.spaet === 0);
r = geraet(30);
pruefe('mittlerer Rechner findet seine Sprosse', r, r.sprosse > 0 && r.sprosse < 4 && r.spaet === 0);
r = geraet(120);
pruefe('langsamer Rechner', r, r.sprosse >= 5 && r.spaet === 0);
r = geraet(900);
pruefe('sehr langsam: ganz nach unten', r, r.sprosse === LEITER.length - 1 && r.spaet === 0);
r = geraet(900, { sekunden: 8 });
pruefe('… und das binnen acht Sekunden', r, r.sprosse >= 5);
r = geraet(8, { takt: 1000 / 30 });
pruefe('Stromsparmodus mit festen 30 Bildern verschlechtert das Bild nicht', r, r.sprosse === 2 && r.spaet === 0);
process.exit(fehler ? 1 : 0);
