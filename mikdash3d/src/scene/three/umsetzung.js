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

/** Stoffklasse je Dreieck und wie viele Ecken jede Klasse hat */
function sortiere(v) {
  const anzahl = new Uint32Array(N),
    klasse = new Uint8Array(v.length / 30);
  for (let i = 0; i < klasse.length; i++) {
    const o = i * 30;
    let k = Math.round(v[o + 9]);
    if (k === 0) k = klasseAusFarbe(v[o + 6], v[o + 7], v[o + 8]);
    klasse[i] = k < N ? k : 0;
    anzahl[klasse[i]] += 3;
  }
  return { anzahl, klasse };
}
/** Texturkacheln je Einheit */
const massstab = (k, einheit) =>
  1 /
  (KLASSEN[k].kachel * (k === MAT.QUADER || k === MAT.PFLASTER || k === MAT.MARMORLAGEN || einheit > 3 ? einheit : 1));
/** Schreibt Dreieck i ab Ecke n in die Felder P (Ort), Q (Normale), C (Farbe) und U (Textur) */
function schreibe(v, i, s, n, P, Q, C, U) {
  const o = i * 30,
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
  for (let j = 0; j < 3; j++, n++) {
    const e = o + (kehrt ? (3 - j) % 3 : j) * 10,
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
/** Wirft dieser Stoff Schatten? */
const wirft = (k) => k !== MAT.LEUCHT && k !== MAT.WASSER && k !== MAT.GELAENDE;
function netzstueck(geometrie, k) {
  const mesh = new THREE.Mesh(geometrie, material(k));
  mesh.castShadow = wirft(k);
  mesh.receiveShadow = k !== MAT.LEUCHT;
  mesh.renderOrder = k === MAT.GELAENDE ? 1 : 0; // verdeckten Boden nicht erst berechnen
  mesh.matrixAutoUpdate = false;
  return mesh;
}

/** Bewegte Schicht: wird in jedem Bild neu gefüllt, die Puffer bleiben. */
export class Netz {
  constructor(gruppe) {
    this.gruppe = gruppe;
    this.teile = new Array(N).fill(null);
  }
  teil(k, ecken) {
    let t = this.teile[k];
    if (t && t.platz >= ecken) return t;
    if (t) {
      t.mesh.geometry.dispose();
      this.gruppe.remove(t.mesh);
    }
    const platz = Math.ceil(ecken * 1.5) + 600,
      g = new THREE.BufferGeometry(),
      neu = (n) => new THREE.BufferAttribute(new Float32Array(platz * n), n).setUsage(THREE.DynamicDrawUsage);
    t = { platz, pos: neu(3), nor: neu(3), col: neu(3), uv: neu(2) };
    g.setAttribute('position', t.pos)
      .setAttribute('normal', t.nor)
      .setAttribute('color', t.col)
      .setAttribute('uv', t.uv);
    if (k === MAT.WASSER) g.setAttribute('uv0', t.uv);
    t.mesh = netzstueck(g, k);
    t.mesh.frustumCulled = false;
    this.gruppe.add(t.mesh);
    return (this.teile[k] = t);
  }
  /** @param einheit Maßstabsfaktor der Steinformate (Elle-Modell 2, Land 6, sonst 1) */
  setze(v, einheit = 1) {
    const { anzahl, klasse } = sortiere(v),
      fuell = new Uint32Array(N),
      t = this.teile.map((alt, k) => (anzahl[k] ? this.teil(k, anzahl[k]) : (alt && (alt.mesh.visible = false), null)));
    for (let i = 0; i < klasse.length; i++) {
      const k = klasse[i],
        z = t[k];
      schreibe(v, i, massstab(k, einheit), fuell[k], z.pos.array, z.nor.array, z.col.array, z.uv.array);
      fuell[k] += 3;
    }
    for (let k = 0; k < N; k++) {
      const z = t[k];
      if (!z) continue;
      z.mesh.visible = true;
      z.mesh.geometry.setDrawRange(0, anzahl[k]);
      for (const a of [z.pos, z.nor, z.col, z.uv]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, anzahl[k] * a.itemSize);
        a.needsUpdate = true;
      }
    }
  }
}

const VOLL = 3000, // Dreiecke: Mehr sollen nicht in einem Stück stehen …
  // … und weiter als so viele Ellen soll keines reichen: Mauern und Pflaster verdecken viel und füllen das Bild, bei
  // ihnen lohnt die genaue Reihenfolge. Jedes Stück kostet aber einen Aufruf, deshalb das Übrige gröber.
  WEIT = 170,
  WEIT_STEIN = 70,
  STEINE = new Set([MAT.QUADER, MAT.PFLASTER, MAT.MARMOR, MAT.MARMORLAGEN]),
  WENIG = 60, // es sei denn, es sind nur noch so wenige Dreiecke
  ENG = 10; // kleiner als das wird nicht geteilt

/**
 * Feste Schicht, in Stücke geteilt nach Stoff und Ort. Was hinter einem liegt, wird gar nicht gezeichnet; der Rest von
 * vorn nach hinten, damit die Grafikkarte Verdecktes nicht erst ausmalt. Einrichtung in geschlossenen Räumen
 * (mesh.innenraeume: { x, y, z, weit }) bildet eigene Stücke und erscheint erst, wenn man nahe genug ist.
 */
export class Bauwerk {
  constructor(gruppe, mesh, einheit = 1) {
    this.gruppe = gruppe;
    this.stuecke = [];
    const v = mesh.vertices,
      { klasse } = sortiere(v),
      n = klasse.length,
      raeume = mesh.innenraeume ?? [],
      mitte = new Float32Array(n * 2),
      nach = new Map();
    this.vorlage(v, klasse);
    for (let i = 0; i < n; i++) {
      const o = i * 30;
      mitte[i * 2] = (v[o] + v[o + 10] + v[o + 20]) / 3;
      mitte[i * 2 + 1] = (v[o + 2] + v[o + 12] + v[o + 22]) / 3;
      const s = klasse[i] + N * (1 + raeume.findIndex((r) => einrichtung(v, o, r)));
      if (!nach.has(s)) nach.set(s, []);
      nach.get(s).push(i);
    }
    for (const [s, liste] of nach) {
      const k = s % N,
        raum = raeume[Math.floor(s / N) - 1];
      if (k === MAT.GELAENDE) this.stueck(v, liste, k, einheit);
      else
        this.teile(liste, mitte, raum || !STEINE.has(k) ? WEIT : WEIT_STEIN, (l) =>
          this.stueck(v, l, k, einheit, raum),
        );
    }
  }
  teile(liste, mitte, weit, fertig) {
    const ab = [Infinity, Infinity],
      bis = [-Infinity, -Infinity];
    for (const i of liste)
      for (let j = 0; j < 2; j++) {
        const w = mitte[i * 2 + j];
        if (w < ab[j]) ab[j] = w;
        if (w > bis[j]) bis[j] = w;
      }
    const [a, b] = [bis[0] - ab[0], bis[1] - ab[1]],
      j = a > b ? 0 : 1,
      lang = Math.max(a, b);
    if (lang < ENG || (liste.length <= VOLL && (lang <= weit || liste.length <= WENIG))) return fertig(liste);
    const schnitt = (ab[j] + bis[j]) / 2,
      links = [],
      rechts = [];
    for (const i of liste) (mitte[i * 2 + j] < schnitt ? links : rechts).push(i);
    if (!links.length || !rechts.length) return fertig(liste);
    this.teile(links, mitte, weit, fertig);
    this.teile(rechts, mitte, weit, fertig);
  }
  stueck(v, liste, k, einheit, raum) {
    const ecken = liste.length * 3,
      P = new Float32Array(ecken * 3),
      Q = new Float32Array(ecken * 3),
      C = new Float32Array(ecken * 3),
      U = new Float32Array(ecken * 2),
      index = new (ecken > 65535 ? Uint32Array : Uint16Array)(ecken),
      s = massstab(k, einheit);
    let n = 0;
    // Zwei Dreiecke eines Vierecks teilen sich zwei Ecken: nur einmal speichern und nur einmal rechnen.
    const gleich = (a, b) => {
      for (let j = 0; j < 3; j++)
        if (P[a * 3 + j] !== P[b * 3 + j] || Q[a * 3 + j] !== Q[b * 3 + j] || C[a * 3 + j] !== C[b * 3 + j])
          return false;
      return U[a * 2] === U[b * 2] && U[a * 2 + 1] === U[b * 2 + 1];
    };
    liste.forEach((i, nr) => {
      schreibe(v, i, s, n, P, Q, C, U);
      const neu = n;
      for (let j = 0; j < 3; j++) {
        const e = neu + j;
        let da = -1;
        for (let a = Math.max(0, neu - 4); a < neu && da < 0; a++) if (gleich(a, e)) da = a;
        if (da < 0) {
          da = n++;
          if (da !== e) {
            for (let c = 0; c < 3; c++) {
              P[da * 3 + c] = P[e * 3 + c];
              Q[da * 3 + c] = Q[e * 3 + c];
              C[da * 3 + c] = C[e * 3 + c];
            }
            U[da * 2] = U[e * 2];
            U[da * 2 + 1] = U[e * 2 + 1];
          }
        }
        index[nr * 3 + j] = da;
      }
    });
    const g = new THREE.BufferGeometry(),
      feld = (a, je) => new THREE.BufferAttribute(a.slice(0, n * je), je);
    g.setAttribute('position', feld(P, 3))
      .setAttribute('normal', feld(Q, 3))
      .setAttribute('color', feld(C, 3))
      .setAttribute('uv', feld(U, 2));
    if (k === MAT.WASSER) g.setAttribute('uv0', g.attributes.uv);
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const mesh = netzstueck(g, k);
    mesh.castShadow = false; // das übernimmt die Vorlage für alle Stücke
    this.gruppe.add(mesh);
    this.stuecke.push({ mesh, k, raum, box: g.boundingBox });
  }
  /**
   * Der ganze Bau noch einmal als ein einziges Netz ohne Farbe, die großen Flächen voran. Es dient zweimal:
   * - Die großen Flächen werden vor allem anderen gezeichnet. Danach weiß die Grafikkarte überall, was vorn steht, und
   *   malt nichts mehr aus, was gleich verdeckt würde. Sie sind um ein Winziges nach hinten gerückt, damit die Fläche
   *   selbst nicht mit ihrer Vorlage streitet.
   * - Das ganze Netz wirft den Schatten: ein Aufruf statt einem je Stück.
   */
  vorlage(v, klasse) {
    const gross = [],
      klein = [];
    for (let i = 0; i < klasse.length; i++) {
      const o = i * 30;
      if (wirft(klasse[i])) (flaeche(v, o) > GROSS ? gross : klein).push(o);
    }
    const alle = [...gross, ...klein],
      orte = new Float32Array(alle.length * 9);
    alle.forEach((o, i) => {
      for (let e = 0; e < 3; e++) for (let j = 0; j < 3; j++) orte[i * 9 + e * 3 + j] = v[o + e * 10 + j];
    });
    if (!alle.length) return;
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(orte, 3)),
      mesh = new THREE.Mesh(g, TIEFE);
    g.setDrawRange(0, gross.length * 3);
    mesh.castShadow = true;
    mesh.onBeforeShadow = () => g.setDrawRange(0, alle.length * 3);
    mesh.onAfterShadow = () => g.setDrawRange(0, gross.length * 3);
    mesh.renderOrder = -1;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    this.gruppe.add(mesh);
  }
  /** Kasten um alles, was aus diesem Stoff ist, oder null */
  kasten(k) {
    const b = new THREE.Box3();
    for (const s of this.stuecke) if (s.k === k) b.union(s.box);
    return b.isEmpty() ? null : b;
  }
  /** Reihenfolge und Sichtbarkeit für einen Standpunkt [x, Höhe, y] */
  ordne(auge) {
    ORT.fromArray(auge);
    for (const s of this.stuecke) {
      s.mesh.userData.weit = s.box.distanceToPoint(ORT);
      if (s.raum) s.mesh.visible = abstand(s.raum, auge) < s.raum.weit;
    }
  }
}
const GROSS = 6, // doppelte Fläche in Quadratellen: Mauern, Böden, Decken
  TIEFE = new THREE.MeshBasicMaterial({
    colorWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
  });
const ORT = new THREE.Vector3(),
  aussen = (w, [a, b]) => Math.max(a - w, 0, w - b),
  abstand = (r, [x, h, y]) => Math.hypot(aussen(x, r.x), aussen(h, r.z), aussen(y, r.y));
/** Kleines Dreieck ganz in diesem Raum? Wände, Boden und Decke zählen nicht dazu, sonst sähe man durch das Haus hindurch. */
function einrichtung(v, o, { x, y, z }) {
  for (let e = o; e < o + 30; e += 10)
    if (v[e] < x[0] || v[e] > x[1] || v[e + 2] < y[0] || v[e + 2] > y[1] || v[e + 1] < z[0] || v[e + 1] > z[1])
      return false;
  return flaeche(v, o) < GROSS;
}
/** Doppelte Fläche eines Dreiecks */
function flaeche(v, o) {
  const ux = v[o + 10] - v[o],
    uy = v[o + 11] - v[o + 1],
    uz = v[o + 12] - v[o + 2],
    wx = v[o + 20] - v[o],
    wy = v[o + 21] - v[o + 1],
    wz = v[o + 22] - v[o + 2];
  return Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx);
}
