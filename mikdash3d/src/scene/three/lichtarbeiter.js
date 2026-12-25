// Rechnet den Lichtraum im Hintergrund, damit das Bild derweil weiterläuft.
import { rechne } from './lichtrechnung.js';

self.onmessage = ({ data: { nr, orte, netze } }) => {
  for (const [i, netz] of netze.entries()) {
    const bytes = rechne(orte, netz);
    self.postMessage({ nr, i, bytes }, [bytes.buffer]);
  }
};
