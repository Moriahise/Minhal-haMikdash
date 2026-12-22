// Übersetzt Mesh3D (10 Zahlen je Ecke: Ort, Normale, Farbe, Material) in Three.js-Geometrie,
// getrennt nach Materialklasse und mit quaderförmig projizierten Texturkoordinaten.
import * as THREE from 'three';
import { KLASSEN, MAT, klasseAusFarbe, material } from './materialien.js';

const N = KLASSEN.length;
const linear = new Float32Array(4097);
for (let i = 0; i <= 4096; i++) {
  const c = i / 4096;
  linear[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
const lin = (c) => linear[Math.max(0, Math.min(4096, (c * 4096) | 0))];

export class Netz {
  constructor(gruppe, dynamisch = false) {
    this.gruppe = gruppe;
    this.dynamisch = dynamisch;
    this.teile = new Array(N).fill(null);
  }
  teil(k, ecken) {
    let t = this.teile[k];
    if (t && t.platz >= ecken && (this.dynamisch || t.platz < ecken * 3 + 3000)) return t;
    if (t) {
      t.mesh.geometry.dispose();
      this.gruppe.remove(t.mesh);
    }
    const platz = this.dynamisch ? Math.ceil(ecken * 1.5) + 600 : ecken,
      g = new THREE.BufferGeometry(),
      neu = (n) => {
        const a = new THREE.BufferAttribute(new Float32Array(platz * n), n);
        if (this.dynamisch) a.setUsage(THREE.DynamicDrawUsage);
        return a;
      };
    t = { platz, pos: neu(3), nor: neu(3), col: neu(3), uv: neu(2) };
    g.setAttribute('position', t.pos)
      .setAttribute('normal', t.nor)
      .setAttribute('color', t.col)
      .setAttribute('uv', t.uv);
    if (k === MAT.WASSER) g.setAttribute('uv0', t.uv);
    t.mesh = new THREE.Mesh(g, material(k));
    t.mesh.castShadow = k !== MAT.LEUCHT && k !== MAT.WASSER && k !== MAT.GELAENDE;
    t.mesh.receiveShadow = k !== MAT.LEUCHT;
    t.mesh.renderOrder = k === MAT.GELAENDE ? 1 : 0; // verdeckten Boden nicht erst berechnen
    t.mesh.matrixAutoUpdate = false;
    if (this.dynamisch) t.mesh.frustumCulled = false;
    this.gruppe.add(t.mesh);
    return (this.teile[k] = t);
  }
  /** @param einheit Maßstabsfaktor der Steinformate (Elle-Modell 2, Land 6, sonst 1) */
  setze(v, einheit = 1) {
    const anzahl = new Uint32Array(N),
      dreiecke = v.length / 30,
      klasse = new Uint8Array(dreiecke);
    for (let i = 0; i < dreiecke; i++) {
      const o = i * 30;
      let k = Math.round(v[o + 9]);
      if (k === 0) k = klasseAusFarbe(v[o + 6], v[o + 7], v[o + 8]);
      klasse[i] = k < N ? k : 0;
      anzahl[klasse[i]] += 3;
    }
    const fuell = new Uint32Array(N),
      t = this.teile.map((alt, k) => (anzahl[k] ? this.teil(k, anzahl[k]) : (alt && (alt.mesh.visible = false), null)));
    for (let i = 0; i < dreiecke; i++) {
      const k = klasse[i],
        z = t[k],
        o = i * 30,
        P = z.pos.array,
        Q = z.nor.array,
        C = z.col.array,
        U = z.uv.array,
        s =
          1 /
          (KLASSEN[k].kachel *
            (k === MAT.QUADER || k === MAT.PFLASTER || k === MAT.MARMORLAGEN || einheit > 3 ? einheit : 1)),
        ax = Math.abs(v[o + 3] + v[o + 13] + v[o + 23]),
        ay = Math.abs(v[o + 4] + v[o + 14] + v[o + 24]),
        az = Math.abs(v[o + 5] + v[o + 15] + v[o + 25]),
        achse = ay > ax * 1.02 && ay > az * 1.02 ? 1 : ax > az ? 0 : 2;
      // Umlaufrichtung an die Normale angleichen, sonst dreht Three.js beidseitige Flächen vom Licht weg
      const ux = v[o + 10] - v[o],
        uy = v[o + 11] - v[o + 1],
        uz = v[o + 12] - v[o + 2],
        wx = v[o + 20] - v[o],
        wy = v[o + 21] - v[o + 1],
        wz = v[o + 22] - v[o + 2],
        kehrt =
          (uy * wz - uz * wy) * (v[o + 3] + v[o + 13] + v[o + 23]) +
            (uz * wx - ux * wz) * (v[o + 4] + v[o + 14] + v[o + 24]) +
            (ux * wy - uy * wx) * (v[o + 5] + v[o + 15] + v[o + 25]) <
          0;
      for (let j = 0; j < 3; j++) {
        const e = o + (kehrt ? (3 - j) % 3 : j) * 10,
          n = fuell[k]++,
          n3 = n * 3,
          x = v[e],
          y = v[e + 1],
          w = v[e + 2];
        P[n3] = x;
        P[n3 + 1] = y;
        P[n3 + 2] = w;
        Q[n3] = v[e + 3];
        Q[n3 + 1] = v[e + 4];
        Q[n3 + 2] = v[e + 5];
        C[n3] = lin(v[e + 6]);
        C[n3 + 1] = lin(v[e + 7]);
        C[n3 + 2] = lin(v[e + 8]);
        U[n * 2] = (achse === 0 ? w : x) * s;
        U[n * 2 + 1] = (achse === 1 ? w : y) * s;
      }
    }
    for (let k = 0; k < N; k++) {
      const z = t[k];
      if (!z) continue;
      const g = z.mesh.geometry;
      z.mesh.visible = true;
      g.setDrawRange(0, anzahl[k]);
      for (const a of [z.pos, z.nor, z.col, z.uv]) {
        a.clearUpdateRanges();
        if (this.dynamisch) a.addUpdateRange(0, anzahl[k] * a.itemSize);
        a.needsUpdate = true;
      }
      if (!this.dynamisch) g.computeBoundingSphere();
    }
  }
}
