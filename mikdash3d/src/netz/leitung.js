// Die Verbindung zum Raum: aufbauen, Lebenszeichen, wieder aufnehmen. Was die Nachrichten bedeuten, weiß spiegel.js.
// Ein Funkloch meldet der Browser oft erst nach Minuten. Der Raum schickt aber mindestens jede Sekunde etwas; bleibt es aus,
// weiß die Leitung selbst Bescheid und baut eine neue Verbindung auf.
import { FASSUNG, GRUND, PULS } from './protokoll.js';

const VORUEBERGEHEND = new Set([1001, 1005, 1006, 1011, 1012, 1013, 1015, 4003]), // danach lohnt ein neuer Versuch
  WARTEN = [0.5, 1, 2, 4, 8]; // Sekunden bis zum nächsten Versuch, dann immer die letzte
const ZEITEN = {
  stockt: 2.5, // Sekunden ohne Nachricht: Man sagt es
  tot: 8, // … und baut neu auf
  eintritt: 10, // länger wartet niemand auf das Willkommen
  geduld: 120, // so lange hält der Raum den Platz frei
};

/** Der Satz zu einem Grund. Die Tagesmenge beginnt um Mitternacht UTC neu; hier steht die eigene Uhrzeit dazu. */
export function grundsatz(warum, jetzt = new Date()) {
  const satz = GRUND[warum] ?? (warum === 1000 ? null : 'Die Verbindung ist abgerissen.');
  if (warum !== 4007) return satz;
  const neu = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth(), jetzt.getUTCDate() + 1)),
    um = neu.toLocaleTimeString('de', { hour: '2-digit', minute: '2-digit' });
  return `${satz} Ab ${um} Uhr geht es wieder.`;
}

/**
 * @param o.adresse wss://…
 * @param o.weg Art des Raums in der Adresse, siehe WEGE in protokoll.js
 * @param o.eintritt () => [schluessel, platz, posten]
 * @param o.nimm (nachricht) => void
 * @param o.stand (stand, satz, warum) => void: 'da' | 'stockt' | 'unterbrochen' | 'aus'
 * @param o.fenster meldet Wechsel des Netzes und ob die Seite zu sehen ist
 */
export function erzeugeLeitung({
  adresse,
  weg = 'raum',
  code,
  eintritt,
  nimm,
  stand,
  Verbindung = globalThis.WebSocket,
  fenster = globalThis.window,
  zeiten = {},
}) {
  const Z = { ...ZEITEN, ...zeiten },
    TAKT = 500; // ms
  let ws = null,
    drin = false, // Willkommen erhalten?
    war = false, // … schon einmal?
    zeigt = null, // zuletzt gemeldeter Stand
    versuch = 0,
    seit = Date.now(), // seit wann nichts mehr geht
    stille = 0, // Sekunden ohne Nachricht
    pulsIn = PULS,
    zuletzt = performance.now(),
    vorbei = false,
    uhr = 0;
  const melde = (s, ...mehr) => {
    if (s !== zeigt) stand((zeigt = s), ...mehr);
  };
  const ohneNetz = () => globalThis.navigator?.onLine === false;

  const takt = setInterval(() => {
    // Im Hintergrund weckt der Browser die Seite selten, und ein Telefon hält sie ganz an: Solche Pausen zählen kaum.
    const jetzt = performance.now(),
      dt = Math.min(jetzt - zuletzt, 2 * TAKT) / 1000;
    pulsIn -= (jetzt - zuletzt) / 1000;
    zuletzt = jetzt;
    if (!ws) return;
    stille += dt;
    if (stille > (drin ? Z.tot : Z.eintritt)) return reisst(ws);
    if (drin && stille > Z.stockt) melde('stockt');
    if (drin && pulsIn <= 0 && ws.readyState === 1) {
      ws.send('p');
      pulsIn = PULS;
    }
  }, TAKT);

  function halte() {
    vorbei = true;
    clearInterval(takt);
    clearTimeout(uhr);
    fenster?.removeEventListener('online', gleich);
    fenster?.removeEventListener('offline', fort);
    fenster?.document?.removeEventListener('visibilitychange', sichtbar);
  }
  function aus(satz, warum) {
    if (vorbei) return;
    halte();
    melde('aus', satz, warum);
  }
  function verbinde() {
    clearTimeout(uhr);
    drin = false;
    stille = 0;
    const w = (ws = new Verbindung(`${adresse}/${weg}/${code}`));
    w.onopen = () => w === ws && w.send(JSON.stringify(['da', FASSUNG, ...eintritt()]));
    w.onmessage = ({ data }) => {
      if (w !== ws) return;
      stille = 0;
      if (data === 'q') return;
      const b = JSON.parse(data);
      if (b[0] === 'will') {
        versuch = 0;
        war = drin = true;
        pulsIn = PULS;
      }
      nimm(b);
      if (drin && !vorbei) melde('da');
    };
    w.onclose = ({ code: warum }) => w === ws && reisst(w, warum);
  }
  /** Die Verbindung ist weg, oder es hat keinen Sinn mehr, auf sie zu warten. */
  function reisst(w, warum = 1006) {
    if (vorbei || w !== ws) return;
    if (drin) seit = Date.now();
    ws = null;
    drin = false;
    // Eine tote Leitung bestätigt auch das Schließen nicht mehr; darauf wird nicht gewartet.
    if (w.readyState < 2) w.close();
    if (!VORUEBERGEHEND.has(warum)) return aus(grundsatz(warum), warum);
    if (!war && versuch >= 2)
      return aus(
        ohneNetz()
          ? 'Du bist gerade nicht mit dem Internet verbunden.'
          : 'Der Server antwortet nicht. Alles andere geht wie immer.',
        warum,
      );
    if (Date.now() - seit > Z.geduld * 1000) return aus('Die Verbindung ist abgerissen.', warum);
    if (war) melde('unterbrochen');
    // Etwas Zufall, damit nach einem Neustart des Servers nicht alle im selben Augenblick anklopfen
    const s = WARTEN[Math.min(versuch++, WARTEN.length - 1)] * (0.7 + 0.6 * Math.random());
    uhr = setTimeout(verbinde, 1000 * s);
  }
  /** Das Netz ist wieder da, oder man sieht wieder auf die Seite: nicht erst warten */
  function gleich() {
    if (!ws) return verbinde();
    if (!drin) return;
    stille = Math.max(stille, Z.tot - 3); // Lebt die Leitung noch, kommt gleich etwas.
    if (ws.readyState === 1) ws.send('p');
  }
  const sichtbar = () => fenster.document.visibilityState === 'visible' && gleich();
  const fort = () => ws && drin && reisst(ws);
  fenster?.addEventListener('online', gleich);
  fenster?.addEventListener('offline', fort);
  fenster?.document?.addEventListener('visibilitychange', sichtbar);
  verbinde();
  return {
    sende: (b) => void (drin && ws?.readyState === 1 && ws.send(JSON.stringify(b))),
    /** Man geht: Der Platz wird sofort frei. */
    ende() {
      if (vorbei) return;
      halte();
      if (ws?.readyState === 1) ws.send('x');
      ws?.close();
    },
  };
}
