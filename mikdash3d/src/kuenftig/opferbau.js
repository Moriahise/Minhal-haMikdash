// Zeichnet die Opfer und Feste im künftigen Haus (opfer.js). Jedes Bild rechnet der Tageslauf des Zweiten Tempels neu, für genau die
// Sekunde, in der man steht; hier rückt alles an seinen Ort nach Jecheskel. So bleibt jeder Handgriff derselbe.
// Die Schnittstelle ist dieselbe wie in dienstbau.js und brotebau.js.
import * as THREE from 'three';
import { folgeTraegern } from '../scene/fackel.js';
import { human3 } from '../scene/figuren3d.js';
import { tier3 } from '../scene/agenten.js';
import { DREI, Mesh3D } from '../scene/mesh3d.js';
import { Baeume } from '../scene/three/baeume.js';
import { Feuer } from '../scene/three/feuer.js';
import { Figuren } from '../scene/three/figuren.js';
import { geladen, uhr } from '../scene/three/materialien.js';
import { Netz } from '../scene/three/umsetzung.js';
import { baueFeld } from '../mikdash/feld.js';
import { zeigeGeraete } from '../mikdash/geraete.js';
import { zeichneHaende } from '../mikdash/haende.js';
import { erzeugeOpfergang } from '../mikdash/opfergang.js';
import { HOEHE, LEITER, LEUCHTER, SCHALEN, leiterwinkel, standhoehe } from '../mikdash/masse.js';
import { F as FARBE, GOLDM, HOLZ, MARMOR, SILBER } from '../mikdash/stoffe.js';
import { AUGE as PLATZ } from '../mikdash/szene.js';
import { baueTageslauf } from '../mikdash/tageslauf.js';
import { WACHT } from '../mikdash/wacht.js';
import { addDays, tagesplan } from '../simulation/kalender.js';
import { holzstoss, schattenfleck, spiegel } from './dienstbau.js';
import { AUGE, MAARACHA, TIEF, erzeugeDienst } from './dienst.js';
import { grundBei } from './eigen.js';
import { eigenesBild, gebaerde, helfer } from './eigenbau.js';
import { platzBei } from './fahrplan.js';
import { SZENE } from './fahrplanszenen.js';
import { ALTAR, HOCH, INNEN, setzeGruppeDrin, setzeVonHand, versperrt } from './jecheskel.js';
import { WEIT, aufJesod, blickpunkt, drehung, hub, imStrahl, opferdienst, ortFuer, rueck, rueckwaerts, stelle, ortJetzt } from './opfer.js'; // prettier-ignore

const { PI, sin, cos, atan2, min, max, hypot, abs } = Math,
  { innen: hi, ulam: hu } = HOCH,
  oben = hi + ALTAR.hoch,
  TAG = 86400,
  LAGE = 0.72, // so hoch ist eine Lage Holz: Was im Feuer liegt, liegt im Tageslauf auf vier solchen
  VIELE = 260;
/** Im Tageslauf gibt es die Figuren nur als Aufträge: Gezeichnet werden sie hier, an ihrem neuen Ort */
export const NUR_AUFTRAG = { figuren: { modelle: new Proxy({}, { get: () => true }), hole() {} } };
export const TIERE = {
  cattle: ['rind', '#9a7650'],
  goat: ['ziege', '#7d6a52'],
  ram: ['widder', '#e6dcc6'],
  sheep: ['schaf', '#efe6d2'],
  bikkurim: ['rind_bikkurim', '#8d6a48'],
};
/** Bei diesen Schritten des Pessach steht die Gruppe im Hof, und seine Tore sind geschlossen */
const TOREZU = { 'pessach-reihe': (nr) => nr >= 1 && nr <= 7, 'pessach-jisrael': (nr) => nr >= 1 && nr <= 4 };
export const INSTRUMENTE = ['kinor', 'kinor', 'nevel', 'kinor', 'kinor', 'nevel', 'kinor', 'kinor', 'kinor', 'nevel', 'kinor', 'kinor']; // prettier-ignore

export async function baueOpfer({ maler, welt, ursprung, ruhig = false }, art) {
  const gruppe = new THREE.Group(),
    drinnen = new THREE.Group(),
    [ox, oh, oy] = ursprung;
  drinnen.position.set(...ursprung);
  gruppe.add(drinnen);
  const figuren = new Figuren(drinnen),
    netz = new Netz(drinnen),
    daneben = new THREE.Group(), // was beim Fahrplan nur in diesem Haus dazukommt
    dazunetz = new Netz(daneben),
    festes = new THREE.Group(), // bleibt am Haus, auch wenn man weit draußen ist
    fest = new Netz(festes),
    acker = new THREE.Group(), // das Feld des Omer
    erde = new Netz(acker),
    baeume = new Baeume(acker),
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
  drinnen.add(fleck, festes, daneben);

  let O, // der Dienst aus opfer.js
    d, // sein Stand
    ruht = 0, // so lange wartet man schon; das Volk geht weiter
    letzte = null,
    folge = null, // wo der Dienende beim letzten Bild stand
    opfergang = null, // zeichnet beim Fahrplan das eigene Opfer; merkt sich das Tier am Strick
    wer = null, // man selbst: { x, y, fest, w, neigung }
    dunkel = false, // Nacht im letzten Bild
    platz = 0, // an welchem Platz des Punktes man steht
    basis = [0, 0, 0]; // Nullpunkt der Zeichnung auf dem Blatt des Hauses: Weit draußen wären die Zahlen sonst zu grob

  // ---------- Was feststeht ----------
  /** Der Altar mit seinem Feuer, die Tische westlich der Rampe, der Ulam und im äußeren Hof die Leuchter */
  function baueFestes() {
    const m = new Mesh3D();
    altardinge(m);
    if (O.id === 'beit-haschoewa') for (const p of LEUCHTER) leuchter(m, p, O.schritte[0].ort);
    fest.setze(m.finish().vertices.slice(0, m.count * 10));
    acker.visible = O.id === 'omer-schnitt';
    if (acker.visible) {
      const f = new Mesh3D();
      baueFeld(f);
      erde.setze(rueckeDinge({ m: f, ort: O.schritte[0].ort, ich: [591, 210] }, grundpunkt(O.schritte[0].ort)));
      drinnen.add(acker);
    } else drinnen.remove(acker);
  }

  // ---------- Ein Augenblick des Tages ----------
  /** Der Nullpunkt der Zeichnung für einen Ort */
  const grundpunkt = (ort) => (ort.flur ? [ort.d[0] + 591, ort.d[1] + 210, rueck(ort, 591, 210, 0)[2]] : ort.fern ? ort.d : [0, 0, 0]); // prettier-ignore
  function stelleAuf(ort) {
    basis = grundpunkt(ort);
    drinnen.position.set(ox + basis[0], oh + basis[2], oy + basis[1]);
    festes.position.set(-basis[0], -basis[2], -basis[1]);
  }
  /** Die Sekunde des Tages, in der man steht, und ob alle auf einen warten */
  function augenblick() {
    const { z, schritt: s } = d;
    if (z.phase === 'da') return [s.zeit.halt, true];
    return z.s < s.dauer ? [s.zeit.halt + z.s, false] : [s.zeit.ende - 0.02, true];
  }
  /** Ein Augenblick des Tages in den Maßen der Mischna, in das Netz m; t = Sekunde des Tages */
  function zeichneTag(m, s, t, bild, steht, { id, liste, dazu }) {
    const steh = (id, x, y, { role = 'priest', z = standhoehe(x, y), k = 1.13, bewegt = false, ...rest } = {}) =>
      human3(m, { id, role, barfuss: true, ...rest }, x, y, z, { moving: bewegt, working: !!rest.clip && rest.clip !== 'Idle' }, k, t + bild, rest.clip === 'Sit'); // prettier-ignore
    const tier = (was, id, x, y, dreh, geht = false, z = standhoehe(x, y), { k = 1, ...lage } = {}) => {
      const [modell, gewand] = TIERE[was];
      tier3(m, modell, x, y, z, k, { gewand, id: 200 + id, dreh, clip: geht ? 'Walk' : 'Idle', ...lage });
    };
    const alt = DREI.renderer;
    Object.assign(PLATZ, { id, stand: null, steht, versatz: bild });
    DREI.renderer = NUR_AUFTRAG;
    try {
      if (liste)
        baueTageslauf(
          { m, steh, tier, instrumente: INSTRUMENTE, chalil: false, kammern: 'mischna', feier: false },
          { iso: s.wann?.iso ?? O.iso, h: t / 3600, speed: TAG },
          liste,
        );
      dazu?.();
      return PLATZ.stand;
    } finally {
      DREI.renderer = alt;
      Object.assign(PLATZ, { id: null, stand: null, steht: false, versatz: 0 });
    }
  }
  /** Der Fahrplan: das eigene Opfer aus mikdash/opfergang.js, wo man gerade steht, und im inneren Hof auch der Dienst der anderen */
  function rechnePlan(s, gang) {
    const { ort } = s,
      t = gang || d.z.phase === 'da' ? -1 : max(0, d.z.s),
      m = new Mesh3D(),
      da = wer?.fest != null,
      p = da ? [wer.x - ox, wer.y - oy, wer.fest - oh] : s.plaetze[platz][1],
      [w, neigung] = da ? [wer.w, wer.neigung] : s.plaetze[platz].slice(2),
      [x, y, z] = rueckwaerts(ort, ...p),
      ich = { x, y, z: z + (s.neigt && t >= 0 ? beuge(t, s.dauer) * (AUGE - 0.7) : 0), d: PI - w },
      { opfer, art, frau } = O.plan,
      [dx, dy, dz] = ort.d,
      tage = (feste[s.wann.iso] ??= [s.wann.iso, addDays(s.wann.iso, 1)].map((iso) => tagesplan(iso).fest.code));
    const opfert = WACHT.opfert;
    WACHT.opfert = true;
    try {
      zeichneTag(m, s, s.zeit.halt + max(0, t), max(0, ruht - max(0, t)), false, {
        id: null,
        liste: s.mitTag ? s.liste : null,
        dazu: () =>
          opfergang(m, {
            zustand: { fahrplan: { opfer, art, frau, nr: s.punkt, phase: gang ? 'geht' : 'da' }, figuren: { ich } },
            punkte: O.punkte,
            s: t,
            zeit: ruht,
            kamera: { auge: [x, z + AUGE, y], d: PI - w, neige: neigung },
            boden: (a, b) => (s.hof ? z : grundBei(a + dx, b + dy) - dz),
            nacht: dunkel,
            mazza: tage[0].includes('pesach'),
            sukka: tage.some((c) => c.includes('sukkot')),
          }),
      });
    } finally {
      WACHT.opfert = opfert;
    }
    let mehr = null;
    if (s.dazu) {
      const { um = [0, 0, 0], boden = 0, zeige, szene } = s.dazu,
        B = helfer(new Mesh3D(), ruht, um, boden);
      (zeige ?? SZENE[szene])(B, t, { ich: [p[0] - um[0], p[1] - um[1], PI - w] });
      mehr = { m: B.m, um };
    }
    return { m, mehr, ort, stand: ich, steht: d.z.phase !== 'tut' };
  }
  const feste = {};
  /** Wie tief man sich gebeugt hat, 0 … 1: hinab, liegen, wieder auf */
  const beuge = (t, dauer) => {
    const u = max(0, min(1, t / 1.6, (dauer - t) / 1.6));
    return u * u * (3 - 2 * u);
  };
  function rechne(gang) {
    const s = d.schritt;
    if (s.plan) return rechnePlan(s, gang);
    if (s.eigen) {
      const { z } = d,
        t = gang || z.phase === 'da' ? -1 : min(z.s, s.dauer);
      return { ...eigenesBild(s, t, ruht), ort: s.ort, steht: z.phase !== 'tut' };
    }
    const [t, steht] = gang ? [s.zeit.halt, true] : augenblick(),
      m = new Mesh3D(),
      bild = steht ? ruht : 0;
    let stand = zeichneTag(m, s, t, bild, steht, {
      id: s.roh.wer,
      liste: O.liste,
      dazu: () => zeigeGeraete(m, { zeit: t + bild, ich: { ...PLATZ.stand, modell: 'kohen' } }),
    });
    stand ??= letzte?.stand;
    // Wer beim eigenen Opfer zusieht, bleibt an seinem Platz
    if (s.roh.tag && s.roh.platz) stand = { ...stand, geht: false };
    return { m, stand, ort: ortJetzt(s, t - s.zeit.halt, stand), steht };
  }

  // ---------- Rücken ----------
  const vonHier = (L, x, y) => hypot(x - L.ich[0], y - L.ich[1]);
  /** Figuren an ihrem neuen Ort; wer dort keinen Platz hat, fehlt */
  function rueckeFiguren(L) {
    const aus = [],
      dort = rueck(L.ort, ...L.ich, 0);
    for (const a of L.m.agenten ?? []) {
      const o = ortFuer(L.ort, L.ich, a.x, a.y, a.z);
      if (!o) continue;
      const [x, y, z] = stelle(o, a.x, a.y, a.z),
        eng = L.ort.fern || o === L.ort ? null : versperrt(x, y, 0.2);
      if (hypot(x - dort[0], y - dort[1]) > WEIT || (eng && eng !== 'dienst' && eng !== 'altar')) continue;
      // Wer genau da steht, wo man selbst steht, fehlt
      if (!a.gleich && hypot(a.x - L.ich[0], a.y - L.ich[1]) < 0.95) continue;
      aus.push({ ...a, x: x - basis[0], y: y - basis[1], z: z - basis[2], dreh: (a.dreh ?? 0) + drehung(o) });
    }
    return aus;
  }
  /** Dreiecke an ihrem neuen Ort. Ein Ding bleibt beisammen, weil nahe Dreiecke denselben Ort haben. */
  function rueckeDinge(L, [bx, by, bh] = basis) {
    const v = L.m.finish().vertices,
      n = L.m.count * 10,
      aus = new Float32Array(n);
    let k = 0;
    for (let i = 0; i + 29 < n; i += 30) {
      const x = (v[i] + v[i + 10] + v[i + 20]) / 3,
        h = (v[i + 1] + v[i + 11] + v[i + 21]) / 3,
        y = (v[i + 2] + v[i + 12] + v[i + 22]) / 3;
      const o = ortFuer(L.ort, L.ich, x, y, h);
      if (!o) continue;
      const w = drehung(o),
        liegt = o.fern ? null : aufJesod(x, y, h),
        strahl = o.strahl && imStrahl(L.ich, x, y, h) !== null ? o.strahl : null,
        [c, s] = [cos(w), sin(w)];
      for (let j = i; j < i + 30; j += 10) {
        const p = rueck(o, v[j], v[j + 2], v[j + 1]);
        aus[k] = p[0] - bx;
        aus[k + 1] = (liegt === null ? p[2] + hub(o, v[j], v[j + 2], v[j + 1]) : liegt + v[j + 1] - h) - bh;
        aus[k + 2] = p[1] - by;
        if (strahl) {
          const t = imStrahl(L.ich, v[j], v[j + 2], v[j + 1]) ?? 0;
          aus[k + 1] = strahl[0] + (strahl[1] - strahl[0]) * t - bh;
          aus[k + 2] += 0.3 * t;
          aus[k] -= 0.1;
        }
        aus[k + 3] = v[j + 3] * c + v[j + 5] * s;
        aus[k + 4] = v[j + 4];
        aus[k + 5] = v[j + 5] * c - v[j + 3] * s;
        for (let q = 6; q < 10; q++) aus[k + q] = v[j + q];
        k += 10;
      }
    }
    return aus.slice(0, k);
  }

  /** Was ein Punkt des Fahrplans nur in diesem Haus zeigt; seine Maße sind schon die des Blattes */
  function stelleDaneben(mehr) {
    daneben.visible = !!mehr;
    if (!mehr) return [];
    const [x, y, z] = mehr.um.map((v, i) => v - basis[i]);
    daneben.position.set(x, z, y);
    dazunetz.setze(mehr.m.finish().vertices.slice(0, mehr.m.count * 10));
    return (mehr.m.agenten ?? []).map((a) => ({ ...a, x: a.x + x, y: a.y + y, z: a.z + z }));
  }

  // ---------- Man selbst ----------
  /** Wo man im Tageslauf steht und wohin man sieht; wie in oberflaechen/erleben/tamid.js */
  function ich(L) {
    const { roh, platz } = d.schritt,
      { ort } = L,
      { stand } = L,
      tut = d.z.phase !== 'da';
    if ((ort.zug || d.schritt.eigen || d.schritt.plan) && stand) return { x: stand.x, y: stand.y, z: stand.z };
    if (!stand || !tut || !stand.geht) {
      // Am Platz steht man so nah, wie es die Handlung braucht
      if (!stand || roh.platz || ort.platz || roh.nah || !tut) return { x: platz[0], y: platz[1], z: platz[2] };
    }
    return { x: stand.x, y: stand.y, z: stand.z };
  }
  function haende(L, geher, gang, zeit) {
    const { z, schritt: s } = d,
      tut = !gang && (z.phase === 'tut' || (z.phase === 'getan' && z.s < s.dauer + 0.6));
    if (!L.stand || (gang && gang.s / (gang.lang || 1) < 0.5)) return;
    const p = [geher.x - ox, geher.y - oy, geher.fest - oh],
      [x, y, h] = rueckwaerts(L.ort, ...p);
    if (s.roh.geste) {
      const kamera = { auge: [x, h + AUGE, y], d: PI - geher.w - drehung(L.ort), neige: geher.neigung };
      return gebaerde(L.m, s.roh.geste, kamera, { t: z.s, tut: !gang && z.phase === 'tut', dauer: s.dauer, zeit, geht: !!gang || L.stand.geht, ziel: s.roh.schau, halfter: L.stand.halfter }); // prettier-ignore
    }
    if (s.eigen || s.plan) return; // beim Fahrplan zeichnet opfergang.js die Hände mit
    zeichneHaende(L.m, {
      kamera: { auge: [x, h + AUGE, y], d: PI - geher.w - drehung(L.ort), neige: geher.neigung },
      schritt: s.roh,
      stand: { ...L.stand, x, y, z: h, geht: !!gang || (L.stand.geht && !L.steht) },
      tut,
      s: tut ? z.s : -1,
      zeit,
    });
  }

  const kegel = new THREE.Frustum(),
    produkt = new THREE.Matrix4(),
    kugel = new THREE.Sphere(),
    lage = new THREE.Matrix4();
  let letzterOrt = null,
    gezaehlt = { figuren: 0 },
    gezeigt = 0,
    zuletzt = 0;
  /** Der nächste Platz desselben Punktes, etwa von der einen Ecke zur anderen; beim Niederwerfen sinkt der Blick zum Boden */
  function folgePlan(geher, gleich) {
    const { z, schritt: s } = d,
      n = z.phase === 'da' ? 0 : platzBei(s, z.s);
    if (n !== platz) {
      platz = n;
      const setze = () => {
        const [, [x, y, h], w, neigung] = s.plaetze[n];
        Object.assign(geher, { x: ox + x, y: oy + y, fest: oh + h, w, neigung });
      };
      if (gleich || !bau.blende) setze();
      else bau.blende(setze);
    }
    if (!s.neigt) return;
    const u = z.phase === 'da' ? 0 : beuge(z.s, s.dauer),
      [, , h] = s.plaetze[platz][1];
    geher.fest = oh + h - u * (AUGE - 0.7);
    if (u > 0 && u < 1) geher.neigung = s.neigung + (-0.75 - s.neigung) * u;
  }
  const bau = {
    gruppe,
    /** (tu) => void: kurz dunkel, dazwischen geschieht tu; gesetzt von der Ansicht */
    blende: null,
    get art() {
      return art;
    },
    get dienst() {
      return d;
    },
    /** Einen anderen Dienst aufschlagen: »opfer-<Kennung>«, an einem bestimmten Tag »opfer-<Kennung>@<Tag>« */
    waehle(name) {
      if (O && art === name) return;
      art = name;
      const [id, tag] = name.slice(6).split('@');
      O = opferdienst(id, tag);
      d = erzeugeDienst(O.schritte);
      letzte = folge = letzterOrt = null;
      platz = 0;
      opfergang = O.plan ? erzeugeOpfergang() : null;
      if (gruppe.visible) setzeVonHand(id === 'torhueter' ? 'innen-ost' : null);
      baueFestes();
    },
    get an() {
      return gruppe.visible;
    },
    set an(ja) {
      gruppe.visible = !!ja;
      setzeVonHand(ja && O?.id === 'torhueter' ? 'innen-ost' : null);
      if (!ja) setzeGruppeDrin(false);
      welt.environment = ja ? umwelt.texture : null;
      welt.environmentIntensity = 0.55;
    },
    gezaehlt: () => gezaehlt,
    /** Seit dem letzten Bild kam eine Figur an: Dann muss man neu zeichnen, auch wenn sonst alles ruht */
    nachgeladen: () => gezeigt !== Object.keys(figuren.modelle).length,
    gezeigt: () => gezeigt,
    tu() {
      d.tu();
      folge = null;
      if (ruhig && d.z.phase === 'tut') Object.assign(d.z, { phase: 'getan', s: d.schritt.dauer + 2 });
    },
    /** Wer bei einer Handlung geht, geht mit: stellt geher dorthin, wo der Dienende im Tageslauf ist; gleich = ohne Übergang */
    folge(geher, gang, gleich = ruhig) {
      const { z, schritt: s } = d;
      wer = geher;
      if (gang || geher.fest == null) return;
      if (s.plan) return folgePlan(geher, gleich);
      if (z.phase !== 'tut') return;
      const L = (letzte = { ...rechne(false), fuer: z.s }),
        p = ich(L),
        [x, y, h] = s.eigen ? rueck(L.ort, p.x, p.y, p.z) : stelle(L.ort, p.x, p.y, p.z),
        { roh } = s,
        geht = L.stand?.geht,
        dann = L.ort.dann ?? roh.dann,
        blickt = dann && z.s > dann.ab ? dann.schau : (L.ort.blick ?? roh.blick ?? roh.schau),
        // Im Gehen sieht man, wohin man geht, sonst auf das, was man tut
        ziel = blickt && (!geht || roh.blickt || L.ort.dann) ? blickpunkt(L.ort, ...blickt) : null,
        w = ziel
          ? atan2(ziel[0] - x, y - ziel[1])
          : !geht && L.ort.w != null
            ? L.ort.w
            : PI - (L.stand?.d ?? 0) - drehung(L.ort),
        neigung = roh.neige ?? (ziel ? max(-TIEF, min(0.6, atan2(ziel[2] - h - AUGE, hypot(ziel[0] - x, ziel[1] - y)))) : -0.06); // prettier-ignore
      folge ??= { w: geher.w, neigung: geher.neigung };
      // Nur die Änderung der Richtung kommt dazu: Wer sich selbst umsieht, behält seinen Blick
      const k = gleich ? 1 : 0.12,
        dw = atan2(sin(w - folge.w), cos(w - folge.w)) * k,
        dn = (neigung - folge.neigung) * k;
      folge.w += dw;
      folge.neigung += dn;
      geher.w += dw;
      geher.neigung += dn;
      const weit = hypot(ox + x - geher.x, oy + y - geher.y),
        nach = geht || weit < 0.02 ? 1 : 0.15;
      geher.x += (ox + x - geher.x) * nach;
      geher.y += (oy + y - geher.y) * nach;
      geher.fest += (oh + h - geher.fest) * nach;
    },
    zeichne({ zeit, geher, gang, kamera, hoehe, nacht }) {
      uhr.value = zeit;
      [wer, dunkel] = [geher, !!nacht];
      ruht += max(0, min(0.25, zeit - zuletzt));
      zuletzt = zeit;
      const s = d.schritt,
        L = letzte?.fuer === d.z.s && d.z.phase === 'tut' && !gang ? letzte : rechne(gang);
      letzte = L;
      setzeGruppeDrin((O.toreZu ?? TOREZU[O.id])?.(s.nr));
      if (L.ort !== letzterOrt) stelleAuf((letzterOrt = L.ort));
      const p = ich(L);
      L.ich = [p.x, p.y];
      if (geher.fest != null) haende(L, geher, gang, zeit);
      netz.setze(rueckeDinge(L));
      const liste = [...rueckeFiguren(L), ...stelleDaneben(L.mehr)].slice(0, VIELE);

      kamera.updateMatrixWorld();
      kegel.setFromProjectionMatrix(produkt.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
      const auge = kamera.position,
        pixel = (kamera.projectionMatrix.elements[5] * hoehe) / 2;
      const [px, ph, py] = drinnen.position.toArray(),
        sicht = {
          sichtbar: (x, h, y, r) => (kugel.center.set(x + px, h + ph, y + py), (kugel.radius = r), kegel.intersectsSphere(kugel)), // prettier-ignore
          groesse: (x, h, y, hoch) =>
            (hoch * pixel) / max(0.1, hypot(x + px - auge.x, h + ph - auge.y, y + py - auge.z)),
          wirft: () => false,
        };
      if (acker.visible) {
        const halme = (L.m.baeume ?? []).map((b) => {
          const [x, y, h] = rueck(L.ort, b.x, b.y, b.z);
          return { ...b, x: x - basis[0], y: y - basis[1], z: h - basis[2] };
        });
        baeume.setze(halme, { ...sicht, schluessel: [auge.x, auge.y, auge.z, geher.w, geher.neigung].map((v) => v.toFixed(2)).join() }, 60); // prettier-ignore
      }
      gezeigt = Object.keys(figuren.modelle).length;
      figuren.setze(liste, zeit, {
        ...sicht,
      }, { nah: 190, ab: 60, genau: 8 }); // prettier-ignore
      let n = 0;
      for (const a of liste) {
        if (a.clip === 'Hang' || a.roll) continue;
        if (!figuren.modelle[a.modell]) continue; // wird noch geladen
        const r = (a.gleich ? 1 : 0.72) * a.k;
        fleck.setMatrixAt(n++, lage.makeScale(r, 1, r).setPosition(a.x, a.z + 0.04, a.y));
      }
      fleck.count = n;
      fleck.instanceMatrix.needsUpdate = true;
      drinnen.traverse((o) => o.isMesh && (o.castShadow = false));
      gezaehlt = { figuren: liste.length, modelle: Object.keys(figuren.modelle).length, ecken: L.m.count };

      // ---------- Feuer, Lampen, Rauch ----------
      const F = (x, y, h, breite, hoch) => ({ x: ox + x, y: oy + y, z: oh + oben + h, breite, hoehe: hoch });
      const flammen = [F(7.5, -2, 2.4, 6.4, 6.4), F(5.2, -3.9, 2.2, 3.8, 4.6), F(10, 0.5, 2.1, 3.8, 4), F(-7.7, 9.7, 1.2, 2.3, 2.5)], // prettier-ignore
        rauch = [F(7.5, -2, 5.4, 16, 90)],
        dazu = (von, nach) => {
          for (const f of von ?? []) {
            const o = ortFuer(L.ort, L.ich, f.x, f.y, f.z);
            if (!o) continue;
            const [x, y, h] = rueck(o, f.x, f.y, f.z);
            const neu = { ...f, x: ox + x, y: oy + y, z: oh + h };
            // Auf der Leiter steht man dicht an den Schalen: In voller Größe sähe man nichts als Flamme
            if (s.id === 'leuchter-licht') {
              const k = hypot(neu.x - auge.x, neu.y - auge.z) < 3 ? 0.6 : 1;
              Object.assign(neu, { breite: 0.9 * k, hoehe: 1.6 * k, licht: f.y > 60 && f.licht ? 3 : 0 });
            }
            nach.push(neu);
          }
        };
      // Eine getragene Flamme sitzt auf der gezeichneten Fackel: Figuren drehen sich weich
      const getragen = (L.m.flammen ?? []).some((f) => f.getragen) ? liste : [];
      dazu(L.m.flammen, flammen);
      for (const f of flammen) if (f.getragen) Object.assign(f, { x: f.x - px, y: f.y - py, z: f.z - ph });
      folgeTraegern(flammen, getragen);
      for (const f of flammen) if (f.getragen) Object.assign(f, { x: f.x + px, y: f.y + py, z: f.z + ph });
      dazu(L.m.rauch, rauch);
      if (L.mehr) {
        const [ux, uy, uh] = L.mehr.um,
          von = (q) => ({ ...q, x: ox + ux + q.x, y: oy + uy + q.y, z: oh + uh + q.z });
        flammen.push(...(L.mehr.m.flammen ?? []).map(von));
        rauch.push(...(L.mehr.m.rauch ?? []).map(von));
      }
      if (s.ort.hier[2].startsWith('Jecheskel 41:2')) {
        const M = INNEN.menora;
        for (const l of brennen(s.id, d.z)) flammen.push({ x: ox + M.x, y: oy + M.y + l * 0.42, z: oh + hu + M.hoch - 0.02, breite: 0.16, hoehe: 0.4 }); // prettier-ignore
      }
      feuer.setze(flammen, rauch, nacht ? 1 : 0, [auge.x, auge.z, auge.y], zeit);
    },
    entferne() {
      bau.an = false;
      welt.remove(gruppe);
      gruppe.traverse((o) => o.isMesh && o.geometry.dispose());
      fleck.dispose();
      fleck.material.map.dispose();
      fleck.material.dispose();
      umwelt.dispose();
    },
  };
  bau.waehle(art);
  figuren.sofort = ruhig;
  await Promise.all([figuren.lade(), geladen()]);
  welt.add(gruppe);
  return bau;
}
/** Welche Lampen der Menora brennen, −3 … 3: am Abend werden es alle, am Tag die westliche (Tamid 3:9; 6:1) */
function brennen(id, { phase, s }) {
  const alle = [-3, -2, -1, 0, 1, 2, 3];
  if (id === 'lampen-abend')
    return phase === 'da' ? [] : alle.slice(0, phase === 'getan' ? 7 : min(7, Math.ceil(s / 2.8)));
  return id === 'hinausgehen-abend' ? alle : [0];
}
/** Der Altar mit seinem Feuerholz, die Tische westlich der Rampe und im Ulam, die Schalen für Wasser und Wein */
export function altardinge(m) {
  holzstoss(m, MAARACHA.gross, 4, LAGE);
  holzstoss(m, MAARACHA.klein, 2, LAGE);
  tisch(m, -13.5, 31.5, hi, 4, 2, 2, FARBE.marmor, MARMOR);
  tisch(m, -13.5, 36.5, hi, 4, 2, 2, FARBE.silber, SILBER);
  tisch(m, -61, -5, hu, 3, 1.6, 2, FARBE.marmor, MARMOR);
  tisch(m, -61, 8, hu, 3, 1.6, 2, FARBE.gold, GOLDM);
  // Zwei silberne Schalen am südwestlichen Horn, westlich das Wasser, östlich der Wein (Sukka 4:9)
  for (const { x, y } of [SCHALEN.wasser, SCHALEN.wein]) {
    const [a, b, h] = [x - 149, y - 76.5, oben];
    m.cylinder(a, b, h, 0.16, 0.12, FARBE.silber, 14, 0.12, SILBER);
    m.cylinder(a, b, h + 0.12, 0.14, 0.24, FARBE.silber, 18, 0.31, SILBER);
    m.ellipsoid(a, b, h + 0.345, 0.25, 0.25, 0.012, '#6f7478', 14, 3);
    m.box(a - 0.05, b + 0.26, h + 0.1, 0.1, 0.12, 0.07, FARBE.silber, SILBER);
  }
}
export function tisch(m, x, y, z, w, t, h, farbe, stoff) {
  m.box(x, y, z + h - 0.3, w, t, 0.3, farbe, stoff);
  for (const a of [0.15, w - 0.45]) for (const b of [0.15, t - 0.45]) m.box(x + a, y + b, z, 0.3, 0.3, h - 0.3, farbe, stoff); // prettier-ignore
}
/** Ein goldener Leuchter, fünfzig Ellen hoch, mit vier Schalen und vier Leitern (Sukka 5:2); gebaut wie in mikdash/bau.js */
function leuchter(m, [lx, ly], ort) {
  const [x, y, z] = rueck(ort, lx, ly, HOEHE.nashim),
    gold = FARBE.gold;
  m.cylinder(x, y, z, 1.4, 1, gold, 14, 0.7, GOLDM);
  m.cylinder(x, y, z, 0.45, 50, gold, 12, 0.32, GOLDM);
  for (let i = 0; i < 4; i++) {
    const a = leiterwinkel(i),
      [c, s] = [cos(a), sin(a)];
    m.beam([x, z + 47, y], [x + c * 3.2, z + 49.5, y + s * 3.2], 0.2, gold, 7, GOLDM);
    m.cylinder(x + c * 3.2, y + s * 3.2, z + 49.4, 0.5, 1, gold, 14, 1.2, GOLDM);
    m.cylinder(x + c * 3.2, y + s * 3.2, z + 50.4, 1.06, 0.01, '#4a3510', 14, 1.06);
    const P = (q, u) => {
      const r = LEITER.unten - (LEITER.unten - LEITER.oben) * u;
      return [x + c * r - s * q, z + LEITER.hoch * u, y + s * r + c * q];
    };
    for (const q of [-0.5, 0.5]) m.beam(P(q, 0), P(q, 1), 0.09, FARBE.zeder, 5, HOLZ);
    for (let k = 0; k < LEITER.sprossen; k++) m.beam(P(-0.5, (k + 0.5) / LEITER.sprossen), P(0.5, (k + 0.5) / LEITER.sprossen), 0.06, FARBE.zeder, 5, HOLZ); // prettier-ignore
  }
}
