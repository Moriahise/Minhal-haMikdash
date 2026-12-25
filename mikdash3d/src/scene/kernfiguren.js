// Brücke vom Kern zum Bild: zeichnet die Figuren eines Kerns neben die bisherigen Szenen. Der Kern rechnet in festen
// Schritten, das Bild kommt dazwischen; darum steht jede Figur zwischen ihren zwei letzten Schritten.
import { human3 } from './figuren3d.js';
import { winkel } from '../kern/kern.js';
import { fackelflamme } from './fackel.js';

const GROESSE = 1.13; // Mensch von 3½ Ellen, wie in mikdash/dienst.js
const ERSTE = 8000; // Zahlen für die Darstellung, abseits aller Figuren aus dienst.js und tageslauf.js

/** Merkt sich je Kern den vorletzten Schritt. nach() gehört hinter jeden Rechenschritt. */
export function erzeugeKernfiguren(kern) {
  const nummern = new Map();
  let vorher = {},
    jetzt = merke();
  function merke() {
    return Object.fromEntries(Object.values(kern.zustand.figuren).map((f) => [f.id, [f.x, f.y, f.z, f.d]]));
  }
  const nummer = (id) => {
    if (!nummern.has(id)) nummern.set(id, ERSTE + nummern.size);
    return nummern.get(id);
  };
  /** Lage einer Figur beim Anteil u (0 = vorletzter, 1 = letzter Schritt) */
  function lage(id, u) {
    const b = jetzt[id],
      a = vorher[id] ?? b;
    // Ein Sprung (versetzt, neu geladen) wird nicht als Gleiten gezeigt.
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 2) return b;
    return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * u).concat(a[3] + winkel(b[3] - a[3]) * u);
  }
  return {
    nach() {
      vorher = jetzt;
      jetzt = merke();
    },
    lage,
    /** @param ohne Kennung der Figur, aus deren Augen man sieht */
    zeichne(netz, u, zeit, ohne) {
      for (const id of Object.keys(jetzt)) {
        const f = kern.zustand.figuren[id];
        if (id === ohne || !f) continue;
        const [x, y, z, d] = lage(id, u),
          geht = f.vx * f.vx + f.vy * f.vy > 0.02;
        if ([f.prop].flat().includes('fackel')) fackelflamme(netz, nummer(id), x, y, z, d, GROESSE, f.licht ?? 1);
        human3(
          netz,
          {
            id: nummer(id),
            barfuss: true,
            role: f.rolle ?? 'visitor',
            frau: !!f.frau,
            prop: f.prop,
            clip: f.tut?.clip ?? (geht ? (f.prop ? 'Carry' : 'Walk') : f.prop ? 'CarryIdle' : 'Idle'),
            dreh: d,
            ...f.aussehen,
          },
          x,
          y,
          z,
          { moving: geht, working: !!f.tut },
          GROESSE,
          zeit,
          f.tut?.clip === 'Sit',
        );
      }
    },
  };
}
