// Berechnet die Klänge. Im Browser geschieht das neben der Seite (Worker), damit das Bild nicht stockt.
import * as klaenge from './klaenge.js';
import { impulsantwort } from './raum.js';

/** @param auftrag { art, rate, saat, wie? }; @returns die Kanäle als Float32Array */
export function rechne({ art, rate, saat, wie }) {
  return art === 'hall' ? impulsantwort(rate, wie) : [klaenge[art](rate, klaenge.zufallsfolge(saat), wie)];
}

if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  globalThis.onmessage = ({ data: { nr, auftrag } }) => {
    const kanaele = rechne(auftrag);
    globalThis.postMessage(
      { nr, kanaele },
      kanaele.map((d) => d.buffer),
    );
  };

/** Rechnet im Worker; wo es keinen gibt oder er ausfällt, gleich hier */
export function erzeugeRechner() {
  const offen = new Map(); // Nummer → [auftrag, fertig]
  let nr = 0,
    arbeiter = null;
  const selbst = () => {
    arbeiter = null;
    for (const [auftrag, fertig] of offen.values()) fertig(rechne(auftrag));
    offen.clear();
  };
  try {
    arbeiter = new Worker(new URL('./rechner.js', import.meta.url), { type: 'module' });
    arbeiter.onerror = selbst;
    arbeiter.onmessage = ({ data }) => {
      const [, fertig] = offen.get(data.nr);
      offen.delete(data.nr);
      fertig(data.kanaele);
    };
  } catch {
    // ohne Worker
  }
  return {
    rechne(auftrag, fertig) {
      if (!arbeiter) return fertig(rechne(auftrag));
      offen.set(++nr, [auftrag, fertig]);
      arbeiter.postMessage({ nr, auftrag });
    },
    ende() {
      offen.clear();
      arbeiter?.terminate();
    },
  };
}
