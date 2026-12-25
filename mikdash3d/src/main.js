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

// Three.js wird nachgeladen: Bedienung und Kalender sind sofort da, die 3D-Ansicht folgt.
if (!DREI.aktiv) document.getElementById('grafikfeld').hidden = true;
else import('./scene/three/renderer.js').then((m) => m.starte());

// Oberflächen: erst alle anmelden, dann starten.
melde(klassisch);
melde(betrachten);
melde(erleben);
melde(ort);
const ohneWahl = starte();
if (ohneWahl) beginneInEchtzeit();

// Messseite (?messen=1): wird nur dann geladen.
if (new URLSearchParams(location.search).has('messen')) import('./messen.js');
