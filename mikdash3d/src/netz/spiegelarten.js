// Was der Spiegel (spiegel.js) von den zwei Arten von Räumen wissen muss; das Gegenstück zu raumarten.js auf dem Gerät.
// Jede Funktion bekommt den Stand, wie ihn der Server schickt: (stand, meins, nr, figuren, ich).
import { lageImMoked, moeglich } from '../kern/rollen/mokedraum.js';
import { AUFSEHER, lageImRaum } from '../kern/rollen/wachraum.js';

const mitMir = (stand, meins, ich) => stand && { ...stand, je: meins ? { [ich]: meins } : {} };
const imMoked = (moked, meins, nr, figuren, ich) => ({ nr, figuren, moked: mitMir(moked, meins, ich) });

export const SPIEGELART = {
  wache: {
    lage: (wache, meins, nr, figuren, ich) => lageImRaum({ nr, wache: mitMir(wache, meins, ich), figuren }, ich),
    gefuehrt: (ich, wache, meins) => (ich === AUFSEHER && !!wache?.folgt) || !!meins?.pendelt || !!meins?.folgt,
  },
  moked: {
    lage: (...stand) => lageImMoked(imMoked(...stand), stand[4]),
    /** Was man gerade von sich aus tun kann, für das Menü */
    moeglich: (...stand) => moeglich(imMoked(...stand), stand[4]),
    gefuehrt: (ich, moked, meins) => !!meins?.folgt,
    zielLoest: true,
  },
};
