// Welche Tore sich beim Wechsel von einem Zustand (tore.js) in den nächsten bewegen. Reine Rechnung.
import { TORSTAND, istOffen } from './tore.js';

/** Welche Tore sich zwischen zwei Zuständen bewegen, die nächsten zuerst; das Tor des Heichal hört man überall (Tamid 3:8). */
export function bewegteTore(tore, von, nach, [x, y]) {
  return tore
    .filter((t) => t.breite > 5 && t.id !== 'tadi')
    .map((t) => ({ ...t, auf: istOffen(TORSTAND[nach], t.id), weit: Math.hypot(t.mitte[0] - x, t.mitte[1] - y) }))
    .filter((t) => t.auf !== istOffen(TORSTAND[von], t.id))
    .sort((a, b) => (b.id === 'heichal') - (a.id === 'heichal') || a.weit - b.weit)
    .slice(0, 3);
}
