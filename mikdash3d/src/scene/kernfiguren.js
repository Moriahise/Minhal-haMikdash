// Brücke vom Kern zum Bild: zeichnet die Figuren eines Kerns neben die bisherigen Szenen. Der Kern rechnet in festen
// Schritten, das Bild kommt dazwischen; darum steht jede Figur zwischen ihren zwei letzten Schritten.
import { human3 } from './figuren3d.js';
import { SCHRITT, winkel } from '../kern/kern.js';
import { fackelflamme } from './fackel.js';

const GROESSE = 1.13; // Mensch von 3½ Ellen, wie in mikdash/dienst.js
const ERSTE = 8000; // Zahlen für die Darstellung, abseits aller Figuren aus dienst.js und tageslauf.js

const WEICH = 0.35; // Sekunden, in denen eine Bewegung in die nächste übergeht
/** Bewegungen, die einmal ablaufen und am Ende stehen bleiben */
const EINMAL = new Set(['SitDown', 'StandUp', 'Greet', 'StaffTap']);
/** [gehen, stehen], je nachdem, was jemand trägt */
const TRAEGT = { fackel: ['TorchWalk', 'TorchIdle'], stab: ['StaffWalk', 'StaffIdle'] };

/**
 * Welche Bewegung eine Figur des Kerns zeigt; u = Anteil am laufenden Rechenschritt.
 *   f.tut.clip     während der Handlung; Namen aus EINMAL laufen einmal ab, gezählt ab f.tut.ab
 *                  (f.tut.einmal: true oder false entscheidet anders)
 *   f.haltung      { steht, geht }: was sie sonst zeigt, etwa { steht: 'Sleep' }. Vor dem Ende von SitDown setzen,
 *                  damit zwischen Hinsetzen und Schlafen kein Schritt im Stehen liegt.
 */
export function bewegung(f, nr, u) {
  const geht = f.vx * f.vx + f.vy * f.vy > 0.02,
    clip = f.tut?.clip;
  if (clip)
    return (f.tut.einmal ?? EINMAL.has(clip)) ? { clip, seit: Math.max(0, (nr - f.tut.ab + u) * SCHRITT) } : { clip };
  const eigen = geht ? f.haltung?.geht : f.haltung?.steht;
  if (eigen) return { clip: eigen };
  const [gehen, stehen] =
    [f.prop].flat().reduce((a, p) => a ?? TRAEGT[p], undefined) ?? (f.prop ? ['Carry', 'CarryIdle'] : ['Walk', 'Idle']);
  return { clip: geht ? gehen : stehen };
}

/** Dreibeiniger Schemel unter dem, der sitzt (setzen dürfen sich Wächter und Begleiter: Tamid 27a); d = Blickrichtung */
export function schemel(m, x, y, z, d) {
  const hinten = 0.12,
    mx = x - Math.sin(d) * hinten,
    my = y - Math.cos(d) * hinten;
  m.cylinder(mx, my, z + 0.8, 0.4, 0.12, '#96734a', 14, 0.4);
  for (let i = 0; i < 3; i++) {
    const w = d + Math.PI + (i * 2 * Math.PI) / 3,
      [s, c] = [Math.sin(w), Math.cos(w)];
    m.beam([mx + s * 0.36, z, my + c * 0.36], [mx + s * 0.24, z + 0.82, my + c * 0.24], 0.09, '#7b5c39');
  }
}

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
          geht = f.vx * f.vx + f.vy * f.vy > 0.02,
          zeigt = bewegung(f, kern.zustand.nr, u);
        if ([f.prop].flat().includes('fackel')) fackelflamme(netz, nummer(id), x, y, z, d, GROESSE, f.licht ?? 1);
        if (zeigt.clip === 'Sit') schemel(netz, x, y, z, d);
        human3(
          netz,
          {
            id: nummer(id),
            barfuss: true,
            role: f.rolle ?? 'visitor',
            frau: !!f.frau,
            prop: f.prop,
            weich: WEICH,
            ...zeigt,
            dreh: d,
            ...f.aussehen,
          },
          x,
          y,
          z,
          { moving: geht, working: !!f.tut },
          GROESSE,
          zeit,
          zeigt.clip === 'Sit' || zeigt.clip === 'Sleep',
        );
      }
    },
  };
}
