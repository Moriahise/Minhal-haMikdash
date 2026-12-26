// Instanzierte Bäume: knorriger Stamm und Laubkarten statt einzelner Ellipsoide.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { textur, uhr } from './materialien.js';

function zufall(s) {
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
// leicht: Fassung für die Ferne und für alle Schatten
let leicht = false;
function ast(punkte, radien, seiten = 7) {
  if (leicht) seiten = 4;
  const kurve = new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p))),
    seg = leicht ? punkte.length - 1 : punkte.length * 3,
    g = new THREE.TubeGeometry(kurve, seg, 1, seiten, false),
    p = g.attributes.position;
  for (let i = 0; i <= seg; i++) {
    const m = kurve.getPointAt(i / seg),
      f = (i / seg) * (radien.length - 1),
      a = Math.floor(f),
      r = radien[a] + (radien[Math.min(a + 1, radien.length - 1)] - radien[a]) * (f - a);
    for (let j = 0; j <= seiten; j++) {
      const k = i * (seiten + 1) + j,
        w = r * (1 + 0.16 * Math.sin(j * 2.4 + i * 1.1));
      p.setXYZ(k, m.x + (p.getX(k) - m.x) * w, m.y + (p.getY(k) - m.y) * w, m.z + (p.getZ(k) - m.z) * w);
    }
  }
  g.computeVertexNormals();
  return g;
}
function karten(orte, rnd) {
  const teile = [];
  // In der Ferne ein Drittel der Laubkarten, dafür größer: gleiche Deckung bei einem Drittel der Fläche
  if (leicht) orte = orte.filter((_, i) => i % 3 === 0).map((o) => o.with(3, o[3] * 1.6));
  for (const [x, y, z, s, mx, my, mz, flach] of orte) {
    const g = new THREE.PlaneGeometry(s, s);
    g.rotateX(flach ? -Math.PI / 2 + (rnd() - 0.5) * 0.7 : (rnd() - 0.5) * 2.2);
    g.rotateY(rnd() * 6.28);
    g.translate(x, y, z);
    // Normalen von der Kronenmitte weg: weiche, geschlossene Beleuchtung der Krone
    const n = new THREE.Vector3(x - mx, (y - my) * 1.2 + s * 0.4, z - mz).normalize();
    for (let i = 0; i < 4; i++) g.attributes.normal.setXYZ(i, n.x, n.y, n.z);
    const c = new Float32Array(12).fill(0.72 + rnd() * 0.42);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    teile.push(g);
  }
  return mergeGeometries(teile);
}
function laub(name) {
  const t = textur(name, true);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshStandardMaterial({
    map: t,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.85,
    vertexColors: true,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uUhr = uhr;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uUhr;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wi=instanceMatrix[3].x*.7+instanceMatrix[3].z;transformed.x+=sin(uUhr*1.3+wi+position.y)*.018*position.y;transformed.z+=cos(uUhr*1.1+wi*1.3+position.x)*.014*position.y;\n#endif',
      )
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>');
    // Beidseitige Karten nicht abdunkeln: Rückseite behält die Kronennormale
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
    );
  };
  return m;
}
const ARTEN = {
  // Höhe ca. 5,4 bei Größe 1 (wie olive3)
  olive() {
    const r = zufall(7),
      stamm = [
        ast(
          [
            [0, -0.2, 0],
            [0.12, 0.8, 0.06],
            [-0.08, 1.7, 0.02],
            [0.1, 2.5, -0.05],
          ],
          [0.46, 0.33, 0.27, 0.2],
        ),
        ast(
          [
            [0.05, 1.6, 0],
            [0.7, 2.5, 0.3],
            [1.3, 3.4, 0.45],
          ],
          [0.2, 0.14, 0.05],
        ),
        ast(
          [
            [-0.05, 1.7, 0],
            [-0.7, 2.7, 0.35],
            [-1.15, 3.6, 0.6],
          ],
          [0.19, 0.13, 0.05],
        ),
        ast(
          [
            [0.05, 2.0, 0],
            [0.1, 3.0, -0.7],
            [0, 3.9, -1.1],
          ],
          [0.18, 0.12, 0.05],
        ),
      ],
      orte = [];
    for (let i = 0; i < 84; i++) {
      const a = r() * 6.28,
        h = Math.acos(1 - 1.55 * r()),
        d = 0.55 + 0.45 * Math.sqrt(r());
      orte.push([
        Math.sin(h) * Math.cos(a) * 2.15 * d,
        3.55 + Math.cos(h) * 1.65 * d,
        Math.sin(h) * Math.sin(a) * 2.15 * d,
        1.35 + r() * 0.6,
        0,
        3.2,
        0,
      ]);
    }
    return { stamm, orte, rnd: r, laub: 'laub_olive', rinde: '#7d705a' };
  },
  rund() {
    const r = zufall(11),
      stamm = [
        ast(
          [
            [0, -0.2, 0],
            [0.04, 1.2, 0.03],
            [0, 2.6, 0],
          ],
          [0.24, 0.17, 0.1],
        ),
        ast(
          [
            [0, 1.4, 0],
            [0.6, 2.3, 0.2],
            [0.95, 3, 0.2],
          ],
          [0.11, 0.08, 0.03],
        ),
        ast(
          [
            [0, 1.5, 0],
            [-0.5, 2.3, 0.4],
            [-0.8, 3.1, 0.5],
          ],
          [0.11, 0.08, 0.03],
        ),
      ],
      orte = [];
    for (let i = 0; i < 72; i++) {
      const a = r() * 6.28,
        h = Math.acos(1 - 1.75 * r()),
        d = 0.5 + 0.5 * Math.sqrt(r());
      orte.push([
        Math.sin(h) * Math.cos(a) * 1.7 * d,
        3.5 + Math.cos(h) * 1.6 * d,
        Math.sin(h) * Math.sin(a) * 1.7 * d,
        1.1 + r() * 0.5,
        0,
        3.3,
        0,
      ]);
    }
    return { stamm, orte, rnd: r, laub: 'laub_rund', rinde: '#7c664a' };
  },
  zeder() {
    // Libanonzeder: waagerechte Etagen
    const r = zufall(23),
      stamm = [
        ast(
          [
            [0, -0.3, 0],
            [0.05, 3, 0],
            [0, 6.5, 0.04],
            [0, 9.6, 0],
          ],
          [0.42, 0.33, 0.2, 0.05],
          9,
        ),
      ],
      orte = [];
    for (let e = 0; e < 7; e++) {
      const y = 2.8 + e * 1.05,
        R = 3.5 * (1 - e / 8.4);
      for (let j = 0; j < 6; j++) {
        const a = j * 1.047 + e * 0.55 + r() * 0.3;
        if (!leicht)
          stamm.push(
            ast(
              [
                [0, y - 0.3, 0],
                [Math.cos(a) * R * 0.5, y, Math.sin(a) * R * 0.5],
                [Math.cos(a) * R, y + 0.05, Math.sin(a) * R],
              ],
              [0.12, 0.08, 0.02],
              5,
            ),
          );
        for (let k = 0; k < 4; k++) {
          const f = 0.35 + k * 0.23;
          orte.push([
            Math.cos(a) * R * f + (r() - 0.5) * 0.5,
            y + 0.12 + r() * 0.18,
            Math.sin(a) * R * f + (r() - 0.5) * 0.5,
            1.5 + r() * 0.5,
            0,
            y - 1.5,
            0,
            true,
          ]);
        }
      }
    }
    for (let k = 0; k < 8; k++) orte.push([(r() - 0.5) * 0.6, 9.2 + r() * 0.8, (r() - 0.5) * 0.6, 1, 0, 8, 0]);
    return { stamm, orte, rnd: r, laub: 'laub_nadel', rinde: '#6f5a43' };
  },
};
/** Grobe Höhe und Radius je Art bei Größe 1, für Sichtprüfung und Detailstufe. */
const HOEHE = { olive: 5.4, rund: 5.4, zeder: 10 };
const achse = new THREE.Vector3(0, 1, 0),
  M = new THREE.Matrix4(),
  q = new THREE.Quaternion(),
  ort = new THREE.Vector3(),
  mass = new THREE.Vector3(),
  farbe = new THREE.Color();
export class Baeume {
  constructor(gruppe) {
    this.gruppe = gruppe;
    this.arten = {};
    this.stand = '';
  }
  art(name) {
    if (this.arten[name]) return this.arten[name];
    const rinde = new THREE.MeshStandardMaterial({ roughness: 0.95 });
    let krone;
    const fassung = (l) => {
      leicht = l;
      const a = ARTEN[name]();
      rinde.color.set(a.rinde);
      krone ||= laub(a.laub);
      const f = {
        fern: l,
        teile: [
          [mergeGeometries(a.stamm), rinde],
          [karten(a.orte, a.rnd), krone],
        ],
        meshes: [],
        platz: 0,
      };
      leicht = false;
      return f;
    };
    return (this.arten[name] = [fassung(false), fassung(true)]);
  }
  mesh(f, n) {
    if (f.platz >= n) return;
    f.meshes.forEach((m) => (this.gruppe.remove(m), m.dispose()));
    f.platz = Math.ceil(n * 1.3) + 4;
    f.meshes = f.teile.map(([g, m]) => {
      const i = new THREE.InstancedMesh(g, m, f.platz);
      i.castShadow = f.fern;
      i.receiveShadow = true;
      i.renderOrder = 0.6; // nach Mauern und Menschen
      i.frustumCulled = false;
      i.onBeforeShadow = () => (i.count = f.schatten);
      i.onAfterShadow = () => (i.count = f.bild);
      this.gruppe.add(i);
      return i;
    });
  }
  /** @param blick wie bei den Figuren; ab: Bildhöhe in Pixeln, unter der die leichte Fassung genügt */
  setze(liste, blick, ab = 110) {
    // Bäume stehen still: nur bei anderer Kamera oder anderer Szene neu verteilen
    const stand =
      blick.schluessel + '|' + ab + '|' + liste.length + '|' + (liste[0]?.x || 0) + '|' + (liste.at(-1)?.y || 0);
    if (stand === this.stand) return;
    this.stand = stand;
    const nach = {};
    for (const b of liste) {
      const h = (HOEHE[b.art] || 6) * b.k;
      b.imBild = blick.sichtbar(b.x, b.z + h / 2, b.y, h * 0.75);
      b.nah = blick.groesse(b.x, b.z + h / 2, b.y, h) > ab;
      b.wirft = blick.wirft(b.x, b.y);
      if (b.imBild || b.wirft) (nach[b.art] ||= []).push(b);
    }
    for (const [name, a] of Object.entries(this.arten))
      if (!nach[name]) a.forEach((f) => f.meshes.forEach((m) => (m.visible = false)));
    for (const [name, l] of Object.entries(nach))
      for (const f of this.art(name)) {
        const bild = l.filter((b) => b.imBild && b.nah !== f.fern),
          dazu = f.fern ? l.filter((b) => b.wirft && !(b.imBild && !b.nah)) : [],
          alle = [...bild, ...dazu];
        f.bild = bild.length;
        f.schatten = alle.length;
        this.mesh(f, alle.length);
        alle.forEach((b, i) => {
          const v = 0.92 + ((b.seed * 7919) % 17) / 100;
          M.compose(ort.set(b.x, b.z, b.y), q.setFromAxisAngle(achse, b.seed * 2.399), mass.set(b.k, b.k * v, b.k));
          f.meshes.forEach((m) => m.setMatrixAt(i, M));
          f.meshes[1].setColorAt(i, farbe.setScalar(0.85 + ((b.seed * 31) % 13) / 45));
        });
        f.meshes.forEach((m) => {
          m.visible = alle.length > 0;
          m.count = f.bild;
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        });
      }
  }
}
