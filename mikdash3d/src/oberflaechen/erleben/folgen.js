// Die Folge einer versäumten Aufgabe als kurze Szene: Wer auf der Wache einschläft, wird geweckt (Middot 1:2; Dienstblatt
// src/dienste/nachtwache.js, folgen.eingeschlafen). Maßvoll: ein einziger Schlag, zu hören, nicht zu sehen; das Gewand liegt
// abgelegt am Boden. Überspringen kann man sie jederzeit.
import blatt from '../../dienste/nachtwache.js';
import { neu } from '../betrachten/hilfen.js';

const FOLGE = blatt.folgen.eingeschlafen;
export const TEXTE = {
  eingenickt: { text: 'Dir fallen die Augen zu.', quelle: 'Middot 1:2' },
  geweckt: {
    text: 'Ein Schlag mit dem Stab weckt dich. Der Isch Har HaBajit durfte auch das Gewand eines Schlafenden verbrennen.',
    he: FOLGE.he,
    quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
  },
  geweckt_schabbat: {
    text: 'Ein Schlag mit dem Stab weckt dich. In anderen Nächten durfte der Isch Har HaBajit auch das Gewand verbrennen.',
    quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10',
  },
  danach: {
    text: 'Rabbi Elieser ben Jaakow erzählt: »Einmal fand man den Bruder meiner Mutter schlafend, und man verbrannte sein Gewand.« Deine Wache geht weiter.',
    quelle: 'Middot 1:2',
  },
};

/** Der Schleier über dem Bild: Augen fallen zu, oder die Nacht vergeht. */
export function erzeugeSchleier(eltern) {
  const el = neu('div', 'er-schleier');
  el.setAttribute('aria-hidden', 'true');
  eltern.append(el);
  let uhr = 0;
  const stelle = (dichte, sekunden) => {
    clearTimeout(uhr);
    el.style.transitionDuration = `${sekunden}s`;
    el.style.opacity = dichte;
  };
  return {
    stelle,
    /** Dunkel, dann tu(), dann wieder hell */
    blende(tu, sekunden = 0.45) {
      stelle(1, sekunden);
      uhr = setTimeout(() => {
        tu();
        stelle(0, sekunden * 2);
      }, sekunden * 1000);
    },
    entferne() {
      clearTimeout(uhr);
      el.remove();
    },
  };
}

/**
 * Führt durch die Szene, sobald der Kern meldet, was geschieht.
 * @param o.gewand (an) => void: legt das Gewand mit der kleinen Flamme neben den Wächter
 */
export function erzeugeFolge({ schleier, gewand, schabbat, ich }) {
  let laeuft = false;
  return {
    get laeuft() {
      return laeuft;
    },
    ereignis(e) {
      if (e.wer !== ich) return;
      if (e.art === 'schlaeft-ein') {
        laeuft = true;
        schleier.stelle(0.93, 2.2);
      } else if (e.art === 'geweckt') {
        laeuft = true;
        schleier.stelle(0, 0.7);
        if (!schabbat) gewand(true);
      } else if (e.art === 'vorbei' && laeuft) {
        laeuft = false;
        schleier.stelle(0, 0.7);
        gewand(false);
      }
    },
  };
}
