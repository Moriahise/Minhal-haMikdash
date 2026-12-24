// Quellen zu Stadtmauer und Palast
import './recht.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $, israelNow } from '../simulation/tagesablauf.js';
import { applyIsraelTime, modal, save, setDay, sim, toast } from '../simulation/engine.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { roomAnimation } from '../simulation/raumarbeit.js';
import {
  CITY_DESIGN_NOTE,
  CITY_GATES,
  CITY_GATE_GROUPS,
  EAST_CONNECTION_NOTE,
  ROYAL_DESIGN_NOTE,
} from '../scene/koenigsstadt.js';
import { TRIBAL_ROAD_NOTE } from '../scene/stammesstrasse.js';
import { scene3d } from '../scene/mesh3d.js';
import { CAMERA_PRESETS3 } from './kamera.js';

Object.assign(CAMERA_PRESETS3, {
  eastlink: { target: [147, 17, 55], distance: 143 },
  walls: { target: [33, 9, 64], distance: 390 },
  david: { target: [98, 11, 103], distance: 128 },
  palace: { target: [102, 16, 85], distance: 77 },
  cedars: { target: [107.5, 9, 113], distance: 52 },
});
function jumpToIsraelNow(lauf = 'Zeitraffer läuft') {
  applyIsraelTime(israelNow());
  setDay(sim.iso, sim.h);
  roomAnimation.key = '';
  scene3d.key = '';
  save();
  toast('Aktuelles Datum & Uhrzeit in Israel · ' + lauf);
}
function royalCitySources() {
  modal(
    'Jerusalem · Stadtmauer, Palast und Zedern',
    `<p><b>Zwölf Stadttore nach Jecheskel 48:30–35.</b> Die Stadtmauer ist eine eigene Umfriedung außerhalb der Tempelanlage. Ihre Namen und Richtungen sind textlich belegt; der Umriss auf dieser verdichteten Karte ist ein Entwurf.</p><table class="royalsourcetable"><thead><tr><th>Seite</th><th>Stadttore · anklicken</th></tr></thead><tbody>${CITY_GATE_GROUPS.map(
      ([side, label]) =>
        `<tr><td>${label}</td><td>${CITY_GATES.filter((g) => g.side === side)
          .map(
            (g) =>
              `<button class="textbtn" data-room="${g.id}">${esc(g.name)} · <span lang="he" dir="rtl">${g.he}</span></button>`,
          )
          .join(' · ')}</td></tr>`,
    ).join(
      '',
    )}</tbody></table><p>${CITY_DESIGN_NOTE}</p><p>Das geschlossene äußere <b>Tempel-Osttor</b> aus Jecheskel 44:1–3 bleibt innerhalb der Stadt ein eigener Torbau. Die neuen Stadttore verändern diesen Zugang nicht.</p><p><a href="https://www.chabad.org/library/bible_cdo/aid/16146" target="_blank" rel="noopener">Jecheskel 48 · zwölf Stadttore, Stadtmaße und Gebiet des Nasi</a></p><hr><p><b>Palast des Mashiach ben David · architektonischer Entwurf.</b> Der Palast steht im Modell südlich des Tempelbergs, westlich des Kidron und nördlich des Shiloach. Der freie Pilgeraufstieg liegt westlich daneben; der Gihon und seine Versorgung bleiben erreichbar. Der Garten ist über eine östliche Terrassenverbindung erreichbar.</p><p>${ROYAL_DESIGN_NOTE}</p><p>Zedernholz, Kalkstein, Säulenhöfe, Pergolen und schattige Sitzplätze bestimmen die Gestaltung. Ausladende Astetagen unterscheiden die Zedern von den Oliven des Ölbergs. Die Audienz zeigt eine symbolische Amtsfigur; Gewand, Gesicht und Empfangsablauf sind erfunden. Keine Vorhersage einer bestimmten Person oder täglichen Regierungspraxis.</p><div class="royalroomlinks">${['royalAudience', 'royalStudy', 'royalCourt', 'royalTerrace', 'cedarGarden'].map((id) => `<button data-room="${id}">${ROOM_BY_ID.get(id).name}</button>`).join('')}</div><p><a href="https://www.chabad.org/library/bible_cdo/aid/15865/jewish/Chapter-5.htm" target="_blank" rel="noopener">II Schmu’el 5:9–11 · Davidstadt und Haus aus Zedernholz</a> · <a href="https://cityofdavid.org.il/wp-content/uploads/2023/03/Traveler_COD_Eng_2022_lowrez.pdf" target="_blank" rel="noopener">City of David · Lageplan der Davidstadt</a></p><hr><p><b>Neu: die östliche Verbindung.</b> ${EAST_CONNECTION_NOTE}</p><button data-room="eastApproach">Kidronbrücke und Ölbergvorhof betreten</button><hr><p><b>Stammesstraße · Tore → Shiloach.</b> ${TRIBAL_ROAD_NOTE}</p><button id="routeinmodal" onclick="showTribalRoute()">Vollständige Torfolge ansehen</button><hr><p><b>Programmstart mit Israel-Zeit.</b> Bei jedem Öffnen werden Datum und Uhrzeit der Geräteuhr in <code>Asia/Jerusalem</code> umgerechnet. Sommer-/Winterzeit folgen der Zeitzonendatenbank des Browsers. Das funktioniert offline; eine falsch eingestellte Geräteuhr liefert auch hier eine falsche Zeit. Danach läuft die Simulation automatisch im gewählten Zeitraffer. „Jetzt in Israel“ springt jederzeit zurück. Die Zeitanzeige zeigt anschließend die simulierte Zeit in Israel.</p><p>Der feste hebräische Kalender wird aus dem israelischen Datum bestimmt. Der hebräische Tageswechsel am Abend und die Dienstzeiten verwenden weiterhin einen vereinfachten saisonalen Sonnenverlauf, jetzt auf Israels Zivilzeit ausgerichtet; keine genauen Zmanim. Im selben hebräischen Jahr bleiben gespeicherte Jahresbilanz und Bestände erhalten. Bei einem anderen Jahr startet eine neue Bilanz. Manuelles Laden einer JSON-Sicherung stellt ihren Zeitpunkt wieder her.</p>`,
  );
  // Der Aufruf im Text stammt aus der Zeit vor den Modulen und liefe ins Leere.
  $('routeinmodal').onclick = () => $('tribalroute').click();
}
$('royalcitysources').onclick = royalCitySources;
export { jumpToIsraelNow, royalCitySources };
