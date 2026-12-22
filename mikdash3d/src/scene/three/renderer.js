// Three.js-Darstellung. Übernimmt dieselben Mesh3D-Szenen wie der eigene Renderer aus 13.1,
// ergänzt um PBR-Materialien, Himmel, Schatten, instanzierte Figuren, Bäume und Feuer.
import * as THREE from 'three';
import { ANSICHT, DREI, largeLandScene3, orbit3, scene3d, initWebGL3 } from '../mesh3d.js';
import { DPR, H, W } from '../../ui/karte.js';
import { elapsed, plan, sim } from '../../simulation/engine.js';
import { dateOf } from '../../simulation/kalender.js';
import { $, sunlight } from '../../simulation/tagesablauf.js';
import { roomView } from '../../ui/raumpanel.js';
import { country } from '../../data/orte.js';
import { Himmel, mondrichtung, sonnenrichtung } from './himmel.js';
import { MAT, geladen, material, uhr } from './materialien.js';
import { Netz } from './umsetzung.js';
import { Baeume } from './baeume.js';
import { Figuren } from './figuren.js';
import { Feuer } from './feuer.js';

const STUFEN = {
  hoch: { pixel: 2, schatten: 4096, fern: 70 },
  mittel: { pixel: 1.5, schatten: 2048, fern: 38 },
  schnell: { pixel: 1, schatten: 1024, fern: 16 },
};
const SPEICHER = 'minhal_3d_grafik';

class Renderer {
  constructor(flaeche) {
    const r = (this.r = new THREE.WebGLRenderer({
      canvas: flaeche,
      antialias: true,
      powerPreference: 'high-performance',
    }));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.92;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.szene = new THREE.Scene();
    this.szene.fog = new THREE.Fog('#fff', 100, 1000);
    this.kamera = new THREE.PerspectiveCamera();
    this.kamera.matrixAutoUpdate = false;
    this.himmel = new Himmel(r, this.szene);
    this.cache = [];
    this.fest = null;
    this.bewegt = new Netz(this.gruppe());
    this.bewegt.dynamisch = true;
    // Umland bis zum Horizont, damit das Modell nicht im Leeren schwebt
    const scheibe = new THREE.CircleGeometry(4200, 64).rotateX(-Math.PI / 2),
      p = scheibe.attributes.position,
      farben = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      farben.set([0.47, 0.4, 0.27], i * 3);
      scheibe.attributes.uv.setXY(i, p.getX(i) / 40, p.getZ(i) / 40);
    }
    scheibe.setAttribute('color', new THREE.BufferAttribute(farben, 3));
    this.umland = new THREE.Mesh(scheibe, material(MAT.GELAENDE));
    this.umland.receiveShadow = false;
    this.szene.add(this.umland);
    const g = this.gruppe();
    this.baeume = new Baeume(g);
    this.feuer = new Feuer(g);
    this.figuren = new Figuren(g);
    this.wahl = localStorage.getItem(SPEICHER) || 'auto';
    this.stufe = this.wahl === 'auto' ? (matchMedia('(pointer: coarse)').matches ? 'mittel' : 'hoch') : this.wahl;
    this.messung = { n: 0, t: 0, letzte: 0 };
  }
  gruppe() {
    const g = new THREE.Group();
    this.szene.add(g);
    return g;
  }
  setzeWahl(w) {
    this.wahl = w;
    localStorage.setItem(SPEICHER, w);
    if (w !== 'auto') this.stufe = w;
    this.groesse = null;
  }
  /** Automatik: nur herunterschalten, wenn das Gerät dauerhaft unter etwa 24 Bildern bleibt. */
  miss(ms) {
    const m = this.messung,
      d = ms - m.letzte;
    m.letzte = ms;
    if (this.wahl !== 'auto' || d > 1000 || document.hidden) return;
    m.n++;
    m.t += d;
    if (m.n < 90) return;
    const mittel = m.t / m.n;
    m.n = m.t = 0;
    if (mittel > 42 && this.stufe !== 'schnell') {
      this.stufe = this.stufe === 'hoch' ? 'mittel' : 'schnell';
      this.groesse = null;
    }
  }
  statisch(mesh, einheit) {
    if (this.fest?.mesh === mesh) return;
    if (this.fest) this.fest.gruppe.visible = false;
    let e = this.cache.find((c) => c.mesh === mesh);
    if (!e) {
      e = { mesh, gruppe: this.gruppe() };
      e.netz = new Netz(e.gruppe);
      e.netz.setze(mesh.vertices, einheit);
      const boden = e.netz.teile[MAT.GELAENDE];
      if (boden) {
        const b = new THREE.Box3().setFromBufferAttribute(boden.pos);
        e.boden = b.min.y - 0.6;
        e.mitte = b.getCenter(new THREE.Vector3());
      }
      this.cache.push(e);
      if (this.cache.length > 3) {
        const alt = this.cache.shift();
        this.szene.remove(alt.gruppe);
        alt.gruppe.children.forEach((c) => c.geometry.dispose());
      }
    }
    e.gruppe.visible = true;
    this.fest = e;
  }
  lichtlage() {
    const astronomisch = !roomView && ['jerusalem', 'mikdash'].includes(country.scope);
    const iso = sim.iso,
      d = dateOf(iso),
      n = Math.round((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5),
      s = sunlight(iso),
      mittag = (s.rise + s.set) / 2,
      winter = Math.max(0, Math.cos(((n - 20) / 365.25) * 2 * Math.PI));
    let h = sim.h;
    const wolken = 0.16 + 0.42 * winter * (0.55 + 0.45 * Math.sin(n * 2.4));
    if (astronomisch) {
      // Im Jahreslauf würde der Sonnenlauf flackern: ruhiges Vormittagslicht, Jahreszeit bleibt sichtbar.
      if (sim.running && sim.speed <= 10) h = s.rise + s.length * 0.3;
      return {
        sonne: sonnenrichtung(n, h - mittag),
        mond: mondrichtung(n, h - mittag, plan.heb.day),
        wolken,
      };
    }
    const nacht = scene3d.day < 0.6;
    return {
      sonne: nacht ? sonnenrichtung(80, -9.5) : new THREE.Vector3(...scene3d.light).normalize(),
      mond: null,
      wolken: nacht ? 0.05 : 0.2,
      innen: roomView ? [-0.45, 0.82, 0.4] : null,
    };
  }
  zeichne() {
    const r = this.r,
      ms = performance.now(),
      st = STUFEN[this.stufe],
      px = Math.min(DPR, st.pixel),
      c = orbit3(),
      g = `${W}|${H}|${px}`;
    this.miss(ms);
    if (g !== this.groesse) {
      r.setPixelRatio(px);
      r.setSize(W, H, false);
      this.himmel.schattenqualitaet(st.schatten);
      this.groesse = g;
    }
    uhr.value = elapsed;
    const land = !roomView && !ANSICHT[country.scope] && largeLandScene3(),
      einheit = scene3d.mesh.einheit || (land ? 6 : 1);
    this.statisch(scene3d.mesh, einheit);
    this.bewegt.setze(scene3d.dynamic.vertices, einheit);
    const k = this.kamera,
      auge = scene3d.eye;
    k.matrixWorldInverse.fromArray(scene3d.viewMatrix);
    k.matrixWorld.copy(k.matrixWorldInverse).invert();
    k.matrix.copy(k.matrixWorld);
    k.matrixWorldAutoUpdate = false;
    k.projectionMatrix.fromArray(scene3d.projection);
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();
    const lage = this.lichtlage(),
      grundradius = roomView ? 45 : land ? 450 : scene3d.mesh.schattenradius || 230,
      radius = Math.min(grundradius, Math.max(grundradius * 0.12, Math.round((c.distance * 0.95) / 8) * 8)),
      { horizont } = this.himmel.aktualisiere({
        ...lage,
        zeit: elapsed,
        ms,
        ziel: c.target,
        radius,
      });
    this.umland.visible = !roomView && !land && this.fest.boden !== undefined;
    if (this.umland.visible) this.umland.position.set(this.fest.mitte.x, this.fest.boden, this.fest.mitte.z);
    const f = this.szene.fog;
    f.color.copy(horizont);
    const weit = scene3d.mesh.sicht || (land ? 1500 : 620);
    f.near = roomView || c.bird ? 1e6 : weit * 0.45;
    f.far = roomView || c.bird ? 2e6 : weit * 2.6;
    const fest = scene3d.mesh,
      dyn = scene3d.dynamic,
      alle = (n) => [...(fest[n] || []), ...(dyn[n] || [])];
    this.baeume.setze(alle('baeume'));
    this.figuren.setze(alle('agenten'), elapsed, [auge[0], auge[2], auge[1]], STUFEN[this.stufe].fern);
    this.feuer.setze(
      alle('flammen'),
      alle('rauch'),
      roomView ? 0.6 : this.himmel.nacht,
      [auge[0], auge[2], auge[1]],
      elapsed,
      fest.lichteinheit || 1,
    );
    r.render(this.szene, k);
  }
}

export async function starte() {
  const flaeche = $('world3d');
  try {
    DREI.renderer = new Renderer(flaeche);
  } catch (e) {
    // Kein WebGL 2: vollständige Rückfallebene ist der Renderer aus 13.1.
    console.info('Three.js nicht verfügbar, einfache Darstellung aktiv.', e);
    DREI.aktiv = false;
    $('grafikfeld').hidden = true;
    initWebGL3();
    scene3d.key = '';
    return;
  }
  $('grafikwahl').value = DREI.renderer.wahl;
  $('grafikwahl').onchange = (e) => DREI.renderer.setzeWahl(e.target.value);
  const figuren = DREI.renderer.figuren.lade();
  DREI.renderer.bereit = figuren.then(geladen);
  scene3d.key = '';
  scene3d.upload = true;
}
