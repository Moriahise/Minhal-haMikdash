// Start und Bildtakt
import '../ui/para.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import {
  activeIndex,
  advance,
  elapsed,
  events,
  lastSave,
  lastUI,
  refresh,
  save,
  setDay,
  setElapsed,
  setLastSave,
  setLastUI,
  sim,
} from './engine.js';
import { roomTick } from '../ui/raumpanel.js';
import { tickRoomAnimation, updateMotionPanel } from './raumarbeit.js';
import { draw } from '../ui/karte.js';
import { TAKT } from '../ui/musiktakt.js';
import { stelleNachUhr } from './zeit.js';
import { DREI } from '../scene/mesh3d.js';

setDay(sim.iso, sim.h);
save();
let lastRefresh = 0;
function frame(ms) {
  // Bildschirme mit 120 Hz und mehr: jedes zweite Bild genügt und halbiert die Last. Sparstufe: 30 Bilder je Sekunde.
  if (ms - lastUI < (DREI.renderer?.sparsam ? 28 : 9.5) && ms >= lastUI) {
    requestAnimationFrame(frame);
    return;
  }
  const dt = Math.max(0, Math.min(0.25, (ms - lastUI) / 1000 || 0));
  setLastUI(ms);
  // Das künftige Jerusalem hat sein eigenes Bild; so lange ruht das Mikdash hier und kostet keine Rechenzeit.
  if (document.body.dataset.oberflaeche === 'kuenftig') {
    requestAnimationFrame(frame);
    return;
  }
  setElapsed(elapsed + dt);
  // Wer im dritten Tempel zu Fuß ist, hat dieselbe Uhr und denselben Kalender, aber ein eigenes Bild.
  const eigenesBild = document.body.dataset.oberflaeche === 'kuenftig-erleben';
  // Echtzeit und Ruhig folgen der Geräteuhr und warten deshalb auch nicht auf das Lied.
  if (!stelleNachUhr() && sim.running) {
    let stunden = (dt * 24) / sim.speed;
    // »Dienst wartet auf das Lied«: Die Uhr hält kurz vor dem nächsten Dienst an, bis das Lied zu Ende ist.
    if (sim.speed >= 60 && TAKT.wartet())
      stunden = Math.min(stunden, (events[activeIndex() + 1]?.h ?? 24) - sim.h - 0.002);
    if (stunden > 0) advance(stunden);
  }
  if (!eigenesBild) {
    roomTick();
    tickRoomAnimation(dt);
  }
  if (ms - lastSave > 5000) {
    save();
    setLastSave(ms);
  }
  if (!eigenesBild) draw(dt);
  if (ms - lastRefresh > 200) {
    refresh();
    updateMotionPanel();
    lastRefresh = ms;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
export { frame };
