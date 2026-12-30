// Lastprobe für die gemeinsame Nachtwache: viele simulierte Menschen in einem Raum.
//   node werkzeuge/lastprobe.mjs 8 25                  startet server/node.mjs selbst und misst auch Rechenzeit und Speicher
//   node werkzeuge/lastprobe.mjs --an=ws://… 8 25      gegen einen laufenden Server; mehr als 25 fasst ein Raum nicht
// --art=moked        ein Raum im Beit HaMoked statt einer Nachtwache; er fasst 22
// --sekunden=20 Messdauer · --prozess=123 Rechenzeit und Speicher dieses Prozesses (/proc) mitmessen
// Jeder geht die Hälfte der Zeit umher, sagt hin und wieder etwas und drückt die Knöpfe der Wache.
import { fork } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { WebSocket } from 'ws';
import { FASSUNG, PULS, WEGE, neuerCode } from '../src/netz/protokoll.js';

const arg = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('='))); // prettier-ignore
const mengen = process.argv.slice(2).filter((a) => !a.startsWith('--')).map(Number); // prettier-ignore
const art = arg.art ?? 'wache';
const SEKUNDEN = +(arg.sekunden ?? 20);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const rang = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))] ?? NaN;
const rund = (v, n = 1) => +v.toFixed(n);

function mensch(adresse) {
  const m = { bytes: 0, post: 0, gesandt: 0, abstand: [], quittung: [], zu: null, da: false, ich: null, letztes: 0 };
  const ws = new WebSocket(adresse, { origin: 'https://moriahise.github.io', perMessageDeflate: false }),
    offen = new Map();
  let nr = 0,
    geht = false,
    w = Math.random() * 6.28;
  const sage = (...b) => {
    if (ws.readyState !== 1) return;
    m.gesandt++;
    ws.send(JSON.stringify(b));
  };
  ws.on('open', () => sage('da', FASSUNG, null, art === 'moked' ? 'jung' : 'waechter', null));
  ws.on('error', (e) => (m.zu ??= e.message));
  ws.on('close', (c) => (m.zu ??= c));
  ws.on('message', (d) => {
    const jetzt = performance.now();
    m.bytes += d.length;
    m.post++;
    if (d.length < 3) return;
    const b = JSON.parse(d);
    if (b[0] === 'will') {
      m.da = true;
      m.ich = b[1].figuren.find((f) => f[1] === b[1].ich)[0];
    } else if (b[0] === 'b') {
      if (m.letztes) m.abstand.push(jetzt - m.letztes);
      m.letztes = jetzt;
      for (let i = 0; i < b[3].length; i += 3)
        if (b[3][i] === m.ich && offen.has(b[3][i + 1])) {
          m.quittung.push(jetzt - offen.get(b[3][i + 1]));
          offen.delete(b[3][i + 1]);
        }
    }
  });
  const uhren = [
    setInterval(() => {
      if (!m.da) return;
      const wuerfel = Math.random();
      if (wuerfel < 0.12) geht = !geht;
      else if (!geht)
        return wuerfel > 0.97
          ? sage('s', 'schalom')
          : wuerfel > 0.9
            ? sage('w', art === 'moked' ? 'hinlegen' : 'gruessen')
            : undefined;
      w += (Math.random() - 0.5) * 1.5; // beim Gehen wendet man sich etwa zweimal in der Sekunde
      offen.set(++nr, performance.now());
      if (geht) sage('g', nr, rund(Math.sin(w) * 2.8, 2), rund(Math.cos(w) * 2.8, 2), rund(w, 2));
      else sage('h', nr);
    }, 500),
    setInterval(() => {
      if (ws.readyState !== 1) return;
      m.gesandt++;
      ws.send('p');
    }, PULS * 1000),
  ];
  m.ende = () => {
    uhren.forEach(clearInterval);
    ws.close();
  };
  m.null = () => Object.assign(m, { bytes: 0, post: 0, gesandt: 0, abstand: [], quittung: [] });
  return m;
}
/** Rechenzeit (s) und Speicher (MB) eines fremden Prozesses, Linux */
function prozess(pid) {
  const s = readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' ');
  return { cpu: (+s[11] + +s[12]) / 100, rss: +/VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${pid}/status`, 'utf8'))[1] / 1024 }; // prettier-ignore
}

let adresse = arg.an,
  kind = null;
if (!adresse) {
  kind = fork(new URL('../server/node.mjs', import.meta.url), { env: { ...process.env, PORT: 0, HOST: '127.0.0.1', JE_ADRESSE: 1000 }, silent: true }); // prettier-ignore
  adresse = 'ws://127.0.0.1:' + (await new Promise((r) => kind.once('message', (m) => r(m.port))));
}
const frage = () => new Promise((r) => (kind.once('message', r), kind.send('?')));
let schlecht = 0;
for (const n of mengen.length ? mengen : [8, 25]) {
  const raum = `${adresse}/${WEGE[art]}/${neuerCode()}`,
    alle = [];
  for (let i = 0; i < n; i++) {
    alle.push(mensch(raum));
    await warte(20);
  }
  for (let i = 0; i < 100 && !alle.every((m) => m.da || m.zu); i++) await warte(100);
  await warte(1000);
  alle.forEach((m) => m.null());
  const vor = kind ? await frage() : null,
    p0 = arg.prozess && prozess(arg.prozess),
    ab = performance.now();
  await warte(SEKUNDEN * 1000);
  const s = (performance.now() - ab) / 1000,
    nach = kind ? await frage() : null,
    p1 = arg.prozess && prozess(arg.prozess);
  const summe = (was) => alle.reduce((a, m) => a + m[was], 0),
    abstand = alle.flatMap((m) => m.abstand),
    quittung = alle.flatMap((m) => m.quittung),
    fort = alle.filter((m) => m.zu !== null || !m.da);
  // Schlafen alle, bewegt sich nichts, und es kommt nur jede Sekunde ein Bild.
  const gut = !fort.length && rang(abstand, 0.99) < (art === 'moked' ? 1200 : 200) && rang(quittung, 0.99) < 300;
  if (!gut) schlecht++;
  console.log(
    JSON.stringify({
      leute: n,
      gut,
      getrennt: fort.map((m) => m.zu),
      'Bild alle ms (Mitte, 99 %)': [rund(rang(abstand, 0.5)), rund(rang(abstand, 0.99))],
      'Antwort ms (Mitte, 99 %)': [rund(rang(quittung, 0.5)), rund(rang(quittung, 0.99))],
      'kB/s je Gerät': rund(summe('bytes') / s / n / 1000),
      'Mbit/s gesamt': rund((summe('bytes') * 8) / s / 1e6, 2),
      'eingehend je Sekunde': rund(summe('gesandt') / s),
      ...(nach && {
        'Rechenzeit %': rund((nach.cpu.user + nach.cpu.system - vor.cpu.user - vor.cpu.system) / 1e4 / s),
        'längster Takt ms': rund(nach.laengster),
        'Speicher MB': rund(nach.rss / 1048576),
      }),
      ...(p1 && { 'Rechenzeit %': rund(((p1.cpu - p0.cpu) / s) * 100), 'Speicher MB': rund(p1.rss) }),
    }).replaceAll(',"', ', "'),
  );
  alle.forEach((m) => m.ende());
  await warte(500);
}
kind?.kill();
process.exit(schlecht ? 1 : 0);
