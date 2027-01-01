// Einstiegspunkt. Der Import der letzten Schicht lädt alle Module in fester Reihenfolge.
import './styles/main.css';
import './simulation/schleife.js';
import './mikdash/ansicht.js';
import './ui/musik.js';
import { DREI } from './scene/mesh3d.js';
import { beginneInEchtzeit } from './simulation/zeit.js';
import { melde, starte } from './oberflaechen/rahmen.js';
import { klassisch } from './oberflaechen/klassisch.js';
import { betrachten } from './oberflaechen/betrachten/index.js';
import { erleben } from './oberflaechen/erleben/index.js';
import { ort } from './oberflaechen/ort/index.js';
import { erlebenDritter } from './oberflaechen/erleben3/index.js';
import { kuenftig } from './oberflaechen/kuenftig/index.js';
// Nach den Ansichten: Die Reihenfolge der Importe ist die der Stilregeln, betrachten.css kommt vor menue.css.
import { oeffneDienstblaetter } from './oberflaechen/dienstblaetter.js';

// Three.js wird nachgeladen: Bedienung und Kalender sind sofort da, die 3D-Ansicht folgt.
if (!DREI.aktiv) document.getElementById('grafikfeld').hidden = true;
else import('./scene/three/renderer.js').then((m) => m.starte());

// Oberflächen: erst alle anmelden, dann starten.
melde(klassisch);
melde(betrachten);
melde(erleben);
melde(ort);
melde(erlebenDritter);
melde(kuenftig);
const ohneWahl = starte();
if (ohneWahl) beginneInEchtzeit();

// ?blatt=ola: gleich ein Dienstblatt aufschlagen
const blatt = new URLSearchParams(location.search).get('blatt');
if (blatt !== null) oeffneDienstblaetter(blatt);

// Messseite (?messen=1): wird nur dann geladen.
if (new URLSearchParams(location.search).has('messen')) import('./messen.js');
