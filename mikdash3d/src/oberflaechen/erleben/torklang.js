// Was man von den Toren hört, der Ruf am Morgen, die silbernen Trompeten und die Magrefa. Die Zeiten der Tore kommen aus
// mikdash/torzeiten.js, die der Trompeten und der Magrefa aus dem Dienst selbst (KLAENGE in mikdash/szene.js), die Klänge aus ton/.
import { KLAENGE } from '../../mikdash/szene.js';
import { bewegteTore } from '../../mikdash/torwechsel.js';
import { hahnenruf, torstand } from '../../mikdash/torzeiten.js';
import { NACH_UHR, sim } from '../../simulation/engine.js';
import { TOR_SCHLAG } from '../../ton/klaenge.js';

const SPAET = 2, // so viele Sekunden nach dem Beginn erklingt noch, was eben erst zu sehen war; sonst ist es vorbei
  NOCHMAL = 25000; // Hat der Schritt einer Rolle die Magrefa schon erklingen lassen, kommt sie nicht gleich noch einmal.
let magrefa = -Infinity;
/** Der Schritt einer Rolle spielt diesen Klang selbst (erleben/tamid.js). */
export const merkeKlang = (art) => {
  if (art === 'magrefa') magrefa = performance.now();
};
const FERN = [900, 260, 60]; // vom Ölberg her: In Jerusalem hielt man keine Hühner (Bawa Kamma 7:7)

/** @param ruf () => void: Es ist die Stunde der Kriat HaGever */
export function erzeugeTorklang({ ton, ruf = () => {} }) {
  let vorher = null;
  const erklungen = new Set();
  /** Jeder Ruf einmal, vom nächsten Bläser her; beide Trompeten stecken schon im Klang. */
  function rufe([x, y], stetig) {
    const jetzt = new Map();
    for (const k of KLAENGE) {
      const id = `${k.art} ${Math.round(k.beginn)}`,
        weit = Math.hypot(k.x - x, k.y - y);
      ton.halteBereit?.(k.art);
      if (k.seit >= 0 && k.seit < SPAET && !erklungen.has(id) && !(jetzt.get(id)?.weit <= weit))
        jetzt.set(id, { ...k, weit });
    }
    if (!stetig) return;
    for (const [id, k] of jetzt) {
      erklungen.add(id);
      if (k.art === 'magrefa' && performance.now() - magrefa < NOCHMAL) continue;
      ton.einmal(k.art, { x: k.x, y: k.y, z: k.z, ...(k.laut && { laut: k.laut }) });
    }
  }
  const uhren = new Set();
  const spiele = (art, wo, ms) => {
    const uhr = setTimeout(() => (uhren.delete(uhr), ton.einmal(art, wo)), ms);
    uhren.add(uhr);
  };
  return {
    /** Jedes Bild; tore aus dem Gelände, ort = wo man steht */
    bild(tore, ort) {
      const { iso, h, speed, running } = sim,
        sekunde = 24 / speed, // Stunden je wirkliche Sekunde
        // Der Klang beginnt vor dem Augenblick, in dem das Bild umspringt, damit der Anschlag dazu passt.
        jetzt = { iso, h, kommt: torstand(iso, Math.min(23.999, h + TOR_SCHLAG * sekunde)) },
        // Nur wenn die Zeit von selbst vergeht, nicht wenn jemand die Uhr stellt oder den Tag rafft
        stetig = vorher?.iso === iso && running && speed >= NACH_UHR && h >= vorher.h && h - vorher.h < sekunde;
      if (vorher?.iso !== iso || h < vorher.h) erklungen.clear(); // zurückgestellt: Es wird noch einmal geblasen
      rufe(ort, stetig);
      if (stetig && vorher.kommt !== jetzt.kommt)
        bewegteTore(tore, vorher.kommt, jetzt.kommt, ort).forEach((t, i) =>
          spiele(
            t.auf ? 'torauf' : 'tor',
            { x: t.mitte[0], y: t.mitte[1], z: t.z + 4, laut: t.id === 'heichal' ? 1.6 : 1 },
            i * 420,
          ),
        );
      const um = hahnenruf(iso);
      if (stetig && vorher.h < um && h >= um) {
        ton.einmal('hahn', { x: FERN[0], y: FERN[1], z: FERN[2], laut: 2.4 });
        ruf();
      }
      vorher = jetzt;
    },
    ende() {
      for (const uhr of uhren) clearTimeout(uhr);
    },
  };
}
