// Was sieht die Kamera? Entscheidet je Figur und Baum, ob gezeichnet wird, wie fein und ob ein Schatten nötig ist.
import * as THREE from 'three';

const kugel = new THREE.Sphere(),
  produkt = new THREE.Matrix4();

export class Blick {
  constructor() {
    this.kegel = new THREE.Frustum();
    this.schluessel = '';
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
  wirft(x, z) {
    return Math.hypot(x - this.ziel[0], z - this.ziel[2]) < this.radius * 1.5;
  }
}
