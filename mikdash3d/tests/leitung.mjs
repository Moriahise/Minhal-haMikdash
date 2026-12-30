// Leitung und Pförtner (npm run test:leitung): schlechtes Netz, Funkloch, Neustart, volle Räume, Tagesmenge. Startet seine
// Server selbst; dazwischen steht werkzeuge/schlechtesnetz.mjs.
import { fork } from 'node:child_process';
import { WebSocket } from 'ws';
import { erzeugePfoertner } from '../server/pfoertner.mjs';
import { erzeugeLeitung, grundsatz } from '../src/netz/leitung.js';
import { FASSUNG, GRUND, neuerCode } from '../src/netz/protokoll.js';
import { NETZE, erzeugeNetz } from '../werkzeuge/schlechtesnetz.mjs';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  console.log('FEHLT', name, JSON.stringify(mehr)?.slice(0, 300));
};
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (was, ms = 5000) => {
  for (const ende = Date.now() + ms; Date.now() < ende; await warte(20)) if (was()) return true;
  return false;
};

// ---------- Der Pförtner, ohne Netz ----------
{
  const TAG = Date.UTC(2026, 11, 30, 10),
    MIN = 60_000,
    p = erzeugePfoertner({ raeume: 3, jeAdresse: 2, minuten: 100, anfragen: 1000 });
  pruefe('zwei Räume von einer Adresse', !p.oeffne('A', 'x', TAG) && !p.oeffne('B', 'x', TAG));
  pruefe('der dritte nicht', p.oeffne('C', 'x', TAG) === 4009);
  pruefe('von einer anderen schon, dann ist es voll', !p.oeffne('C', 'y', TAG) && p.oeffne('D', 'z', TAG) === 4006);
  pruefe('wer schon offen ist, geht immer auf', !p.oeffne('A', 'z', TAG) && p.offen === 3);
  p.schliesse('B');
  pruefe('ein geschlossener macht Platz', !p.oeffne('D', 'z', TAG));
  pruefe('ohne Meldung gilt er nach ein paar Minuten als fort', !p.oeffne('E', 'x', TAG + 3 * MIN) && p.offen === 1, p.offen); // prettier-ignore
  let zeit = TAG + 3 * MIN;
  const eine = { sekunden: 60, nachrichten: 60 };
  for (let i = 0; i < 89; i++) pruefe('die Menge reicht', p.melde('E', 'x', eine, (zeit += MIN)) === 0, i);
  pruefe('neue Räume gehen bis neun Zehntel auf', !p.oeffne('F', 'y', zeit));
  p.melde('E', 'x', eine, (zeit += MIN));
  pruefe('danach nicht mehr', p.oeffne('G', 'y', zeit) === 4007);
  for (let i = 0; i < 9; i++) pruefe('offene laufen weiter', p.melde('E', 'x', eine, (zeit += MIN)) === 0, i);
  pruefe('bis die Menge zu Ende ist', p.melde('E', 'x', eine, (zeit += MIN)) === 4007);
  const danach = erzeugePfoertner({ raeume: 3, jeAdresse: 2, minuten: 100, stand: p.stand });
  pruefe('ein Neustart vergisst den Verbrauch nicht', danach.oeffne('H', 'y', zeit) === 4007);
  pruefe('um Mitternacht UTC beginnt es neu', !danach.oeffne('H', 'y', Date.UTC(2026, 11, 31)) && danach.stand.sekunden === 0); // prettier-ignore
  const q = erzeugePfoertner({ raeume: 3, jeAdresse: 2, minuten: 1e9, anfragen: 100 });
  pruefe('Nachrichten zählen zu zwanzigst', q.melde('A', 'x', { sekunden: 60, nachrichten: 1900 }, TAG) === 0 && q.melde('A', 'x', { sekunden: 60, nachrichten: 100 }, TAG) === 4007, q.stand); // prettier-ignore
  pruefe('nirgends steht eine Adresse', !/x|y/.test(JSON.stringify(p.stand)), p.stand);
}
// ---------- Sätze ----------
{
  const satz = grundsatz(4007, new Date(Date.UTC(2026, 11, 30, 21, 5)));
  pruefe('die Tagesmenge nennt die eigene Uhrzeit', /aufgebraucht\. Ab \d\d:\d\d Uhr/.test(satz), satz);
  pruefe(
    'jeder Grund hat einen ganzen Satz',
    Object.values(GRUND).every((s) => /^[A-ZÄÖÜ].{10,}\.$/.test(s)),
  );
  pruefe('auch ein unbekannter', /abgerissen/.test(grundsatz(4999)) && grundsatz(1000) === null);
}

// ---------- Wirkliche Verbindungen ----------
const server = async (umgebung = {}) => {
  const k = fork(new URL('../server/node.mjs', import.meta.url), { env: { ...process.env, PORT: 0, HOST: '127.0.0.1', ...umgebung }, silent: true }); // prettier-ignore
  k.port = await new Promise((r) => k.once('message', (m) => r(m.port)));
  return k;
};
class Verbindung extends WebSocket {
  constructor(u) {
    super(u, { origin: 'https://moriahise.github.io' });
    this.on('error', () => {});
  }
}
/** Ein Fenster zum Nachstellen: Netz weg, Netz da, Seite im Hintergrund */
const fenster = () => Object.assign(new EventTarget(), { document: Object.assign(new EventTarget(), { visibilityState: 'visible' }) }); // prettier-ignore
const FLOTT = { stockt: 1.5, tot: 3, eintritt: 3, geduld: 6 };
function tritt(port, { code = neuerCode(), zeiten = FLOTT } = {}) {
  const g = { stand: [], post: [], will: null, code, luecke: 0, zuletzt: 0, f: fenster(), wills: 0 };
  g.leitung = erzeugeLeitung({
    adresse: `ws://127.0.0.1:${port}`,
    code,
    Verbindung,
    fenster: g.f,
    zeiten,
    eintritt: () => [g.will?.schluessel ?? null, 'waechter', null],
    nimm(b) {
      g.post.push(b);
      if (b[0] !== 'will') return;
      g.will = b[1];
      g.wills++;
    },
    stand: (s, satz, warum) => g.stand.push([s, satz, warum]),
  });
  g.jetzt = () => g.stand.at(-1)?.[0];
  return g;
}
const abschnitte = {
  async funkloch() {
    const k = await server(),
      n = await erzeugeNetz(k.port, NETZE.gut),
      a = tritt(n.port);
    await bis(() => a.jetzt() === 'da'); // zuerst da, also auf einem Posten; wer dazukommt, steht daneben
    const b = tritt(k.port, { code: a.code });
    pruefe('zwei im Raum', await bis(() => b.jetzt() === 'da'), [a.stand, b.stand]);
    const { ich, schluessel } = a.will;
    n.tot = true; // nichts kommt mehr an, und niemand sagt es
    const ab = Date.now();
    pruefe('es stockt, und man sieht es', await bis(() => a.jetzt() === 'stockt', 4000), a.stand);
    pruefe('dann gilt die Leitung als tot', await bis(() => a.jetzt() === 'unterbrochen', 4000), a.stand);
    pruefe('nach Sekunden, nicht nach Minuten', Date.now() - ab < 5000, Date.now() - ab);
    n.tot = false;
    pruefe('danach von selbst wieder da', await bis(() => a.jetzt() === 'da', 8000), a.stand);
    pruefe('derselbe Mensch am selben Platz', a.will.ich === ich && a.will.schluessel === schluessel, [ich, a.will.ich]); // prettier-ignore
    await warte(300);
    const liste = b.post.findLast((p) => p[0] === 'l')?.[1];
    pruefe('und der andere sieht ihn nur einmal', liste?.length === 2, liste);
    // Netz gewechselt: Der Browser sagt es, und es geht sofort weiter.
    const wills = a.wills;
    n.sperre = true;
    a.f.dispatchEvent(new Event('offline'));
    pruefe('ohne Netz: sofort gesagt', a.jetzt() === 'unterbrochen');
    await warte(2500);
    n.sperre = false;
    a.f.dispatchEvent(new Event('online'));
    pruefe(
      'mit Netz: sofort wieder da',
      await bis(() => a.wills > wills && a.jetzt() === 'da', 900),
      a.stand.slice(-3),
    );
    // Telefon aus der Tasche: Die Leitung ist inzwischen tot.
    n.tot = true;
    a.f.document.dispatchEvent(new Event('visibilitychange'));
    pruefe('wer wieder hinsieht, wartet nicht lange', await bis(() => a.jetzt() === 'unterbrochen', 3600), a.stand.slice(-2)); // prettier-ignore
    pruefe('nach der Geduld ist Schluss, mit einem Satz', await bis(() => a.jetzt() === 'aus', 16000) && /abgerissen/.test(a.stand.at(-1)[1]), a.stand.slice(-2)); // prettier-ignore
    b.leitung.ende();
    pruefe('wer geht, bekommt keine Meldung', b.jetzt() === 'da', b.stand);
    n.schliesse();
    k.kill();
  },
  async stau() {
    const k = await server(),
      g = [];
    for (const art of ['dorf', 'zug']) {
      const n = await erzeugeNetz(k.port, NETZE[art]);
      g.push({ art, n, a: tritt(n.port, { zeiten: {} }) });
    }
    await warte(20000);
    for (const { art, n, a } of g) {
      const nr = a.post.filter((p) => p[0] === 'b').map((p) => p[1]);
      pruefe(`${art}: die Verbindung hält`, a.wills === 1 && a.stand.every(([s]) => s !== 'unterbrochen'), a.stand);
      pruefe(`${art}: nichts geht verloren, alles der Reihe nach`, nr.length >= 15 && nr.every((v, i) => !i || v > nr[i - 1]), nr.length); // prettier-ignore
      a.leitung.ende();
      n.schliesse();
    }
    k.kill();
  },
  async grenzen() {
    const k = await server({ RAEUME: 3, RAEUME_JE_ADRESSE: 2, JE_ADRESSE: 6 }),
      eins = tritt(k.port),
      zwei = tritt(k.port);
    await bis(() => eins.will && zwei.will);
    const drei = tritt(k.port);
    pruefe('der dritte Raum von hier: ein Grund', await bis(() => drei.jetzt() === 'aus') && drei.stand.at(-1)[2] === 4009, drei.stand); // prettier-ignore
    const dazu = tritt(k.port, { code: eins.code });
    pruefe('einem offenen beitreten geht', await bis(() => dazu.will), dazu.stand);
    zwei.leitung.ende();
    await warte(300);
    const vier = tritt(k.port);
    pruefe('ist einer zu, geht ein neuer auf', await bis(() => vier.will), vier.stand);
    const viele = Array.from({ length: 5 }, () => tritt(k.port, { code: eins.code }));
    await bis(() => viele.every((v) => v.will || v.jetzt() === 'aus'));
    pruefe('zu viele Verbindungen: ein Grund', viele.some((v) => v.stand.at(-1)?.[2] === 4010) && viele.some((v) => v.will), viele.map((v) => v.stand)); // prettier-ignore
    k.kill();
    const klein = await server({ MINUTEN: 0.0001 }),
      m = tritt(klein.port);
    await bis(() => m.will);
    m.leitung.ende();
    await warte(300);
    const spaeter = tritt(klein.port);
    pruefe('Tagesmenge aufgebraucht: wann es weitergeht', (await bis(() => spaeter.jetzt() === 'aus')) && /Ab \d\d:\d\d Uhr/.test(spaeter.stand.at(-1)[1]), spaeter.stand); // prettier-ignore
    klein.kill();
  },
  async neustart() {
    let k = await server();
    const { port } = k,
      a = tritt(port);
    await bis(() => a.will);
    const alt = a.will.schluessel;
    k.kill('SIGTERM');
    pruefe('Server fort: unterbrochen', await bis(() => a.jetzt() === 'unterbrochen'), a.stand);
    await warte(400);
    k = await server({ PORT: port });
    pruefe('nach dem Neustart wieder da, mit neuem Schlüssel', (await bis(() => a.jetzt() === 'da', 8000)) && a.will.schluessel !== alt, a.stand); // prettier-ignore
    // Wer nichts sagt, hält keinen Platz besetzt.
    const stumm = new Verbindung(`ws://127.0.0.1:${port}/raum/${a.code}`);
    let zu = null;
    stumm.on('close', (c) => (zu = c));
    pruefe('eine stumme Verbindung wird geschlossen', await bis(() => zu === 4003, 13000), zu);
    a.leitung.ende();
    k.kill();
    const nie = tritt(port);
    pruefe('niemand da: ein Satz', (await bis(() => nie.jetzt() === 'aus', 6000)) && /antwortet nicht/.test(nie.stand.at(-1)[1]), nie.stand); // prettier-ignore
    pruefe('ältere Seite', FASSUNG === 1 && /lade sie neu/.test(grundsatz(4000)));
  },
};
await Promise.all(Object.values(abschnitte).map((f) => f()));
console.log(`Leitung: ${zahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
