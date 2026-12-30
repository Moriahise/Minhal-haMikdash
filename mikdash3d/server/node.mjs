// Anschluss für einen eigenen Rechner oder eine gemietete Maschine (z. B. Oracle Always Free): node server/node.mjs
// Umgebung: PORT (8787), HOST (alle), SEITEN (erlaubte Herkunft), RAEUME (zugleich, 20), LEUTE (insgesamt, 400), JE_ADRESSE (40)
// Es wird nichts gespeichert und nichts mitgeschrieben, auch keine Adressen.
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { LAENGE } from '../src/netz/protokoll.js';
import { AUSKUNFT, codeAus, darf, neuerRaum } from './gemeinsam.mjs';

const { PORT = 8787, HOST, SEITEN, RAEUME = 20, LEUTE = 400, JE_ADRESSE = 40 } = process.env;
const STAU = 1 << 20; // so viele Bytes dürfen auf ein langsames Gerät warten, dann wird es getrennt
const raeume = new Map(), // Einladung → Raum
  adressen = new Map(); // Adresse → offene Verbindungen; nur im Speicher und nur, solange sie offen sind

const web = createServer((_, antwort) => {
  antwort.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
  antwort.end(AUSKUNFT);
});
const wss = new WebSocketServer({ noServer: true, maxPayload: LAENGE * 8, perMessageDeflate: false });

web.on('upgrade', (anfrage, socket, kopf) => {
  socket.on('error', () => {});
  const nein = (satz) => socket.end(`HTTP/1.1 ${satz}\r\nConnection: close\r\n\r\n`);
  const code = codeAus(anfrage.url);
  if (!code) return nein('404 Not Found');
  if (!darf(anfrage.headers.origin, SEITEN)) return nein('403 Forbidden');
  // Steht ein Webserver davor (Caddy, nginx), nennt er die wahre Adresse als letzte.
  const nah = anfrage.socket.remoteAddress ?? '',
    adresse = (/^(::ffff:)?127\.|^::1$/.test(nah) && anfrage.headers['x-forwarded-for']?.split(',').at(-1).trim()) || nah; // prettier-ignore
  if (wss.clients.size >= LEUTE || (adressen.get(adresse) ?? 0) >= JE_ADRESSE) return nein('503 Service Unavailable');
  if (!raeume.has(code) && raeume.size >= RAEUME) return nein('503 Service Unavailable');
  wss.handleUpgrade(anfrage, socket, kopf, (ws) => {
    adressen.set(adresse, (adressen.get(adresse) ?? 0) + 1);
    ws.on('close', () => {
      const n = adressen.get(adresse) - 1;
      if (n) adressen.set(adresse, n);
      else adressen.delete(adresse);
    });
    ws.on('error', () => {});
    if (!raeume.has(code)) raeume.set(code, neuerRaum(code, performance.now()));
    const raum = raeume.get(code);
    raum.leerSeit = null;
    const t = raum.verbinde(
      {
        sende(text) {
          if (ws.bufferedAmount > STAU) ws.terminate();
          else if (ws.readyState === 1) ws.send(text);
        },
        schliesse: (grund) => ws.close(grund),
      },
      performance.now(),
    );
    if (!t) return;
    ws.on('message', (daten, binaer) => t.nimm(binaer ? '' : daten.toString(), performance.now()));
    ws.on('close', () => t.fort());
  });
});

const last = { schritte: 0, ms: 0, laengster: 0 }; // für werkzeuge/lastprobe.mjs
const NACHHALL = 130_000; // so lange bleibt ein leerer Raum, falls nur die Verbindung abriss
const uhr = setInterval(() => {
  const jetzt = performance.now();
  for (const [code, raum] of raeume) {
    const n = raum.takt(jetzt),
      dauer = performance.now() - jetzt;
    if (n) Object.assign(last, { schritte: last.schritte + n, laengster: Math.max(last.laengster, dauer) });
    if (raum.zahl) raum.leerSeit = null;
    else if (jetzt - (raum.leerSeit ??= jetzt) > NACHHALL) raeume.delete(code);
  }
  last.ms += performance.now() - jetzt;
}, 25);
process.on('message', () => {
  const { rss, heapUsed } = process.memoryUsage();
  process.send?.({ ...last, cpu: process.cpuUsage(), rss, heapUsed, raeume: raeume.size, leute: wss.clients.size });
  Object.assign(last, { schritte: 0, ms: 0, laengster: 0 });
});
web.listen(+PORT, HOST, () => {
  console.log(`Nachtwache wartet auf Port ${web.address().port}`);
  process.send?.({ port: web.address().port });
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    clearInterval(uhr);
    for (const ws of wss.clients) ws.close(1001);
    web.close();
    setTimeout(() => process.exit(0), 300).unref();
  });
