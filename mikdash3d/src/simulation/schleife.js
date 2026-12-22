// Start und Bildtakt
import '../ui/para.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import {
  advance,
  elapsed,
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

setDay(sim.iso, sim.h);
save();
let lastRefresh = 0;
function frame(ms) {
  const dt = Math.max(0, Math.min(0.25, (ms - lastUI) / 1000 || 0));
  setLastUI(ms);
  setElapsed(elapsed + dt);
  if (sim.running) advance((dt * 24) / sim.speed);
  roomTick();
  tickRoomAnimation(dt);
  if (ms - lastSave > 5000) {
    save();
    setLastSave(ms);
  }
  draw(dt);
  if (ms - lastRefresh > 200) {
    refresh();
    updateMotionPanel();
    lastRefresh = ms;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
export { frame };
