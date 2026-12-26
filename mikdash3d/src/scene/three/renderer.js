// Three.js-Darstellung. Übernimmt dieselben Mesh3D-Szenen wie der eigene Renderer aus 13.1,
// ergänzt um PBR-Materialien, Himmel, Schatten, instanzierte Figuren, Bäume und Feuer.
import * as THREE from 'three';
import { folgeTraegern } from '../fackel.js';
import { ANSICHT, DREI, largeLandScene3, orbit3, scene3d, initWebGL3 } from '../mesh3d.js';
import { DPR, H, W } from '../../ui/karte.js';
import { elapsed, plan, sim } from '../../simulation/engine.js';
import { dateOf } from '../../simulation/kalender.js';
import { $, sunlight } from '../../simulation/tagesablauf.js';
import { roomView } from '../../ui/raumpanel.js';
import { country } from '../../data/orte.js';
import { Himmel, mondrichtung, sonnenrichtung } from './himmel.js';
import { MAT, geladen, material, uhr } from './materialien.js';
import { Bauwerk, Netz } from './umsetzung.js';
import { Baeume } from './baeume.js';
import { Figuren } from './figuren.js';
import { Feuer } from './feuer.js';
import { Blick } from './blick.js';
import { Lichtraum } from './lichtraum.js';
import { fein } from './stein.js';
import { Automatik, LEITER, SPARSTART } from './automatik.js';
import { chipname, eingebaut, Grafikuhr } from './grafikchip.js';

// nah, ab: Bildhöhe einer Figur in Pixeln, ab der die feinste und die halbe Fassung gilt; genau: höchstens so viele in der
// feinsten; baum: Bildhöhe, unter der die leichte Fassung genügt; takt: ms zwischen zwei Schattenkarten
const STUFEN = {
  hoch: { pixel: 2, schatten: 4096, nah: 150, ab: 50, genau: 30, baum: 120, takt: 45 },
  mittel: { pixel: 1.5, schatten: 2048, nah: 190, ab: 75, genau: 14, baum: 180, takt: 60 },
  schnell: { pixel: 1, schatten: 1024, nah: 260, ab: 120, genau: 6, baum: 320, takt: 110 },
};
const SPEICHER = 'minhal_3d_grafik',
  SPROSSE = 'minhal_3d_sprosse',
  TELEFON = matchMedia('(pointer: coarse)').matches;

/** Undurchsichtiges von vorn nach hinten: Was verdeckt ist, wird nicht erst ausgemalt. */
const vonVorn = (a, b) =>
  a.groupOrder - b.groupOrder ||
  a.renderOrder - b.renderOrder ||
  (a.object.userData.weit ?? 0) - (b.object.userData.weit ?? 0) ||
  a.material.id - b.material.id ||
  a.id - b.id;

class Renderer {
  constructor(flaeche) {
    const r = (this.r = new THREE.WebGLRenderer({
      canvas: flaeche,
      antialias: true,
      powerPreference: 'high-performance',
    }));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.92;
    r.setOpaqueSort(vonVorn);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false; // eigener Takt, siehe schattentakt()
    this.szene = new THREE.Scene();
    this.szene.fog = new THREE.Fog('#fff', 100, 1000);
    this.kamera = new THREE.PerspectiveCamera();
    this.kamera.matrixAutoUpdate = false;
    this.himmel = new Himmel(r, this.szene);
    this.cache = [];
    this.fest = null;
    this.bewegt = new Netz(this.gruppe());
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
    this.umland.renderOrder = 2;
    this.blick = new Blick();
    this.lichtraum = new Lichtraum();
    this.gewoehnt = 1; // Belichtung, an die sich das Auge gewöhnt hat
    this.wahl = localStorage.getItem(SPEICHER) || 'auto';
    this.chip = chipname(r.getContext());
    this.chipuhr = new Grafikuhr(r.getContext());
    this.starteAutomatik();
    this.uebernimm();
    // Ist das Bild aus dem Fenster gerollt, wird nicht gezeichnet.
    this.sichtbar = true;
    new IntersectionObserver((e) => {
      this.sichtbar = e.at(-1).isIntersecting;
      this.automatik.neu();
    }).observe(flaeche.parentElement);
  }
  gruppe() {
    const g = new THREE.Group();
    this.szene.add(g);
    return g;
  }
  /** 30 statt 60 Bilder je Sekunde: gewählt oder von selbst auf Rechnern mit eingebauter Grafik */
  get sparsam() {
    if (this.messung) return false; // »Leistung messen« fragt, was das Gerät kann
    return this.wahl === 'sparsam' || (this.wahl === 'auto' && !TELEFON && eingebaut(this.chip));
  }
  /** Beginnt in der Mitte (Telefon und Sparstufe: darunter) oder dort, wo es zuletzt gut lief. */
  starteAutomatik() {
    const sparsam = this.sparsam,
      ort = SPROSSE + (sparsam ? '_sparsam' : ''),
      gemerkt = parseInt(localStorage.getItem(ort), 10);
    this.automatik = new Automatik(
      Number.isInteger(gemerkt) ? gemerkt : sparsam ? SPARSTART : TELEFON ? 3 : 2,
      (n) => localStorage.setItem(ort, n),
      sparsam,
    );
  }
  get selbsttaetig() {
    return this.wahl === 'auto' || this.wahl === 'sparsam';
  }
  uebernimm() {
    this.chipuhr.neu();
    [this.stufe, this.skala] = this.selbsttaetig ? LEITER[this.automatik.sprosse] : [this.wahl, 1];
    this.groesse = null;
  }
  setzeWahl(w) {
    this.wahl = w;
    localStorage.setItem(SPEICHER, w);
    this.starteAutomatik();
    this.uebernimm();
  }
  /** Schatten wandern langsam: Die Karte wird rund 20-mal je Sekunde erneuert statt in jedem Bild. */
  schattentakt(ms, st) {
    const neu = this.fest !== this.schattenfest || this.schattenradius !== this.himmel.licht.shadow.camera.right;
    if (!neu && ms - (this.schattenzeit || 0) < st.takt) return;
    this.schattenfest = this.fest;
    this.schattenradius = this.himmel.licht.shadow.camera.right;
    this.schattenzeit = ms;
    this.r.shadowMap.needsUpdate = true;
  }
  statisch(mesh, einheit) {
    if (this.fest?.mesh === mesh) return;
    if (this.fest) this.fest.gruppe.visible = false;
    let e = this.cache.find((c) => c.mesh === mesh);
    if (!e) {
      e = { mesh, gruppe: this.gruppe() };
      e.bau = new Bauwerk(e.gruppe, mesh, einheit);
      const b = e.bau.kasten(MAT.GELAENDE);
      if (b) {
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
      if (scene3d.tageslicht && country.scope === 'mikdash') h = Math.min(s.set - 1.5, Math.max(s.rise + 1.5, h));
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
  /** Draußen am Tag blinzelt das Auge, damit heller Stein nicht überstrahlt. Wer aus der Sonne in einen dunklen Raum tritt, sieht erst wenig und nach ein paar Sekunden alles. */
  gewoehne([x, h, y], ms) {
    const dunkel = 1 - this.lichtraum.bei(x, h, y),
      tag = this.lichtraum.an ? 1 - this.himmel.nacht : 0,
      soll = 1 + tag * (1.1 * dunkel * dunkel - 0.24 * (1 - dunkel)),
      dt = Math.min(1, (ms - (this.gewoehntSeit ?? 0)) / 1000);
    this.gewoehntSeit = ms;
    this.gewoehnt += (soll - this.gewoehnt) * (1 - Math.exp(-dt * (soll > this.gewoehnt ? 0.9 : 2.2)));
    this.r.toneMappingExposure = 0.92 * this.gewoehnt;
  }
  zeichne() {
    if (!this.sichtbar) return;
    const r = this.r,
      ms = performance.now(),
      c = orbit3();
    if (this.selbsttaetig && this.automatik.miss(ms, this.chipuhr.mittel)) this.uebernimm();
    const st = STUFEN[this.stufe],
      px = Math.min(DPR, st.pixel) * this.skala,
      g = `${W}|${H}|${px}`;
    if (g !== this.groesse) {
      r.setPixelRatio(px);
      r.setSize(W, H, false);
      this.himmel.schattenqualitaet(st.schatten);
      fein.value = this.stufe === 'schnell' ? 0 : 1;
      this.groesse = g;
      this.schattenfest = null;
    }
    uhr.value = elapsed;
    const land = !roomView && !ANSICHT[country.scope] && largeLandScene3(),
      einheit = scene3d.mesh.einheit || (land ? 6 : 1);
    this.statisch(scene3d.mesh, einheit);
    this.bewegt.setze(scene3d.dynamic.vertices, einheit);
    const k = this.kamera,
      auge = scene3d.eye;
    this.fest.bau.ordne(auge);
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
    this.lichtraum.setze(!roomView && country.scope === 'mikdash' ? scene3d.key : null, scene3d.mesh.vertices, elapsed);
    this.umland.visible = !roomView && !land && this.fest.boden !== undefined;
    if (this.umland.visible) this.umland.position.set(this.fest.mitte.x, this.fest.boden, this.fest.mitte.z);
    this.gewoehne(auge, ms);
    const f = this.szene.fog;
    f.color.copy(horizont);
    const weit = scene3d.mesh.sicht || (land ? 1500 : 620);
    f.near = roomView || c.bird ? 1e6 : weit * 0.45;
    f.far = roomView || c.bird ? 2e6 : weit * 2.6;
    const fest = scene3d.mesh,
      dyn = scene3d.dynamic,
      alle = (n) => [...(fest[n] || []), ...(dyn[n] || [])];
    this.blick.setze(k, c.target, radius, H);
    // Nur im Mikdash: Dort stehen viele Menschen hinter Mauern. Von oben (Karte) verdeckt keine.
    this.blick.mauern(fest.innenraeume && !c.bird ? fest : null);
    this.baeume.setze(alle('baeume'), this.blick, st.baum);
    const agenten = alle('agenten');
    this.figuren.setze(agenten, elapsed, this.blick, st);
    this.feuer.setze(
      folgeTraegern(alle('flammen'), agenten),
      alle('rauch'),
      roomView ? 0.6 : this.himmel.nacht,
      [auge[0], auge[2], auge[1]],
      elapsed,
      fest.lichteinheit || 1,
      (f) => Math.max(roomView ? 0.6 : this.himmel.nacht, 1 - this.lichtraum.bei(f.x, f.z + f.hoehe, f.y) * 1.3),
      lage.sonne,
    );
    this.schattentakt(ms, st);
    this.chipuhr.beginne();
    r.render(this.szene, k);
    this.chipuhr.beende();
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
