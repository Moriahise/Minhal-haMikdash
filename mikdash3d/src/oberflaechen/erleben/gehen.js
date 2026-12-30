// Gehen aus Augenhöhe: Tasten, Maus und Finger werden zu Befehlen an den Kern; die Kamera steht im Auge der Figur.
// Der Kern rechnet zwanzigmal je Sekunde. Damit jede Eingabe schon im nächsten Bild wirkt, führt die Darstellung die
// eigene Figur zwischen zwei Schritten mit derselben Rechnung weiter (kern.js, voran).
import { GEHEN, LAUFEN, SCHRITT, erzeugeKern, voran, winkel } from '../../kern/kern.js';
import { erzeugeGelaende } from '../../kern/gelaende.js';
import { ausweichen, baueWege } from '../../kern/wege.js';
import { mikdash } from '../../mikdash/ansicht.js';
import { TORSTAND } from '../../mikdash/tore.js';
import { erzeugeKernfiguren } from '../../scene/kernfiguren.js';
import { scene3d } from '../../scene/mesh3d.js';
import { elapsed } from '../../simulation/engine.js';
import { H, W } from '../../ui/karte.js';

export const ICH = 'ich';
const AUGE = 3.25, // Augenhöhe eines Menschen von 3½ Ellen
  DREHEN = 1.9, // Bogenmaß je Sekunde mit den Pfeiltasten
  NEIGE = 1.35, // so weit kann man nach oben und unten schauen
  ARM = 1.15, // näher geht man an niemanden heran
  LEIB = 0.75, // wer einem näher kommt, wird nicht gezeichnet, sonst sähe man durch ihn hindurch
  // So viel tiefer ist das Auge im Sitzen, im Bücken und beim Niederwerfen, und so weit senkt sich dabei der Blick
  TIEF = {
    sitzen: 1.55,
    hinsetzen: 1.55,
    schlafen: 1.75,
    niederwerfen: 2.55,
    dank: 2.55,
    ablegen: 0.7,
    abwischen: 0.9,
    liegen: 2.6,
    aufstehen: 0.2,
    heiligen: 1.2,
    'schaufel-nehmen': 0.8,
    'asche-heben': 0.35,
    'schaufel-zurueck': 0.8,
  },
  // Beim Dienst senkt er sich auf das, was die Hände tun; im Liegen schaut man hinauf.
  SENKT = {
    schlafen: -0.7,
    niederwerfen: -1.15,
    dank: -1.15,
    ablegen: -0.9,
    abwischen: -1.1,
    liegen: 0.45,
    aufstehen: -0.02,
    rad: -0.35,
    heiligen: -0.95,
    'schaufel-nehmen': -0.8,
    raeumen: -0.45,
    'asche-heben': -0.55,
    'schaufel-zurueck': -0.8,
  },
  // Dasselbe für die Haltungen des Tagesablaufs, wenn man einem Dienenden folgt
  TIEF_BEI = { Slaughter: 1.1, Receive: 1.15, Hold: 1, Prostrate: 2.55, waschen: 1, buecken: 0.6, schoepfen: 1.3 };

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
    const gelaende = erzeugeGelaende({ ...art, torOffen: TORSTAND[tore] });
    const bau = baueWege(gelaende);
    let wege;
    const weiter = () => (wege = bau.next().value);
    welten.set(k, {
      gelaende,
      get wege() {
        while (!wege) weiter(); // sofort, wenn jemand einen Weg sucht
        return wege;
      },
      /** Baut höchstens so viele Millisekunden am Wegenetz weiter */
      baue(ms) {
        for (const bis = performance.now() + ms; !wege && performance.now() < bis;) weiter();
      },
    });
  }
  return welten.get(k);
}

/** Ein Gewand, zusammengelegt am Boden, an einer Ecke brennt es */
function zeichneGewand(netz, { x, y, z }) {
  for (const [dx, dy, h, b, l] of [
    [0, 0, 0, 1.9, 1.3],
    [0.12, -0.08, 0.16, 1.55, 1.05],
    [-0.1, 0.1, 0.32, 1.1, 0.8],
  ])
    netz.box(x + dx - b / 2, y + dy - l / 2, z + h, b, l, 0.17, h > 0.3 ? '#b9ab90' : '#e9e1cf', 0);
  netz.fuege('flammen', { id: 9001, x: x + 0.45, y: y + 0.2, z: z + 0.4, breite: 0.7, hoehe: 0.9, licht: 0.6 });
}

/**
 * @param griff Element über dem Bild, das Maus und Finger entgegennimmt
 * @param o.wippen Kopf bewegt sich beim Gehen
 * @param o.schild (ort) => void: ein Ortsschild im Bild wurde angetippt
 * @param o.hinaus () => void: Das Tor des Heichal wurde geschlossen, man steht jetzt davor
 * @param o.versperrt () => void: Man steht vor einem geschlossenen Tor und will hindurch, oder kein Weg führt zum Ziel
 * @param o.spiel Rolle zum Mitspielen: { figuren, regel, befehle, gelaende, wege, startwert } (kern/rollen/…)
 * @param o.spiel.folgt () => Stelle dessen, an dessen Platz man steht, oder null, wenn man selbst geht: { x, y, z, d, geht, prop,
 *   schau: [x, y, z] | null, neige, haltung, ruht }; ruht = die Uhr wartet, und wer losgehen will, darf (o.spiel.los)
 * @param o.spiel.kern (angaben) => Kern: statt erzeugeKern(), wenn der Kern anderswo läuft
 * @param o.spiel.vor () => void: vor jedem Bild, stellt die Uhr
 * @param o.ereignis (e) => void: was im Kern geschehen ist
 * @param o.ton Geräusche (ton/index.js)
 * @param o.torklang Klang der Tore (torklang.js)
 * @param o.daumen (stand) => void: zeichnet das Daumenfeld; stand = { x, y, dx, dy } oder null
 */
export function erzeugeGang(
  griff,
  {
    start,
    wippen = true,
    spiel = null,
    ton = null,
    torklang = null,
    daumen = () => {},
    schild = () => {},
    hinaus = () => {},
    versperrt = () => {},
    ereignis = () => {},
  },
) {
  const camera = mikdash.camera;
  let art = bauart();
  // Zu mehreren steht hier der Spiegel eines Raums (netz/spiegel.js); er sieht aus wie ein Kern.
  const kern = (spiel?.kern ?? erzeugeKern)({
    gelaende: (tore) => (spiel?.gelaende ?? ((g) => g))(welt(art, tore).gelaende),
    wege: (tore) =>
      (spiel?.wege ?? ((w) => w))({ weg: (von, nach) => welt(art, tore).wege.weg(von, nach), ausweichen }),
    tore: mikdash.tore,
    figuren: spiel?.figuren ?? [{ id: ICH, art: 'spieler', steuert: 'spieler', x: start[0], y: start[1], d: start[2] }],
    regeln: spiel ? [spiel.regel] : [],
    befehle: spiel?.befehle,
    startwert: spiel?.startwert ?? 1,
  });
  const figuren = erzeugeKernfiguren(kern);
  const ich = () => kern.zustand.figuren[ICH];
  const gedrueckt = new Set(),
    finger = new Map(); // Zeiger → { art: 'gehen' | 'schauen', x, y, … }
  let gestossen = -9,
    d = ich().d,
    neige = 0,
    zeit = 0, // seit dem letzten Rechenschritt
    hoehe = ich().z, // geglättet, damit Stufen nicht rucken
    gangzeit = 0,
    schwung = 0,
    stock = [0, 0], // Daumenfeld, −1 … 1
    gesendet = '',
    umgesehen = -9, // wann zuletzt jemand selbst den Blick geführt hat
    leute = [],
    tief = 0, // sitzend liegt das Auge tiefer
    hinsehen = null, // Richtung, in die sich der Blick von selbst wendet
    hinNeige = 0, // und wie weit er sich dabei hebt oder senkt
    gefolgt = null, // wo der Dienende im letzten Bild stand, dem man folgt
    tempo = 0, // wie schnell er geht
    gewand = null, // abgelegtes Gewand mit kleiner Flamme, siehe folgen.js
    laeufer = new Map(); // Figur → Weg seit ihrem letzten Schritt

  // ---- Eingabe ----

  const drehe = (dx, dy) => {
    d = winkel(d + dx);
    neige = Math.max(-NEIGE, Math.min(NEIGE, neige + dy));
    umgesehen = elapsed;
    hinsehen = null;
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
    ton?.starte();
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
    ton?.starte();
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
    if (!ziel || (gefolgt && !(gefolgt.ruht && spiel.los(gefolgt)))) return;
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
    // Wer sitzt und losgehen will, steht erst auf.
    if (ich().tut) {
      if (/^(sitzen|liegen)$/.test(ich().tut.was)) gang.wache('aufstehen');
      return null;
    }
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
  /**
   * Man steht am Platz eines Dienenden aus dem Tagesablauf: Die Figur und das Auge gehen mit ihm, der Blick wendet sich von
   * selbst zu dem, was er tut, bis man sich umsieht.
   */
  function folge(p, dt) {
    const sprung = !gefolgt || Math.hypot(p.x - gefolgt.x, p.y - gefolgt.y) > 3 || Math.abs(p.z - gefolgt.z) > 6,
      [dx, dy] = sprung ? [0, 0] : [p.x - gefolgt.x, p.y - gefolgt.y];
    if (dt > 0 && !sprung) tempo += (Math.min(6, Math.hypot(dx, dy) / dt) - tempo) * Math.min(1, dt * 10);
    if (sprung || p.ruht) tempo = 0;
    if (gefolgt?.handelt !== p.handelt) umgesehen = -9;
    gefolgt = p;
    const l = Math.hypot(dx, dy) || 1;
    kern.befehl({ wer: ICH, art: 'tamid', wert: { x: p.x, y: p.y, z: p.z, d, vx: (dx / l) * tempo, vy: (dy / l) * tempo, prop: p.prop } }); // prettier-ignore
    tief += ((TIEF_BEI[p.haltung] ?? 0) - tief) * (sprung ? 1 : 1 - Math.exp(-dt * 2.4));
    hoehe = sprung || Math.abs(p.z - hoehe) > 4 ? p.z : hoehe + (p.z - hoehe) * (1 - Math.exp(-dt * 9));
    // Wohin der Blick gehört
    let [zielD, zielN] = [p.d, p.neige ?? -0.05];
    if (p.schau && (!p.geht || p.blickt)) {
      const [a, b] = [p.schau[0] - p.x, p.schau[1] - p.y];
      zielD = Math.atan2(a, b);
      zielN = Math.atan2(p.schau[2] - (hoehe + AUGE - tief), Math.hypot(a, b));
    } else if (p.geht) zielN = -0.05;
    zielN -= p.hebt ?? 0;
    if (p.haltung === 'Prostrate') zielN = -1.15;
    if (sprung) [d, neige] = [zielD, zielN];
    else if (umgesehen < 0 || (!p.ruht && elapsed - umgesehen > 2.5)) {
      d = winkel(d + winkel(zielD - d) * (1 - Math.exp(-dt * 3.2)));
      neige += (zielN - neige) * (1 - Math.exp(-dt * 2.6));
    }
    neige = Math.max(-NEIGE, Math.min(NEIGE, neige));
  }
  function bild(dt) {
    spiel?.vor?.();
    welt(art, kern.zustand.tore).baue(3); // nebenher, damit der erste Klick auf den Boden nicht stockt
    if (kern.zustand.tore !== mikdash.tore) kern.befehl({ art: 'tore', stand: mikdash.tore });
    if (art.kammern !== mikdash.kammern || art.simcha !== mikdash.simcha) {
      art = bauart();
      kern.baueUm(); // was man eben getippt hat, gilt weiter
    }
    const wende = (gedrueckt.has('drehLinks') ? 1 : 0) - (gedrueckt.has('drehRechts') ? 1 : 0);
    if (wende) drehe(wende * DREHEN * dt, 0);

    let w = wunsch(),
      p = spiel?.folgt?.() ?? null;
    if (p?.ruht && w && spiel.los(p)) p = null;
    if (p) {
      w = null;
      gesendet = '';
      folge(p, dt);
    } else gefolgt = null;
    const eigen = !p && (!!w || gesendet !== '');
    if (eigen) {
      const text = w ? `${w[0].toFixed(3)} ${w[1].toFixed(3)} ${d.toFixed(3)}` : '';
      if (text !== gesendet)
        kern.befehl(w ? { wer: ICH, art: 'gehe', vx: w[0], vy: w[1], d } : { wer: ICH, art: 'halt' });
      gesendet = text;
    }
    for (zeit += dt; zeit >= SCHRITT; zeit -= SCHRITT) {
      const [x, y] = [ich().x, ich().y],
        geschehen = kern.schritt();
      figuren.nach();
      // Versetzt, etwa bis kurz vor die nächste Wache: Der Blick kommt mit.
      if (!p && Math.hypot(ich().x - x, ich().y - y) > 3) {
        figuren.nach();
        d = ich().d;
        neige = 0;
        hoehe = ich().z;
      }
      for (const e of geschehen) {
        if (e.art === 'hinaus' && e.wer === ICH) hinaus();
        if (e.art === 'keinWeg' && e.wer === ICH) versperrt();
        if (e.art === 'beginnt' && e.was === 'stab') klopfe(e.wer);
        if (e.art === 'klang') ton?.einmal(e.klang, { x: e.x, y: e.y, z: e.z });
        ereignis(e);
      }
      if (ton) schritte();
    }
    const f = ich(),
      auftrag = f.auftrag?.art === 'geheZu';
    // Wohin er will: mit Tasten oder Daumen, oder zum angetippten Ziel. Führt ihn der Server, steht hier kein Weg.
    const ziel = auftrag && f.auftrag.weg?.[0],
      l = ziel && Math.hypot(ziel[0] - f.x, ziel[1] - f.y),
      hin = w ?? (l > 0.3 && [((ziel[0] - f.x) * 3) / l, ((ziel[1] - f.y) * 3) / l]);
    if (hin && Math.hypot(f.vx, f.vy) < 0.6 && elapsed - gestossen > 0.5) {
      gestossen = elapsed;
      const an = kern.gelaende.bewege(f, hin[0] * 0.1, hin[1] * 0.1).an;
      if (auftrag && an?.art === 'grenze') halteAn();
      if (an?.art === 'grenze' || (w && an?.was.endsWith('geschlossen')))
        versperrt(an.art === 'grenze' ? an.art : an.was);
    }
    w ??= auftrag ? [f.vx, f.vy] : [0, 0];
    const n = p ? { ...p, vx: tempo, vy: 0 } : zeit > 1e-4 ? voran(kern.gelaende, f, w, zeit) : f;

    const v = Math.hypot(n.vx, n.vy);
    // Wer sein Ziel angetippt hat, schaut dorthin, wohin er geht, bis er sich selbst umsieht.
    if (auftrag && v > 0.5 && elapsed - umgesehen > 1.2) {
      const rest = winkel((f.auftrag.d ?? Math.atan2(n.vx, n.vy)) - d);
      d = winkel(d + rest * Math.min(1, dt * 2.2));
      neige += (-0.04 - neige) * Math.min(1, dt * 1.5);
    }
    if (hinsehen !== null && !auftrag && !eigen && !p) {
      const rest = winkel(hinsehen - d);
      d = winkel(d + rest * Math.min(1, dt * 3));
      neige += (hinNeige - neige) * Math.min(1, dt * 2.6);
      if (Math.abs(rest) < 0.02 && Math.abs(hinNeige - neige) < 0.02) hinsehen = null;
    }
    const was = f.tut?.was;
    if (!p) tief += ((TIEF[was] ?? 0) - tief) * (1 - Math.exp(-dt * 2.4));
    if (SENKT[was]) {
      // Gegen Ende der Handlung richtet sich der Blick wieder auf.
      const bald = f.tut.bis !== null && (f.tut.bis - kern.zustand.nr) * SCHRITT < 1.6;
      neige += ((bald ? 0 : SENKT[was]) - neige) * (1 - Math.exp(-dt * (was === 'schlafen' ? 0.9 : 2.2)));
      if (bald) tief += (0 - tief) * (1 - Math.exp(-dt * 3));
    }
    if (!p) hoehe = Math.abs(n.z - hoehe) > 4 ? n.z : hoehe + (n.z - hoehe) * (1 - Math.exp(-dt * 9));
    gangzeit += v * dt;
    schwung += (Math.min(1, v / GEHEN) - schwung) * Math.min(1, dt * 6);
    const wipp = gang.wippen ? Math.sin(gangzeit * 2.3) * 0.055 * schwung : 0,
      wieg = gang.wippen ? Math.sin(gangzeit * 1.15) * 0.04 * schwung : 0;
    camera.ich = {
      auge: [n.x - Math.cos(d) * wieg, hoehe + AUGE - tief + wipp, n.y + Math.sin(d) * wieg],
      d,
      neige,
      weite: W < H ? 1.25 : 1.02, // hochkant braucht mehr Höhe, damit die Breite nicht zum Schlüsselloch wird
    };
    // Schatten, Ortsnamen und Erklärkarte richten sich nach der gewöhnlichen Kamera: Sie schaut ein Stück voraus.
    camera.target = [n.x + Math.sin(d) * 13, hoehe + 2, n.y + Math.cos(d) * 13];
    camera.distance = 52;
    camera.yaw = Math.atan2(-Math.cos(d), -Math.sin(d));
    camera.pitch = 0.3;
    if (ton) {
      const [x, h, y] = camera.ich.auge;
      ton.hoerer(x, y, h, d);
      torklang?.bild(kern.gelaende.tore, [x, y]);
      for (const [id, g] of Object.entries(kern.zustand.figuren))
        if ([g.prop].flat().includes('fackel')) ton.quelle(id, { art: 'fackel', x: g.x, y: g.y, z: g.z + 3 });
    }
  }
  /** Schritte aller Figuren des Kerns, je Ellen Weg einer */
  function schritte() {
    for (const [id, f] of Object.entries(kern.zustand.figuren)) {
      const v = Math.hypot(f.vx, f.vy);
      if (v < 0.4) continue;
      const weg = (laeufer.get(id) ?? 0) + v * SCHRITT,
        mass = v > 4 ? 2.1 : 1.45;
      laeufer.set(id, weg % mass);
      if (weg >= mass) ton.einmal('schritt', { x: f.x, y: f.y, z: f.z, tempo: v, laut: id === ICH ? 0.6 : 1 });
    }
  }
  function klopfe(wer) {
    const f = kern.zustand.figuren[wer];
    setTimeout(() => ton?.einmal('stab', { x: f.x, y: f.y, z: f.z }), 550); // die Bewegung StaffTap setzt dann auf
  }

  const gang = {
    kern,
    wippen,
    /** Wo man steht: [x, y, Blickrichtung] */
    get ort() {
      const f = ich();
      return [f.x, f.y, d];
    },
    /** Versetzt die eigene Figur, etwa an einen Ort aus dem Menü: [x, y, Blickrichtung, Neigung] */
    stelle([x, y, blick, neigung = 0]) {
      los();
      kern.befehl({ wer: ICH, art: 'fort' });
      kern.befehl({ art: 'dazu', figur: { id: ICH, art: 'spieler', steuert: 'spieler', x, y, d: blick } });
      kern.schritt();
      figuren.nach();
      figuren.nach();
      gesendet = '';
      d = blick;
      neige = neigung;
      hoehe = ich().z;
    },
    geheZu(ziel) {
      halteAn();
      kern.befehl({ wer: ICH, art: 'geheZu', ziel });
      umgesehen = -9;
    },
    los,
    get zustand() {
      return kern.zustand;
    },
    /** Befehl an die Regeln der Wache, des Pilgers, des Kohen oder des Fahrplans */
    wache: (was) => void kern.befehl({ art: 'wache', wer: ICH, was }),
    pilger: (was) => void kern.befehl({ art: 'pilger', wer: ICH, was }),
    kohen: (was) => void kern.befehl({ art: 'kohen', wer: ICH, was }),
    tamid: (wert) => void kern.befehl({ art: 'tamid', wer: ICH, wert }),
    fahrplan: (was, wert) => void kern.befehl({ art: 'fahrplan', wer: ICH, was, wert }),
    mikwe: (was, wert) => void kern.befehl({ art: 'mikwe', wer: ICH, was, wert }),
    /** Wendet den Blick ruhig zu jemandem oder in eine Richtung, bis man selbst schaut */
    blicke(ziel, neigung = 0) {
      const f = ich();
      if (elapsed - umgesehen < 1.5) return;
      hinsehen = typeof ziel === 'number' ? ziel : Math.atan2(ziel.x - f.x, ziel.y - f.y);
      hinNeige = neigung;
    },
    /** Sofort dorthin schauen, etwa nach einem Sprung im Dunkeln */
    richte(blick, neigung = 0) {
      d = blick;
      neige = neigung;
      hinsehen = null;
    },
    gewand(an) {
      const f = ich(),
        [x, y] = [f.x + Math.sin(d + 0.6) * 4.2, f.y + Math.cos(d + 0.6) * 4.2];
      gewand = an ? { x, y, z: kern.gelaende.boden(x, y) } : null;
    },
    ende() {
      for (const id of Object.keys(kern.zustand.figuren)) ton?.quelle(id, null);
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
    ort: () => gang.ort,
    ich,
    stelle: gang.stelle,
    blicke: gang.blicke,
    bild,
    figuren(netz) {
      figuren.zeichne(netz, zeit / SCHRITT, elapsed, ICH);
      spiel?.zeichne?.(netz, camera.ich);
      if (gewand) zeichneGewand(netz, gewand);
      const f = ich();
      leute = [];
      if (!netz.agenten) return;
      netz.agenten = netz.agenten.filter((a) => {
        const weit = Math.hypot(a.x - f.x, a.y - f.y);
        if (weit < 3 && Math.abs(a.z - f.z) < 3 && !a.schlaeft) leute.push([a.x, a.y]);
        return weit > LEIB || Math.abs(a.z - f.z) > 3;
      });
    },
  };
  bild(0);
  return gang;
}
