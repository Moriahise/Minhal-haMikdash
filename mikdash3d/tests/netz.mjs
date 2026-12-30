// Der Raum über echte Verbindungen (npm run test:netz). Startet server/node.mjs selbst; mit ADRESSE=ws://127.0.0.1:8799 prüft
// er einen laufenden Server, zum Beispiel »wrangler dev« mit server/wrangler.jsonc.
import { fork } from 'node:child_process';
import { WebSocket } from 'ws';
import { FASSUNG, neuerCode } from '../src/netz/protokoll.js';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  console.log('FEHLT', name, JSON.stringify(mehr).slice(0, 300));
};
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (was, ms = 5000) => {
  for (const ende = Date.now() + ms; Date.now() < ende; await warte(20)) if (was()) return true;
  return false;
};
let kind = null,
  adresse = process.env.ADRESSE;
if (!adresse) {
  kind = fork(new URL('../server/node.mjs', import.meta.url), { env: { ...process.env, PORT: 0, HOST: '127.0.0.1', RAEUME: 3, JE_ADRESSE: 8, RAEUME_JE_ADRESSE: 9 }, silent: true }); // prettier-ignore
  adresse = 'ws://127.0.0.1:' + (await new Promise((r) => kind.once('message', (m) => r(m.port))));
}
const SEITE = 'https://moriahise.github.io';
function verbinde(pfad, { origin = SEITE, da = [null, 'waechter', null] } = {}) {
  const t = { post: [], zu: null, status: null, will: null };
  const ws = (t.ws = new WebSocket(adresse + pfad, origin ? { origin } : {}));
  t.sage = (...b) => ws.send(JSON.stringify(b));
  ws.on('open', () => da && t.sage('da', FASSUNG, ...da));
  ws.on('message', (d) => {
    const b = d.toString() === 'q' ? ['q'] : JSON.parse(d);
    t.post.push(b);
    if (b[0] === 'will') t.will = b[1];
  });
  ws.on('unexpected-response', (_, r) => {
    t.status = r.statusCode;
    ws.terminate();
  });
  ws.on('error', () => {});
  ws.on('close', (c) => (t.zu = c));
  return t;
}
const code = neuerCode(),
  a = verbinde('/raum/' + code),
  b = verbinde('/raum/' + code);
pruefe('zwei treten ein', await bis(() => a.will && b.will), [a.zu, b.zu, a.status]);
pruefe('beide im selben Raum auf verschiedenen Posten', a.will?.code === code && a.will.ich !== b.will?.ich, [a.will?.ich, b.will?.ich]); // prettier-ignore
a.sage('s', 'schalom');
pruefe('ein Satz kommt beim anderen an', await bis(() => b.post.some((p) => p[0] === 'e' && p[1].some((e) => e.satz === 'schalom' && e.wer === a.will.ich)))); // prettier-ignore
const vorher = b.post.filter((p) => p[0] === 'b').length;
a.sage('g', 1, 1, 0, 0);
await warte(1000);
const bilder = b.post.filter((p) => p[0] === 'b').length - vorher;
pruefe('etwa zehn Bilder in der Sekunde', bilder >= 7 && bilder <= 13, bilder);
const zeiten = [];
for (let i = 1; i <= 5; i++) {
  const ab = performance.now();
  a.ws.send('p');
  if (await bis(() => a.post.filter((p) => p[0] === 'q').length >= i)) zeiten.push(Math.round(performance.now() - ab));
}
pruefe('Lebenszeichen wird beantwortet', zeiten.length === 5, zeiten);
if (!kind) console.log('Hin und zurück in ms:', zeiten.join(' '));

const fremd = verbinde('/raum/' + neuerCode());
await bis(() => fremd.will);
a.sage('s', 'wach');
await warte(400);
pruefe('ein anderer Raum hört nichts davon', fremd.will && fremd.will.code !== code && !fremd.post.some((p) => p[0] === 'e' && p[1].some((e) => e.satz === 'wach'))); // prettier-ignore

// Die andere Art von Raum: eine Nacht im Beit HaMoked. Dieselbe Einladung hieße dort etwas anderes.
const auskunft = await fetch(adresse.replace(/^ws/, 'http')).then(
  (r) => r.text(),
  () => '',
);
if (!/Beit HaMoked/.test(auskunft)) {
  // Örtlich darf das nicht sein; ein Server im Netz kann noch der frühere sein.
  pruefe('der Server kennt die Nacht im Beit HaMoked', !kind, auskunft);
  console.log('Dieser Server kennt die Nacht im Beit HaMoked noch nicht: nicht geprüft.');
} else {
  const m = verbinde('/moked/' + code, { da: [null, 'aeltester', null] }),
    n = verbinde('/moked/' + code, { da: [null, 'jung', null] });
  pruefe('ins Beit HaMoked treten zwei ein', await bis(() => m.will && n.will), [m.zu, n.zu, m.status]);
  pruefe('jeder auf seinem Platz', /^a\d$/.test(m.will?.ich) && /^j\d\d$/.test(n.will?.ich), [
    m.will?.ich,
    n.will?.ich,
  ]);
  pruefe('mit einer Uhr, die schneller geht', m.will?.gang > 20, m.will?.gang);
  n.sage('w', 'hinlegen');
  pruefe('der eine sieht, wie der andere sich hinlegt', await bis(() => m.post.some((p) => p[0] === 'f' && p[2] === n.will.ich && p[3]?.tut?.was === 'liegen'), 20000)); // prettier-ignore
  pruefe('und in der Nachtwache merkt niemand etwas davon', !b.post.some((p) => p[0] === 'f' && p[2] === n.will.ich) && (b.will.gang ?? 1) === 1, b.will.gang); // prettier-ignore
  for (const t of [m, n]) t.ws.send('x');
}

a.ws.terminate(); // wie bei einem Funkloch
pruefe('der andere erfährt, dass er fort ist', await bis(() => b.post.some((p) => p[0] === 'l' && p[1].length === 1)));
const c = verbinde('/raum/' + code, { da: [a.will.schluessel, 'waechter', null] });
pruefe('er kommt wieder an seinen Platz', (await bis(() => c.will)) && c.will.ich === a.will.ich, [c.will?.ich]);

const falsch = [
  verbinde('/raum/' + code, { origin: 'https://example.org' }),
  verbinde('/raum/' + code, { origin: null }),
  verbinde('/raum/abc'),
  verbinde('/'),
];
await bis(() => falsch.every((t) => t.status));
pruefe('fremde Seiten und falsche Einladungen werden abgewiesen', falsch.every((t) => t.status && !t.will) && falsch[0].status === 403, falsch.map((t) => t.status)); // prettier-ignore
const lang = verbinde('/raum/' + code);
await bis(() => lang.will);
lang.ws.send('x'.repeat(5000));
await warte(300);
c.sage('s', 'danke');
pruefe('eine riesige Nachricht stört die anderen nicht', await bis(() => b.post.some((p) => p[0] === 'e' && p[1].some((e) => e.satz === 'danke')))); // prettier-ignore
lang.ws.close();
if (kind) {
  const d = [verbinde('/raum/' + neuerCode()), verbinde('/raum/' + neuerCode())];
  await bis(() => d.every((t) => t.will || t.zu));
  pruefe('mehr Räume als erlaubt gibt es nicht', d.filter((t) => t.zu === 4006).length === 1, d.map((t) => t.zu)); // prettier-ignore
  const e = Array.from({ length: 8 }, () => verbinde('/raum/' + code));
  await bis(() => e.every((t) => t.will || t.zu));
  pruefe('von einer Adresse nicht beliebig viele', e.some((t) => t.zu === 4010) && e.some((t) => t.will), e.map((t) => t.zu)); // prettier-ignore
  const antwort = await fetch(adresse.replace('ws', 'http'));
  pruefe('wer die Adresse im Browser öffnet, liest, was hier läuft', antwort.ok && (await antwort.text()).includes('Nachtwache')); // prettier-ignore
  kind.kill('SIGTERM');
  pruefe('der Server lässt sich sauber beenden', await bis(() => kind.exitCode !== null || kind.signalCode, 3000));
}
console.log(`Netz: ${zahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
