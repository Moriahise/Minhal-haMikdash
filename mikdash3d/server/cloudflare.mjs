// Anschluss für Cloudflare: Jeder Raum ist ein »Durable Object«, ein kleines Programm, das nur läuft, solange jemand da ist.
// Ein weiteres, der Pförtner, zählt die Räume und die kostenlose Menge des Tages; gespeichert wird nur diese Zahl.
// Einrichten: README, Abschnitt »Gemeinsame Nachtwache und Nacht im Beit HaMoked«. Mitgeschrieben wird nichts.
import { DurableObject } from 'cloudflare:workers';
import { AUSKUNFT, NACHHALL, codeAus, darf, neuerRaum } from './gemeinsam.mjs';
import { erzeugePfoertner } from './pfoertner.mjs';

const MELDE = 60_000; // ms zwischen zwei Meldungen beim Pförtner
/** GEBIET »eu«: Raum und Pförtner laufen nur in der EU. »wrangler dev« kennt keine Gebiete; dort bleibt es leer. */
const im = (raum, env) => (env.GEBIET ? raum.jurisdiction(env.GEBIET) : raum);

export default {
  async fetch(anfrage, env) {
    const code = codeAus(new URL(anfrage.url).pathname);
    if (!code || anfrage.headers.get('upgrade') !== 'websocket')
      return new Response(AUSKUNFT, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (!darf(anfrage.headers.get('origin'), env.SEITEN)) return new Response(null, { status: 403 });
    // Wer in einer Minute zu oft anklopft, weckt keinen Raum mehr.
    const adresse = anfrage.headers.get('cf-connecting-ip') ?? '';
    if (env.KLOPFEN && !(await env.KLOPFEN.limit({ key: adresse })).success) return weise(4010);
    const raeume = im(env.RAEUME, env);
    try {
      return await raeume.get(raeume.idFromName(code)).fetch(anfrage);
    } catch (e) {
      // Ist die Tagesmenge trotz des Pförtners erschöpft, meldet Cloudflare es als Fehler.
      return weise(/free tier/i.test(e?.message) ? 4007 : 1011);
    }
  },
};
/** Nimmt an und schließt gleich wieder: Nur so erfährt der Browser den Grund. */
function weise(grund) {
  const [hin, her] = Object.values(new WebSocketPair());
  her.accept();
  her.close(grund);
  return new Response(null, { status: 101, webSocket: hin });
}

export class Raum extends DurableObject {
  raum = null;
  uhr = null;
  auf = null; // die laufende Frage beim Pförtner
  adresse = '';
  leerSeit = null;
  gemeldet = { um: 0, nachrichten: 0 };

  get pfoertner() {
    const p = im(this.env.PFOERTNER, this.env);
    return p.get(p.idFromName('pfoertner'));
  }
  async fetch(anfrage) {
    const code = codeAus(new URL(anfrage.url).pathname);
    if (!this.raum) {
      this.adresse ||= anfrage.headers.get('cf-connecting-ip') ?? '';
      this.auf ??= this.pfoertner.oeffne(code, this.adresse).finally(() => (this.auf = null));
      const nein = await this.auf;
      if (nein) {
        if (!this.raum) this.adresse = '';
        return weise(nein);
      }
    }
    this.raum ??= neuerRaum((this.name = code), Date.now());
    this.leerSeit = null;
    this.starte();
    const [hin, her] = Object.values(new WebSocketPair());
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
      her.addEventListener('close', () => t.fort());
      her.addEventListener('error', () => t.fort());
    }
    return new Response(null, { status: 101, webSocket: hin });
  }
  starte() {
    if (this.uhr) return;
    this.gemeldet = { um: Date.now(), nachrichten: 0 };
    this.uhr = setInterval(() => {
      const jetzt = Date.now();
      this.raum.takt(jetzt);
      if (jetzt - this.gemeldet.um >= MELDE) this.melde(jetzt);
      if (this.raum.zahl) this.leerSeit = null;
      // Ohne Uhr vergäße Cloudflare den Raum nach Sekunden; so findet zurück, wessen Verbindung nur kurz abriss.
      else if (jetzt - (this.leerSeit ??= jetzt) > (this.raum.kehrtWer ? NACHHALL : 0)) this.ende(jetzt);
    }, 50);
  }
  async melde(jetzt, zuletzt = false) {
    const { raum, name, adresse, gemeldet } = this,
      verbrauch = {
        sekunden: (jetzt - gemeldet.um) / 1000,
        nachrichten: raum.empfangen - gemeldet.nachrichten,
      };
    this.gemeldet = { um: jetzt, nachrichten: raum.empfangen };
    try {
      const schluss = await this.pfoertner.melde(name, adresse, verbrauch, zuletzt);
      if (schluss) raum.schliesse(schluss);
    } catch {
      // Der Pförtner antwortet nicht: Wer wacht, wacht weiter.
    }
  }
  /** Niemand mehr da: Die Uhr steht still, und Cloudflare räumt den Raum weg. */
  ende(jetzt) {
    clearInterval(this.uhr);
    this.uhr = null;
    this.ctx.waitUntil(this.melde(jetzt, true));
    this.raum = null;
    this.leerSeit = null;
    this.adresse = '';
  }
}

export class Pfoertner extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.p = erzeugePfoertner({
        raeume: +env.RAEUME_ZUGLEICH || 10,
        jeAdresse: +env.RAEUME_JE_ADRESSE || 4,
        minuten: +env.MINUTEN || 1500,
        anfragen: +env.ANFRAGEN || 90_000,
        stand: await ctx.storage.get('heute'),
      });
    });
  }
  oeffne(code, adresse) {
    return this.p.oeffne(code, adresse, Date.now());
  }
  async melde(code, adresse, verbrauch, zuletzt) {
    const schluss = this.p.melde(code, adresse, verbrauch, Date.now());
    if (zuletzt) this.p.schliesse(code);
    await this.ctx.storage.put('heute', this.p.stand);
    return schluss;
  }
}
