// Vektor-/Matrixrechnung, Mesh3D, Grundbauteile, eigener WebGL-Renderer (Rückfallebene)
import './raum2d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $ } from '../simulation/tagesablauf.js';
import { roomView } from '../ui/raumpanel.js';
import { DPR, H, W, ctx, view } from '../ui/karte.js';
import { country } from '../data/orte.js';
import { RITUAL_SCOPES, firstbornJourney, ritualPhase, ritualState, titheAmounts } from '../data/riten.js';
import { justiceMapStage } from '../data/recht.js';
import { bikPhase } from './bikkurim3d.js';

// Coordinates are [east, height, south]; all source fixtures remain [east, south, height].
const V3 = {
  add: (a, b) => a.map((v, i) => v + b[i]),
  sub: (a, b) => a.map((v, i) => v - b[i]),
  mul: (a, s) => a.map((v) => v * s),
  dot: (a, b) => a.reduce((v, x, i) => v + x * b[i], 0),
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => {
    const n = Math.hypot(...a) || 1;
    return a.map((x) => x / n);
  },
};
const M4 = {
  identity: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul: (a, b) => {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
  },
  transform: (m, p) => {
    const v = [...p, 1];
    return [0, 1, 2, 3].map((r) => v.reduce((s, x, c) => s + x * m[c * 4 + r], 0));
  },
  look: (eye, target) => {
    const z = V3.norm(V3.sub(eye, target)),
      x = V3.norm(V3.cross([0, 1, 0], z)),
      y = V3.cross(z, x);
    return [
      x[0],
      y[0],
      z[0],
      0,
      x[1],
      y[1],
      z[1],
      0,
      x[2],
      y[2],
      z[2],
      0,
      -V3.dot(x, eye),
      -V3.dot(y, eye),
      -V3.dot(z, eye),
      1,
    ];
  },
  perspective: (fov, aspect, near, far) => {
    const f = 1 / Math.tan(fov / 2),
      a = (far + near) / (near - far),
      b = (2 * far * near) / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, a, -1, 0, 0, b, 0];
  },
  ortho: (l, r, b, t, n, f) => [
    2 / (r - l),
    0,
    0,
    0,
    0,
    2 / (t - b),
    0,
    0,
    0,
    0,
    -2 / (f - n),
    0,
    -(r + l) / (r - l),
    -(t + b) / (t - b),
    -(f + n) / (f - n),
    1,
  ],
};
const farben3 = new Map();
function rgb3(c) {
  if (Array.isArray(c)) return c;
  let f = farben3.get(c);
  if (!f) {
    const h = c.replace('#', '').slice(0, 6);
    f = Object.freeze([0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
    farben3.set(c, f);
  }
  return f;
}
// Schalter der Darstellung: ?rueckfall=1 erzwingt den eigenen Renderer aus 13.1.
// Zusätzliche Ansichten melden sich hier an (siehe src/mikdash/ansicht.js).
const ANSICHT = {};
const DREI = {
  renderer: null,
  aktiv: !new URLSearchParams(location.search).has('rueckfall'),
};
class Mesh3D {
  constructor() {
    this.data = [];
    this.targets = [];
    this.labels = [];
  }
  // Zusatzlisten für die Three.js-Darstellung (Figuren, Bäume, Flammen, Rauch)
  fuege(liste, eintrag) {
    (this[liste] ||= []).push(eintrag);
  }
  tri(a, b, c, color, material = 0, n = null) {
    n = n || V3.norm(V3.cross(V3.sub(b, a), V3.sub(c, a)));
    // Ohne Umwege geschrieben: Ein Bau hat über hunderttausend Dreiecke.
    const [r, g, u] = rgb3(color),
      [i, j, k] = n;
    this.data.push(a[0], a[1], a[2], i, j, k, r, g, u, material);
    this.data.push(b[0], b[1], b[2], i, j, k, r, g, u, material);
    this.data.push(c[0], c[1], c[2], i, j, k, r, g, u, material);
  }
  quad(a, b, c, d, color, mat = 0, n = null) {
    this.tri(a, b, c, color, mat, n);
    this.tri(a, c, d, color, mat, n);
  }
  box(x, y, z, w, d, h, color, mat = 1) {
    const a = [x, z, y],
      b = [x + w, z, y],
      c = [x + w, z, y + d],
      e = [x, z, y + d],
      A = [x, z + h, y],
      B = [x + w, z + h, y],
      C = [x + w, z + h, y + d],
      E = [x, z + h, y + d];
    this.quad(A, E, C, B, color, mat, [0, 1, 0]);
    this.quad(a, b, B, A, color, mat, [0, 0, -1]);
    this.quad(b, c, C, B, color, mat, [1, 0, 0]);
    this.quad(c, e, E, C, color, mat, [0, 0, 1]);
    this.quad(e, a, A, E, color, mat, [-1, 0, 0]);
    this.quad(a, e, c, b, color, mat, [0, -1, 0]);
  }
  cylinder(x, y, z, r, h, color, n = 10, top = r, mat = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI,
        b = ((i + 1) / n) * 2 * Math.PI,
        A = [x + r * Math.cos(a), z, y + r * Math.sin(a)],
        B = [x + r * Math.cos(b), z, y + r * Math.sin(b)],
        C = [x + top * Math.cos(b), z + h, y + top * Math.sin(b)],
        D = [x + top * Math.cos(a), z + h, y + top * Math.sin(a)];
      this.quad(A, B, C, D, color, mat, V3.norm([Math.cos((a + b) / 2), (r - top) / h, Math.sin((a + b) / 2)]));
      this.tri([x, z + h, y], D, C, color, mat, [0, 1, 0]);
    }
  }
  ellipsoid(x, y, z, rx, ry, rz, color, n = 9, m = 5, mat = 0) {
    const p = (i, j) => {
      const a = (i / n) * 2 * Math.PI,
        b = (j / m) * Math.PI;
      return [x + Math.sin(b) * Math.cos(a) * rx, z + Math.cos(b) * rz, y + Math.sin(b) * Math.sin(a) * ry];
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const start = this.data.length;
        this.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), color, mat);
        for (let k = start; k < this.data.length; k += 10) {
          const normal = V3.norm([
            (this.data[k] - x) / (rx * rx),
            (this.data[k + 1] - z) / (rz * rz),
            (this.data[k + 2] - y) / (ry * ry),
          ]);
          this.data[k + 3] = normal[0];
          this.data[k + 4] = normal[1];
          this.data[k + 5] = normal[2];
        }
      }
  }
  beam(a, b, r, color, n = 6, mat = 0) {
    const dir = V3.norm(V3.sub(b, a)),
      up = Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
      u = V3.mul(V3.norm(V3.cross(dir, up)), r),
      v = V3.mul(V3.cross(dir, V3.norm(u)), r),
      circle = (p, i) =>
        V3.add(p, V3.add(V3.mul(u, Math.cos((i / n) * 2 * Math.PI)), V3.mul(v, Math.sin((i / n) * 2 * Math.PI))));
    for (let i = 0; i < n; i++) this.quad(circle(a, i), circle(b, i), circle(b, i + 1), circle(a, i + 1), color, mat);
  }
  ribbon(path, width, color, mat = 2) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        n = Math.hypot(dx, dy) || 1,
        xx = ((-dy / n) * width) / 2,
        yy = ((dx / n) * width) / 2;
      this.quad(
        [a[0] + xx, a[2], a[1] + yy],
        [b[0] + xx, b[2], b[1] + yy],
        [b[0] - xx, b[2], b[1] - yy],
        [a[0] - xx, a[2], a[1] - yy],
        color,
        mat,
        [0, 1, 0],
      );
    }
  }
  target(id, min, max, kind = 'room', extra = null) {
    this.targets.push({
      id,
      min: [min[0], min[2], min[1]],
      max: [max[0], max[2], max[1]],
      kind,
      extra,
    });
  }
  label(id, name, x, y, z, kind = 'room', extra = null) {
    this.labels.push({ id, name, position: [x, z, y], kind, extra });
  }
  append(other, dx = 0, dy = 0, dz = 0) {
    for (const liste of ['agenten', 'baeume', 'flammen', 'rauch'])
      for (const e of other[liste] || []) this.fuege(liste, { ...e, x: e.x + dx, z: e.z + dy, y: e.y + dz });
    const v = other.vertices;
    for (let i = 0; i < v.length; i += 10)
      this.data.push(
        v[i] + dx,
        v[i + 1] + dy,
        v[i + 2] + dz,
        v[i + 3],
        v[i + 4],
        v[i + 5],
        v[i + 6],
        v[i + 7],
        v[i + 8],
        v[i + 9],
      );
  }
  /** Hängt fertige Ecken an (zehn Zahlen je Ecke). Nur für die bewegte Schicht: Alle teilen sich einen Puffer. */
  haenge(ecken) {
    (this.stuecke ||= []).push(ecken);
  }
  /**
   * Kleines, das zu Hunderten daliegt: baue(m) zeichnet es einmal am Ursprung in Größe 1, danach wird es nur noch
   * versetzt; liegt es still, kommen im nächsten Bild sogar dieselben Ecken wieder.
   */
  vorlage(name, x, y, z, k, baue) {
    let v = VORLAGEN.get(name);
    if (!v) {
      const m = new Mesh3D();
      baue(m);
      VORLAGEN.set(name, (v = { ecken: m.finish().vertices, lagen: new Map() }));
    }
    const lage = `${x} ${y} ${z} ${k}`;
    let e = v.lagen.get(lage);
    if (!e) {
      e = v.ecken.slice();
      for (let i = 0; i < e.length; i += 10) {
        e[i] = e[i] * k + x;
        e[i + 1] = e[i + 1] * k + z;
        e[i + 2] = e[i + 2] * k + y;
      }
      if (v.lagen.size > 300) v.lagen.clear(); // was getragen wird oder verbrennt, ist in jedem Bild neu
      v.lagen.set(lage, e);
    }
    this.haenge(e);
  }
  finish() {
    if (this.stuecke) this.vertices = zusammen(this.data, this.stuecke);
    else this.vertices = new Float32Array(this.data);
    this.count = this.vertices.length / 10;
    return this;
  }
}
const VORLAGEN = new Map();
let puffer3 = new Float32Array(0);
function zusammen(data, stuecke) {
  const laenge = stuecke.reduce((s, e) => s + e.length, data.length);
  if (puffer3.length < laenge) puffer3 = new Float32Array(laenge);
  puffer3.set(data);
  let o = data.length;
  for (const e of stuecke) {
    puffer3.set(e, o);
    o += e.length;
  }
  return puffer3.subarray(0, laenge);
}
const scene3d = {
  enabled: typeof HTMLCanvasElement !== 'undefined',
  backend: 'software',
  gl: null,
  key: '',
  mesh: null,
  dynamic: null,
  labels: [],
  camera: {
    target: [60, 3, 73],
    yaw: Math.PI / 4,
    pitch: 0.64,
    distance: 365,
    orbit: false,
    bird: false,
    lastPitch: 0.64,
  },
  roomCamera: {
    target: [28, 2, 21],
    yaw: Math.PI / 4,
    pitch: 0.7,
    distance: 79,
    orbit: false,
    bird: false,
    lastPitch: 0.7,
  },
  activeKey: null,
  hover: null,
  light: [-0.6, 0.85, 0.3],
  day: 1,
  time: 0,
  drag: null,
  pointers: new Map(),
  lastDraw: 0,
};
const orbit3 = () =>
  roomView
    ? scene3d.roomCamera
    : ANSICHT[country.scope]
      ? ANSICHT[country.scope].kamera
      : globalThis.ritualReady && RITUAL_SCOPES.includes(country.scope)
        ? ritualState().camera
        : globalThis.countryReady && country.scope === 'land'
          ? country.camera
          : globalThis.countryReady && country.scope === 'bikkurim'
            ? country.bik.camera
            : scene3d.camera;
function camera3Matrices() {
  if (orbit3().ich) return ichMatrizen(orbit3().ich);
  const c = orbit3(),
    pitch = Math.max(0.14, Math.min(Math.PI / 2 - 0.008, c.pitch)),
    aspect = W / H,
    fit = view.passung(Math.max(1, 1.18 / aspect), c.distance),
    d = c.distance * fit,
    eye = [
      c.target[0] + Math.cos(c.yaw) * Math.cos(pitch) * d,
      c.target[1] + Math.sin(pitch) * d,
      c.target[2] + Math.sin(c.yaw) * Math.cos(pitch) * d,
    ],
    viewM = M4.look(eye, c.target),
    projection = c.bird
      ? M4.ortho(-d * 0.4 * aspect, d * 0.4 * aspect, -d * 0.4, d * 0.4, 0.1, 1800)
      : M4.perspective(0.72, aspect, Math.max(0.8, d * 0.035), 1800);
  scene3d.eye = eye;
  scene3d.viewMatrix = viewM;
  scene3d.projection = projection;
  scene3d.matrix = M4.mul(projection, viewM);
  return scene3d.matrix;
}
/** Blick eines Menschen: auge [x, Höhe, y], d Richtung (0 = Süden, π/2 = Osten), neige nach oben, weite in Bogenmaß */
function ichMatrizen({ auge, d, neige, weite }) {
  const vor = [Math.sin(d) * Math.cos(neige), Math.sin(neige), Math.cos(d) * Math.cos(neige)];
  scene3d.eye = [...auge];
  scene3d.viewMatrix = M4.look(auge, V3.add(auge, vor));
  scene3d.projection = M4.perspective(weite, W / H, 0.25, 1800);
  return (scene3d.matrix = M4.mul(scene3d.projection, scene3d.viewMatrix));
}
function project3(position) {
  const p = M4.transform(scene3d.matrix, position);
  if (p[3] <= 0) return null;
  return {
    x: ((p[0] / p[3]) * 0.5 + 0.5) * W,
    y: (0.5 - (p[1] / p[3]) * 0.5) * H,
    depth: p[2] / p[3],
    w: p[3],
  };
}
function camera3Ray(x, y) {
  const c = orbit3(),
    eye = scene3d.eye,
    forward = V3.norm(V3.sub(c.target, eye)),
    right = V3.norm(V3.cross(forward, [0, 1, 0])),
    up = V3.cross(right, forward),
    nx = (x / W) * 2 - 1,
    ny = 1 - (y / H) * 2,
    aspect = W / H,
    d = c.distance * Math.max(1, 1.18 / aspect);
  if (c.bird)
    return {
      origin: V3.add(eye, V3.add(V3.mul(right, nx * d * 0.4 * aspect), V3.mul(up, ny * d * 0.4))),
      direction: forward,
    };
  return {
    origin: eye,
    direction: V3.norm(
      V3.add(forward, V3.add(V3.mul(right, nx * aspect * Math.tan(0.36)), V3.mul(up, ny * Math.tan(0.36)))),
    ),
  };
}
function rayBox3(ray, min, max) {
  let near = 0,
    far = 1e6;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(ray.direction[i]) < 1e-8) {
      if (ray.origin[i] < min[i] || ray.origin[i] > max[i]) return null;
      continue;
    }
    let a = (min[i] - ray.origin[i]) / ray.direction[i],
      b = (max[i] - ray.origin[i]) / ray.direction[i];
    if (a > b) [a, b] = [b, a];
    near = Math.max(near, a);
    far = Math.min(far, b);
    if (far < near) return null;
  }
  return near;
}
function rayTriangle3(ray, v, i) {
  const a = [v[i], v[i + 1], v[i + 2]],
    b = [v[i + 10], v[i + 11], v[i + 12]],
    c = [v[i + 20], v[i + 21], v[i + 22]],
    e1 = V3.sub(b, a),
    e2 = V3.sub(c, a),
    p = V3.cross(ray.direction, e2),
    det = V3.dot(e1, p);
  if (Math.abs(det) < 1e-8) return null;
  const inv = 1 / det,
    t = V3.sub(ray.origin, a),
    u = V3.dot(t, p) * inv;
  if (u < 0 || u > 1) return null;
  const q = V3.cross(t, e1),
    w = V3.dot(ray.direction, q) * inv;
  if (w < 0 || u + w > 1) return null;
  const distance = V3.dot(e2, q) * inv;
  return distance > 0 ? distance : null;
}
const VERTEX3D = `attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;attribute float aMaterial;uniform mat4 uMatrix;uniform mat4 uLightMatrix;uniform float uTime;varying vec3 vPosition;varying vec3 vNormal;varying vec3 vColor;varying float vMaterial;varying vec4 vShadow;void main(){vec3 p=aPosition;if(aMaterial>2.5&&aMaterial<3.5)p.y+=sin(p.x*1.3+uTime)*sin(p.z*1.1+uTime*.8)*.025;vPosition=p;vNormal=aNormal;vColor=aColor;vMaterial=aMaterial;vShadow=uLightMatrix*vec4(p,1.);gl_Position=uMatrix*vec4(p,1.);}`;
const FRAGMENT3D = `precision highp float;varying vec3 vPosition;varying vec3 vNormal;varying vec3 vColor;varying float vMaterial;varying vec4 vShadow;uniform vec3 uLight;uniform vec3 uEye;uniform vec3 uFog;uniform float uDay;uniform float uTime;uniform float uRoom;uniform float uLandScale;uniform float uShadowOn;uniform sampler2D uShadow;float noise(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float unpack(vec4 c){return dot(c,vec4(1.,1./256.,1./65536.,1./16777216.));}void main(){vec3 n=normalize(vNormal);float diffuse=max(0.,dot(n,uLight));vec3 color=vColor;float surface=noise(floor(vPosition*3.5));color*=.98+surface*.04;if(vMaterial>.5&&vMaterial<1.5&&abs(n.y)<.35){vec2 p=abs(n.x)>.5?vPosition.zy:vPosition.xy;float row=floor(p.y/1.25);float edge=min(fract(p.y/1.25),1.-fract(p.y/1.25));float col=fract((p.x+mod(row,2.)*1.8)/3.6);float mortar=1.-step(.025,edge)*step(.012,min(col,1.-col));color=mix(color,color*.72,mortar*.68);}if(vMaterial>1.5&&vMaterial<2.5){vec2 q=fract(vPosition.xz/3.);float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));color*=mix(.79,1.,step(.012,e));}float shadow=1.;vec3 sh=vShadow.xyz/vShadow.w*.5+.5;if(uShadowOn>.5&&sh.x>0.&&sh.x<1.&&sh.y>0.&&sh.y<1.&&sh.z<1.){float blocked=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float depth=unpack(texture2D(uShadow,sh.xy+vec2(float(x),float(y))/1024.));float bias=vMaterial>5.5?.010:mix(.0035,.0018,diffuse);blocked+=step(depth+bias,sh.z);}shadow=1.-blocked/9.*.47;}float light=.35+.14*max(n.y,0.)+diffuse*.60*uDay*shadow;color*=light;if(vMaterial>2.5&&vMaterial<3.5){float scale=uLandScale>.5?.055:1.;float wave=sin(vPosition.x*2.*scale+uTime*1.4)+sin(vPosition.z*1.8*scale-uTime*.8);vec3 wn=normalize(n+vec3(sin(vPosition.x*scale+uTime)*.07,0.,cos(vPosition.z*scale-uTime)*.07));float shine=pow(max(dot(reflect(-uLight,wn),normalize(uEye-vPosition)),0.),46.);color=mix(color,vec3(.20,.54,.55),.3)+vec3(.43,.58,.52)*shine*.9;color+=wave*.02;}if(vMaterial>3.5&&vMaterial<4.5)color=vColor*(.72+.38*uDay);if(vMaterial>4.5&&vMaterial<5.5){float spec=pow(max(dot(reflect(-uLight,n),normalize(uEye-vPosition)),0.),20.);color+=vec3(.42,.31,.14)*spec*uDay;}float distance=length(uEye-vPosition);float fog=uRoom>.5?0.:smoothstep(230.,820.,distance)*.30;color=mix(color,uFog,fog);gl_FragColor=vec4(color,1.);}`;
const SHADOW_VERTEX3D = `attribute vec3 aPosition;uniform mat4 uMatrix;void main(){gl_Position=uMatrix*vec4(aPosition,1.);}`;
const SHADOW_FRAGMENT3D = `precision highp float;void main(){vec4 c=fract(gl_FragCoord.z*vec4(1.,256.,65536.,16777216.));c-=c.yzww*vec4(1./256.,1./256.,1./256.,0.);gl_FragColor=c;}`;
function initWebGL3() {
  const surface = $('world3d');
  let gl;
  try {
    gl = surface.getContext('webgl', {
      alpha: true,
      antialias: true,
      depth: true,
    });
    if (!gl || typeof gl.createShader !== 'function') return;
    const compile = (type, source) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, source);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
        return sh;
      },
      program = (v, f) => {
        const p = gl.createProgram();
        gl.attachShader(p, compile(gl.VERTEX_SHADER, v));
        gl.attachShader(p, compile(gl.FRAGMENT_SHADER, f));
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
        return p;
      };
    scene3d.program = program(VERTEX3D, FRAGMENT3D);
    scene3d.shadowProgram = program(SHADOW_VERTEX3D, SHADOW_FRAGMENT3D);
    scene3d.staticBuffer = gl.createBuffer();
    scene3d.dynamicBuffer = gl.createBuffer();
    scene3d.shadowTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, scene3d.shadowTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    scene3d.shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene3d.shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene3d.shadowTexture, 0);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 1024, 1024);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    scene3d.shadows = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    scene3d.gl = gl;
    scene3d.backend = 'webgl';
  } catch (e) {
    scene3d.gl = null;
    scene3d.backend = 'software';
  }
}
function largeLandScene3() {
  if (!globalThis.countryReady) return false;
  if (country.scope === 'land') return !country.city;
  if (country.scope === 'bikkurim') return bikPhase().stage === 5;
  if (!globalThis.ritualReady) return false;
  const p = ritualPhase(),
    r = ritualState();
  if (country.scope === 'refuge') return justiceMapStage(p.stage);
  if (country.scope === 'firstborn') return firstbornJourney() && p.stage === 6;
  return country.scope === 'moon'
    ? p.stage === 3 || (p.stage === 9 && r.signal === 'messengers')
    : country.scope === 'tithes' &&
        p.stage === 7 &&
        (r.kind === 'animals' || (r.year !== 7 && titheAmounts().kind === 'sheni'));
}
function drawWebGL3() {
  if (DREI.aktiv) {
    DREI.renderer?.zeichne();
    return;
  }
  const gl = scene3d.gl,
    surface = $('world3d');
  if (surface.width !== W * DPR || surface.height !== H * DPR) {
    surface.width = W * DPR;
    surface.height = H * DPR;
  }
  const mesh = scene3d.mesh,
    dynamic = scene3d.dynamic,
    cam = orbit3(),
    radius = roomView ? 45 : largeLandScene3() ? 450 : 230,
    lightEye = V3.add(cam.target, V3.mul(scene3d.light, radius > 230 ? 850 : roomView ? 120 : 520)),
    lightM = M4.mul(M4.ortho(-radius, radius, -radius, radius, 1, 1300), M4.look(lightEye, cam.target));
  const bind = (buffer, m, program, upload) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (upload)
      gl.bufferData(gl.ARRAY_BUFFER, m.vertices, buffer === scene3d.staticBuffer ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW);
    for (const [name, size, offset] of [
      ['aPosition', 3, 0],
      ['aNormal', 3, 12],
      ['aColor', 3, 24],
      ['aMaterial', 1, 36],
    ]) {
      const loc = gl.getAttribLocation(program, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, offset);
      }
    }
  };
  if (scene3d.upload) {
    bind(scene3d.staticBuffer, mesh, scene3d.program, true);
    scene3d.upload = false;
  }
  bind(scene3d.dynamicBuffer, dynamic, scene3d.program, true);
  if (scene3d.shadows) {
    const p = scene3d.shadowProgram;
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene3d.shadowFbo);
    gl.viewport(0, 0, 1024, 1024);
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(p);
    gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uMatrix'), false, new Float32Array(lightM));
    for (const [buf, m] of [
      [scene3d.staticBuffer, mesh],
      [scene3d.dynamicBuffer, dynamic],
    ]) {
      bind(buf, m, p, false);
      gl.drawArrays(gl.TRIANGLES, 0, m.count);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const p = scene3d.program;
  gl.viewport(0, 0, surface.width, surface.height);
  gl.clearColor(...scene3d.sky, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(p);
  for (const [name, value] of [
    ['uMatrix', scene3d.matrix],
    ['uLightMatrix', lightM],
  ])
    gl.uniformMatrix4fv(gl.getUniformLocation(p, name), false, new Float32Array(value));
  for (const [name, value] of [
    ['uLight', scene3d.light],
    ['uEye', scene3d.eye],
    ['uFog', scene3d.sky],
  ])
    gl.uniform3fv(gl.getUniformLocation(p, name), new Float32Array(value));
  for (const [name, value] of [
    ['uTime', scene3d.time],
    ['uDay', scene3d.day],
    ['uRoom', roomView ? 1 : 0],
    ['uLandScale', largeLandScene3() ? 1 : 0],
    ['uShadowOn', scene3d.shadows ? 1 : 0],
  ])
    gl.uniform1f(gl.getUniformLocation(p, name), value);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, scene3d.shadowTexture);
  gl.uniform1i(gl.getUniformLocation(p, 'uShadow'), 0);
  for (const [buf, m] of [
    [scene3d.staticBuffer, mesh],
    [scene3d.dynamicBuffer, dynamic],
  ]) {
    bind(buf, m, p, false);
    gl.drawArrays(gl.TRIANGLES, 0, m.count);
  }
}
// Same 3D meshes projected on Canvas when WebGL is unavailable, also used for local visual QA.
function rasterTriangle3(v, i, out, depth, width, height) {
  const a = project3([v[i], v[i + 1], v[i + 2]]),
    b = project3([v[i + 10], v[i + 11], v[i + 12]]),
    c = project3([v[i + 20], v[i + 21], v[i + 22]]);
  if (!a || !b || !c) return;
  const area = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
  if (Math.abs(area) < 0.025) return;
  const minX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x))),
    maxX = Math.min(width - 1, Math.ceil(Math.max(a.x, b.x, c.x))),
    minY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y))),
    maxY = Math.min(height - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
  if (minX > maxX || minY > maxY) return;
  const mat = v[i + 9],
    emit = mat > 3.5 && mat < 4.5,
    lighting = (k) =>
      emit
        ? 1
        : 0.35 +
          0.14 * Math.max(v[k + 4], 0) +
          Math.max(0, V3.dot([v[k + 3], v[k + 4], v[k + 5]], scene3d.light)) * 0.6 * scene3d.day,
    la = lighting(i),
    lb = lighting(i + 10),
    lc = lighting(i + 20);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5,
        py = y + 0.5,
        u = ((b.y - c.y) * (px - c.x) + (c.x - b.x) * (py - c.y)) / area,
        w = ((c.y - a.y) * (px - c.x) + (a.x - c.x) * (py - c.y)) / area,
        q = 1 - u - w;
      if (u < -0.0001 || w < -0.0001 || q < -0.0001) continue;
      const dz = u * a.depth + w * b.depth + q * c.depth,
        index = y * width + x;
      if (dz > depth[index] || dz < -1.00001 || dz > 1) continue;
      depth[index] = dz;
      let light = u * la + w * lb + q * lc;
      light += (((x * 13 + y * 31) % 17) - 8) * 0.001;
      const off = index * 4;
      for (let j = 0; j < 3; j++)
        out[off + j] = Math.min(
          255,
          Math.max(0, Math.round((v[i + 6 + j] * u + v[i + 16 + j] * w + v[i + 26 + j] * q) * light * 255)),
        );
    }
}
function clipNearTriangle3(v, i, forward, near) {
  const signed = (k) =>
      V3.dot([v[k] - scene3d.eye[0], v[k + 1] - scene3d.eye[1], v[k + 2] - scene3d.eye[2]], forward) - near,
    dist = [signed(i), signed(i + 10), signed(i + 20)];
  if (dist.every((d) => d >= 0)) return null;
  if (dist.every((d) => d < 0)) return [];
  const poly = [];
  for (let j = 0; j < 3; j++) {
    const k = (j + 1) % 3,
      a = i + j * 10,
      b = i + k * 10;
    if (dist[j] >= 0) poly.push(Array.from(v.slice(a, a + 10)));
    if (dist[j] >= 0 !== dist[k] >= 0) {
      const f = dist[j] / (dist[j] - dist[k]);
      poly.push(Array.from({ length: 10 }, (_, n) => v[a + n] + (v[b + n] - v[a + n]) * f));
    }
  }
  const tris = [];
  for (let j = 1; j < poly.length - 1; j++) tris.push([...poly[0], ...poly[j], ...poly[j + 1]]);
  return tris;
}
function drawSoftware3() {
  const width = Math.max(1, Math.round(W)),
    height = Math.max(1, Math.round(H));
  if (!scene3d.raster || scene3d.raster.width !== width || scene3d.raster.height !== height) {
    scene3d.raster = ctx.createImageData(width, height);
    scene3d.zbuffer = new Float32Array(width * height);
  }
  const out = scene3d.raster.data,
    depth = scene3d.zbuffer,
    sky = scene3d.sky.map((v) => Math.round(v * 255)),
    c = orbit3(),
    forward = V3.norm(V3.sub(c.target, scene3d.eye)),
    near = c.bird ? 0.1 : Math.max(0.8, c.distance * Math.max(1, 1.18 / (W / H)) * 0.035);
  depth.fill(1e9);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = sky[0];
    out[i + 1] = sky[1];
    out[i + 2] = sky[2];
    out[i + 3] = 255;
  }
  for (const mesh of [scene3d.mesh, scene3d.dynamic]) {
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 30) {
      const clipped = clipNearTriangle3(v, i, forward, near);
      if (clipped === null) rasterTriangle3(v, i, out, depth, width, height);
      else for (const tri of clipped) rasterTriangle3(tri, 0, out, depth, width, height);
    }
  }
  if (DPR === 1) ctx.putImageData(scene3d.raster, 0, 0);
  else {
    if (!scene3d.rasterSurface) scene3d.rasterSurface = document.createElement('canvas');
    const buffer = scene3d.rasterSurface;
    if (buffer.width !== width || buffer.height !== height) {
      buffer.width = width;
      buffer.height = height;
    }
    buffer.getContext('2d').putImageData(scene3d.raster, 0, 0);
    ctx.drawImage(buffer, 0, 0, W, H);
  }
}

const STONE3 = '#d4c4a7',
  GOLD3 = '#cfaa56',
  WOOD3 = '#96734a',
  WATER3 = '#579b9e';
function ground3(x, y) {
  const sq = (v) => v * v;
  let h =
    5 +
    8 * Math.exp(-sq((x + 2) / 60) - sq((y - 32) / 85)) +
    27 * Math.exp(-sq((x - 177) / 37) - sq((y - 25) / 68)) +
    12 * Math.exp(-sq((x + 13) / 46) - sq((y - 165) / 37));
  h -= 21 * Math.exp(-sq((x - 124 + (y - 65) * 0.08) / 14));
  if (y > 46 && x < 65) {
    const vx = -52 + Math.max(0, y - 61) * 0.57;
    h -= 14 * Math.exp(-sq((x - vx) / 11)) * Math.min(1, (y - 46) / 24);
  }
  if (y > 134 && x > 20 && x < 106) h -= 10 * Math.exp(-sq((y - 153) / 12));
  if (x > 63 && x < 109 && y > 69 && y < 140) {
    const ridge = Math.max(0, 12 - (y - 72) * 0.16),
      weight = Math.exp(-Math.pow((x - 86) / 21, 4));
    h = Math.max(h, ridge * weight);
  }
  if (x >= 8 && x <= 100 && y >= 2 && y <= 73) h = 12;
  return h;
}
function olive3(m, x, y, z, seed = 0, size = 1) {
  if (DREI.renderer) return m.fuege('baeume', { art: 'olive', x, y, z, seed, k: size });
  const r = 1.4 * size,
    h = (4.5 + (seed % 4) * 0.35) * size;
  m.cylinder(x, y, z, 0.24 * size, h * 0.65, '#73644c', 7, 0.17 * size);
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + seed * 0.2;
    m.beam([x, z + h * 0.4, y], [x + Math.cos(a) * r, z + h * 0.75, y + Math.sin(a) * r], 0.12 * size, '#7c6f52');
    m.ellipsoid(
      x + Math.cos(a) * r * 0.65,
      y + Math.sin(a) * r * 0.65,
      z + h * 0.78,
      r * 1.35,
      r * 1.1,
      r * 0.9,
      ['#79856a', '#879174', '#6b795e', '#909b7c'][seed % 4],
      7,
      4,
    );
  }
  m.ellipsoid(x, y, z + h, r, r, r * 0.7, '#9ca38a', 7, 4);
}
function columns3(m, x, y, w, d, z, h, color = STONE3) {
  for (const yy of [y, y + d])
    for (let xx = x; xx <= x + w; xx += 4) {
      m.box(xx - 0.55, yy - 0.55, z, 1.1, 1.1, 0.4, color);
      m.cylinder(xx, yy, z + 0.4, 0.34, h - 0.8, color, 12, 0.29, 1);
      m.box(xx - 0.56, yy - 0.56, z + h - 0.4, 1.12, 1.12, 0.4, color);
    }
  m.box(x - 0.6, y - 0.6, z + h, w + 1.2, 1.2, 0.55, color);
  m.box(x - 0.6, y + d - 0.6, z + h, w + 1.2, 1.2, 0.55, color);
}
function arch3(m, x, y, z, width, depth, height, color = STONE3, axis = 'x', open = true) {
  const r = width * 0.32,
    leg = width * 0.18,
    spring = height - r;
  const local = (u, v, h) => (axis === 'x' ? [x + u, z + h, y + v] : [x + v, z + h, y + u]),
    quad = (ps, c) => m.quad(...ps.map((p) => local(...p)), c, 1);
  for (const u of [0, width - leg]) {
    if (axis === 'x') m.box(x + u, y, z, leg, depth, height, color);
    else m.box(x, y + u, z, depth, leg, height, color);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI,
      b = ((i + 1) / 16) * Math.PI,
      inner = 0.32 * width,
      outer = inner + leg * 0.5,
      cx = width / 2;
    for (const v of [0, depth])
      quad(
        [
          [cx + Math.cos(a) * inner, v, spring + Math.sin(a) * inner],
          [cx + Math.cos(b) * inner, v, spring + Math.sin(b) * inner],
          [cx + Math.cos(b) * outer, v, spring + Math.sin(b) * outer],
          [cx + Math.cos(a) * outer, v, spring + Math.sin(a) * outer],
        ],
        i % 2 ? color : '#c5b391',
      );
    for (const v of [0, depth])
      quad(
        [
          [cx + Math.cos(a) * inner, v, spring + Math.sin(a) * inner],
          [cx + Math.cos(b) * inner, v, spring + Math.sin(b) * inner],
          [cx + Math.cos(b) * inner, v, height],
          [cx + Math.cos(a) * inner, v, height],
        ],
        color,
      );
    quad(
      [
        [cx + Math.cos(a) * inner, 0, spring + Math.sin(a) * inner],
        [cx + Math.cos(b) * inner, 0, spring + Math.sin(b) * inner],
        [cx + Math.cos(b) * inner, depth, spring + Math.sin(b) * inner],
        [cx + Math.cos(a) * inner, depth, spring + Math.sin(a) * inner],
      ],
      '#b9a786',
    );
  }
  if (axis === 'x') m.box(x, y, z + height, width, depth, 0.9, color);
  else m.box(x, y, z + height, depth, width, 0.9, color);
  if (!open) {
    for (let i = 0; i < 8; i++) {
      const u = leg + (i * (width - 2 * leg)) / 8;
      if (axis === 'x')
        m.box(
          x + u,
          y + depth * 0.55,
          z,
          (width - 2 * leg) / 8,
          0.16,
          spring + Math.sqrt(Math.max(0, r * r - Math.pow(u + (width - 2 * leg) / 16 - width / 2, 2))),
          WOOD3,
          0,
        );
      else
        m.box(
          x + depth * 0.55,
          y + u,
          z,
          0.16,
          (width - 2 * leg) / 8,
          spring + Math.sqrt(Math.max(0, r * r - Math.pow(u + (width - 2 * leg) / 16 - width / 2, 2))),
          WOOD3,
          0,
        );
    }
  }
}
function pool3(m, x, y, w, d, z, n = 5, outlet = null) {
  m.box(x - 1, y - 1, z - n * 0.19 - 1, w + 2, d + 2, 1, STONE3, 1);
  for (let j = 0; j < n; j++) {
    const a = j * 0.6;
    m.box(x + a, y + a, z - j * 0.19, w - 2 * a, 0.6, 0.22, STONE3);
    m.box(x + a, y + d - a - 0.6, z - j * 0.19, w - 2 * a, 0.6, 0.22, STONE3);
    if (outlet) {
      const lo = Math.max(y + a, outlet.y - outlet.width / 2),
        hi = Math.min(y + d - a, outlet.y + outlet.width / 2);
      if (lo > y + a) m.box(x + a, y + a, z - j * 0.19, 0.6, lo - y - a, 0.22, STONE3);
      if (hi < y + d - a) m.box(x + a, hi, z - j * 0.19, 0.6, y + d - a - hi, 0.22, STONE3);
    } else m.box(x + a, y + a, z - j * 0.19, 0.6, d - 2 * a, 0.22, STONE3);
    m.box(x + w - a - 0.6, y + a, z - j * 0.19, 0.6, d - 2 * a, 0.22, STONE3);
  }
  const inset = n * 0.6;
  m.box(x + inset, y + inset, z - n * 0.19, w - 2 * inset, d - 2 * inset, 0.15, WATER3, 3);
}
function house3(m, p, z = 13) {
  const { x, y, w, d, h, id } = p,
    stone = p.color || STONE3,
    roof = !(view.interior && id === 'heichal');
  m.box(x - 0.25, y - 0.25, z - 0.3, w + 0.5, d + 0.5, 0.5, '#bba98b');
  if (roof) {
    m.box(x, y, z, w, d, h, stone);
    m.box(x - 0.25, y - 0.25, z + h, w + 0.5, d + 0.5, 0.5, '#e2d4b8');
    for (const [xx, yy, ww, dd] of [
      [x, y, w, 0.42],
      [x, y + d - 0.42, w, 0.42],
      [x, y, 0.42, d],
      [x + w - 0.42, y, 0.42, d],
    ])
      m.box(xx, yy, z + h + 0.5, ww, dd, 0.85, stone);
  } else {
    m.box(x, y, z, w, 0.5, h, stone);
    m.box(x, y, z, 0.5, d, h, stone);
    m.box(x + w - 0.5, y, z, 0.5, d, h, stone);
    m.box(x, y + d - 0.5, z, w, 0.5, Math.min(3, h), stone);
    m.box(x + 0.5, y + 0.5, z, w - 1, d - 1, 0.2, '#cbbb98', 2);
  }
  for (let j = 0; j < Math.max(1, Math.floor(w / 4)); j++) {
    const xx = x + 1.7 + j * 4;
    m.box(xx, y + d + 0.02, z + h * 0.45, 0.9, 0.09, h > 8 ? 2.4 : 1.4, '#59695d', 0);
    m.box(xx - 0.13, y + d + 0.09, z + h * 0.45 - 0.14, 1.15, 0.12, 0.12, '#b4a483');
  }
  m.box(x + w * 0.44, y + d + 0.1, z, Math.min(2.3, w * 0.25), 0.12, Math.min(h * 0.65, 4), WOOD3, 0);
  if (h > 5 && w > 9) columns3(m, x + 1, y + d + 1, w - 2, 0, z, Math.min(5, h - 1));
}

export {
  ANSICHT,
  DREI,
  initWebGL3,
  largeLandScene3,
  GOLD3,
  Mesh3D,
  STONE3,
  V3,
  WATER3,
  WOOD3,
  arch3,
  camera3Matrices,
  camera3Ray,
  columns3,
  drawSoftware3,
  drawWebGL3,
  ground3,
  house3,
  olive3,
  orbit3,
  pool3,
  project3,
  rayBox3,
  rayTriangle3,
  rgb3,
  scene3d,
};
