// Formen am Strom: Bett und Ufer als feines Band, das Wasser darüber, an der Mündung Netze, Boote, Fische und Salzlachen.
// Gerechnet wird in fluss.js; hier entsteht nur, was man sieht.
import * as THREE from 'three';
import { UFER, erzeugeMuendung, wurf } from './fluss.js';
import { Form, farbe, schild } from './formen.js';
import { umgebung } from './ortbau.js';
import { landton, steilheit } from './ortbild.js';
import { koernung } from './ortwelt.js';
import { entpacke, zufall } from './ort.js';

const { sin, cos, min, max, abs, hypot, PI, floor } = Math;
const mische = (a, b, u) => a.map((v, i) => v + (b[i] - v) * max(0, min(1, u)));
// prettier-ignore
const T = Object.fromEntries(Object.entries({ sand: '#c9b58a', kies: '#a8946c', nass: '#7d6c4a', tief: '#5b5d47', gras: '#6f9442', gras2: '#8aa552', holz: '#7a5230', latte: '#8d6a40', boot: '#7a5a38', segel: '#f3ead2', netz: '#c9b99a', salz: '#f7f4ec', kruste: '#e6dccb', lache: '#b9a79a', korb: '#a8824c', fisch: '#8fa3ad', fisch2: '#c9a86a' }).map(([k, v]) => [k, farbe(v)]));
T.haufen = T.salz.map((v) => v * 1.45); // auch auf der Schattenseite noch weiß

/** So weit reicht das Band über das Ufer hinaus; Flächen des groben Bodens, die ganz darin liegen, entfallen */
const UEBER = 84;
export const imBand = (a, breit) => abs(a) < breit + UFER + 42;
/** Stellen quer über den Strom, von links nach rechts */
function quer(breit, tief, innen, grob) {
  const rand = min(breit, 5 + 5 * tief),
    halb = [...Array.from({ length: innen }, (_, i) => ((breit - rand) * i) / innen), ...[1, 0.72, 0.48, 0.28, 0.12, 0].map((k) => breit - rand * k), ...[1.5, 3.5, 6, 10, 18, 30, 46, UFER, UFER + 11, UFER + UEBER].map((k) => breit + k)]; // prettier-ignore
  if (grob) return [-UFER - UEBER, -UFER, 0, UFER, UFER + UEBER].map((k) => (k ? k + Math.sign(k) * breit : 0));
  return [
    ...halb
      .slice(1)
      .reverse()
      .map((v) => -v),
    ...halb,
  ];
}
/**
 * Band aus Bett und Ufern. lauf(s) → [x, y, Richtung]; breite(s), tiefe(s), spiegel(s); boden(x, y); ton(x, y) → Farbe des Landes
 * hinter dem Ufer; strand(x) = 0 … 1: hier wächst kein Gras mehr
 */
export function bettform({
  stellen,
  lauf,
  breite,
  tiefe,
  spiegel,
  boden,
  ton,
  innen = 2,
  grob = false,
  strand = () => 0,
}) {
  const [p, n, c, ix] = [[], [], [], []];
  let breitZahl = 0;
  stellen.forEach((s, j) => {
    const [x, y, w] = lauf(s),
      b = breite(s),
      reihe = quer(b, tiefe(s), innen, grob);
    breitZahl = reihe.length;
    reihe.forEach((a, i) => {
      const [u, v] = [x - sin(w) * a, y + cos(w) * a],
        h = boden(u, v),
        N = [boden(u - 2, v) - boden(u + 2, v), 4, boden(u, v - 2) - boden(u, v + 2)],
        l = hypot(...N),
        d = abs(a) - b, // hinter der Wasserlinie
        fleck = zufall(floor(u / 7) * 31 + floor(v / 7) * 17),
        land = ton(u, v),
        gras = mische(mische(T.gras, T.gras2, fleck), land, strand(u)),
        unten = mische(T.sand, T.tief, (spiegel(s) - h) / 5);
      let t = d < 0 ? mische(mische(T.nass, T.sand, -d / 3), unten, -d / 9) : d < 3 ? mische(T.nass, T.kies, d / 3) : mische(T.kies, gras, (d - 3) / 9); // prettier-ignore
      // Das Grün läuft ungleich weit in das Land aus
      const saum = 26 + 15 * sin(s * 0.011 + (a < 0 ? 2 : -2)) + 9 * sin(s * 0.043 + a * 0.05);
      t = mische(t, land, (d - saum) / 52).map((q) => q * (0.9 + 0.2 * fleck));
      // Der letzte Streifen taucht unter den groben Boden
      p.push(u, i === 0 || i === reihe.length - 1 ? h - 6 : h, v);
      n.push(N[0] / l, N[1] / l, N[2] / l);
      c.push(...t);
      if (!j || !i) return;
      const k = j * reihe.length + i,
        m = k - reihe.length;
      ix.push(m - 1, m, k - 1, m, k, k - 1);
    });
  });
  return netzform(p, n, c, ix);
}
function netzform(p, n, c, ix, mehr = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  for (const [k, [werte, w]] of Object.entries(mehr)) g.setAttribute(k, new THREE.Float32BufferAttribute(werte, w));
  g.setIndex(ix);
  // Die Dreiecke zeigen nach oben, gleich in welcher Richtung der Strom läuft
  const [a, b, d] = [0, 1, 2].map((i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, ix[i]));
  if (b.sub(a).cross(d.sub(a)).y < 0) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  g.setIndex(ix);
  return g;
}
/** Wasserfläche als Band; bis = Stelle, an der sie im Meer aufgeht */
export function wasserform({ stellen, lauf, breite, tiefe, spiegel, boden, bis = Infinity, saum = 60, unten = 0.04 }) {
  const [p, n, ix, fluss] = [[], [], [], []],
    Q = [-1, -0.94, -0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85, 0.94, 1];
  stellen.forEach((s, j) => {
    const [x, y, w] = lauf(s),
      b = breite(s) + 0.8;
    Q.forEach((q, i) => {
      const [u, v] = [x - sin(w) * q * b, y + cos(w) * q * b],
        h = max(unten, spiegel(s));
      p.push(u, h, v);
      n.push(0, 1, 0);
      // Tiefe, Lage längs und quer, Sichtbarkeit
      fluss.push(boden ? max(0, h - boden(u, v)) : tiefe(s), s, q * b, min(1, max(0, (bis - s) / saum)));
      if (!j || !i) return;
      const k = j * Q.length + i,
        m = k - Q.length;
      ix.push(m - 1, m, k - 1, m, k, k - 1);
    });
  });
  return netzform(p, n, null, ix, { fluss: [fluss, 4] });
}
/** Das Meer um eine Stadt am Ufer */
export function meerform(R, h) {
  const ecken = [[-R, -R], [R, -R], [R, R], [-R, R]]; // prettier-ignore
  return netzform(ecken.flatMap(([x, y]) => [x, h, y]), ecken.flatMap(() => [0, 1, 0]), null, [0, 2, 1, 0, 3, 2], { fluss: [ecken.flatMap(([x, y]) => [12, x, y, 1]), 4] }); // prettier-ignore
}
/** Meer vor einer Küste: im Fenster mit der wahren Tiefe, damit es am Strand flach ausläuft, dahinter eine große Fläche */
export function kuestenform({ x0, x1, y0, y1, schritt, h, boden, R }) {
  const [p, n, ix, fluss] = [[], [], [], []],
    [nx, ny] = [Math.round((x1 - x0) / schritt), Math.round((y1 - y0) / schritt)],
    punkt = (x, y, t) => (p.push(x, h, y), n.push(0, 1, 0), fluss.push(t, x, y, 1), p.length / 3 - 1);
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const [x, y] = [x0 + i * schritt, y0 + j * schritt],
        k = punkt(x, y, max(0, h - boden(x, y)));
      if (i && j) ix.push(k - nx - 2, k - nx - 1, k - 1, k - nx - 1, k, k - 1);
    }
  for (const [a, b, c, d] of [
    [-R, x0, -R, R],
    [x0, x1, -R, y0],
    [x0, x1, y1, R],
  ]) {
    // prettier-ignore
    const k = punkt(a, c, 40);
    (punkt(b, c, 40), punkt(b, d, 40), punkt(a, d, 40));
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return netzform(p, n, null, ix, { fluss: [fluss, 4] });
}
/** Himmel und Zeit für das Wasser */
export function belebe(st, t, { himmel, licht, sonne }) {
  st.uniforms.zeit.value = t;
  st.uniforms.himmel.value.copy(himmel);
  st.uniforms.licht.value = licht;
  st.uniforms.sonne.value.copy(sonne);
}
/** Ebene für Meer oder Lache: gleiche Werte überall */
export function spiegelform(x, y, r, q, h, tief) {
  const [p, n, ix, fluss] = [[x, h, y], [0, 1, 0], [], [tief, x, y, 1]],
    N = 40;
  for (let i = 0; i <= N; i++) {
    const w = (i / N) * 2 * PI,
      [u, v] = [x + r * cos(w), y + q * sin(w)];
    p.push(u, h, v);
    n.push(0, 1, 0);
    fluss.push(tief * 0.4, u, v, 1);
    if (i) ix.push(0, i + 1, i);
  }
  return netzform(p, n, null, ix, { fluss: [fluss, 4] });
}
/** Wasser: durchsichtig, wo es flach ist; Wellen laufen mit dem Strom; am flachen Blickwinkel spiegelt der Himmel */
export function wasserstoff(wellen, { seicht = '#8fc3b4', tief = '#1f6d86', lauf = 1 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      wellen: { value: wellen },
      zeit: { value: 0 },
      laeuft: { value: lauf },
      seicht: { value: new THREE.Color(seicht) },
      tiefton: { value: new THREE.Color(tief) },
      himmel: { value: new THREE.Color('#9cc3dc') },
      sonne: { value: new THREE.Vector3(0.5, 0.75, 0.43) },
      licht: { value: 1 },
    },
    vertexShader: `attribute vec4 fluss; varying vec4 vFluss; varying vec3 vOrt;
      #include <fog_pars_vertex>
      void main() {
        vFluss = fluss; vOrt = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D wellen; uniform float zeit, licht, laeuft; uniform vec3 seicht, tiefton, himmel, sonne;
      varying vec4 vFluss; varying vec3 vOrt;
      #include <fog_pars_fragment>
      void main() {
        vec3 blick = cameraPosition - vOrt; float d = length(blick); blick /= d;
        vec2 q = vFluss.yz;
        vec2 a = texture2D(wellen, q * vec2(0.055, 0.075) - vec2(zeit * 0.16 * laeuft, zeit * 0.012)).xy - 0.5;
        vec2 b = texture2D(wellen, q.yx * vec2(0.021, 0.017) + vec2(zeit * 0.011, -zeit * 0.045 * laeuft)).xy - 0.5;
        vec2 c = texture2D(wellen, q * 0.0043 + zeit * 0.0021).xy - 0.5;
        float nah = 1.0 - smoothstep(60.0, 900.0, d);
        vec2 e = texture2D(wellen, q * vec2(0.19, 0.27) - vec2(zeit * 0.42 * laeuft, -zeit * 0.02)).xy - 0.5;
        float dicht_an = 1.0 - smoothstep(6.0, 70.0, d);
        vec2 kipp = a * 0.5 * nah + e * 0.55 * dicht_an + b * (0.24 + 0.2 * nah) + c * 0.22;
        vec3 n = normalize(vec3(kipp.x, 1.0, kipp.y));
        float schraeg = pow(1.0 - max(0.0, dot(n, blick)), 4.0);
        float t = clamp(vFluss.x / 5.0, 0.0, 1.0);
        vec3 ton = mix(seicht, tiefton, sqrt(t)) * (0.9 + 0.5 * (a.x + b.y) + 0.45 * e.x * dicht_an);
        ton = mix(ton, himmel, clamp(0.05 + 0.62 * schraeg, 0.0, 0.66));
        ton += vec3(1.0, 0.94, 0.8) * pow(max(0.0, dot(reflect(-normalize(sonne), n), blick)), 180.0) * 0.9;
        // Schaum, wo das Wasser am Ufer ausläuft
        float saum = (1.0 - smoothstep(0.0, 0.34, vFluss.x)) * smoothstep(0.44, 0.7, texture2D(wellen, q * 0.11 - vec2(zeit * 0.1 * laeuft, 0.0)).x);
        ton = mix(ton, vec3(0.93, 0.96, 0.95), saum * 0.42 * nah);
        float dicht = mix(0.3, 0.93, smoothstep(0.0, 4.5, vFluss.x)) + 0.4 * schraeg;
        gl_FragColor = vec4(ton * licht, min(0.97, dicht) * vFluss.w * smoothstep(-0.02, 0.05, vFluss.x));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

// ---------- Netze, Boote, Fische ----------
/** Rundes Wurfnetz vom Halbmesser 1, in der Mitte höher, als Linien */
function wurfnetz() {
  const p = [],
    h = (r) => 0.34 * (1 - r * r),
    P = (r, w) => [r * cos(w), h(r), r * sin(w)];
  for (let j = 1; j <= 7; j++)
    for (let i = 0; i < 32; i++) p.push(...P(j / 7, (i / 32) * 2 * PI), ...P(j / 7, ((i + 1) / 32) * 2 * PI));
  for (let i = 0; i < 32; i++) for (let j = 0; j < 7; j++) p.push(...P(j / 7, (i / 32) * 2 * PI), ...P((j + 1) / 7, (i / 32) * 2 * PI)); // prettier-ignore
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
}
/** Fischer { x, y, h, w, takt } werfen ihre Netze und ziehen sie ein; spiegel(x, y) = Höhe des Wassers */
export function wurfnetze(FISCHER, spiegel, merke) {
  const gruppe = new THREE.Group(),
    garn = merke(new THREE.LineBasicMaterial({ color: '#d8caa8', transparent: true, opacity: 0.75 })),
    bild = merke(wurfnetz()),
    netze = FISCHER.map(() => new THREE.LineSegments(bild, garn)),
    leinen = new THREE.LineSegments(
      merke(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(FISCHER.length * 6), 3))), // prettier-ignore
      garn,
    ),
    linie = leinen.geometry.attributes.position;
  leinen.frustumCulled = false;
  gruppe.add(...netze, leinen);
  return {
    gruppe,
    bewege(t, schabbat) {
      FISCHER.forEach((f, i) => {
        const q = schabbat ? null : wurf(t + f.takt * 3),
          m = netze[i];
        m.visible = !!q;
        if (!q) return linie.array.fill(0, i * 6, i * 6 + 6);
        const [a, b] = [f.x + q.vor * cos(f.w), f.y + q.vor * sin(f.w)],
          h = spiegel(a, b) + q.hoch;
        m.position.set(a, h, b);
        m.scale.set(q.gross * 6.5, 1 + 2.4 * (1 - q.gross), q.gross * 6.5);
        linie.array.set([f.x + 0.9 * cos(f.w), f.h + 2.7, f.y + 0.9 * sin(f.w), a, h + 0.34, b], i * 6);
      });
      linie.needsUpdate = true;
    },
  };
}
/** Schilf am Wasser: ein Büschel; orte [[x, y, h, größe, drehung], …] */
export function schilf(orte, stoff, merke) {
  const f = new Form(),
    [halm, dunkel, kolben] = ['#8fa457', '#66803f', '#6d4a2c'].map(farbe);
  for (let i = 0; i < 15; i++) {
    const w = i * 2.4,
      r = 0.15 + 0.75 * zufall(i),
      [x, y] = [r * cos(w), r * sin(w)],
      h = 2.2 + 1.9 * zufall(i + 5),
      n = 0.35 + 0.5 * zufall(i + 9),
      [q, s] = [-sin(w) * 0.036, cos(w) * 0.036],
      m = [x + n * 0.3 * cos(w), y + n * 0.3 * sin(w), h * 0.6],
      o = [x + n * cos(w), y + n * sin(w), h],
      hoch = Array(4).fill([0.2 * cos(w), 0.95, 0.2 * sin(w)]);
    f.viereck([x - q, y - s, -0.4], [x + q, y + s, -0.4], [m[0] + q, m[1] + s, m[2]], [m[0] - q, m[1] - s, m[2]], i % 2 ? halm : dunkel, undefined, hoch); // prettier-ignore
    f.viereck([m[0] - q, m[1] - s, m[2]], [m[0] + q, m[1] + s, m[2]], o, o, halm, undefined, hoch);
    if (i % 6 === 0) f.walze([m[0], m[1], h * 0.6], [m[0], m[1], h * 1.08], 0.022, 0.016, halm, 3, false);
    if (i % 6 === 0) f.walze([m[0], m[1], h * 0.86], [m[0], m[1], h * 1.0], 0.062, 0.055, kolben, 7);
  }
  const n = merke(new THREE.InstancedMesh(merke(f.fertig()), stoff, orte.length)),
    M = new THREE.Matrix4(),
    G = new THREE.Vector3();
  orte.forEach(([x, y, h, g, w], i) =>
    n.setMatrixAt(
      i,
      M.makeRotationY(w)
        .scale(G.set(g, g, g))
        .setPosition(x, h, y),
    ),
  );
  n.receiveShadow = true;
  n.computeBoundingSphere();
  return n;
}
/** Wo Schilf steht: in Gruppen dicht am Wasser, zwischen den Gruppen bleibt das Ufer offen */
export function schilforte({ von, bis, schritt, lauf, breite, boden, frei = () => true }) {
  const aus = [];
  for (let s = von, k = 0; s < bis; s += schritt)
    for (const seite of [-1, 1]) {
      const z = (q) => zufall(++k * 1.31 + q);
      if (zufall(floor(s / 34) * 3.7 + seite) < 0.45) continue;
      const [x, y, w] = lauf(s + z(1) * schritt),
        a = seite * (breite(s) - 1.6 + z(2) * 5),
        p = [x - sin(w) * a, y + cos(w) * a];
      if (frei(...p)) aus.push([...p, boden(...p), 0.75 + z(3) * 0.6, z(4) * 6.3]);
    }
  return aus;
}
/** Boden aus der Nähe: Erde und Gras als Bild, dazu das Korn wie um die Städte */
export const uferkorn = (bild) => (p) => {
  koernung(p);
  p.uniforms.krume = { value: bild };
  p.fragmentShader = p.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform sampler2D krume;')
    .replace(
      '#include <alphamap_fragment>',
      `{
        float weg = 1.0 - smoothstep(60.0, 420.0, distance(cameraPosition, vOrt));
        float a = texture2D(krume, vOrt.xz * 0.19).r, b = texture2D(krume, vOrt.zx * 0.031 + 0.3).r;
        diffuseColor.rgb *= mix(1.0, (0.5 + a) * (0.62 + 0.76 * b), 0.3 + 0.6 * weg);
      }
      #include <alphamap_fragment>`,
    );
};
function fischform() {
  const f = new Form(),
    // Leib als Spindel, Schwanzflosse, Rücken
    R = [[-1.5, 0.05], [-0.9, 0.26], [-0.1, 0.44], [0.7, 0.36], [1.25, 0.14], [1.45, 0.02]]; // prettier-ignore
  for (let i = 0; i < R.length - 1; i++)
    for (let k = 0; k < 8; k++) {
      const w = (q) => (q / 8) * 2 * PI,
        e = (r, q) => [r[0], r[1] * 0.62 * cos(w(q)), r[1] * sin(w(q))];
      f.viereck(e(R[i], k), e(R[i + 1], k), e(R[i + 1], k + 1), e(R[i], k + 1), sin(w(k + 0.5)) > 0 ? T.fisch : T.salz);
    }
  f.viereck([-1.4, 0, 0], [-2.2, 0, 0.62], [-1.95, 0, 0], [-2.2, 0, -0.62], T.fisch);
  f.viereck([0.5, 0, 0.36], [-0.1, 0, 0.75], [-0.6, 0, 0.6], [-0.5, 0, 0.3], T.fisch);
  return f.fertig();
}
/** Offenes Holzboot mit Segel, Bug nach +x */
function bootform() {
  const f = new Form(),
    L = [
      [-9, 2.2, 2.6],
      [-6, 3, 2],
      [0, 3.4, 1.8],
      [6, 2.7, 2.2],
      [9.5, 0.15, 3.4],
    ]; // Länge, halbe Breite, Bordhöhe // prettier-ignore
  for (let i = 0; i < L.length - 1; i++)
    for (const s of [-1, 1]) {
      const [a, b] = [L[i], L[i + 1]],
        rand = (q) => [q[0], s * q[1], q[2]],
        kiel = (q) => [q[0] * 0.92, s * q[1] * 0.5, -0.8];
      f.viereck(kiel(a), kiel(b), rand(b), rand(a), T.boot);
      f.viereck(kiel(b), kiel(a), rand(a), rand(b), T.latte);
      f.viereck([a[0], 0, 0.3], [b[0], 0, 0.3], [b[0], s * b[1] * 0.7, 0.3], [a[0], s * a[1] * 0.7, 0.3], T.latte);
    }
  f.quader({ x: -4.5, y: 0, l: 1.2, t: 5.4 }, 1.3, 1.6, T.latte);
  f.quader({ x: 3.2, y: 0, l: 1.2, t: 5.4 }, 1.3, 1.6, T.latte);
  f.viereck([-9, -2.2, 2.6], [-9, 2.2, 2.6], [-8.3, 1.1, -0.8], [-8.3, -1.1, -0.8], T.boot);
  f.walze([1, 0, 0], [1, 0, 17], 0.28, 0.16, T.holz, 6);
  f.walze([1, 0, 4], [-7.5, 0.6, 4.4], 0.14, 0.12, T.holz, 5);
  // Segel, vom Wind ein wenig gewölbt
  const S = (u, v) => [1 - 8 * u * (1 - v), 1.7 * sin(PI * min(1, u * 1.2)) * (1 - v * 0.7), 4.4 + 11.6 * v];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) f.viereck(S(i / 5, j / 5), S((i + 1) / 5, j / 5), S((i + 1) / 5, (j + 1) / 5), S(i / 5, (j + 1) / 5), T.segel); // prettier-ignore
  return f.fertig();
}
/** Netze zum Trocknen: ausgebreitet am Boden oder an Stangen; dazu Körbe mit Fischen */
function netzplaetze(W) {
  const f = new Form(),
    p = [],
    strich = (a, b) => p.push(a[0], a[2], a[1], b[0], b[2], b[1]);
  W.NETZE.forEach(({ x, y, w, haengt }, i) => {
    const P = (a, b, z = 0) => {
      const [u, v] = [x + a * cos(w) - b * sin(w), y + a * sin(w) + b * cos(w)];
      return [u, v, W.boden(u, v) + z];
    };
    if (haengt) {
      for (const b of [-14, 0, 14]) f.walze(P(0, b, -1), P(0, b, 8.4), 0.32, 0.26, T.holz, 6);
      f.walze(P(0, -14.6, 7.9), P(0, 14.6, 7.9), 0.16, 0.16, T.holz, 5);
      const N = (b, z) => P(0.5 * sin(b * 0.6), b, z * (1 - 0.13 * abs(sin((b / 14) * PI))));
      for (let b = -14; b <= 14; b += 0.8) for (let z = 1.6; z < 7.6; z += 1.2) strich(N(b, z), N(b, z + 1.2));
      for (let z = 1.6; z < 7.9; z += 0.8) for (let b = -14; b < 14; b += 1.6) strich(N(b, z), N(b + 1.6, z));
    } else {
      const N = (a, b) => P(a, b, 0.22 + 0.1 * sin(a * 1.7 + b));
      for (let a = -11; a <= 11; a += 0.9) for (let b = -14; b < 14; b += 3.5) strich(N(a, b), N(a, b + 3.5));
      for (let b = -14; b <= 14; b += 0.9) for (let a = -11; a < 11; a += 2.75) strich(N(a, b), N(a + 2.75, b));
      for (const [a, b] of [
        [-11, -14],
        [11, -14],
        [-11, 14],
        [11, 14],
      ])
        f.kugel(P(a, b, 0.4), 0.6, T.kies, 6); // Steine an den Ecken // prettier-ignore
    }
    korb(f, P(-15, i % 2 ? 8 : -8), i);
  });
  W.FISCHER.forEach((q, i) => i % 2 && korb(f, [q.x - 4 * cos(q.w) + 2, q.y - 4 * sin(q.w) + 2, W.boden(q.x - 4 * cos(q.w) + 2, q.y - 4 * sin(q.w) + 2)], i)); // prettier-ignore
  return [f.fertig(), new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3))];
}
function korb(f, [x, y, h], saat) {
  f.walze([x, y, h], [x, y, h + 1.5], 1.05, 1.35, T.korb, 10);
  for (let i = 0; i < 7; i++) {
    const w = zufall(saat * 7 + i) * 6.3;
    f.walze([x - 0.75 * cos(w), y - 0.75 * sin(w), h + 1.6], [x + 0.8 * cos(w), y + 0.8 * sin(w), h + 1.72 + i * 0.05], 0.2, 0.08, i % 3 ? T.fisch : T.fisch2, 5); // prettier-ignore
  }
}
/** Rund um die Lachen: Boden mit weißer Kruste, Haufen von Salz, Schieber und Körbe */
function salzfeld(W) {
  const L = W.LACHEN,
    [x0, x1, y0, y1] = [min(...L.map((l) => l.x - 78)), max(...L.map((l) => l.x + 78)), min(...L.map((l) => l.y - 78)), max(...L.map((l) => l.y + 78))], // prettier-ignore
    M = 3.5,
    [w, t] = [Math.ceil((x1 - x0) / M) + 1, Math.ceil((y1 - y0) / M) + 1],
    [p, n, c, ix] = [[], [], [], []],
    f = new Form();
  for (let j = 0; j < t; j++)
    for (let i = 0; i < w; i++) {
      const [x, y] = [x0 + i * M, y0 + j * M],
        am = i === 0 || j === 0 || i === w - 1 || j === t - 1,
        N = [W.boden(x - 2, y) - W.boden(x + 2, y), 4, W.boden(x, y - 2) - W.boden(x, y + 2)],
        l = hypot(...N),
        nah = min(...L.map((q) => hypot((x - q.x) / q.r, (y - q.y) / q.q))),
        z = zufall(i * 13.7 + j * 5.1);
      p.push(x, W.boden(x, y) - (am ? 6 : 0), y);
      n.push(N[0] / l, N[1] / l, N[2] / l);
      const land = landfarbe(W, x, y);
      c.push(...mische(nah < 0.86 ? mische(T.lache, T.kruste, nah) : mische(T.salz, land, (nah - 1.05 - z * 0.16) / 0.55), T.salz, nah > 1.2 && nah < 2.4 && z > 0.86 ? 0.5 : 0)); // prettier-ignore
      if (i && j) {
        const [k, m] = [j * w + i, (j - 1) * w + i];
        ix.push(m - 1, m, k - 1, m, k, k - 1);
      }
    }
  L.forEach((l, i) => {
    for (let k = 0; k < 4; k++) {
      const a = 0.9 + k * 0.42 + i,
        [x, y] = [l.x + l.r * 1.32 * cos(a), l.y + l.q * 1.36 * sin(a)],
        h = W.boden(x, y),
        g = 1.6 + zufall(i * 5 + k) * 1.5;
      f.walze([x, y, h - 0.3], [x, y, h + g * 0.95], g * 1.5, 0.12, T.haufen, 14, false);
    }
    const [x, y] = [l.x - l.r * 1.25, l.y - 3];
    f.walze([x, y, W.boden(x, y)], [x, y, W.boden(x, y) + 1.4], 1, 1.3, T.korb, 10);
    f.walze([x, y, W.boden(x, y) + 1.4], [x, y, W.boden(x, y) + 2], 1.15, 0.1, T.haufen, 10, false);
    f.walze([x + 2, y + 5, W.boden(x + 2, y + 5) + 0.2], [x + 7, y + 8, W.boden(x + 7, y + 8) + 0.4], 0.12, 0.12, T.holz, 5); // prettier-ignore
  });
  return { boden: netzform(p, n, c, ix), dinge: f.fertig(), feld: [x0, x1, y0, y1] };
}
const F = new THREE.Color();
function landfarbe(W, x, y) {
  const t = landton(W, x, y, steilheit(W, x, y, 30));
  F.setRGB(...t.map((q) => q / 255), THREE.SRGBColorSpace);
  return [F.r, F.g, F.b];
}

// ---------- Die Welt an der Mündung ----------
let geladen = null;
/** Gelände der Mündung holen; ein Fehlschlag wird nicht gemerkt */
export function ladeMuendung() {
  geladen ??= fetch(new URL('../blaupause/data/land/muendung.hoehe', document.baseURI))
    .then((a) => {
      if (!a.ok) throw new Error('muendung.hoehe: ' + a.status);
      return a.arrayBuffer();
    })
    .then(entpacke)
    .then(erzeugeMuendung)
    .catch((e) => {
      geladen = null;
      throw e;
    });
  return geladen;
}
export function baueMuendung(W, { stoff, wellen, krume, pflanzen, klein }) {
  const gruppe = new THREE.Group(),
    weg = [],
    merke = (x) => (weg.push(x), x),
    netz = (form, st, schatten = true) => {
      const n = new THREE.Mesh(merke(form), st);
      n.castShadow = schatten;
      n.receiveShadow = true;
      gruppe.add(n);
      return n;
    },
    grund = merke(stoff({ side: THREE.DoubleSide })),
    nassfisch = merke(stoff({ side: THREE.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false })), // prettier-ignore
    dinge = merke(stoff({ side: THREE.DoubleSide })),
    fern = merke(stoff({ polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));
  grund.onBeforeCompile = uferkorn(krume);
  fern.onBeforeCompile = koernung;
  const salz = salzfeld(W),
    { lauf, muendung } = W,
    ENDE = muendung + 330;
  // Grober Boden; das Band am Strom und das Salzfeld sind ausgespart
  {
    const { n, schritt: M, x0, y0 } = W.nah,
      [p, no, c, ix] = [[], [], [], []],
      drin = new Uint8Array(n * n),
      [sx0, sx1, sy0, sy1] = salz.feld;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const [x, y] = [x0 + i * M, y0 + j * M],
          [s, d] = W.naechst(x, y),
          H = W.boden,
          v = [H(x - M, y) - H(x + M, y), 2 * M, H(x, y - M) - H(x, y + M)],
          l = hypot(...v);
        p.push(x, H(x, y), y);
        no.push(v[0] / l, v[1] / l, v[2] / l);
        c.push(...(H(x, y) < -0.5 ? mische(T.sand, T.tief, -H(x, y) / 5) : landfarbe(W, x, y))); // wie das Bett des Stroms
        drin[j * n + i] =
          (s > 1 && s < ENDE - 1 && imBand(d, W.breite(s))) || (x > sx0 && x < sx1 && y > sy0 && y < sy1);
        if (i && j) {
          const k = j * n + i;
          if (drin[k] && drin[k - 1] && drin[k - n] && drin[k - n - 1]) continue;
          ix.push(k - n - 1, k - 1, k - n, k - n, k - 1, k);
        }
      }
    netz(netzform(p, no, c, ix), fern, false);
  }
  netz(umgebung(W), fern, false);
  const stellen = [];
  for (let s = 0; s < ENDE; s += s > muendung - 760 ? 14 : 30) stellen.push(s);
  stellen.push(ENDE);
  const maesse = { stellen, lauf: (s) => lauf.ort(s), breite: W.breite, tiefe: W.tiefe, spiegel: W.spiegel, boden: W.boden }; // prettier-ignore
  netz(bettform({ ...maesse, ton: (x, y) => landfarbe(W, x, y), innen: 20 }), grund, false);
  netz(salz.boden, grund, false);
  netz(salz.dinge, dinge);
  // Wasser: Meer, Strom, Lachen
  const nass = merke(wasserstoff(wellen)),
    see = merke(wasserstoff(wellen, { lauf: 0.15, seicht: '#7fbfb6', tief: '#1b6384' })),
    still = merke(wasserstoff(wellen, { lauf: 0, seicht: '#e2cfc4', tief: '#a9857f' })),
    glas = (form, st, ordnung) => {
      const n = new THREE.Mesh(merke(form), st);
      n.renderOrder = ordnung;
      gruppe.add(n);
    };
  {
    // Das Meer: nahe am Ufer engmaschig, damit es dort durchsichtig ausläuft
    const [p, n, ix, fluss] = [[], [], [], []],
      A = W.halb,
      X = [-41600, -A, ...Array.from({ length: 76 }, (_, i) => -900 + i * 40), A, 41600],
      Y = [-41600, ...Array.from({ length: 126 }, (_, i) => -A + i * 80), 41600];
    Y.forEach((y, j) =>
      X.forEach((x, i) => {
        const innen = max(abs(x), abs(y)) < A - 60;
        p.push(x, 0, y);
        n.push(0, 1, 0);
        fluss.push(innen ? max(0, -W.boden(x, y)) : 12, x, y, 1);
        if (i && j) {
          const [k, m] = [j * X.length + i, (j - 1) * X.length + i];
          ix.push(m - 1, m, k - 1, m, k, k - 1);
        }
      }),
    );
    glas(netzform(p, n, null, ix, { fluss: [fluss, 4] }), see, 1);
  }
  glas(
    wasserform({ ...maesse, bis: muendung + 150, saum: 300, stellen: stellen.filter((s) => s <= muendung + 160) }),
    nass,
    2,
  );
  for (const l of W.LACHEN) glas(spiegelform(l.x, l.y, l.r * 1.03, l.q * 1.03, l.h - 0.35, 0.5), still, 2);
  // Netze und Körbe
  const garn = merke(new THREE.LineBasicMaterial({ color: '#d8caa8', transparent: true, opacity: 0.75 })),
    [koerbe, ausgebreitet] = netzplaetze(W);
  netz(koerbe, dinge);
  gruppe.add(new THREE.LineSegments(merke(ausgebreitet), garn));
  const wuerfe = wurfnetze(W.FISCHER, (x, y) => max(0, W.spiegel(W.naechst(x, y)[0])), merke);
  gruppe.add(wuerfe.gruppe);
  const boote = merke(new THREE.InstancedMesh(merke(bootform()), dinge, W.BOOTE.length)),
    fische = merke(
      new THREE.InstancedMesh(
        merke(fischform()),
        nassfisch,
        W.SCHWAERME.reduce((s, q) => s + q.n, 0),
      ),
    );
  boote.castShadow = true;
  boote.frustumCulled = fische.frustumCulled = false;
  fische.renderOrder = 3; // durch das Wasser gesehen
  gruppe.add(boote, fische);
  const rohr = schilforte({ von: 900, bis: muendung - 70, schritt: 5, lauf: maesse.lauf, breite: W.breite, boden: W.boden, frei: (x, y) => W.FISCHER.every((f) => hypot(f.x - x, f.y - y) > 9) }); // prettier-ignore
  gruppe.add(schilf(rohr, dinge, merke));
  // Bäume: gleiche Arten wie am Oberlauf
  const nahB = new Map(),
    M4 = new THREE.Matrix4(),
    G = new THREE.Vector3();
  let gesetzt = null;
  function setzeBaeume(x, y, zuFuss) {
    const [a, b] = [Math.round(x / 40), Math.round(y / 40)],
      k = `${a}|${b}|${zuFuss}`;
    if (k === gesetzt) return false;
    gesetzt = k;
    const eimer = new Map();
    for (const q of W.baeume) {
      const d = hypot(q.x - x, q.y - y),
        stufe = zuFuss && d < (klein ? 62 : 95) ? 2 : d < (klein ? 260 : 420) ? 1 : 0,
        key = q.art * 3 + stufe;
      if (!eimer.has(key)) eimer.set(key, []);
      eimer.get(key).push(q);
    }
    for (const n of nahB.values()) for (const m of n) m.visible = false;
    for (const [key, liste] of eimer) {
      let netze = nahB.get(key);
      const art = floor(key / 3);
      if (!netze || netze[0].instanceMatrix.count < liste.length) {
        netze?.forEach((m) => (m.removeFromParent(), m.dispose()));
        netze = pflanzen(art, key % 3).map(([form, st]) => {
          const m = new THREE.InstancedMesh(form, st, Math.ceil(liste.length * 1.4) + 8);
          m.castShadow = key % 3 > 0;
          m.receiveShadow = true;
          m.frustumCulled = false;
          gruppe.add(m);
          return m;
        });
        nahB.set(key, netze);
      }
      liste.forEach((q, i) => {
        M4.makeRotationY(q.dreh)
          .scale(G.set(q.g, q.g, q.g))
          .setPosition(q.x, W.boden(q.x, q.y), q.y);
        for (const m of netze) m.setMatrixAt(i, M4);
      });
      for (const m of netze) {
        m.count = liste.length;
        m.visible = true;
        m.instanceMatrix.needsUpdate = true;
      }
    }
    return true;
  }
  // Schilder
  const schilder = new THREE.Group();
  for (const [zeilen, x, y, h, bis] of [
    [['נַחַל', 'Der Strom'], ...lauf.ort(muendung - 900).slice(0, 2), 90, 9000],
    [['יָם הַמֶּלַח', 'Salzmeer, geheilt'], W.ort[0] + 1500, W.ort[1] + 100, 160, 30000],
    [['בִּצֹּאתָיו וּגְבָאָיו', 'Lachen für das Salz'], W.LACHEN[2].x, W.LACHEN[2].y, 46, 4000],
    [['מִשְׁטוֹחַ לַחֲרָמִים', 'Platz für die Netze'], W.NETZE[2].x, W.NETZE[2].y, 40, 3000],
  ]) {
    const s = schild(zeilen, { gross: 0.028 });
    s.position.set(x, W.boden(x, y) + h, y);
    s.userData = { bis };
    schilder.add(s);
  }
  gruppe.add(schilder);
  const Q = new THREE.Quaternion(),
    OBEN = new THREE.Vector3(0, 1, 0),
    P = new THREE.Vector3(),
    setze = (m, i, x, h, y, w, g = 1) => m.setMatrixAt(i, M4.compose(P.set(x, h, y), Q.setFromAxisAngle(OBEN, -w), G.set(g, g, g))); // prettier-ignore
  return {
    ort: W,
    gruppe,
    schilder,
    baeume: W.baeume.length,
    /** Alles, was sich bewegt, zur Zeit t; am Schabbat ruhen Netze und Boote. true = Schatten neu */
    bewege(t, x, y, { schabbat, zuFuss, himmel, licht, sonne }) {
      for (const m of [nass, see, still]) belebe(m, t, { himmel, licht, sonne });
      wuerfe.bewege(t, schabbat);
      W.BOOTE.forEach((q, i) => {
        const w = schabbat ? 0 : t * 0.012 * (i % 2 ? 1 : -1) + i;
        setze(boote, i, q.x + (schabbat ? 0 : 60 * cos(w)), 0.1 + 0.12 * sin(t * 0.9 + i), q.y + (schabbat ? 0 : 60 * sin(w)), schabbat ? q.w : w + (i % 2 ? PI / 2 : -PI / 2)); // prettier-ignore
      });
      boote.instanceMatrix.needsUpdate = true;
      let k = 0;
      W.SCHWAERME.forEach((q, i) => {
        for (let j = 0; j < q.n; j++) {
          const r = q.r * (0.45 + 0.6 * zufall(i * 11 + j)),
            w = q.sinn * t * (0.16 + 0.12 * zufall(j + i)) + j * 0.9 + i,
            [x, y] = [q.x + r * cos(w), q.y + r * 0.62 * sin(w)],
            hoch = q.h > 0 ? max(0, W.spiegel(W.naechst(x, y)[0])) : 0;
          setze(fische, k++, x, hoch - 0.55 - 0.6 * zufall(j), y, w + (q.sinn * PI) / 2, 0.4 + 0.42 * zufall(i + j * 3)); // prettier-ignore
        }
      });
      fische.instanceMatrix.needsUpdate = true;
      return setzeBaeume(x, y, zuFuss);
    },
    beschilder(p, zuFuss) {
      for (const s of schilder.children) {
        const d = p.distanceTo(s.position),
          { bis } = s.userData;
        s.visible = d < (zuFuss ? min(bis, 1100) : bis) && d > min(160, bis * 0.03);
      }
    },
    entferne() {
      for (const n of [...nahB.values()].flat()) n.dispose();
      for (const w of weg) w.dispose();
      for (const s of schilder.children) (s.material.map.dispose(), s.material.dispose());
      gruppe.removeFromParent();
    },
  };
}
