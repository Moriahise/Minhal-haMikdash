// Prüft: Jede Kammer der Mischna ist betretbar oder nennt den Grund, warum nicht (Middot 1:1–9; 2:5–6; 4:2–7; 5:3–4;
// Tamid 1:1; 3:3–4; Schekalim 5:6). Was hier verlangt wird, steht selbst da und kommt nicht aus kammern.js.
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { erzeugeWege } from '../src/kern/wege.js';
import { TORSTAND } from '../src/mikdash/tore.js';
import { kammerBei, kammerliste, kammerstufe, imNorden } from '../src/mikdash/kammern.js';
import { stufe } from '../src/mikdash/kedusha.js';
import { quellenFehler } from '../src/dienste/schema.js';

let n = 0,
  fehler = 0;
function pruefe(name, gut, mehr = '') {
  n++;
  if (gut) return;
  fehler++;
  console.log('FALSCH', name, mehr);
}
// [id, Stelle in der Mischna]; offen = man muss hinein können
const OFFEN = [
  ['moked-tlaim', 'Middot 1:6'],
  ['moked-panim', 'Middot 1:6'],
  ['moked-steine', 'Middot 1:6'],
  ['moked-bad', 'Middot 1:6'],
  ['pinchas', 'Middot 1:4'],
  ['chawitin', 'Middot 1:4'],
  ['nesirim', 'Middot 2:5'],
  ['ezim', 'Middot 2:5'],
  ['mezoraim', 'Middot 2:5'],
  ['schemanja', 'Middot 2:5'],
  ['schir-nord', 'Middot 2:6'],
  ['schir-sued', 'Middot 2:6'],
  ['melach', 'Middot 5:3'],
  ['parwa', 'Middot 5:3'],
  ['madichin', 'Middot 5:3'],
  ['ez', 'Middot 5:4'],
  ['gola', 'Middot 5:4'],
  ['gasit-chol', 'Middot 5:4'],
  ['gasit-kodesch', 'Middot 5:4'],
  ['chalifot', 'Middot 4:7'],
  ['kelim', 'Tamid 3:4'],
];
// Diese beiden führen zu einem Tauchbad mit eigenem Gelände (kern/mikwen.js, tests/mikwen.mjs).
const ZUR_MIKWE = [
  ['mesiba-bad', 'Middot 1:9', 'moked'],
  ['mesiba-parwa', 'Middot 5:3', 'parwa'],
];
const MIT_GRUND = [
  ['korban', 'Middot 1:1'],
  ['parochet', 'Middot 1:1'],
  ['awtinas', 'Middot 1:1'],
  ['nizoz', 'Middot 1:1'],
  ['taim', 'Middot 4:3'],
  ['alija', 'Middot 4:5'],
  ['chaschaim', 'Schekalim 5:6'],
  ['lischka', 'Schekalim 3:1'],
];
const HOF = [150, 130],
  CHEL = [120, 160],
  NASCHIM = [262, 100];
for (const lage of ['mischna', 'rambam']) {
  const G = erzeugeGelaende({ kammern: lage }),
    NACHT = erzeugeGelaende({ kammern: lage, torOffen: TORSTAND.zu }),
    [W, WN] = [erzeugeWege(G), erzeugeWege(NACHT)],
    liste = kammerliste(lage),
    hat = new Map(liste.map((k) => [k.id, k]));
  pruefe(`${lage}: jede Kennung einmal`, hat.size === liste.length);
  pruefe(
    `${lage}: keine Kammer über die Liste der Mischna hinaus`,
    liste.length === OFFEN.length + MIT_GRUND.length + ZUR_MIKWE.length,
    liste.length,
  );
  for (const k of liste) {
    pruefe(`${lage}, ${k.name}: Ort, Grund oder Mikwe, nur eines`, !!k.ort + !!k.grund + !!k.mikwe === 1);
    pruefe(`${lage}, ${k.name}: Name, Hebräisch, Text`, k.name && /[א-ת]/.test(k.he) && k.text.length > 40);
    pruefe(`${lage}, ${k.name}: Quelle lesbar`, !quellenFehler(k.stelle), quellenFehler(k.stelle));
  }
  for (const [id, stelle] of OFFEN) {
    const k = hat.get(id);
    if (!k?.ort) {
      pruefe(`${lage}, ${id} (${stelle}) ist betretbar`, false);
      continue;
    }
    const [x, y] = k.ort,
      z = G.boden(x, y);
    pruefe(`${lage}, ${k.name}: Platz zum Stehen`, !G.stoesst(x, y, z), G.stoesst(x, y, z)?.was);
    pruefe(`${lage}, ${k.name}: Dort steht die Tafel dieser Kammer`, kammerBei(liste, x, y)?.id === id);
    for (const von of [HOF, CHEL, NASCHIM]) {
      const weg = W.weg(von, [x, y]),
        ende = weg?.at(-1);
      pruefe(`${lage}, ${k.name}: Weg von ${von}`, ende && Math.hypot(ende[0] - x, ende[1] - y) < 0.7, ende);
    }
  }
  for (const [id, stelle, mikwe] of [...MIT_GRUND, ...ZUR_MIKWE]) {
    const k = hat.get(id);
    if (mikwe) pruefe(`${lage}, ${id} (${stelle}) führt zur Mikwe`, k?.mikwe === mikwe);
    else pruefe(`${lage}, ${id} (${stelle}) nennt den Grund`, k?.grund?.length > 40);
    // Wer davorsteht, liest ihn: Auf mindestens einer Stelle der Fläche kann man stehen.
    if (!k?.fl) continue;
    let frei = 0;
    for (const [a, b, c, d] of k.fl)
      for (let x = a + 0.1; x < b; x += 0.2)
        for (let y = c + 0.1; y < d; y += 0.2)
          if (!G.stoesst(x, y, G.boden(x, y)) && kammerBei(liste, x, y) === k) frei++;
    pruefe(`${lage}, ${k.name}: vor der Tür steht der Grund`, frei > 3, frei);
  }
  // Heiligkeit: zum Heiligen offen ist heilig, zum Profanen offen ist profan (Maaser Scheni 3:8); Gasit halb und halb
  const bei = (id) => hat.get(id).ort;
  for (const id of ['melach', 'parwa', 'madichin', 'gola', 'gasit-kodesch', 'kelim'])
    pruefe(`${lage}, ${id} ist heilig`, stufe(...bei(id).slice(0, 2), lage) === 'kohanim');
  for (const id of ['ez', 'gasit-chol'])
    pruefe(`${lage}, ${id} ist profan`, stufe(...bei(id).slice(0, 2), lage) === 'chel');
  pruefe(`${lage}: im Hof keine Kammerstufe`, kammerstufe(150, 100, lage) === null);
  pruefe(`${lage}: Seite der Gasit (Middot 5:4; Rambam 5:17)`, imNorden('gasit', lage) === (lage === 'rambam'));
  // Joma 25a: zwei Türen, eine ins Heilige, eine ins Profane. Am Tag führt ein Weg durch, nachts nicht.
  const [hx, hy] = bei('gasit-kodesch'),
    [cx, cy] = bei('gasit-chol'),
    ausgang = [165.9, imNorden('gasit', lage) ? -28 : 162.5];
  pruefe(`${lage}: durch die Gasit in den Chel`, W.erreichbar([cx, cy], ausgang) && W.erreichbar([hx, hy], ausgang));
  pruefe(`${lage}: nachts ist die Tür zum Chel zu`, !WN.erreichbar([cx, cy], ausgang));
  pruefe(`${lage}: nachts kommt man vom Beit HaMoked in die Gasit`, WN.erreichbar([35, -9], [hx, hy]));
}
console.log(`Kammern: ${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
