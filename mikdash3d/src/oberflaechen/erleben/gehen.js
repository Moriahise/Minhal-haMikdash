// Gehen aus Augenhöhe: Tasten, Maus und Finger werden zu Befehlen an den Kern; die Kamera steht im Auge der Figur.
// Der Kern rechnet zwanzigmal je Sekunde. Damit jede Eingabe schon im nächsten Bild wirkt, führt die Darstellung die
// eigene Figur zwischen zwei Schritten mit derselben Rechnung weiter (kern.js, voran).
import { GEHEN, LAUFEN, SCHRITT, erzeugeKern, voran, winkel } from '../../kern/kern.js';
import { erzeugeGelaende } from '../../kern/gelaende.js';
import { erzeugeWege } from '../../kern/wege.js';
import { mikdash } from '../../mikdash/ansicht.js';
import { erzeugeKernfiguren } from '../../scene/kernfiguren.js';
import { scene3d } from '../../scene/mesh3d.js';
import { elapsed } from '../../simulation/engine.js';
import { H, W } from '../../ui/karte.js';

export const ICH = 'ich';
const AUGE = 3.25, // Augenhöhe eines Menschen von 3½ Ellen
  DREHEN = 1.9, // Bogenmaß je Sekunde mit den Pfeiltasten
  NEIGE = 1.35, // so weit kann man nach oben und unten schauen
  ARM = 1.15, // näher geht man an niemanden heran
  LEIB = 0.75; // wer einem näher kommt, wird nicht gezeichnet, sonst sähe man durch ihn hindurch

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
const sprachfeld = (e) => e.target.closest?.('input, select, textarea, [role="menu"], dialog, .ob-menue');

/** Gelände und Wege zu dem, was gerade gezeichnet ist; einmal gebaut, dann behalten */
const welten = new Map();
const bauart = () => ({ kammern: mikdash.kammern, simcha: mikdash.simcha });
function welt(art, tore) {
  const k = [art.kammern, art.simcha, tore].join('|');
  if (!welten.has(k)) {
    const gelaende = erzeugeGelaende({ ...art, torOffen: { heichal: tore === 'offen' } });
    let wege;
    welten.set(k, {
      gelaende,
      get wege() {
        return (wege ??= erzeugeWege(gelaende)); // erst, wenn jemand einen Weg sucht
      },
    });
  }
  return welten.get(k);
}

/**
 * @param griff Element über dem Bild, das Maus und Finger entgegennimmt
 * @param o.wippen Kopf bewegt sich beim Gehen
 * @param o.schild (ort) => void: ein Ortsschild im Bild wurde angetippt
 * @param o.hinaus () => void: Das Tor des Heichal wurde geschlossen, man steht jetzt davor
 * @param o.daumen (stand) => void: zeichnet das Daumenfeld; stand = { x, y, dx, dy } oder null
 */
export function erzeugeGang(griff, { start, wippen = true, daumen = () => {}, schild = () => {}, hinaus = () => {} }) {
  const camera = mikdash.camera;
  let art = bauart();
  const kern = erzeugeKern({
    gelaende: (tore) => welt(art, tore).gelaende,
    wege: (tore) => ({
      weg: (von, nach) => welt(art, tore).wege.weg(von, nach),
      ausweichen: (f, n) => welt(art, tore).wege.ausweichen(f, n),
    }),
    tore: mikdash.torOffen ? 'offen' : 'zu',
    figuren: [{ id: ICH, art: 'spieler', steuert: 'spieler', x: start[0], y: start[1], d: start[2] }],
  });
  const figuren = erzeugeKernfiguren(kern);
  const ich = () => kern.zustand.figuren[ICH];
  const gedrueckt = new Set(),
    finger = new Map(); // Zeiger → { art: 'gehen' | 'schauen', x, y, … }
  let d = ich().d,
    neige = 0,
    zeit = 0, // seit dem letzten Rechenschritt
    hoehe = ich().z, // geglättet, damit Stufen nicht rucken
    gangzeit = 0,
    schwung = 0,
    stock = [0, 0], // Daumenfeld, −1 … 1
    gesendet = '',
    umgesehen = -9, // wann zuletzt jemand selbst den Blick geführt hat
    leute = [];

  // ---- Eingabe ----

  const drehe = (dx, dy) => {
    d = winkel(d + dx);
    neige = Math.max(-NEIGE, Math.min(NEIGE, neige + dy));
    umgesehen = elapsed;
  };
  const taste = (e, an) => {
    const t = TASTEN[e.code];
    if (!t) return;
    if (!an) return void gedrueckt.delete(t);
    if (e.ctrlKey || e.metaKey || e.altKey || sprachfeld(e)) return;
    // Die Tasten der freien Kamera sollen nicht mitwirken.
    e.preventDefault();
    e.stopPropagation();
    gedrueckt.add(t);
    // Auch ein Druck, der kürzer ist als ein Bild, bricht einen angetippten Weg ab; umsehen darf man sich dabei.
    if (!e.repeat && !/^dreh|zuegig/.test(t) && ich().auftrag?.art === 'geheZu') halteAn();
  };
  const runter = (e) => taste(e, true),
    hoch = (e) => taste(e, false),
    los = () => {
      gedrueckt.clear();
      finger.clear();
      stock = [0, 0];
      daumen(null);
    };
  const REICHWEITE = 52; // Bildpunkte vom Mittelpunkt des Daumenfelds bis zum vollen Tempo
  const druck = (e) => {
    if (e.button > 0) return;
    griff.setPointerCapture?.(e.pointerId);
    const r = griff.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      // Finger links unten gehen, alle anderen sehen sich um.
      geht =
        e.pointerType !== 'mouse' &&
        x < r.width * 0.5 &&
        y > r.height * 0.4 &&
        ![...finger.values()].some((f) => f.art === 'gehen');
    finger.set(e.pointerId, { art: geht ? 'gehen' : 'schauen', x, y, x0: x, y0: y, weit: 0, ab: performance.now() });
  };
  const zug = (e) => {
    const f = finger.get(e.pointerId);
    if (!f) return;
    const r = griff.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    f.weit = Math.max(f.weit, Math.hypot(x - f.x0, y - f.y0));
    if (f.art === 'schauen') {
      // Das Bild folgt dem Finger, wie wenn man es anfasst.
      const je = camera.ich.weite / r.height;
      drehe((x - f.x) * je * 1.15, (y - f.y) * je * 1.15);
    } else {
      let [dx, dy] = [(x - f.x0) / REICHWEITE, (y - f.y0) / REICHWEITE];
      const l = Math.hypot(dx, dy);
      if (l > 1) [dx, dy] = [dx / l, dy / l];
      stock = l < 0.12 ? [0, 0] : [dx, dy];
      daumen({ x: f.x0, y: f.y0, dx: dx * REICHWEITE, dy: dy * REICHWEITE });
    }
    f.x = x;
    f.y = y;
  };
  const loslassen = (e) => {
    const f = finger.get(e.pointerId);
    if (!f) return;
    finger.delete(e.pointerId);
    if (f.art === 'gehen') {
      stock = [0, 0];
      daumen(null);
    }
    if (e.type === 'pointerup' && f.weit < 8 && performance.now() - f.ab < 400) tippe(f.x, f.y);
  };
  /** Antippen: ein Schild erklärt sich; sonst dorthin gehen, wo der Boden getroffen wurde */
  function tippe(x, y) {
    const l = scene3d.labels.findLast((l) => Math.abs(x - l.x) <= l.w / 2 + 4 && Math.abs(y - l.y) <= 16);
    if (l?.kind === 'mikdash') return schild(l.extra);
    const ziel = bodenUnter(x, y);
    if (!ziel) return;
    halteAn();
    kern.befehl({ wer: ICH, art: 'geheZu', ziel });
    umgesehen = -9;
  }
  /** Folgt dem Blickstrahl bis zum Boden; trifft er vorher eine Mauer, gilt deren Fuß. */
  function bodenUnter(px, py) {
    const { auge, weite } = camera.ich,
      a = Math.tan(weite / 2),
      sx = ((px / W) * 2 - 1) * a * (W / H),
      sy = (1 - (py / H) * 2) * a,
      [sd, cd, sn, cn] = [Math.sin(d), Math.cos(d), Math.sin(neige), Math.cos(neige)],
      // vor + rechts · sx + oben · sy
      v = [sd * cn - cd * sx - sd * sn * sy, sn + cn * sy, cd * cn + sd * sx - cd * sn * sy],
      l = Math.hypot(...v),
      G = kern.gelaende;
    let [x0, y0] = [auge[0], auge[2]];
    for (let s = 1; s < 260; s += s < 40 ? 0.4 : 1.2) {
      const [x, z, y] = v.map((k, i) => auge[i] + (k / l) * s);
      if (z <= G.boden(x, y)) return [x, y];
      const h = G.stoesst(x, y, z, { r: 0.05, h: 0.1 });
      if (h) return z < G.boden(x0, y0) + 6 ? [x0, y0] : null;
      [x0, y0] = [x, y];
    }
    return null;
  }
  function halteAn() {
    kern.befehl({ wer: ICH, art: 'halt' });
    gesendet = '';
  }

  const horcht = [
    [window, 'keydown', runter, true],
    [window, 'keyup', hoch, true],
    [window, 'blur', los],
    [document, 'visibilitychange', los],
    [griff, 'pointerdown', druck],
    [griff, 'pointermove', zug],
    [griff, 'pointerup', loslassen],
    [griff, 'pointercancel', loslassen],
    [griff, 'contextmenu', (e) => e.preventDefault()],
  ];
  for (const [wo, art, f, c] of horcht) wo.addEventListener(art, f, c);

  // ---- Bild ----

  /** Gewünschtes Tempo aus Tasten und Daumenfeld; null, wenn niemand etwas drückt */
  function wunsch() {
    let vor = (gedrueckt.has('vor') ? 1 : 0) - (gedrueckt.has('zurueck') ? 1 : 0) - stock[1],
      seit = (gedrueckt.has('rechts') ? 1 : 0) - (gedrueckt.has('links') ? 1 : 0) + stock[0];
    const l = Math.hypot(vor, seit);
    if (!l) return null;
    if (l > 1) [vor, seit] = [vor / l, seit / l];
    // Am Rand des Daumenfelds oder mit Umschalt geht es zügig.
    const voll = gedrueckt.has('zuegig') ? LAUFEN : l > 0.96 && stock[1] < -0.8 ? GEHEN * 1.6 : GEHEN,
      v = voll * (vor < 0 ? 0.7 : 1);
    let vx = (Math.sin(d) * vor - Math.cos(d) * seit) * v,
      vy = (Math.cos(d) * vor + Math.sin(d) * seit) * v;
    // Niemand läuft durch einen anderen hindurch.
    const f = ich();
    for (const [x, y] of leute) {
      const nx = x - f.x,
        ny = y - f.y,
        weit = Math.hypot(nx, ny);
      if (weit > ARM || weit < 0.01) continue;
      const hin = (vx * nx + vy * ny) / weit;
      if (hin > 0) [vx, vy] = [vx - (hin * nx) / weit, vy - (hin * ny) / weit];
    }
    return [vx, vy];
  }
  function bild(dt) {
    const tore = mikdash.torOffen ? 'offen' : 'zu';
    if (kern.zustand.tore !== tore) kern.befehl({ art: 'tore', stand: tore });
    if (art.kammern !== mikdash.kammern || art.simcha !== mikdash.simcha) {
      art = bauart();
      kern.lade(kern.zustand); // sucht das Gelände neu heraus
    }
    const wende = (gedrueckt.has('drehLinks') ? 1 : 0) - (gedrueckt.has('drehRechts') ? 1 : 0);
    if (wende) drehe(wende * DREHEN * dt, 0);

    let w = wunsch();
    const eigen = !!w || gesendet !== '';
    if (eigen) {
      const text = w ? `${w[0].toFixed(3)} ${w[1].toFixed(3)} ${d.toFixed(3)}` : '';
      if (text !== gesendet)
        kern.befehl(w ? { wer: ICH, art: 'gehe', vx: w[0], vy: w[1], d } : { wer: ICH, art: 'halt' });
      gesendet = text;
    }
    for (zeit += dt; zeit >= SCHRITT; zeit -= SCHRITT) {
      const geschehen = kern.schritt();
      figuren.nach();
      if (geschehen.some((e) => e.art === 'hinaus' && e.wer === ICH)) hinaus();
    }
    const f = ich(),
      auftrag = f.auftrag?.art === 'geheZu';
    w ??= auftrag ? [f.vx, f.vy] : [0, 0];
    const n = zeit > 1e-4 ? voran(kern.gelaende, f, w, zeit) : f;

    const v = Math.hypot(n.vx, n.vy);
    // Wer sein Ziel angetippt hat, schaut dorthin, wohin er geht, bis er sich selbst umsieht.
    if (auftrag && v > 0.5 && elapsed - umgesehen > 1.2) {
      const rest = winkel(Math.atan2(n.vx, n.vy) - d);
      d = winkel(d + rest * Math.min(1, dt * 2.2));
      neige += (-0.04 - neige) * Math.min(1, dt * 1.5);
    }
    hoehe = Math.abs(n.z - hoehe) > 4 ? n.z : hoehe + (n.z - hoehe) * (1 - Math.exp(-dt * 9));
    gangzeit += v * dt;
    schwung += (Math.min(1, v / GEHEN) - schwung) * Math.min(1, dt * 6);
    const wipp = gang.wippen ? Math.sin(gangzeit * 2.3) * 0.055 * schwung : 0,
      wieg = gang.wippen ? Math.sin(gangzeit * 1.15) * 0.04 * schwung : 0;
    camera.ich = {
      auge: [n.x - Math.cos(d) * wieg, hoehe + AUGE + wipp, n.y + Math.sin(d) * wieg],
      d,
      neige,
      weite: W < H ? 1.25 : 1.02, // hochkant braucht mehr Höhe, damit die Breite nicht zum Schlüsselloch wird
    };
    // Schatten, Ortsnamen und Erklärkarte richten sich nach der gewöhnlichen Kamera: Sie schaut ein Stück voraus.
    camera.target = [n.x + Math.sin(d) * 13, hoehe + 2, n.y + Math.cos(d) * 13];
    camera.distance = 52;
    camera.yaw = Math.atan2(-Math.cos(d), -Math.sin(d));
    camera.pitch = 0.3;
  }

  const gang = {
    kern,
    wippen,
    /** Wo man steht: [x, y, Blickrichtung] */
    get ort() {
      const f = ich();
      return [f.x, f.y, d];
    },
    /** Versetzt die eigene Figur, etwa an einen Ort aus dem Menü */
    stelle([x, y, blick]) {
      los();
      kern.befehl({ wer: ICH, art: 'fort' });
      kern.befehl({ art: 'dazu', figur: { id: ICH, art: 'spieler', steuert: 'spieler', x, y, d: blick } });
      kern.schritt();
      figuren.nach();
      figuren.nach();
      gesendet = '';
      d = blick;
      neige = 0;
      hoehe = ich().z;
    },
    geheZu(ziel) {
      halteAn();
      kern.befehl({ wer: ICH, art: 'geheZu', ziel });
      umgesehen = -9;
    },
    los,
    ende() {
      for (const [wo, art, f, c] of horcht) wo.removeEventListener(art, f, c);
      los();
      mikdash.fuss = null;
      camera.ich = null;
      // Die freie Kamera übernimmt dort, wo man stand.
      const [x, y] = gang.ort;
      camera.target = [x, hoehe + 4, y];
      camera.distance = 90;
      camera.pitch = 0.5;
    },
  };
  mikdash.fuss = {
    kern,
    stelle: gang.stelle,
    bild,
    figuren(netz) {
      figuren.zeichne(netz, zeit / SCHRITT, elapsed, ICH);
      const f = ich();
      leute = [];
      if (!netz.agenten) return;
      netz.agenten = netz.agenten.filter((a) => {
        const weit = Math.hypot(a.x - f.x, a.y - f.y);
        if (weit < 3 && Math.abs(a.z - f.z) < 3) leute.push([a.x, a.y]);
        return weit > LEIB || Math.abs(a.z - f.z) > 3;
      });
    },
  };
  bild(0);
  return gang;
}
