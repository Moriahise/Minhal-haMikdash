// Was man von den Toren hört, und der Ruf am Morgen. Die Zeiten kommen aus mikdash/torzeiten.js, die Klänge aus ton/.
import { bewegteTore } from '../../mikdash/torwechsel.js';
import { hahnenruf, torstand } from '../../mikdash/torzeiten.js';
import { NACH_UHR, sim } from '../../simulation/engine.js';
import { TOR_SCHLAG } from '../../ton/klaenge.js';

const FERN = [900, 260, 60]; // vom Ölberg her: In Jerusalem hielt man keine Hühner (Bawa Kamma 7:7)

/** @param ruf () => void: Es ist die Stunde der Kriat HaGever */
export function erzeugeTorklang({ ton, ruf = () => {} }) {
  let vorher = null;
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
