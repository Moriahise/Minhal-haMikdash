// Der Lichtraum: Wo wenig Himmel zu sehen ist, ist es dunkel, und Wände geben Licht weiter. Zwei Raster decken das Mikdash:
// ein grobes über den ganzen Berg, ein feines über Höfe und Haus. Gerechnet wird im Hintergrund (lichtrechnung.js);
// bis das Ergebnis da ist, und in allen anderen Ansichten, gilt überall offener Himmel.
import * as THREE from 'three';
import { HEICHAL, MOKED } from '../../mikdash/masse.js';
import { raster } from './lichtrechnung.js';

// x = Osten, y = Höhe, z = Süden, in Ellen
const NETZE = [raster([-112, -4, -128], [416, 124, 400], 4), raster([-16, 2, -34], [340, 74, 152], 2)],
  OFFEN = [0.64, 0.34], // gemessen über freiem, hellem Pflaster: mittlere Helligkeit, Anteil von oben (doppelt)
  REST = 0.07; // ganz schwarz wird es nirgends, das Auge gewöhnt sich

// Räume, in denen Feuer brennt: Dort geben Wände und Decke auch dessen Licht weiter. [ab, bis, Feuer, Reichweite, Stärke]
const { kodesch, innen, boden } = HEICHAL,
  FEUERRAEUME = [
    // die Menora im Süden; das Gold der Wände trägt ihr Licht durch den ganzen Raum
    [
      [kodesch[0] - 1, boden - 1, innen[0] - 0.5],
      [kodesch[1] + 0.5, boden + 41, innen[1] + 0.5],
      [76, boden + 3, innen[1] - 2.5],
      13,
      1.5,
    ],
    [
      [MOKED.x0, MOKED.z - 1, MOKED.y0],
      [MOKED.x1, MOKED.z + MOKED.h + 12, MOKED.y1],
      [MOKED.feuer[0], MOKED.z + 2, MOKED.feuer[1]],
      9,
      0.8,
    ],
  ];

const feld = ({ n }) => {
  const t = new THREE.Data3DTexture(new Uint8Array([128, 171, 128, 163]), 1, 1, 1);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  t.userData = { n };
  return t;
};
/** Kasten je Lampe, außerhalb dessen sie nichts beleuchtet; feuer.js setzt ihn. Ab der Wandfläche fällt ihr Licht in 0,9 Ellen auf null. */
export const LAMPENRAUM = {
  ab: Array.from({ length: 4 }, () => new THREE.Vector3(-1e6, -1e6, -1e6)),
  bis: Array.from({ length: 4 }, () => new THREE.Vector3(1e6, 1e6, 1e6)),
};
const PUNKTLICHT = 'getPointLightInfo( pointLight, geometryPosition, directLight );',
  WIRKUNG = 'RE_Direct( directLight,',
  LICHTER = THREE.ShaderChunk.lights_fragment_begin
    .replace(
      PUNKTLICHT,
      PUNKTLICHT +
        `
		{vec3 r=min(vLichtort-uLampeAb[ i ],uLampeBis[ i ]-vLichtort);directLight.color*=smoothstep(-.9,0.,min(r.x,min(r.y,r.z)));}`,
    )
    // Die erste Stelle gehört zu den Lampen: Wohin kein Licht fällt, am Tag also fast überall, wird nichts gerechnet.
    .replace(WIRKUNG, 'if(directLight.color.r>0.)' + WIRKUNG);
const werte = {
  uLampeAb: { value: LAMPENRAUM.ab },
  uLampeBis: { value: LAMPENRAUM.bis },
  uLichtGrob: { value: feld(NETZE[0]) },
  uLichtFein: { value: feld(NETZE[1]) },
  uLichtAn: { value: 0 },
  uFeuer: { value: 1 },
};
const vec = (l) => `vec3(${l.map((v) => v.toFixed(3)).join()})`;
const [G, H] = NETZE;
const FRAGMENT = `
varying vec3 vLichtort;uniform highp sampler3D uLichtGrob,uLichtFein;uniform float uLichtAn,uFeuer;uniform vec3 uLampeAb[4],uLampeBis[4];
const vec3 FEUERFARBE=vec3(1.,.55,.22);
vec4 lichtBei(vec3 p,vec3 n){
 vec3 g=(p+n*${(G.z * 0.8).toFixed(1)}-${vec(G.ab)})/${vec(G.mass)},f=(p+n*${(H.z * 0.8).toFixed(1)}-${vec(H.ab)})/${vec(H.mass)};
 vec3 r=min(f,1.-f)*${vec(H.mass)};float t=clamp(min(r.x,min(r.y,r.z))/8.,0.,1.);
 vec4 l=t<1.?texture(uLichtGrob,clamp(g,0.,1.)):vec4(0.);if(t>0.)l=mix(l,texture(uLichtFein,f),t);
 return vec4(l.xyz*2.-${(256 / 255).toFixed(5)},l.w);}
vec4 feuerschein(vec3 p){vec4 s=vec4(0.);vec3 r;
${FEUERRAEUME.map(([a, b, f, weit, kraft]) => ` r=min(p-${vec(a)},${vec(b)}-p);if(min(r.x,min(r.y,r.z))>0.){r=(${vec(f)}-p)/${weit.toFixed(1)};s=vec4(normalize(r),${kraft.toFixed(2)}/(1.+dot(r,r)));}`).join(' ')}
 return s*vec4(1.,1.,1.,uFeuer);}
float lichtAnteil(vec4 l,vec3 n){return uLichtAn<.5?1.:mix(${REST},1.,clamp((l.w+dot(l.xyz,n))/(${OFFEN[0]}+${OFFEN[1]}*n.y),0.,1.1));}
`;
/** Lässt ein Standardmaterial den Lichtraum beachten. Muss nach allen anderen Eingriffen in den Shader gerufen werden. */
export function mitLichtraum(m) {
  const vorher = m.onBeforeCompile,
    schluessel = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = function (s, r) {
    vorher?.call(this, s, r);
    Object.assign(s.uniforms, werte);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLichtort;').replace(
      '#include <project_vertex>',
      `#include <project_vertex>
        vec4 lichtort=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        lichtort=instanceMatrix*lichtort;
        #endif
        vLichtort=(modelMatrix*lichtort).xyz;`,
    );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAGMENT)
      .replace('#include <lights_fragment_begin>', LICHTER)
      .replace(
        '#include <lights_fragment_end>',
        `vec3 weltnormale=inverseTransformDirection(normal,viewMatrix);
      vec4 raumlicht=lichtBei(vLichtort,inverseTransformDirection(nonPerturbedNormal,viewMatrix));
      float anteil=lichtAnteil(raumlicht,weltnormale);
      vec4 feuer=uLichtAn<.5?vec4(0.):feuerschein(vLichtort);feuer.w*=1.-min(1.,raumlicht.w*1.4);
      irradiance=irradiance*anteil+FEUERFARBE*feuer.w*(.6+.4*dot(feuer.xyz,weltnormale));
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
      vec3 spiegel=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
      radiance*=.5*(anteil+lichtAnteil(raumlicht,spiegel));
      radiance+=FEUERFARBE*feuer.w*(.1+.75*pow(max(0.,.5+.5*dot(feuer.xyz,spiegel)),5.));
      #endif
      #include <lights_fragment_end>`,
      );
  };
  m.customProgramCacheKey = () => 'lichtraum|' + (schluessel ? schluessel() : '');
  return m;
}

export class Lichtraum {
  constructor() {
    this.fertig = new Map(); // Bauzustand → Bytes je Raster
    this.nr = 0;
    this.auftrag = null;
    this.gezeigt = null;
  }
  /** Bei jedem Bild: passt der Lichtraum zum gezeigten Bau? key = null in allen Ansichten ohne Lichtraum */
  setze(key, ecken, t = 0) {
    werte.uFeuer.value = 0.93 + 0.05 * Math.sin(t * 9.1) * Math.sin(t * 3.7) + 0.03 * Math.sin(t * 21);
    if (key === null) return void (werte.uLichtAn.value = 0);
    const da = this.fertig.get(key);
    if (da && this.gezeigt !== key) this.zeige(key, da);
    werte.uLichtAn.value = this.gezeigt ? 1 : 0;
    if (!da && this.auftrag !== key) this.rechne(key, ecken);
  }
  zeige(key, bytes) {
    this.gezeigt = key;
    ['uLichtGrob', 'uLichtFein'].forEach((name, i) => {
      const t = werte[name].value,
        [width, height, depth] = NETZE[i].n;
      if (t.image.width !== width) t.dispose();
      t.image = { data: bytes[i], width, height, depth };
      t.needsUpdate = true;
    });
  }
  rechne(key, ecken) {
    this.auftrag = key;
    try {
      this.arbeiter ||= new Worker(new URL('./lichtarbeiter.js', import.meta.url), { type: 'module' });
    } catch (e) {
      console.info('Lichtraum nicht verfügbar, überall gilt offener Himmel.', e);
      return;
    }
    const nr = ++this.nr,
      bytes = [],
      orte = new Float32Array((ecken.length / 10) * 3);
    let n = 0;
    for (let i = 0; i < ecken.length; i += 30) {
      const stoff = Math.round(ecken[i + 9]);
      if (stoff === 3 || stoff === 4) continue; // Wasser und Leuchtendes werfen keinen Schatten
      for (let j = 0; j < 30; j += 10) {
        orte[n++] = ecken[i + j];
        orte[n++] = ecken[i + j + 1];
        orte[n++] = ecken[i + j + 2];
      }
    }
    const teil = orte.slice(0, n);
    this.arbeiter.onmessage = ({ data }) => {
      if (data.nr !== nr) return;
      bytes[data.i] = data.bytes;
      if (bytes.filter(Boolean).length < NETZE.length) return;
      this.fertig.set(key, bytes);
      if (this.fertig.size > 6) this.fertig.delete(this.fertig.keys().next().value);
    };
    this.arbeiter.postMessage({ nr, orte: teil, netze: NETZE }, [teil.buffer]);
  }
  get an() {
    return werte.uLichtAn.value > 0;
  }
  /** Helligkeit an einem Ort: 1 unter freiem Himmel, 0 in völligem Dunkel (x Osten, h Höhe, y Süden) */
  bei(x, h, y) {
    if (!werte.uLichtAn.value) return 1;
    const bytes = this.fertig.get(this.gezeigt);
    if (!bytes) return 1;
    for (const i of [1, 0]) {
      const { ab, z, n } = NETZE[i],
        [a, b, c] = [x, h, y].map((v, k) => Math.floor((v - ab[k]) / z));
      if (a < 0 || b < 0 || c < 0 || a >= n[0] || b >= n[1] || c >= n[2]) continue;
      return Math.min(1, bytes[i][(a + n[0] * (b + n[1] * c)) * 4 + 3] / 255 / OFFEN[0]);
    }
    return 1;
  }
}
