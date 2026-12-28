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
/** Ein Fleck Gerste von zwei auf zwei Ellen; gebunden = ein Büschel, stoppel = was nach dem Schnitt steht */
function gerste({ gebunden = false, stoppel = false } = {}) {
  const r = zufall(gebunden ? 41 : 31),
    halme = [],
    aehren = [],
    n = leicht ? 11 : gebunden ? 42 : 34,
    dick = leicht ? 0.045 : 0.022,
    farbe = (g, hell) => {
      const c = new THREE.Color(hell),
        a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
      return g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    };
  // Ein Halm ist ein schmales Band aus zwei Stücken, eine Ähre ein gekreuztes Blatt mit Grannen.
  const band = (p, breit, w, ton) => {
    const pos = [],
      idx = [];
    p.forEach(([x, y, z], i) => {
      const b = breit[i] ?? breit.at(-1);
      pos.push(x - Math.cos(w) * b, y, z - Math.sin(w) * b, x + Math.cos(w) * b, y, z + Math.sin(w) * b);
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    // Licht von oben, wie es auf ein dichtes Feld fällt
    g.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(
        p.flatMap(() => [0, 0.9, 0.4, 0, 0.9, 0.4]),
        3,
      ),
    );
    g.setIndex(idx);
    return farbe(g, ton);
  };
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28,
      weit = Math.sqrt(r()),
      x = gebunden ? Math.cos(a) * weit * 0.4 : (r() - 0.5) * 2,
      z = gebunden ? Math.sin(a) * weit * 0.4 : (r() - 0.5) * 2,
      h = stoppel ? 0.22 + r() * 0.1 : 1.45 + r() * 0.35,
      w = r() * 6.28,
      lehnt = (r() - 0.5) * 0.3,
      halm = ['#c9a552', '#b9963f', '#d3b264'][i % 3];
    if (stoppel) {
      halme.push(band([[x * 0.9, 0, z * 0.9], [x * 0.9, h, z * 0.9]], [dick], w, halm)); // prettier-ignore
      continue;
    }
    const mitte = gebunden ? [x * 0.35, 0.85, z * 0.35] : [x + lehnt * 0.3, h * 0.55, z],
      oben = gebunden ? [x * 0.9, h, z * 0.9] : [x + lehnt, h, z + lehnt * 0.4];
    halme.push(band([[x, 0, z], mitte, oben], [dick, dick * 0.9, dick * 0.6], w, halm)); // prettier-ignore
    if (!leicht && i % 3 === 0 && !gebunden)
      halme.push(band([[x, h * 0.35, z], [x + Math.cos(a) * 0.25, h * 0.62, z + Math.sin(a) * 0.25], [x + Math.cos(a) * 0.5, h * 0.5, z + Math.sin(a) * 0.5]], [0.03, 0.03, 0.004], a + 1.57, '#b7a04e')); // prettier-ignore
    const spitze = [oben[0] + lehnt * 0.5, oben[1] + 0.4, oben[2] + lehnt * 0.2],
      b = leicht ? 0.075 : 0.045;
    for (const v of leicht ? [w] : [w, w + 1.57])
      aehren.push(band([oben, [(oben[0] + spitze[0]) / 2, oben[1] + 0.14, (oben[2] + spitze[2]) / 2], spitze], [b * 0.5, b, 0.012], v, i % 2 ? '#dcb95f' : '#cfa849')); // prettier-ignore
    if (!leicht)
      for (const v of [-0.12, 0, 0.12])
        aehren.push(band([[spitze[0], spitze[1] - 0.12, spitze[2]], [spitze[0] + v + lehnt * 0.3, spitze[1] + 0.34, spitze[2] + v * 0.5]], [0.011, 0.002], w, '#e6cd84')); // prettier-ignore
  }
  if (gebunden) {
    const g = new THREE.CylinderGeometry(0.2, 0.2, 0.09, 10, 1, true);
    g.translate(0, 0.85, 0);
    g.deleteAttribute('uv');
    halme.push(farbe(g.toNonIndexed().setIndex([...Array(g.index.count).keys()]), '#8d6f35'));
  }
  if (!aehren.length) aehren.push(band([[0, 0, 0], [0, 0.02, 0]], [0.01], 0, '#c9a552')); // prettier-ignore
  return { teile: [mergeGeometries(halme), mergeGeometries(aehren)] };
}
let halmstoff = null;
/** Halme und Ähren teilen sich einen Stoff; der Wind geht darüber hin. */
function stroh() {
  if (halmstoff) return halmstoff;
  halmstoff = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 });
  halmstoff.onBeforeCompile = (s) => {
    s.uniforms.uUhr = uhr;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uUhr;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wi=instanceMatrix[3].x*.35+instanceMatrix[3].z*.2;transformed.x+=(sin(uUhr*1.5+wi)+.5*sin(uUhr*3.1+wi*2.))*.045*position.y*position.y*.5;\n#endif',
      );
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
    );
  };
  return halmstoff;
}
const ARTEN = {
  gerste: () => gerste(),
  bueschel: () => gerste({ gebunden: true }),
  stoppel: () => gerste({ stoppel: true }),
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
const HOEHE = { olive: 5.4, rund: 5.4, zeder: 10, gerste: 1.9, bueschel: 1.9, stoppel: 0.4 };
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
      if (a.teile) {
        leicht = false;
        return { fern: l, teile: a.teile.map((g) => [g, stroh()]), meshes: [], platz: 0 };
      }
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
      blick.schluessel +
      '|' +
      ab +
      '|' +
      liste.length +
      '|' +
      (liste[0]?.x || 0) +
      '|' +
      (liste.at(-1)?.y || 0) +
      '|' +
      (liste.at(-1)?.stand ?? '');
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
