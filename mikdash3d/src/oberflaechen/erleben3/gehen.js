// Gehen im dritten Tempel mit denselben Griffen wie im Zweiten (../erleben/gehen.js): auf den Boden tippen und hingehen, mit dem
// Daumen links unten steuern, ziehen zum Umsehen, Tasten. Dazu zoomt man mit zwei Fingern, dem Mausrad oder + und −.
import { nachHaus } from '../../kuenftig/jecheskel.js';
import { findeWeg } from '../../kuenftig/weg.js';

const TASTEN = {
  KeyW: 'vor',
  ArrowUp: 'vor',
  KeyS: 'zurueck',
  ArrowDown: 'zurueck',
  KeyA: 'links',
  KeyD: 'rechts',
  ArrowLeft: 'drehLinks',
  ArrowRight: 'drehRechts',
  KeyQ: 'drehLinks',
  KeyE: 'drehRechts',
  ShiftLeft: 'zuegig',
  ShiftRight: 'zuegig',
};
const REICHWEITE = 52; // Bildpunkte vom Mittelpunkt des Daumenfelds bis zum vollen Tempo
const sprachfeld = (e) => e.target.closest?.('input, select, textarea, [role="menu"], dialog, .ob-menue');

/**
 * @param griff Element über dem Bild, das Maus und Finger entgegennimmt
 * @param o.darf () => boolean: Darf man jetzt selbst losgehen? Eine Rolle löst einen dabei von ihrem Platz.
 * @param o.fuehrt () => { geheZu([x, y]), steuere(vor, seit, zuegig) } oder null: In dieser Rolle führt der Rechenkern die Figur
 * @param o.daumen (stand) => void: zeichnet das Daumenfeld; stand = { x, y, dx, dy } oder null
 * @param o.ruehrt () => void: erste Berührung; sie erlaubt den Ton
 * @param o.versperrt () => void: Zum angetippten Punkt führt kein Weg
 * @param o.zeigt (punkt) => void: Dorthin geht es
 */
export function erzeugeGehen(griff, { szene, darf, fuehrt = () => null, daumen, ruehrt, versperrt, zeigt }) {
  const finger = new Map(),
    gedrueckt = new Set();
  let stock = [0, 0],
    abstand = 0,
    alt = performance.now(),
    steuert = false,
    weg = false,
    rasch = 1;

  function tippe(x, y) {
    const ziel = szene.boden(x, y);
    if (!ziel) return;
    const kern = fuehrt();
    if (kern) {
      kern.geheZu(nachHaus(...ziel));
      return zeigt(ziel);
    }
    if (!darf()) return;
    const { x: a, y: b } = szene.geher,
      punkte = findeWeg(szene.frei, [a, b], ziel);
    if (!punkte) return versperrt();
    const [p, q] = punkte.at(-1);
    if (Math.hypot(p - ziel[0], q - ziel[1]) > 6) versperrt();
    zeigt(punkte.at(-1));
    szene.gehNach(punkte);
  }
  const ort = (e) => {
    const r = griff.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r];
  };
  const druck = (e) => {
    if (e.button > 0) return;
    ruehrt();
    griff.setPointerCapture?.(e.pointerId);
    const [x, y, r] = ort(e),
      // Finger links unten gehen, alle anderen sehen sich um.
      geht = e.pointerType !== 'mouse' && x < r.width * 0.5 && y > r.height * 0.4 && !finger.size;
    // Zwei Finger fast zugleich: Das ist ein Griff zum Zoomen
    for (const f of finger.values())
      if (f.art === 'gehen' && f.weit < 12 && performance.now() - f.ab < 350) ((f.art = 'schauen'), daumen(null));
    finger.set(e.pointerId, { art: geht ? 'gehen' : 'schauen', x, y, x0: x, y0: y, weit: 0, ab: performance.now() });
    abstand = 0;
    if (finger.size > 1) for (const f of finger.values()) if (f.art === 'schauen') f.weit = 99;
  };
  const zieh = (e) => {
    const f = finger.get(e.pointerId);
    if (!f) return;
    const [x, y] = ort(e),
      [dx, dy] = [x - f.x, y - f.y],
      sehen = [...finger.values()].filter((q) => q.art === 'schauen');
    f.weit = Math.max(f.weit, Math.hypot(x - f.x0, y - f.y0));
    [f.x, f.y] = [x, y];
    if (f.art === 'gehen') {
      let [a, b] = [(x - f.x0) / REICHWEITE, (y - f.y0) / REICHWEITE];
      const l = Math.hypot(a, b);
      if (l > 1) [a, b] = [a / l, b / l];
      stock = l < 0.12 ? [0, 0] : [a, b];
      return daumen({ x: f.x0, y: f.y0, dx: a * REICHWEITE, dy: b * REICHWEITE });
    }
    if (sehen.length > 1) {
      const l = Math.hypot(sehen[0].x - sehen[1].x, sehen[0].y - sehen[1].y);
      if (abstand && l) szene.naeher(abstand / l);
      abstand = l;
      return szene.drehe(dx / 2, dy / 2);
    }
    if (f.weit > 6) szene.drehe(dx, dy);
  };
  const loslassen = (e) => {
    const f = finger.get(e.pointerId);
    if (!f) return;
    finger.delete(e.pointerId);
    abstand = 0;
    if (f.art === 'gehen') {
      stock = [0, 0];
      daumen(null);
    }
    if (e.type === 'pointerup' && f.weit < 8 && performance.now() - f.ab < 400) tippe(f.x, f.y);
  };
  const rad = (e) => {
    e.preventDefault();
    szene.naeher(Math.exp(Math.max(-0.5, Math.min(0.5, e.deltaY * 0.0012))));
  };
  const taste = (e, an) => {
    const t = TASTEN[e.code];
    if (an && !t && !sprachfeld(e) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === '+') szene.naeher(0.88);
      else if (e.key === '-') szene.naeher(1.14);
      else return;
      return e.preventDefault();
    }
    if (!t) return;
    if (!an) return void gedrueckt.delete(t);
    if (e.ctrlKey || e.metaKey || e.altKey || sprachfeld(e)) return;
    e.preventDefault();
    e.stopPropagation();
    gedrueckt.add(t);
    ruehrt();
  };
  const runter = (e) => taste(e, true),
    hoch = (e) => taste(e, false),
    los = () => {
      gedrueckt.clear();
      finger.clear();
      stock = [0, 0];
      daumen(null);
    };
  const horcht = [
    [window, 'keydown', runter, true],
    [window, 'keyup', hoch, true],
    [window, 'blur', los],
    [document, 'visibilitychange', los],
    [griff, 'pointerdown', druck],
    [griff, 'pointermove', zieh],
    [griff, 'pointerup', loslassen],
    [griff, 'pointercancel', loslassen],
    [griff, 'wheel', rad, { passive: false }],
    [griff, 'contextmenu', (e) => e.preventDefault()],
  ];
  for (const [wo, art, f, c] of horcht) wo.addEventListener(art, f, c);

  function bild(ms) {
    if (weg) return;
    requestAnimationFrame(bild);
    const dt = Math.min(0.1, (ms - alt) / 1000);
    alt = ms;
    const wende = (gedrueckt.has('drehLinks') ? 1 : 0) - (gedrueckt.has('drehRechts') ? 1 : 0);
    if (wende) szene.drehe(wende * 475 * dt, 0);
    let vor = (gedrueckt.has('vor') ? 1 : 0) - (gedrueckt.has('zurueck') ? 1 : 0) - stock[1],
      seit = (gedrueckt.has('rechts') ? 1 : 0) - (gedrueckt.has('links') ? 1 : 0) + stock[0];
    const l = Math.hypot(vor, seit),
      kern = fuehrt(),
      eilt = gedrueckt.has('zuegig') || (l > 0.96 && stock[1] < -0.8);
    if (kern) return kern.steuere(vor, seit, eilt);
    if (!l) {
      if (steuert) szene.geh(0, 0);
      if (steuert) szene.geher.eile = rasch;
      steuert = false;
      return;
    }
    if (!steuert && !darf()) return;
    steuert = true;
    if (l > 1) [vor, seit] = [vor / l, seit / l];
    // Am Rand des Daumenfelds oder mit Umschalt geht es zügiger
    szene.geher.eile = rasch * (gedrueckt.has('zuegig') ? 2 : l > 0.96 && stock[1] < -0.8 ? 1.5 : 1);
    szene.geh(vor, seit);
  }
  requestAnimationFrame(bild);

  return {
    tippe,
    /** Grundtempo: 1, oder mehr für weite Wege */
    set rasch(n) {
      rasch = szene.geher.eile = n;
    },
    get rasch() {
      return rasch;
    },
    ende() {
      weg = true;
      for (const [wo, art, f, c] of horcht) wo.removeEventListener(art, f, c);
      los();
    },
  };
}
