// Was sieht die Kamera? Entscheidet je Figur und Baum, ob gezeichnet wird, wie fein und ob ein Schatten nötig ist.
import * as THREE from 'three';
import { Sichtnetz } from '../../mikdash/verdeckung.js';

const kugel = new THREE.Sphere(),
  produkt = new THREE.Matrix4();

export class Blick {
  constructor() {
    this.kegel = new THREE.Frustum();
    this.schluessel = '';
    this.netze = new WeakMap();
    this.netz = null;
  }
  /** Gegen welche Mauern geprüft wird, ob jemand dahinter steht; null: gegen keine */
  mauern(mesh) {
    if (mesh && !this.netze.has(mesh)) this.netze.set(mesh, new Sichtnetz(mesh.vertices));
    this.netz = mesh ? this.netze.get(mesh) : null;
  }
  /** @param ziel Mitte der Schattenkarte, radius ihre halbe Kantenlänge, hoehe Bildhöhe in Pixeln */
  setze(kamera, ziel, radius, hoehe) {
    produkt.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse);
    this.kegel.setFromProjectionMatrix(produkt);
    this.auge = kamera.matrixWorld.elements.slice(12, 15);
    this.ziel = ziel;
    this.radius = radius;
    this.pixel = (kamera.projectionMatrix.elements[5] * hoehe) / 2;
    this.schluessel = produkt.elements.map((e) => e.toFixed(3)).join() + '|' + radius + '|' + hoehe;
  }
  /** Koordinaten wie in Three.js: y ist die Höhe. */
  sichtbar(x, y, z, r) {
    kugel.center.set(x, y, z);
    kugel.radius = r;
    return this.kegel.intersectsSphere(kugel);
  }
  /** Höhe eines Gegenstands auf dem Bildschirm in Pixeln */
  groesse(x, y, z, h) {
    return (h * this.pixel) / Math.max(0.1, Math.hypot(x - this.auge[0], y - this.auge[1], z - this.auge[2]));
  }
  /**
   * Ist etwas von einem Menschen zu sehen, der bei (x, z) auf der Höhe y steht? Geprüft werden fünf Punkte, seitlich und
   * oben etwas außerhalb des Körpers: So ist er schon da, bevor er hinter der Ecke hervortritt.
   */
  frei(gemerkt, x, y, z, h) {
    if (!this.netz) return true;
    const [ax, ay, az] = this.auge,
      weit = Math.hypot(x - ax, z - az) || 1,
      qx = (((z - az) / weit) * h) / 2.4,
      qz = ((-(x - ax) / weit) * h) / 2.4,
      zuerst = gemerkt.frei ?? 0; // was eben frei war, ist es meist noch
    for (let i = 0; i < 5; i++) {
      const n = (zuerst + i) % 5,
        seite = n === 1 ? 1 : n === 2 ? -1 : 0,
        hoch = n === 3 ? 1.15 : n === 4 ? 0.12 : 0.62;
      if (this.netz.frei(ax, ay, az, x + qx * seite, y + h * hoch, z + qz * seite)) {
        gemerkt.frei = n;
        return true;
      }
    }
    return false;
  }
  wirft(x, z) {
    return Math.hypot(x - this.ziel[0], z - this.ziel[2]) < this.radius * 1.5;
  }
}
