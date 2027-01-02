// Zeigt eine Rolle, die der Rechenkern führt, im künftigen Haus: die Nachtwache, die Runde des Isch Har HaBajit und den Morgen
// des Kohen mit den Losen. Der Kern (kern/kern.js) rechnet, wo alle stehen; hier werden sie gezeichnet, und das Auge geht mit der
// eigenen Figur. Sie hebt und senkt sich wie in oberflaechen/erleben/gehen.js, damit es sich in beiden Häusern gleich anfühlt.
// Maße: das Blatt des Hauses (jecheskel.js). Blick im Kern: 0 = Süden, π/2 = Osten; in der Szene w = π − d.
import * as THREE from 'three';
import { GEHEN, LAUFEN, SCHRITT, erzeugeKern, winkel } from '../kern/kern.js';
import { arme, zeichneHaende } from '../mikdash/haende.js';
import { folgeTraegern } from '../scene/fackel.js';
import { erzeugeKernfiguren } from '../scene/kernfiguren.js';
import { DREI, Mesh3D } from '../scene/mesh3d.js';
import { gewand as legeGewand, standlampe } from '../scene/nachtdinge.js';
import { Feuer } from '../scene/three/feuer.js';
import { Figuren } from '../scene/three/figuren.js';
import { geladen, uhr } from '../scene/three/materialien.js';
import { Netz } from '../scene/three/umsetzung.js';
import { holzstoss, schattenfleck, spiegel } from './dienstbau.js';
import { AUGE, MAARACHA } from './dienst.js';
import { gebaerde } from './eigenbau.js';
import { GIPFEL } from './hebe.js';
import { ALTAR, HOCH, nachHaus, setzeGruppeDrin } from './jecheskel.js';
import { KAMMERDINGE } from './wachorte.js';

const { PI, sin, cos, abs, min, max, hypot, exp } = Math;
const ICH = 'ich',
  VIELE = 60,
  SICHT = 300, // weiter weg steht niemand im Bild
  ARM = 1.15, // näher geht man an niemanden heran
  LEIB = 0.75, // wer einem näher kommt, wird nicht gezeichnet
  OBEN = HOCH.innen + ALTAR.hoch;
/** So viel tiefer ist das Auge, und so weit senkt sich der Blick dabei */
const TIEF = { sitzen: 1.6, hinsetzen: 1.6, schlafen: 1.8, liegen: 2.75, aufstehen: 0.2, heiligen: 1.2, 'schaufel-nehmen': 0.8, 'asche-heben': 0.35, 'schaufel-zurueck': 0.8 }, // prettier-ignore
  SENKT = { schlafen: -0.7, liegen: 0.4, aufstehen: -0.02, rad: -0.3, heiligen: -1.2, 'schaufel-nehmen': -0.8, raeumen: -0.45, 'asche-heben': -0.55, ablegen: -0.7, 'schaufel-zurueck': -0.8 }; // prettier-ignore
const NUR_AUFTRAG = { figuren: { modelle: new Proxy({}, { get: () => true }), hole() {} } };
const HAUT = '#c99a75';

export async function baueKern({ maler, welt, ursprung, ruhig = false, leinen }) {
  const gruppe = new THREE.Group(),
    drinnen = new THREE.Group(),
    [ox, oh, oy] = ursprung;
  drinnen.position.set(...ursprung);
  gruppe.add(drinnen);
  const figuren = new Figuren(drinnen, leinen),
    netz = new Netz(drinnen),
    fest = new Netz(drinnen),
    feuer = new Feuer(gruppe),
    umwelt = spiegel(maler);
  for (const l of feuer.lichter) gruppe.remove(l);
  const fleck = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ map: schattenfleck(), transparent: true, depthWrite: false }),
    VIELE,
  );
  fleck.frustumCulled = false;
  fleck.count = 0;
  drinnen.add(fleck);

  let R = null, // die Rolle: { regeln, gelaende, raum, zeichne, lampen, zu, kammer }
    kern = null,
    bilder = null, // erzeugeKernfiguren
    jetzt = 0, // Sekunden des Bildes
    rest = 0, // seit dem letzten Rechenschritt
    erstes = [], // was im ersten Schritt geschah, ehe jemand zuhörte
    wunsch = [0, 0, false], // vor, seit, zügig
    gesendet = '',
    umgesehen = -9,
    hinsehen = null,
    hinNeige = 0,
    gesetzt = null, // Blick, wie er zuletzt hier gestellt wurde: { w, neigung }
    tief = 0,
    hoehe = 0,
    gewand = null,
    leute = [],
    gezaehlt = { figuren: 0 },
    neu = true; // die Kamera springt beim nächsten Bild an ihren Platz
  const ich = () => kern.zustand.figuren[ICH];

  /** Der Altar mit seinem Feuer und was in der Kammer der Kohanim nur in der Nacht gebraucht wird */
  function baueFestes() {
    const m = new Mesh3D();
    holzstoss(m, MAARACHA.gross, 4, 0.72);
    holzstoss(m, MAARACHA.klein, 2, 0.72);
    if (R.kammer) {
      const { abgang: A, becken, platte } = KAMMERDINGE,
        h = HOCH.aussen,
        stein = '#cfc4ab';
      // Der Abgang zum Tauchbad: ein Loch im Boden mit niedrigem Rand, Stufen ins Dunkle
      m.box(A.x0, A.y0, h + 0.03, A.x1 - A.x0, A.y1 - A.y0, 0.02, '#0d0c0b', 0);
      for (const [x, y, b, t] of [
        [A.x0 - 0.25, A.y0 - 0.25, A.x1 - A.x0 + 0.25, 0.25],
        [A.x0 - 0.25, A.y1, A.x1 - A.x0 + 0.25, 0.25],
        [A.x0 - 0.25, A.y0, 0.25, A.y1 - A.y0],
      ])
        m.box(x, y, h, b, t, 0.34, stein, 0);
      for (let i = 0; i < 3; i++) m.box(A.x1 - 0.5 * (i + 1), A.y0, h + 0.05 - i * 0.005, 0.44, A.y1 - A.y0, 0.01, ['#8f866f', '#5d5747', '#35312a'][i], 0); // prettier-ignore
      // Das Kohlenbecken, an dem man sich nach dem Tauchbad wärmt (Tamid 1:1)
      m.cylinder(becken[0], becken[1], h, 0.5, 0.5, '#6a4a2c', 14, 0.34);
      m.cylinder(becken[0], becken[1], h + 0.5, 0.62, 0.34, '#8a5a2f', 18, 0.95);
      m.ellipsoid(becken[0], becken[1], h + 0.82, 0.78, 0.78, 0.1, '#7a2c12', 14, 4);
      R.platte = [platte[0], platte[1], h];
    }
    fest.setze(m.finish().vertices.slice(0, m.count * 10));
  }

  // ---------- Schritt für Schritt ----------
  /** Was Daumen und Tasten wollen, als Tempo auf dem Blatt des Hauses; null, wenn niemand etwas drückt */
  function tempo(d) {
    let [vor, seit, zuegig] = wunsch;
    const l = hypot(vor, seit),
      f = ich();
    if (!l) return null;
    if (f.tut) {
      // Wer sitzt oder liegt und losgehen will, steht erst auf
      if (/^(sitzen|liegen)$/.test(f.tut.was)) bau.wache('aufstehen');
      return null;
    }
    if (l > 1) [vor, seit] = [vor / l, seit / l];
    const v = (zuegig ? LAUFEN : GEHEN) * (vor < 0 ? 0.7 : 1);
    let vx = (sin(d) * vor - cos(d) * seit) * v,
      vy = (cos(d) * vor + sin(d) * seit) * v;
    for (const [x, y] of leute) {
      const [nx, ny] = [x - f.x, y - f.y],
        weit = hypot(nx, ny);
      if (weit > ARM || weit < 0.01) continue;
      const hin = (vx * nx + vy * ny) / weit;
      if (hin > 0) [vx, vy] = [vx - (hin * nx) / weit, vy - (hin * ny) / weit];
    }
    return [vx, vy];
  }
  function rechne(dt) {
    if (!kern) return;
    jetzt += dt;
    const d = winkel(PI - (gesetzt?.w ?? 0)),
      w = tempo(d),
      text = w ? `${w[0].toFixed(3)} ${w[1].toFixed(3)} ${d.toFixed(3)}` : '';
    if (text !== gesendet)
      kern.befehl(w ? { wer: ICH, art: 'gehe', vx: w[0], vy: w[1], d } : { wer: ICH, art: 'halt' });
    gesendet = text;
    for (const e of erstes.splice(0)) bau.hoert?.(e);
    for (rest += dt; rest >= SCHRITT; rest -= SCHRITT) {
      const [x, y] = [ich().x, ich().y],
        geschehen = kern.schritt();
      bilder.nach();
      if (hypot(ich().x - x, ich().y - y) > 3) {
        bilder.nach();
        neu = true;
        hinsehen = null;
      }
      for (const e of geschehen) bau.hoert?.(e);
      if (!kern) return; // die Rolle hat eben geendet
    }
    const f = ich();
    leute = Object.values(kern.zustand.figuren).filter((g) => g !== f && !g.verborgen && abs(g.z - f.z) < 3 && hypot(g.x - f.x, g.y - f.y) < 3).map((g) => [g.x, g.y]); // prettier-ignore
  }

  // ---------- Das Auge ----------
  function folge(geher) {
    if (!kern) return;
    const dt = min(0.25, max(0, jetzt - (folge.zuletzt ?? jetzt)));
    folge.zuletzt = jetzt;
    const f = ich(),
      [x, y, z, d] = bilder.lage(ICH, rest / SCHRITT),
      was = f.tut?.was;
    if (neu) {
      neu = false;
      const senkt = was === 'liegen' ? SENKT.liegen : 0;
      Object.assign(geher, { w: PI - d, neigung: senkt });
      [hoehe, tief, umgesehen] = [z, TIEF[was] ?? 0, -9];
    } else if (gesetzt && (abs(geher.w - gesetzt.w) > 1e-6 || abs(geher.neigung - gesetzt.neigung) > 1e-6)) {
      umgesehen = jetzt;
      hinsehen = null;
    }
    let b = PI - geher.w,
      n = geher.neigung;
    const auftrag = f.auftrag?.art === 'geheZu',
      v = hypot(f.vx, f.vy);
    // Wer sein Ziel angetippt hat, schaut dorthin, wohin er geht, bis er sich selbst umsieht
    if (auftrag && v > 0.5 && jetzt - umgesehen > 1.2) {
      b += winkel((f.auftrag.d ?? Math.atan2(f.vx, f.vy)) - b) * min(1, dt * 2.2);
      n += (-0.04 - n) * min(1, dt * 1.5);
    }
    if (hinsehen !== null && !auftrag && !gesendet) {
      const wer = kern.zustand.figuren[hinsehen.id] ?? hinsehen, // geht er noch, folgt ihm der Blick
        dreh = winkel((typeof wer === 'number' ? wer : Math.atan2(wer.x - f.x, wer.y - f.y)) - b);
      b += dreh * min(1, dt * (ruhig ? 9 : 3));
      n += (hinNeige - n) * min(1, dt * 2.6);
      if (abs(dreh) < 0.02 && abs(hinNeige - n) < 0.02 && !(hypot(wer.vx, wer.vy) > 0.2)) hinsehen = null;
    }
    tief += ((TIEF[was] ?? 0) - tief) * (1 - exp(-dt * 2.4));
    if (was in SENKT && jetzt - umgesehen > 1.2) {
      const bald = f.tut.bis !== null && (f.tut.bis - kern.zustand.nr) * SCHRITT < 1.6;
      n += ((bald ? 0 : SENKT[was]) - n) * (1 - exp(-dt * (was === 'schlafen' ? 0.9 : 2.2)));
      if (bald) tief += (0 - tief) * (1 - exp(-dt * 3));
    }
    hoehe = abs(z - hoehe) > 4 ? z : hoehe + (z - hoehe) * (1 - exp(-dt * 9));
    Object.assign(geher, { x: ox + x, y: oy + y, fest: oh + hoehe - tief, w: PI - b, neigung: n });
    gesetzt = { w: geher.w, neigung: geher.neigung };
  }

  // ---------- Die eigenen Hände ----------
  /** griff = wo die Schaufel gefasst wird, wenn man sie trägt: [links, rechts] */
  function haende(m, kamera, griff, halb) {
    const f = ich(),
      { tut } = f,
      t = tut ? (kern.zustand.nr - tut.ab) * SCHRITT + rest : 0,
      dauer = tut?.bis ? (tut.bis - tut.ab) * SCHRITT : 3,
      geht = hypot(f.vx, f.vy) > 0.3,
      lage = { t, tut: true, dauer, zeit: jetzt, geht };
    if (tut?.was === 'heiligen')
      return zeichneHaende(m, { kamera, schritt: { id: 'kijor', dauer }, stand: { x: f.x, y: f.y, z: f.z, d: kamera.d, s: {} }, tut: true, s: t, zeit: jetzt }); // prettier-ignore
    if (tut?.was === 'rad') return gebaerde(m, 'zieht', kamera, lage);
    if (griff) return arme(m, kamera, ...griff, false, { griff: [true, true] });
    if (['schaufel-nehmen', 'gruessen'].includes(tut?.was)) return gebaerde(m, 'reicht', kamera, lage);
    if (tut?.was === 'finger') {
      // Einen Finger oder zwei, nie den Daumen (Joma 2:1): die Faust gehoben, damit man sieht, wie viele es sind
      const P = vorn(kamera),
        an = min(1, t / 0.7),
        y = -1.15 + 0.87 * an * an * (3 - 2 * an);
      arme(m, kamera, null, P(0.34, y, 1.3), false, { griff: [true, true], senkt: 0.16 });
      for (const k of kern.zustand.kohen?.finger[ICH] === 2 ? [0, 1] : [0]) {
        const wurzel = P(0.285 + k * 0.075, y + 0.03, 1.34),
          mitte = P(0.28 + k * 0.085, y + 0.17, 1.37),
          spitze = P(0.28 + k * 0.09, y + (k ? 0.31 : 0.29), 1.36);
        m.beam(wurzel, mitte, 0.033, HAUT, 10);
        m.beam(mitte, spitze, 0.029, HAUT, 10);
        for (const [[x, h, yy], r] of [[mitte, 0.032], [spitze, 0.029]]) m.ellipsoid(x, yy, h, r, r, r, HAUT, 10, 8); // prettier-ignore
      }
      return;
    }
    if ([f.prop].flat().includes('stab') && !['sitzen', 'schlafen'].includes(tut?.was)) {
      const P = vorn(kamera),
        hebt = tut?.was === 'stab' ? 0.35 * sin(min(1, t / 0.55) * PI) : 0,
        schwank = geht ? 0.05 * sin(jetzt * 6.2) : 0,
        q = P(min(0.82, 1.5 * halb - 0.14), -0.72 + hebt + schwank, 1.5); // auch im Hochformat am Rand des Bildes
      m.beam([q[0], q[1] - 2.6, q[2]], [q[0], q[1] + 0.62, q[2]], 0.031, '#7b5734', 10);
      arme(m, kamera, null, q, false, { griff: [true, true] });
    }
  }
  function vorn({ auge, d, neige }) {
    const n = max(-1.05, min(0, neige)) * 0.88,
      f = [sin(d) * cos(n), sin(n), cos(d) * cos(n)],
      r = [-cos(d), 0, sin(d)],
      o = [-sin(d) * sin(n), cos(n), -cos(d) * sin(n)];
    return (rechts, hoch, vor) => auge.map((a, i) => a + r[i] * rechts + o[i] * hoch + f[i] * vor);
  }

  const kegel = new THREE.Frustum(),
    produkt = new THREE.Matrix4(),
    kugel = new THREE.Sphere(),
    platz = new THREE.Matrix4();
  const bau = {
    gruppe,
    /** (ereignis) => void: was im Kern geschehen ist */
    hoert: null,
    /** Das Volk ist in der Nacht nicht da */
    allein: true,
    art: 'kern',
    /** Was die Szene von jedem Dienst wissen will; am Kijor fließt das Wasser, während man sich heiligt */
    dienst: {
      get z() {
        return { phase: kern && ich().tut ? 'tut' : 'da' };
      },
      get schritt() {
        return { id: kern && ich().tut?.was === 'heiligen' ? 'kijor' : 'kern' };
      },
      /** Über Nacht steht der Kijor im Wasser; erst wenn ihn das Rad heraufgezogen hat, fließt es (Joma 37a; Tamid 1:4) */
      get trocken() {
        const w = kern?.zustand.kohen;
        return !!w && w.los === 1 && !(w.gang && (w.gang.nr || w.gang.i));
      },
      geh: rechne,
    },
    /** Worauf man tippen und gehen kann; ohne Angabe der ganze Berg (hebe.js) */
    get raum() {
      return R?.raum ?? null;
    },
    /**
     * @param o.regeln aus erzeugeWache() oder erzeugeKohen(): { figuren, regel, befehle, gelaende? }
     * @param o.gelaende aus wachorte.js: { gelaende, wege, frei }
     * @param o.eigen man geht nur in diesem Gelände: Kammer und innerer Hof
     * @param o.zeichne (netz, blick) => Griffe der Schaufel oder nichts
     * @param o.lampen [[x, y, z], …], die seit dem Vorabend brennen
     * @param o.zu (zustand | null) => boolean: Die inneren Tore sind geschlossen
     */
    beginne({
      regeln,
      gelaende,
      eigen = false,
      startwert,
      zeichne = null,
      lampen = [],
      zu = () => true,
      kammer = false,
    }) {
      const g = regeln.gelaende?.(gelaende.gelaende) ?? gelaende.gelaende;
      R = {
        zeichne,
        lampen,
        zu,
        kammer,
        raum: eigen && {
          stand: (x, y) => GIPFEL + gelaende.gelaende.boden(...nachHaus(x, y)),
          frei: (x, y, vx = x, vy = y) => gelaende.frei(...nachHaus(x, y), ...nachHaus(vx, vy)),
          get dach() {
            return !!kern && ich().y < -56;
          },
        },
      };
      setzeGruppeDrin(zu(null));
      kern = erzeugeKern({ gelaende: g, wege: gelaende.wege, startwert, figuren: regeln.figuren, regeln: [regeln.regel], befehle: regeln.befehle }); // prettier-ignore
      bilder = erzeugeKernfiguren(kern);
      erstes = kern.schritt();
      bilder.nach();
      bilder.nach();
      [rest, gesendet, gewand, neu, gesetzt, leute, wunsch, hinsehen] = [0, '', null, true, null, [], [0, 0, false], null]; // prettier-ignore
      baueFestes();
      const f = ich();
      return { x: ox + f.x, y: oy + f.y, w: PI - f.d, fest: oh + f.z };
    },
    ende() {
      kern = bilder = R = bau.hoert = null;
      setzeGruppeDrin(false);
    },

    // ----- Was die Rolle braucht, wie erzeugeGang() in oberflaechen/erleben/gehen.js -----
    get zustand() {
      return kern.zustand;
    },
    wache: (was) => void kern.befehl({ art: 'wache', wer: ICH, was }),
    kohen: (was) => void kern.befehl({ art: 'kohen', wer: ICH, was }),
    geheZu(ziel) {
      kern.befehl({ wer: ICH, art: 'halt' });
      kern.befehl({ wer: ICH, art: 'geheZu', ziel });
      umgesehen = -9;
    },
    /** Daumen und Tasten: −1 … 1 nach vorn und zur Seite */
    steuere(vor, seit, zuegig = false) {
      wunsch = [vor, seit, zuegig];
    },
    /** Wendet den Blick ruhig zu jemandem oder in eine Richtung, bis man selbst schaut; zu dem, der am Boden sitzt, hinab */
    blicke(ziel, neigung = /^(sitzen|schlafen)$/.test(ziel.tut?.was) ? -0.5 : 0) {
      if (jetzt - umgesehen < 1.5) return;
      hinsehen = typeof ziel === 'number' ? ziel : { id: ziel.id, x: ziel.x, y: ziel.y };
      hinNeige = neigung;
    },
    gewand(an) {
      const f = ich(),
        d = winkel(PI - (gesetzt?.w ?? 0)),
        [x, y] = [f.x + sin(d + 0.6) * 4.2, f.y + cos(d + 0.6) * 4.2];
      gewand = an ? { x, y, z: kern.gelaende.boden(x, y) } : null;
    },

    get an() {
      return gruppe.visible;
    },
    set an(ja) {
      gruppe.visible = !!ja;
      if (!ja) bau.ende();
      setzeGruppeDrin(ja && kern ? R.zu(kern.zustand) : false);
      welt.environment = ja ? umwelt.texture : null;
      welt.environmentIntensity = 0.55;
    },
    nachgeladen: () => !!kern, // hier geschieht immer etwas
    gezaehlt: () => gezaehlt,
    folge,
    zeichne({ geher, kamera, hoehe: pixelhoch, nacht }) {
      uhr.value = jetzt;
      if (!kern) return;
      setzeGruppeDrin(R.zu(kern.zustand));
      const m = new Mesh3D(),
        u = rest / SCHRITT,
        alt = DREI.renderer,
        f = ich(),
        { x: ax, y: ah, z: ay } = kamera.position,
        blick = { auge: [ax - ox, ah - oh, ay - oy], d: winkel(PI - geher.w), neige: geher.neigung };
      DREI.renderer = NUR_AUFTRAG;
      try {
        bilder.zeichne(m, u, jetzt, ICH);
      } finally {
        DREI.renderer = alt;
      }
      // Beim Räumen und Heben geht die Schaufel vor und zurück
      const zug = ['raeumen', 'asche-heben'].includes(f.tut?.was) ? 0.28 * (1 + sin(jetzt * 1.9)) : 0,
        [vx, vy] = [sin(blick.d) * zug, cos(blick.d) * zug],
        griff = R.zeichne?.(m, { ...blick, auge: [blick.auge[0] + vx, blick.auge[1], blick.auge[2] + vy], weite: (kamera.fov * PI) / 180, bild: [kamera.aspect, 1] }); // prettier-ignore
      haende(m, blick, griff, Math.tan((kamera.fov * PI) / 360) * kamera.aspect);
      if (gewand) legeGewand(m, gewand);
      R.lampen.forEach(([x, y, z], i) => {
        if (hypot(x - f.x, y - f.y) < SICHT) standlampe(m, 9100 + i, x, y, z);
      });
      if (R.platte) {
        // Die Marmorplatte, eine Elle im Geviert, mit ihrem Ring; darunter hängen die Schlüssel (Middot 1:9)
        const [x, y, h] = R.platte,
          auf = kern.zustand.figuren.memune?.tut?.was === 'schluessel' ? 1 : 0;
        if (auf) m.box(x - 0.5, y - 0.5, h + 0.02, 1, 1, 0.01, '#14110e', 0);
        m.box(x - 0.5 + auf * 1.1, y - 0.5, h + 0.03, 1, 1, 0.06, '#dfe3e2');
        m.cylinder(x + auf * 1.1, y, h + 0.09, 0.14, 0.04, '#8a6a3a', 14, 0.14);
        const { abgang: A, becken } = KAMMERDINGE;
        // »Die Lichter brennen auf beiden Seiten« (Tamid 1:1)
        for (const [i, yy] of [A.y0 - 0.55, A.y1 + 0.6].entries()) {
          m.cylinder(A.x1 + 0.2, yy, h, 0.16, 0.5, '#a5673f', 10, 0.2);
          m.fuege('flammen', { id: 9300 + i, x: A.x1 + 0.2, y: yy, z: h + 0.55, breite: 0.3, hoehe: 0.5, licht: 0.9 });
        }
        m.fuege('flammen', { id: 9302, x: becken[0], y: becken[1], z: h + 0.86, breite: 1.1, hoehe: 1, licht: 1.3 });
      }
      netz.setze(m.finish().vertices.slice(0, m.count * 10));

      const liste = (m.agenten ?? [])
        .filter(
          (a) => hypot(a.x - f.x, a.y - f.y) < SICHT && (hypot(a.x - f.x, a.y - f.y) > LEIB || abs(a.z - f.z) > 3),
        )
        .slice(0, VIELE);
      kamera.updateMatrixWorld();
      kegel.setFromProjectionMatrix(produkt.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
      const pixel = (kamera.projectionMatrix.elements[5] * pixelhoch) / 2;
      figuren.setze(
        liste,
        jetzt,
        {
          sichtbar: (x, h, y, r) => (kugel.center.set(x + ox, h + oh, y + oy), (kugel.radius = r), kegel.intersectsSphere(kugel)), // prettier-ignore
          groesse: (x, h, y, hoch) => (hoch * pixel) / max(0.1, hypot(x + ox - ax, h + oh - ah, y + oy - ay)),
          wirft: () => false,
        },
        { nah: 190, ab: 60, genau: 8 },
      );
      let n = 0;
      for (const a of liste) {
        if (!figuren.modelle[a.modell]) continue; // wird noch geladen
        const r = (a.gleich ? 1 : 0.72) * a.k;
        fleck.setMatrixAt(n++, platz.makeScale(r, 1, r).setPosition(a.x, a.z + 0.04, a.y));
      }
      fleck.count = n;
      fleck.instanceMatrix.needsUpdate = true;
      drinnen.traverse((o) => o.isMesh && (o.castShadow = false));
      gezaehlt = { figuren: liste.length, modelle: Object.keys(figuren.modelle).length, ecken: m.count };

      const F = (x, y, h, breite, hoch) => ({ x, y, z: OBEN + h, breite, hoehe: hoch }),
        nah = hypot(f.x, f.y) < 1200;
      const flammen = folgeTraegern(
        (m.flammen ?? []).filter((q) => hypot(q.x - f.x, q.y - f.y) < SICHT),
        liste,
      );
      if (nah) flammen.push(F(7.5, -2, 2.4, 6.4, 6.4), F(5.2, -3.9, 2.2, 3.8, 4.6), F(10, 0.5, 2.1, 3.8, 4), F(-7.7, 9.7, 1.2, 2.3, 2.5)); // prettier-ignore
      // Eine Fackel gleich neben dem Auge soll nicht das halbe Bild überstrahlen
      const sanft = (q) => {
          const k = min(1, max(0.35, (hypot(q.x - f.x, q.y - f.y) - 0.6) / 3.4));
          return { ...q, breite: q.breite * k, hoehe: q.hoehe * k, licht: (q.licht ?? 1) * k };
        },
        inWelt = (q) => ({ ...q, x: ox + q.x, y: oy + q.y, z: oh + q.z });
      feuer.setze(flammen.map((q) => inWelt(nah && q.z > OBEN ? q : sanft(q))), nah ? [inWelt(F(7.5, -2, 5.4, 16, 90))] : [], nacht ? 1 : 0, [ax, ay, ah], jetzt); // prettier-ignore
    },
    entferne() {
      bau.ende();
      bau.an = false;
      welt.remove(gruppe);
      gruppe.traverse((o) => o.isMesh && o.geometry.dispose());
      fleck.dispose();
      fleck.material.map.dispose();
      fleck.material.dispose();
      umwelt.dispose();
    },
  };
  figuren.sofort = ruhig;
  await Promise.all([figuren.lade(), geladen()]);
  welt.add(gruppe);
  return bau;
}
