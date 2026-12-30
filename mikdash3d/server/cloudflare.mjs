// Anschluss für Cloudflare: Jeder Raum ist ein »Durable Object«, ein kleines Programm, das nur läuft, solange jemand da ist.
// Einrichten: README, Abschnitt »Gemeinsame Nachtwache«. Es wird nichts gespeichert und nichts mitgeschrieben.
import { DurableObject } from 'cloudflare:workers';
import { AUSKUNFT, codeAus, darf, neuerRaum } from './gemeinsam.mjs';

export default {
  fetch(anfrage, env) {
    const code = codeAus(new URL(anfrage.url).pathname);
    if (!code || anfrage.headers.get('upgrade') !== 'websocket')
      return new Response(AUSKUNFT, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (!darf(anfrage.headers.get('origin'), env.SEITEN)) return new Response(null, { status: 403 });
    // GEBIET »eu«: Der Raum läuft nur in der EU. »wrangler dev« kennt keine Gebiete; dort bleibt es leer.
    const raeume = env.GEBIET ? env.RAEUME.jurisdiction(env.GEBIET) : env.RAEUME;
    return raeume.get(raeume.idFromName(code)).fetch(anfrage);
  },
};

export class Raum extends DurableObject {
  raum = null;
  uhr = null;
  fetch(anfrage) {
    const code = codeAus(new URL(anfrage.url).pathname),
      [hin, her] = Object.values(new WebSocketPair());
    this.raum ??= neuerRaum(code, Date.now());
    her.accept();
    const t = this.raum.verbinde(
      {
        sende(text) {
          try {
            her.send(text);
          } catch {
            // Die Verbindung ist schon zu; »close« kommt noch.
          }
        },
        schliesse(grund) {
          try {
            her.close(grund);
          } catch {
            // schon zu
          }
        },
      },
      Date.now(),
    );
    if (t) {
      her.addEventListener('message', (e) => t.nimm(typeof e.data === 'string' ? e.data : '', Date.now()));
      const fort = () => {
        t.fort();
        this.ruhe();
      };
      her.addEventListener('close', fort);
      her.addEventListener('error', fort);
      this.uhr ??= setInterval(() => {
        this.raum.takt(Date.now());
        this.ruhe();
      }, 50);
    }
    return new Response(null, { status: 101, webSocket: hin });
  }
  /** Ist niemand mehr da, steht die Uhr still, und Cloudflare räumt den Raum nach einer Weile weg. */
  ruhe() {
    if (this.raum.zahl) return;
    clearInterval(this.uhr);
    this.uhr = null;
  }
}
