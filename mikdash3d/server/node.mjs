// Anschluss für einen eigenen Rechner oder eine gemietete Maschine (z. B. Oracle Always Free): node server/node.mjs
// Umgebung: PORT (8787), HOST (alle), SEITEN (erlaubte Herkunft), RAEUME (zugleich, 20), LEUTE (insgesamt, 400),
// JE_ADRESSE (Verbindungen, 40), RAEUME_JE_ADRESSE (eröffnet, 4), MINUTEN (Raumminuten am Tag, ohne Grenze)
// Es wird nichts gespeichert und nichts mitgeschrieben, auch keine Adressen.
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { LAENGE } from '../src/netz/protokoll.js';
import { AUSKUNFT, NACHHALL, codeAus, darf, neuerRaum } from './gemeinsam.mjs';
import { erzeugePfoertner } from './pfoertner.mjs';

const {
  PORT = 8787,
  HOST,
  SEITEN,
  RAEUME = 20,
  LEUTE = 400,
  JE_ADRESSE = 40,
  RAEUME_JE_ADRESSE = 4,
  MINUTEN,
} = process.env;
const MELDE = 60_000; // ms zwischen zwei Meldungen beim Pförtner
const STAU = 1 << 18; // so viele Bytes dürfen auf ein langsames Gerät warten, dann wird es getrennt
// Zum Ausprobieren: NACHT=60 verkürzt die Nacht im Beit HaMoked auf eine Minute, TAG=2026-06-13 stellt den Tag.
const PROBE = {
  ...(process.env.NACHT && { nacht: +process.env.NACHT }),
  ...(process.env.TAG && { iso: process.env.TAG }),
};
const raeume = new Map(), // Einladung → Raum
  adressen = new Map(); // Adresse → offene Verbindungen; nur im Speicher und nur, solange sie offen sind
const pfoertner = erzeugePfoertner({
  raeume: +RAEUME,
  jeAdresse: +RAEUME_JE_ADRESSE,
  minuten: +MINUTEN || Infinity,
});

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
  if (wss.clients.size >= LEUTE * 2) return nein('503 Service Unavailable');
  wss.handleUpgrade(anfrage, socket, kopf, (ws) => {
    ws.on('error', () => {});
    // Erst annehmen, dann schließen: Nur so erfährt der Browser den Grund.
    const grund =
      wss.clients.size > LEUTE ? 4006
      : (adressen.get(adresse) ?? 0) >= JE_ADRESSE ? 4010
      : raeume.has(code) ? 0
      : pfoertner.oeffne(code, adresse, Date.now()); // prettier-ignore
    if (grund) return ws.close(grund);
    adressen.set(adresse, (adressen.get(adresse) ?? 0) + 1);
    ws.on('close', () => {
      const n = adressen.get(adresse) - 1;
      if (n) adressen.set(adresse, n);
      else adressen.delete(adresse);
    });
    if (!raeume.has(code))
      raeume.set(code, {
        raum: neuerRaum(code, performance.now(), PROBE),
        adresse,
        um: performance.now(),
        nachrichten: 0,
      });
    const { raum } = raeume.get(code);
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
const uhr = setInterval(() => {
  const jetzt = performance.now();
  for (const [code, r] of raeume) {
    const { raum } = r;
    const n = raum.takt(jetzt),
      dauer = performance.now() - jetzt;
    if (n) Object.assign(last, { schritte: last.schritte + n, laengster: Math.max(last.laengster, dauer) });
    const fort = !raum.zahl && jetzt - (r.leerSeit ??= jetzt) > (raum.kehrtWer ? NACHHALL : 0);
    if (raum.zahl) r.leerSeit = null;
    if (fort || jetzt - r.um >= MELDE) {
      const verbrauch = { sekunden: (jetzt - r.um) / 1000, nachrichten: raum.empfangen - r.nachrichten },
        schluss = pfoertner.melde(code, r.adresse, verbrauch, Date.now());
      Object.assign(r, { um: jetzt, nachrichten: raum.empfangen });
      if (schluss) raum.schliesse(schluss);
    }
    if (fort) {
      raeume.delete(code);
      pfoertner.schliesse(code);
    }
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
