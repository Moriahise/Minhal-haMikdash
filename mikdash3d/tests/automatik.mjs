// Prüft die Grafikautomatik an gedachten Geräten: Endet sie auf der richtigen Sprosse, und bleibt sie dort?
import { Automatik, LEITER } from '../src/scene/three/automatik.js';
import { eingebaut, Grafikuhr } from '../src/scene/three/grafikchip.js';
const last = [1, 0.7, 0.5, 0.36, 0.22, 0.16, 0.11]; // Rechenlast je Sprosse, bezogen auf »hoch«
function geraet(vollMs, { takt = 1000 / 60, start = 2, sekunden = 90, sparsam = false, uhr = false } = {}) {
  const a = new Automatik(start, undefined, sparsam);
  if (sparsam) takt = 1000 / 30;
  let ms = 1000,
    wechsel = 0,
    spaet = 0;
  while (ms < sekunden * 1000) {
    ms += Math.max(1, Math.ceil((vollMs * last[a.sprosse]) / takt - 0.02)) * takt;
    if (a.miss(ms, uhr ? vollMs * last[a.sprosse] : undefined)) {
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
r = geraet(12, { uhr: true });
pruefe('Chip wäre auf »hoch« fast ausgelastet: bleibt darunter', r, r.sprosse > 0 && r.sprosse < 4 && r.spaet === 0);
r = geraet(5, { uhr: true });
pruefe('starker Chip mit Messwert steigt bis »hoch«', r, r.sprosse === 0 && r.spaet === 0);
r = geraet(60, { sparsam: true, start: 4 });
pruefe('Sparstufe ohne Messwert bleibt bei »schnell«', r, r.sprosse === 4 && r.wechsel === 0);
r = geraet(12, { sparsam: true, start: 4, uhr: true });
pruefe('Sparstufe mit Luft steigt höchstens bis »mittel«', r, r.sprosse === 2 && r.spaet === 0);
r = geraet(45, { sparsam: true, start: 4, uhr: true });
pruefe('Sparstufe ohne Luft bleibt unter halber Last', r, r.sprosse >= 3 && r.spaet === 0);
r = geraet(400, { sparsam: true, start: 4, uhr: true });
pruefe('Sparstufe auf sehr langsamem Gerät geht weiter hinab', r, r.sprosse > 4 && r.spaet === 0);
// Die Chipuhr an einem gedachten Chip: Ergebnisse kommen zwei Bilder später, gestörte Messungen zählen nicht.
{
  let bild = 0,
    offen = 0,
    gestoert = false,
    ms = 7;
  const gl = {
      QUERY_RESULT_AVAILABLE: 1,
      QUERY_RESULT: 2,
      getExtension: () => ({ TIME_ELAPSED_EXT: 3, GPU_DISJOINT_EXT: 4 }),
      getParameter: () => gestoert,
      createQuery: () => ({ ab: bild + 2, ns: ms * 1e6 }),
      deleteQuery: () => offen--,
      beginQuery: () => offen++,
      endQuery: () => {},
      getQueryParameter: (q, was) => (was === 1 ? bild >= q.ab : q.ns),
    },
    u = new Grafikuhr(gl),
    zeichne = (n) => {
      for (; n--; bild++) {
        u.beginne();
        u.beende();
      }
    };
  const stimmt = (name, ok) => {
    if (!ok) fehler++;
    console.log(ok ? 'ok   ' : 'FEHLT', name);
  };
  zeichne(20);
  stimmt('Chipuhr wartet auf genug Werte', u.mittel === undefined);
  zeichne(60);
  stimmt('Chipuhr nennt die Rechenzeit', Math.abs(u.mittel - 7) < 1e-9 && offen <= 1);
  ms = 20;
  u.neu();
  zeichne(80);
  stimmt(
    'nach einem Wechsel zählen nur neue Werte',
    u.werte.every((w) => w === 20),
  );
  gestoert = true;
  u.neu();
  zeichne(80);
  stimmt('gestörte Messungen zählen nicht', u.mittel === undefined);
}
const namen = {
  'ANGLE (Intel, Intel(R) HD Graphics 520 (0x00001916) Direct3D11 vs_5_0 ps_5_0, D3D11)': true,
  'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)': true,
  'Intel(R) HD Graphics 400, or similar': true,
  'ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)': true,
  'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)': true,
  'ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics (0x000056A0) Direct3D11 vs_5_0 ps_5_0, D3D11)': false,
  'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)': false,
  'ANGLE (AMD, AMD Radeon RX 6700 XT (0x000073DF) Direct3D11 vs_5_0 ps_5_0, D3D11)': false,
  'ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)': false,
};
for (const [name, soll] of Object.entries(namen)) {
  const ok = eingebaut(name) === soll;
  if (!ok) fehler++;
  console.log(ok ? 'ok   ' : 'FEHLT', soll ? 'eingebaut:' : 'eigene Karte:', name.slice(0, 60));
}
process.exit(fehler ? 1 : 0);
