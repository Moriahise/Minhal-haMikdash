// Den Plan eines Dienenden aus dem Tagesablauf holen, ohne ein Bild zu zeichnen: wann er wo steht und was er dort tut.
// Damit nimmt die Rolle »Tamid am Morgen« den Platz genau des Kohen ein, der ihn an diesem Tag wirklich hat.
import { tagesplan } from '../simulation/kalender.js';
import { schedule } from '../simulation/tagesablauf.js';
import { AUGE } from './szene.js';
import { baueTageslauf } from './tageslauf.js';

/** Nimmt jeden Zeichenbefehl an und tut nichts */
const nichts = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nichts),
  apply: () => nichts,
});
const zeug = {
  m: nichts,
  steh() {},
  tier() {},
  instrumente: Array(12).fill('kinnor'),
  chalil: false,
  feier: false,
};

/** Wo die Figur id zur Sekunde t des Tages steht, mit ihrem Plan (handlung.js), oder null */
export function standVon(id, iso, t, kammern = 'mischna') {
  const vorher = { ...AUGE };
  Object.assign(AUGE, { id, steht: false, versatz: 0 });
  try {
    baueTageslauf({ ...zeug, kammern }, { iso, h: t / 3600, speed: 86400 }, schedule(tagesplan(iso)));
    return AUGE.stand;
  } finally {
    Object.assign(AUGE, vorher);
  }
}
