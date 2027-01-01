// Zeichnet den Dienst im künftigen Haus: Kohanim, Leviim, Israel und das Lamm, die eigenen Hände, Blut, Glieder, Feuer und
// Lampen. Wann und wo etwas geschieht, steht in dienst.js. Gezeichnet wird mit denselben Dateien wie im Zweiten Tempel.
//
// Diese Figuren bewegen sich, der Schatten der Stadt wird aber nur neu gerechnet, wenn man weitergeht. Darum werfen sie
// keinen, sondern haben einen weichen Fleck unter den Füßen.
import * as THREE from 'three';
import { Mesh3D } from '../scene/mesh3d.js';
import { Feuer } from '../scene/three/feuer.js';
import { Figuren } from '../scene/three/figuren.js';
import { geladen, uhr } from '../scene/three/materialien.js';
import { Netz } from '../scene/three/umsetzung.js';
import {
  GLIEDER,
  amHaken,
  amRing,
  fell,
  glied,
  guss,
  liegend,
  rampenglieder,
  rest,
  restguss,
  rumpf,
  schnittblut,
  wurfspur,
  wurfstrahl,
} from '../mikdash/blutdienst.js';
import { weinguss } from '../mikdash/blutlehre.js';
import { FORMEN } from '../mikdash/geraete.js';
import { arme, glutschicht, zeichneHaende } from '../mikdash/haende.js';
import { HOLZ, LEUCHT, STOFF } from '../mikdash/stoffe.js';
import { ALTAR, HOCH, INNEN, KIJOR, TISCHE } from './jecheskel.js';
import { AUGE, MAARACHA, SCHRITTE, ZONE, besetzung, erzeugeDienst, gelegt, hoeheBei, lampen, nummer } from './dienst.js'; // prettier-ignore

const { PI, sin, cos, max, min, hypot } = Math,
  { innen: hi, ulam: hu } = HOCH,
  oben = hi + ALTAR.hoch,
  klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  HAKENORT = { x: 137, y: 10, z: 19.7 }; // in den Maßen der Mischna, siehe ZONE.haken
/** Handgriffe, die es nur hier gibt */
const EIGEN = { kleider, abspuelen };

/** Die gefalteten Gewänder aus dem Fach nehmen: weißes Leinen (44:17) */
function buendel(m, x, y, h) {
  for (const [i, [b, t]] of [[0.62, 0.44], [0.58, 0.42], [0.5, 0.38]].entries()) m.box(x - t / 2, y - b / 2, h + i * 0.13, t, b, 0.11, '#f4f0e6', STOFF); // prettier-ignore
  m.box(x - 0.13, y - 0.34, h + 0.39, 0.26, 0.68, 0.06, '#e9e2d0', STOFF);
}
function kleider(m, { kamera: { auge, d }, tut, s, phase }) {
  const fach = [-98.9, -93, HOCH.aussen + 2.42];
  if (phase === 'getan') return;
  const nah = tut ? weich((s - 1.4) / 2) : 0,
    weg = tut ? weich((s - 4.4) / 1.2) : 0,
    vorn = [auge[0] + sin(d) * 1.35, auge[2] + cos(d) * 1.35, auge[1] - 1.05 - weg * 1.2],
    p = fach.map((v, i) => v + (vorn[i] - v) * nah);
  buendel(m, ...p);
  if (!tut) return;
  const greift = weich(s / 1.3) * (1 - weg),
    hand = (k) => {
      const ziel = [p[0] + 0.25, p[2] + 0.1, p[1] + k * 0.36],
        ruhe = [auge[0] - 0.6, auge[1] - 1.5, auge[2] + k * 0.4];
      return ruhe.map((v, i) => v + (ziel[i] - v) * greift);
    };
  arme(m, { auge, d }, hand(1), hand(-1), false, { griff: [true, true] });
}
/** In der Kammer am Tor spült man das Ganzopfer ab (40:38): eintauchen, schwenken, heben, dreimal (Tamid 4:2) */
function abspuelen(m, { kamera: { auge, d }, ziel, tut, s, zeit, geht }) {
  const takt = tut ? (s / 3) % 1 : 0,
    tief = tut ? weich(takt / 0.25) * (1 - weich((takt - 0.7) / 0.25)) : 0,
    halt = [auge[0] + sin(d) * 1.35, auge[2] + cos(d) * 1.35, auge[1] - 0.75 + (geht ? 0.03 * sin(zeit * 6) : 0)],
    unten = [ziel[0], ziel[1] + 0.25, ziel[2] + 0.2],
    p = halt.map((v, i) => v + (unten[i] - v) * tief);
  p[0] += tief * 0.16 * sin(s * 7);
  glied(m, 'basach', p[0], p[1], p[2] - 0.1, 0.9, false);
  if (tief > 0.6) for (let i = 0; i < 3; i++) m.cylinder(p[0], p[1], ziel[2] - 0.1 + i * 0.004, 0.45 + 0.22 * ((s * 1.3 + i / 3) % 1), 0.003, ['#9fc0c6', '#86adb5', '#a9cbd1'][i], 22); // prettier-ignore
  arme(m, { auge, d }, [p[0] - 0.32, p[2] + 0.05, p[1] + 0.06], [p[0] + 0.32, p[2] + 0.05, p[1] + 0.06], false, { griff: [true, true] }); // prettier-ignore
}

/** Nach außen weicher Fleck unter den Füßen */
export function schattenfleck() {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = c.height = 64;
  const v = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  for (const [u, a] of [[0, 0.5], [0.35, 0.34], [0.7, 0.1], [1, 0]]) v.addColorStop(u, `rgba(26,20,12,${a})`); // prettier-ignore
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
/** Ein kleiner Himmel, der sich in Gold, Bronze und Silber spiegelt */
export function spiegel(maler) {
  const g = new THREE.SphereGeometry(50, 24, 12),
    n = g.attributes.position.count,
    f = new Float32Array(n * 3),
    c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const h = g.attributes.position.getY(i) / 50;
    c.set(h < -0.05 ? '#a8946f' : '#e9ecec');
    if (h > 0.1) c.lerp(new THREE.Color('#7fa6cf'), min(1, h * 1.3));
    c.toArray(f, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(f, 3));
  const stoff = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }),
    raum = new THREE.Scene(),
    form = new THREE.PMREMGenerator(maler);
  raum.add(new THREE.Mesh(g, stoff));
  const bild = form.fromScene(raum, 0.03);
  for (const w of [g, stoff, form]) w.dispose();
  return bild;
}
/** Holz der beiden Maarachot, kreuzweise, mit Raum dazwischen für das kleine Holz (Tamid 2:4) */
export function holzstoss(m, [x0, y0, x1, y1], lagen, dick = 0.42) {
  const [b, t] = [x1 - x0, y1 - y0],
    je = max(3, Math.round(b / 1.5));
  for (let l = 0; l < lagen; l++)
    for (let i = 0; i < je; i++) {
      const u = (i + 0.5) / je,
        h = oben + dick / 2 + l * dick,
        [a, e] = l % 2 ? [[x0 + 0.2, y0 + u * t], [x1 - 0.2, y0 + u * t]] : [[x0 + u * b, y0 + 0.2], [x0 + u * b, y1 - 0.2]]; // prettier-ignore
      m.beam([a[0], h, a[1]], [e[0], h, e[1]], dick * 0.48, ['#5a3f2a', '#4a3324', '#3b2a20'][(i + l) % 3], 7, HOLZ);
    }
  for (let i = 0; i < 40; i++) {
    const [u, v] = [(i * 0.7549) % 1, (i * 0.5698) % 1];
    m.ellipsoid(x0 + u * b, y0 + v * t, oben + 0.16, 0.3, 0.26, 0.12, ['#d9501c', '#f08a2c', '#4a3a34'][i % 3], 7, 4, i % 3 < 2 ? LEUCHT : 0); // prettier-ignore
  }
}

/**
 * @param o.maler WebGLRenderer; o.welt Szene der Stadt; o.ursprung [x, Höhe, y] der Mitte des Altars
 * @param o.ruhig ohne Bewegung: eine Handlung ist sofort getan
 */
export async function baueDienst({ maler, welt, ursprung, ruhig = false }) {
  const gruppe = new THREE.Group(),
    drinnen = new THREE.Group(),
    [ox, oh, oy] = ursprung;
  drinnen.position.set(...ursprung);
  gruppe.add(drinnen);
  const d = erzeugeDienst(),
    figuren = new Figuren(drinnen),
    netz = new Netz(drinnen),
    fest = new Netz(drinnen),
    feuer = new Feuer(gruppe),
    umwelt = spiegel(maler);
  // Am Tag braucht das Feuer keine eigenen Lampen; jede mehr kostete in der ganzen Stadt Rechenzeit
  for (const l of feuer.lichter) gruppe.remove(l);
  const ring = amRing([137.5, 37.5]);
  ring.liegend = liegend;

  const fleck = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ map: schattenfleck(), transparent: true, depthWrite: false }),
    90,
  );
  fleck.frustumCulled = false;
  fleck.count = 0;
  drinnen.add(fleck);

  /** Mehrere Zeichnungen, jede in den Maßen ihrer Zone, zu einem Netz */
  function sammle() {
    const teile = [];
    return {
      in(zone, male) {
        const m = new Mesh3D(),
          [dx, dy, dz] = ZONE[zone];
        male(m);
        const v = m.finish().vertices.slice(0, m.count * 10);
        for (let i = 0; i < v.length; i += 10) ((v[i] += dx), (v[i + 1] += dz), (v[i + 2] += dy));
        teile.push(v);
      },
      fertig() {
        const aus = new Float32Array(teile.reduce((s, v) => s + v.length, 0));
        let o = 0;
        for (const v of teile) (aus.set(v, o), (o += v.length));
        return aus;
      },
    };
  }
  {
    const S = sammle();
    S.in('kijor', (m) => {
      holzstoss(m, MAARACHA.gross, 4);
      holzstoss(m, MAARACHA.klein, 2);
      // Zwölf Hähne (Joma 3:10)
      for (let i = 0; i < 12; i++) {
        const a = ((i + 0.5) * PI) / 6,
          [sx, sy] = [sin(a), cos(a)];
        m.beam([KIJOR[0] + sx * 1.5, hi + 2.3, KIJOR[1] + sy * 1.5], [KIJOR[0] + sx * 2, hi + 2.16, KIJOR[1] + sy * 2], 0.07, '#b98a4a', 8); // prettier-ignore
      }
    });
    fest.setze(S.fertig());
  }

  // ---------- Was geschehen ist, bleibt zu sehen ----------
  function spuren(S) {
    const { z } = d,
      t = (id) => d.seit(id),
      alt = (s) => (s >= 1000 ? 0.4 : s / 90);
    // Wasser aus zwei Hähnen des Kijor (Joma 3:10)
    if (t('kijor') >= 0 && z.nr === nummer('kijor') && z.phase === 'tut')
      S.in('kijor', (m) => {
        for (const k of [-0.52, 0.52]) guss(m, [KIJOR[0] + k, KIJOR[1] + 1.95, hi + 2.12], [KIJOR[0] + k * 0.6, KIJOR[1] + 2.45, hi + 0.15], '#a9cfe0', 0.035, 8); // prettier-ignore
      });
    // Teni und Kus bleiben stehen, bis man sie vor dem Ketoret holt (Tamid 3:9; 6:1)
    if (z.nr >= nummer('teni') && z.nr < nummer('glut')) {
      const stell = (form, x, y, h) => {
        const [dx, dy, dz] = [x, y, h];
        ZONE.hier = [dx, dy, dz];
        S.in('hier', FORMEN[form]);
      };
      if (z.nr > nummer('teni') || z.phase === 'getan') {
        const { steht: [x, y], w } = SCHRITTE[nummer('teni')]; // prettier-ignore
        stell('teni', x + sin(w) * 1.05, y - cos(w) * 1.05, hu + 0.05);
      }
      if (z.nr > nummer('fuenf-lampen') || (z.nr === nummer('fuenf-lampen') && z.phase === 'getan')) stell('kus', -98.5, 4.55, hu + 0.6); // prettier-ignore
    }
    const schnitt = t('schechita') - 2;
    if (schnitt > 0 && z.nr < nummer('segen'))
      S.in('schechita', (m) => schnittblut(m, ring.hals, schnitt / 6, t('schechita') < 1000 || (z.nr === nummer('kabala') && t('kabala') < 1.6))); // prettier-ignore
    for (const [i, e] of ['nordost', 'suedwest'].entries()) {
      const s = t(e),
        sx = i ? -1 : 1;
      if (s > 1.7) S.in('boden', (m) => wurfspur(m, { x: 149 + sx * 15, y: 76.5 - sx * 15, sx, sy: -sx }, (s - 1.7) / 1.6, alt(s), 5 + i)); // prettier-ignore
      if (s > 1.3 && s < 2)
        S.in('boden', (m) => {
          const [x, y] = SCHRITTE[nummer(e)].steht,
            w = SCHRITTE[nummer(e)].w;
          wurfstrahl(m, e, [x + 149 + sin(w) * 1.6, y + 76.5 - cos(w) * 1.6, 16 + 3.1], (s - 1.4) / 0.45);
        });
    }
    const tr = t('rest');
    if (tr > 1.9) S.in('rest', (m) => (rest(m, (tr - 1.9) / 2.2, alt(tr)), tr < 4.2 && restguss(m)));
    // Am Haken (Tamid 4:2); was abgetrennt ist, liegt auf den Tischen (40:43)
    const th = t('hafschata'),
      tn = t('nituach');
    if (th > 10 && tn < 1000) S.in('haken', (m) => (rumpf(m, HAKENORT, tn > 8), fell(m, HAKENORT)));
    if (z.nr === nummer('abspuelen') || (tn > 8 && tn < 1000))
      S.in('kijor', (m) => TISCHE.filter(([x, y]) => y > -50 && x < 0).forEach(([x, y], i) => [0, 1].forEach((k) => glied(m, GLIEDER[1 + i * 2 + k], x, y - 0.5 + k, hi + 1.92, 1)))); // prettier-ignore
    // Auf der Rampe, gesalzen (Tamid 4:3)
    const liegen = GLIEDER.map((_, i) => i).filter((i) => i < gelegt(d) && !(i === 0 && z.nr >= nummer('feuer')));
    if (liegen.length && z.nr < nummer('wein'))
      S.in('rampe', (m) => rampenglieder(m, liegen, (x, y) => hoeheBei(x - 149, y - 76.5) - ZONE.rampe[2]));
    const tf = t('feuer');
    if (tf > 2.9) S.in('feuer', (m) => glied(m, 'glied_kopf', 156, 75, 24.83 + 1.9, 1.05, false));
    if (z.nr >= nummer('wein')) S.in('feuer', (m) => GLIEDER.slice(1, 6).forEach((g, i) => glied(m, g, 155.4 + (i % 3) * 1.7, 72.6 + (i % 2) * 2.2, 24.83 + 1.85, 1.05, false))); // prettier-ignore
    const we = t('wein') / 15;
    if (we > 0.33 && we < 0.82) S.in('wein', (m) => weinguss(m, hi + ALTAR.jesod - ZONE.wein[2]));
    // Glut und Ketoret auf dem goldenen Altar
    if (z.nr > nummer('glut') && !(z.nr === nummer('ketoret') && z.phase !== 'getan'))
      S.in('rauchaltar', (m) => glutschicht(m, SCHRITTE[nummer('ketoret')].schau, 1, 1));
  }

  // ---------- Die eigenen Hände ----------
  function haende(S, geher, gang, zeit) {
    const a = d.schritt,
      { z } = d,
      geht = !!gang,
      unterwegs = geht ? gang.s / (gang.lang || 1) : 1,
      tut = !geht && (z.phase === 'tut' || (z.phase === 'getan' && a.dauer > 0 && z.s < a.dauer + 1.4)),
      fertig = !geht && z.phase === 'getan' && !tut;
    if (a.leine && geht) {
      // Das Lamm am Strick
      return S.in('kijor', (m) => zeichneHaende(m, { kamera: kameraIn('kijor', geher), schritt: { id: 'lamm', dauer: 1 }, stand: { ...fuss('kijor', geher), s: {}, geht: true }, tut: true, s: 0, zeit })); // prettier-ignore
    }
    if (unterwegs < a.ab) return;
    if (EIGEN[a.id]) {
      if (fertig && a.id === 'abspuelen') return;
      return S.in('kijor', (m) => EIGEN[a.id](m, { kamera: kameraIn('kijor', geher), ziel: a.ziel, tut, s: max(0, z.s), zeit, geht, phase: z.phase })); // prettier-ignore
    }
    if (!a.dauer) return;
    const schritt = fertig ? { id: 'trage', dauer: 1, geraet: a.danachGeraet, schau: a.schau } : a,
      prop = fertig || (a.id === 'kabala' && tut && z.s > 1.6) ? a.danach : a.haelt;
    if (fertig && !prop) return;
    S.in(a.zone, (m) =>
      zeichneHaende(m, {
        kamera: kameraIn(a.zone, geher),
        schritt,
        stand: { ...fuss(a.zone, geher), s: { clip: tut ? a.clip : undefined }, prop: prop ?? undefined, geht, dauer: a.dauer, vor: z.s }, // prettier-ignore
        tut,
        s: tut ? z.s : -1,
        zeit,
      }),
    );
  }
  const fuss = (zone, g) => ({
    x: g.x - ox - ZONE[zone][0],
    y: g.y - oy - ZONE[zone][1],
    z: g.fest - oh - ZONE[zone][2],
  });
  function kameraIn(zone, g) {
    const f = fuss(zone, g);
    return { auge: [f.x, f.z + AUGE, f.y], d: PI - g.w, neige: g.neigung };
  }

  const kegel = new THREE.Frustum(),
    produkt = new THREE.Matrix4(),
    kugel = new THREE.Sphere(),
    lage = new THREE.Matrix4();
  let gezaehlt = { figuren: 0 },
    gezeigt = 0;
  const bau = {
    art: 'tamid',
    gruppe,
    dienst: d,
    get an() {
      return gruppe.visible;
    },
    set an(ja) {
      gruppe.visible = !!ja;
      welt.environment = ja ? umwelt.texture : null;
      welt.environmentIntensity = 0.55;
    },
    /** Zahl der Figuren im letzten Bild, für die Prüfung */
    gezaehlt: () => gezaehlt,
    /** Seit dem letzten Bild kam eine Figur an: Dann muss man neu zeichnen, auch wenn sonst alles ruht */
    nachgeladen: () => gezeigt !== Object.keys(figuren.modelle).length,
    gezeigt: () => gezeigt,
    tu() {
      d.tu();
      if (ruhig && d.z.phase === 'tut') Object.assign(d.z, { phase: 'getan', s: d.schritt.dauer + 2 });
    },
    /** @param o.gang { s, lang } auf dem Weg zum Schritt, sonst null; o.hoehe Bildhöhe in Pixeln */
    zeichne({ zeit, geher, gang, kamera, hoehe, nacht }) {
      uhr.value = zeit;
      const S = sammle();
      spuren(S);
      if (geher.fest != null) haende(S, geher, gang, zeit);
      netz.setze(S.fertig());

      // ---------- Figuren ----------
      const liste = besetzung(d, { geht: gang, ich: [geher.x - ox, geher.y - oy, geher.w], ring }),
        t = d.seit('hafschata');
      if (d.z.nr >= nummer('zwei-lampen') && t < 10) {
        const h = amHaken(HAKENORT),
          [dx, dy, dz] = ZONE.haken;
        liste.push({ modell: 'schaf', id: 9001, gleich: true, props: [], gewand: '#efe6d2', ...h, x: h.x + dx, y: h.y + dy, z: h.z + dz, roll: 0 }); // prettier-ignore
      }
      kamera.updateMatrixWorld();
      kegel.setFromProjectionMatrix(produkt.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
      const auge = kamera.position,
        pixel = (kamera.projectionMatrix.elements[5] * hoehe) / 2;
      gezeigt = Object.keys(figuren.modelle).length;
      figuren.setze(liste, zeit, {
        sichtbar: (x, h, y, r) => (kugel.center.set(x + ox, h + oh, y + oy), (kugel.radius = r), kegel.intersectsSphere(kugel)), // prettier-ignore
        groesse: (x, h, y, hoch) => (hoch * pixel) / max(0.1, hypot(x + ox - auge.x, h + oh - auge.y, y + oy - auge.z)),
        wirft: () => false,
      }, { nah: 190, ab: 60, genau: 8 }); // prettier-ignore
      let n = 0;
      for (const a of liste) {
        if (a.clip === 'Hang' || n >= 90) continue;
        const r = (a.modell === 'schaf' ? 1 : 0.72) * a.k;
        fleck.setMatrixAt(n++, lage.makeScale(r, 1, r).setPosition(a.x, max(a.z, hoeheBei(a.x, a.y) ?? a.z) * (a.roll ? 0 : 1) + (a.roll ? hi : 0) + 0.04, a.y)); // prettier-ignore
      }
      fleck.count = n;
      fleck.instanceMatrix.needsUpdate = true;
      drinnen.traverse((o) => o.isMesh && (o.castShadow = false));
      gezaehlt = { figuren: liste.length, modelle: Object.keys(figuren.modelle).length };

      // ---------- Feuer, Lampen, Rauch ----------
      const gross = d.seit('holz') > 4 ? 1 : 0.72,
        [fx, fy, fh] = [ox - 150, oy - 76.5, oh + oben],
        F = (x, y, h, breite, hoch) => ({ x: fx + x, y: fy + y, z: fh + h, breite, hoehe: hoch });
      const flammen = [
        F(157.5, 74.5, 1.7, 6.4 * gross, 6.4 * gross),
        F(155.2, 72.6, 1.5, 3.8 * gross, 4.6 * gross),
        F(160, 77, 1.4, 3.8 * gross, 4 * gross),
        F(142.3, 86.2, 0.9, 2.3, 2.5),
      ];
      const M = INNEN.menora;
      for (const l of lampen(d)) flammen.push({ x: ox + M.x, y: oy + M.y + l * 0.42, z: oh + hu + M.hoch - 0.02, breite: 0.16, hoehe: 0.4 }); // prettier-ignore
      const rauch = [F(157.5, 74.5, 5.4, 16, 90)],
        tk = d.seit('ketoret'),
        A = INNEN.rauchaltar;
      if (tk > 8) rauch.push({ x: ox + A.x, y: oy + A.y, z: oh + hu + A.hoch, breite: 2.6, hoehe: 16 * weich((tk - 8) / 14) + 1 }); // prettier-ignore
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
  figuren.sofort = ruhig;
  await Promise.all([figuren.lade(), geladen()]);
  welt.add(gruppe);
  return bau;
}
