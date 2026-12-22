// Himmel, Sonne, Mond und Umgebungslicht über Jerusalem (31,78° N, 35,23° O).
import * as THREE from 'three';

const RAD = Math.PI / 180;
export const BREITE = 31.778;

/** Sonnenstand aus Tagesnummer und Stunden seit dem wahren Mittag. Achsen: x Osten, y oben, z Süden. */
export function sonnenrichtung(tagImJahr, stundenSeitMittag) {
  const g = (2 * Math.PI * (tagImJahr - 1)) / 365.25,
    dekl =
      0.006918 -
      0.399912 * Math.cos(g) +
      0.070257 * Math.sin(g) -
      0.006758 * Math.cos(2 * g) +
      0.000907 * Math.sin(2 * g) -
      0.002697 * Math.cos(3 * g) +
      0.00148 * Math.sin(3 * g);
  return richtung(dekl, stundenSeitMittag * 15 * RAD);
}
function richtung(dekl, stundenwinkel) {
  const phi = BREITE * RAD;
  return new THREE.Vector3(
    -Math.cos(dekl) * Math.sin(stundenwinkel),
    Math.sin(phi) * Math.sin(dekl) + Math.cos(phi) * Math.cos(dekl) * Math.cos(stundenwinkel),
    Math.sin(phi) * Math.cos(dekl) * Math.cos(stundenwinkel) - Math.cos(phi) * Math.sin(dekl),
  );
}
/** Mond aus dem hebräischen Monatstag: am 1. bei der Sonne, um den 15. ihr gegenüber. */
export function mondrichtung(tagImJahr, stundenSeitMittag, hebTag) {
  const elong = ((hebTag - 0.6) / 29.53) * 2 * Math.PI,
    g = (2 * Math.PI * (tagImJahr - 81)) / 365.25,
    dekl = 23.4 * RAD * Math.sin(g + elong);
  return {
    dir: richtung(dekl, stundenSeitMittag * 15 * RAD - elong),
    phase: (1 - Math.cos(elong)) / 2,
    elong,
  };
}

// Farbstützen nach Sonnenhöhe in Grad: Zenit, Horizont, Horizont zur Sonne hin, Sonnenlicht
const STUFEN = [
  [-18, '#04070f', '#0a1222', '#0b1424', '#000000'],
  [-9, '#0a1430', '#1b2a4a', '#3b3650', '#000000'],
  [-4, '#1c315f', '#5a5f7d', '#c9764c', '#ff7a3c'],
  [0, '#3a62a0', '#b9a596', '#ffa659', '#ff9a52'],
  [8, '#3f7cc4', '#cfd3cf', '#ffe0ab', '#ffd29a'],
  [25, '#2f6fc0', '#c4d8e6', '#e6e9e2', '#fff0d8'],
  [90, '#2463b4', '#b6d2ea', '#cfe0ec', '#fff6e8'],
].map(([h, ...f]) => [h, ...f.map((c) => new THREE.Color(c))]);
function stufe(hoehe) {
  let i = 1;
  while (i < STUFEN.length - 1 && hoehe > STUFEN[i][0]) i++;
  const a = STUFEN[i - 1],
    b = STUFEN[i],
    t = THREE.MathUtils.clamp((hoehe - a[0]) / (b[0] - a[0]), 0, 1);
  return [1, 2, 3, 4].map((k) => a[k].clone().lerp(b[k], t));
}

const KUPPEL_VS = `varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`;
const KUPPEL_FS = `precision highp float;varying vec3 vDir;
uniform vec3 uZenit,uHorizont,uGlut,uSonne,uMond,uSonnenfarbe;uniform float uSterne,uMondphase,uMondhell,uWolken,uZeit,uElong,uScheibe;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec3 d=normalize(vDir);float h=max(d.y,0.),sd=max(dot(d,uSonne),0.);
 float zurSonne=pow(max(dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(uSonne.x,0.,uSonne.z)+1e-4)),0.),2.);
 vec3 c=mix(mix(uHorizont,uGlut,zurSonne*exp(-h*5.)),uZenit,pow(h,.42));
 c+=uSonnenfarbe*(pow(sd,8.)*.10+pow(sd,90.)*.35);
 if(uSterne>.01){vec3 q=floor(d*190.);float s=h3(q);float glanz=step(.9975,s)*(.4+.6*h3(q+3.));glanz*=smoothstep(.62,.0,length(fract(d*190.)-.5));c+=vec3(.85,.9,1.)*glanz*uSterne*smoothstep(.0,.2,d.y);}
 if(uWolken>.01&&d.y>.015){vec2 p=d.xz/(d.y+.13)*1.35+vec2(uZeit*.004,uZeit*.0016);float w=fbm(p);float dicht=smoothstep(1.-uWolken*.78,1.12-uWolken*.45,w+.17);float licht=clamp((w-fbm(p+uSonne.xz*.22))*2.2+.62,0.,1.);vec3 wc=mix(uHorizont*.62,uHorizont*1.12+uSonnenfarbe*.10,licht);c=mix(c,wc,dicht*.85*smoothstep(.015,.16,d.y));}
 if(uScheibe>.5){c+=uSonnenfarbe*smoothstep(.99990,.99996,dot(d,uSonne))*14.;
  float m=dot(d,uMond);if(m>.9999&&uMondhell>0.){vec3 r=normalize(cross(uMond,vec3(0.,1.,0.))),u=cross(r,uMond);vec2 q=vec2(dot(d,r),dot(d,u))/.0141;float l=length(q);if(l<1.){vec3 n=vec3(q,sqrt(1.-l*l));vec3 ls=vec3(sin(uElong),0.,-cos(uElong));float hell=smoothstep(-.03,.12,dot(n,ls));float flecken=.78+.22*n2(q*3.+4.);c+=vec3(1.,.96,.86)*hell*flecken*2.4*uMondhell*smoothstep(1.,.94,l);}}
  c+=vec3(.55,.62,.8)*pow(max(m,0.),400.)*.10*uMondphase*uMondhell;}
 c=mix(c,uHorizont*.75,smoothstep(0.,-.25,d.y));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

const NACHTBLAU = new THREE.Color('#86a3dc'),
  NACHTGRUND = new THREE.Color('#4a4438');

export class Himmel {
  constructor(renderer, szene) {
    this.renderer = renderer;
    this.szene = szene;
    const u = (this.uniforms = {
      uZenit: { value: new THREE.Color() },
      uHorizont: { value: new THREE.Color() },
      uGlut: { value: new THREE.Color() },
      uSonnenfarbe: { value: new THREE.Color() },
      uSonne: { value: new THREE.Vector3(0, 1, 0) },
      uMond: { value: new THREE.Vector3(0, -1, 0) },
      uMondphase: { value: 0 },
      uMondhell: { value: 0 },
      uElong: { value: 0 },
      uSterne: { value: 0 },
      uWolken: { value: 0.2 },
      uZeit: { value: 0 },
      uScheibe: { value: 1 },
    });
    const kuppel = (uniforms) =>
      new THREE.Mesh(
        new THREE.SphereGeometry(1, 48, 32),
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: KUPPEL_VS,
          fragmentShader: KUPPEL_FS,
          side: THREE.BackSide,
          depthWrite: false,
          depthTest: true,
        }),
      );
    this.kuppel = kuppel(u);
    this.kuppel.frustumCulled = false;
    // Zuletzt gezeichnet (Tiefe = fernste Ebene): Wolken werden nur dort gerechnet, wo nichts davorsteht.
    this.kuppel.renderOrder = 10;
    szene.add(this.kuppel);
    this.umgebungsszene = new THREE.Scene();
    this.umgebungsszene.add(kuppel({ ...u, uScheibe: { value: 0 } }));
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.letzteHoehe = 1e9;
    this.letzteZeit = -1e9;
    this.licht = new THREE.DirectionalLight('#fff', 3);
    this.licht.castShadow = true;
    this.licht.shadow.mapSize.set(2048, 2048);
    this.licht.shadow.bias = -0.0004;
    this.grund = new THREE.HemisphereLight('#86a3dc', '#4a4438', 0);
    szene.add(this.licht, this.licht.target, this.grund);
  }
  schattenqualitaet(groesse) {
    const s = this.licht.shadow;
    if (s.mapSize.x === groesse) return;
    s.mapSize.set(groesse, groesse);
    s.map?.dispose();
    s.map = null;
  }
  /** @param a {sonne, mond:{dir,phase,elong}, wolken, zeit, ms, ziel, radius, innen} */
  aktualisiere(a) {
    const u = this.uniforms,
      hoehe = Math.asin(THREE.MathUtils.clamp(a.sonne.y, -1, 1)) / RAD,
      [zenit, horizont, glut, sonnenlicht] = stufe(hoehe);
    u.uZenit.value.copy(zenit);
    u.uHorizont.value.copy(horizont);
    u.uGlut.value.copy(glut);
    u.uSonne.value.copy(a.sonne);
    u.uSonnenfarbe.value.copy(sonnenlicht).multiplyScalar(THREE.MathUtils.smoothstep(hoehe, -7, 3));
    u.uSterne.value = 1 - THREE.MathUtils.smoothstep(hoehe, -13, -5);
    const mondHoch = a.mond ? THREE.MathUtils.smoothstep(a.mond.dir.y, -0.02, 0.12) : 0;
    if (a.mond) {
      u.uMond.value.copy(a.mond.dir);
      u.uMondphase.value = a.mond.phase;
      u.uElong.value = a.mond.elong;
    }
    u.uMondhell.value = mondHoch * (1 - 0.75 * THREE.MathUtils.smoothstep(hoehe, -6, 6));
    u.uWolken.value = a.wolken;
    u.uZeit.value = a.zeit;
    // Hauptlicht: Sonne; nach dem bürgerlichen Dämmerungsende übernimmt der Mond.
    const l = this.licht,
      sonneAn = THREE.MathUtils.smoothstep(hoehe, -1.5, 7),
      tag = hoehe > -2;
    if (tag) {
      l.color.copy(sonnenlicht);
      l.intensity = 4.6 * sonneAn * (1 - 0.35 * a.wolken);
      this.richtung = a.sonne.clone();
      if (this.richtung.y < 0.06) this.richtung.setY(0.06).normalize();
    } else {
      l.color.set('#a9bfe8');
      l.intensity = (a.mond ? 1.5 * a.mond.phase * mondHoch : 0.8) * THREE.MathUtils.smoothstep(-hoehe, 2, 7);
      this.richtung = (a.mond && mondHoch > 0 ? a.mond.dir : new THREE.Vector3(-0.5, 0.85, 0.35)).clone().normalize();
      if (this.richtung.y < 0.12) this.richtung.setY(0.12).normalize();
    }
    if (a.innen) {
      this.richtung = new THREE.Vector3(...a.innen).normalize();
      l.color.set('#ffe9c9');
      l.intensity = 2.6;
    }
    this.nacht = 1 - THREE.MathUtils.smoothstep(hoehe, -8, 4);
    // Schattenkamera auf Texel einrasten, damit Schattenkanten nicht flimmern.
    const cam = l.shadow.camera,
      r = a.radius,
      raster = (2 * r) / l.shadow.mapSize.x,
      z = new THREE.Vector3(...a.ziel.map((v) => Math.round(v / (raster * 8)) * raster * 8));
    l.target.position.copy(z);
    l.position.copy(z).addScaledVector(this.richtung, r * 2.4);
    if (cam.right !== r) {
      Object.assign(cam, {
        left: -r,
        right: r,
        top: r,
        bottom: -r,
        near: 1,
        far: r * 5,
      });
      cam.updateProjectionMatrix();
      l.shadow.normalBias = raster * 1.4;
    }
    l.castShadow = l.intensity > 0.05;
    if (Math.abs(hoehe - this.letzteHoehe) > (Math.abs(hoehe) < 12 ? 0.8 : 3) && a.ms - this.letzteZeit > 350) {
      const alt = this.ziel;
      this.ziel = this.pmrem.fromScene(this.umgebungsszene, 0, 0.1, 10);
      this.szene.environment = this.ziel.texture;
      alt?.dispose();
      this.letzteHoehe = hoehe;
      this.letzteZeit = a.ms;
    }
    // Nachts wird das Restlicht angehoben, damit die Lernansicht lesbar bleibt.
    this.szene.environmentIntensity = a.innen ? 0.9 : THREE.MathUtils.lerp(0.42, 2.6, this.nacht);
    // Tags warmes Streulicht von Stein und Boden, nachts kühles Himmelslicht
    this.grund.color.set('#e6e9ee').lerp(NACHTBLAU, this.nacht);
    this.grund.groundColor.set('#d9c39a').lerp(NACHTGRUND, this.nacht);
    this.grund.intensity = a.innen ? 0.5 : 0.95;
    return { hoehe, horizont };
  }
}
