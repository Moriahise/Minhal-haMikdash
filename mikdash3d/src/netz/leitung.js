// Die Verbindung zum Raum: aufbauen, Lebenszeichen, wieder aufnehmen. Was die Nachrichten bedeuten, weiß spiegel.js.
import { FASSUNG, GRUND, PULS } from './protokoll.js';

const ENDGUELTIG = new Set([1000, 4000, 4001, 4002, 4004, 4005]),
  WARTEN = [0.5, 1, 2, 4, 8]; // Sekunden bis zum nächsten Versuch, dann immer die letzte
const GEDULD = 120; // so lange hält der Raum den Platz frei

/**
 * @param o.adresse wss://…
 * @param o.eintritt () => [schluessel, platz, posten]
 * @param o.nimm (nachricht) => void
 * @param o.stand (stand, grund) => void: 'da' | 'unterbrochen' | 'aus'
 */
export function erzeugeLeitung({ adresse, code, eintritt, nimm, stand, Verbindung = globalThis.WebSocket }) {
  let ws = null,
    versuch = 0,
    seit = Date.now(), // seit wann nichts mehr geht
    war = false, // stand die Verbindung schon einmal?
    vorbei = false,
    uhr = 0;
  const puls = setInterval(() => ws?.readyState === 1 && ws.send('p'), PULS * 1000);
  function aus(grund) {
    if (vorbei) return;
    vorbei = true;
    clearInterval(puls);
    clearTimeout(uhr);
    stand('aus', grund);
  }
  function verbinde() {
    const w = (ws = new Verbindung(`${adresse}/raum/${code}`));
    w.onopen = () => w.send(JSON.stringify(['da', FASSUNG, ...eintritt()]));
    w.onmessage = ({ data }) => {
      if (w !== ws || data === 'q') return;
      const b = JSON.parse(data);
      if (b[0] === 'will') {
        versuch = 0;
        war = true;
        nimm(b);
        return stand('da');
      }
      nimm(b);
    };
    w.onclose = ({ code: warum }) => {
      if (w !== ws || vorbei) return;
      if (ENDGUELTIG.has(warum)) return aus(GRUND[warum] ?? null);
      if (war && !versuch) seit = Date.now();
      if (!war && versuch >= 2) return aus('Der Server antwortet nicht. Alles andere geht wie immer.');
      if (Date.now() - seit > GEDULD * 1000) return aus('Die Verbindung ist abgerissen.');
      if (war) stand('unterbrochen');
      uhr = setTimeout(verbinde, 1000 * WARTEN[Math.min(versuch++, WARTEN.length - 1)]);
    };
  }
  verbinde();
  return {
    sende: (b) => void (ws?.readyState === 1 && ws.send(JSON.stringify(b))),
    /** Man geht: Der Platz wird sofort frei. */
    ende() {
      if (vorbei) return;
      vorbei = true;
      clearInterval(puls);
      clearTimeout(uhr);
      if (ws.readyState === 1) ws.send('x');
      ws.close();
    },
  };
}
