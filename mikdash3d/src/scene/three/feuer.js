// Flammen, Glut, Rauchsäule und Lichterpool.
import * as THREE from 'three';
import { LAMPENRAUM } from './lichtraum.js';
import { uhr } from './materialien.js';

const STAERKE = 11, // Leuchtkraft einer Fackel (licht 1) bei Nacht
  ABNAHME = 1.05; // sanfter als in Wirklichkeit (2), denn auch das Auge gewöhnt sich: nah nicht grell, fern noch zu sehen
const RAUSCHEN = `float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float ff(vec2 p){return nn(p)*.55+nn(p*2.1+3.)*.3+nn(p*4.3+7.)*.15;}`;
const VS = `attribute vec4 aOrt;attribute vec2 aMass;attribute float aKeim;uniform vec3 uSonne;varying vec2 vUv;varying float vKeim,vSeite;
void main(){vUv=uv;vKeim=aKeim;vec3 rechts=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vSeite=dot(rechts,uSonne);vec3 p=aOrt.xyz+rechts*position.x*aMass.x+vec3(0.,(position.y+.5)*aMass.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
// Am Tag deckt die Flamme, was hinter ihr liegt, sonst wäre sie vor hellem Stein nur weiß; nachts leuchtet sie allein.
const FLAMME = `precision highp float;varying vec2 vUv;varying float vKeim;uniform float uUhr,uNacht;${RAUSCHEN}
void main(){vec2 p=vUv;float t=uUhr*1.7+vKeim*17.;float w=ff(vec2(p.x*3.+vKeim*9.,p.y*2.4-t))-.5;p.x+=w*.42*p.y;float b=mix(.36,.04,pow(p.y,.75));float f=smoothstep(b,b*.25,abs(p.x-.5))*smoothstep(1.,.45,p.y+w*.7)*smoothstep(0.,.05,p.y);
 float kern=smoothstep(b*.7,0.,abs(p.x-.5))*(1.-p.y);vec3 c=mix(vec3(2.6,.55,.06),vec3(3.6,2.1,.62),clamp(kern*1.6,0.,1.));float a=f*.92;if(a<.01)discard;gl_FragColor=vec4(c*mix(.5,1.,uNacht),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*.9*(1.-uNacht));
}`;
// »Der Wind bezwang die Rauchsäule nicht« (Awot 5:5): Sie bleibt beisammen und wiegt sich nur wie eine Palme, »kommt und
// geht, aber zerstreut sich nicht« (Joma 21b). In ihr wandern Ballen aufwärts; die Sonne beleuchtet sie von einer Seite.
const RAUCH = `precision highp float;varying vec2 vUv;varying float vKeim,vSeite;uniform float uUhr,uHell;${RAUSCHEN}
float ballen(vec2 q){float a=ff(q),b=ff(q*1.9+vec2(5.,2.)+a);return a*.62+b*.38;}
void main(){vec2 p=vUv;float t=uUhr*.05,s=(p.x-.5)*2.+p.y*p.y*(.26*sin(uUhr*.21)+.12*sin(uUhr*.37+p.y*2.));float b=mix(.13,.4,pow(p.y,.7));vec2 q=vec2(s*3.2/(.55+b)+vKeim*9.,p.y*17.-t*17.);
 float d=ballen(q);float r=abs(s)/b,kern=1.-smoothstep(.45,1.35,r+(d-.5)*1.5);
 float fein=smoothstep(.22,.62,d+(1.-r)*.22);float a=kern*mix(.55,1.,fein)*smoothstep(0.,.035,p.y)*pow(1.-p.y,.85);
 float h=ballen(q+vec2(.35*sign(vSeite+.001),.3));float licht=.62+.3*(s/b)*vSeite+(d-h)*1.5*(.4+abs(vSeite));
 vec3 c=mix(vec3(.36,.35,.35),vec3(.93,.92,.9),clamp(licht,0.,1.))*uHell;gl_FragColor=vec4(c,a*.74);if(gl_FragColor.a<.004)discard;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// Der Schein um eine Flamme: weich, warm, nachts deutlich, am Tag nicht zu sehen
const SCHEIN = `precision highp float;varying vec2 vUv;varying float vKeim;uniform float uUhr;uniform float uNacht;
void main(){float r=length(vUv-.5)*2.;float a=pow(max(0.,1.-r),2.6);float t=uUhr*6.+vKeim*40.;a*=.86+.09*sin(t)+.05*sin(t*2.3);
 gl_FragColor=vec4(vec3(1.,.46,.14)*uNacht*.34,a);if(gl_FragColor.a<.004)discard;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
class Karten {
  constructor(gruppe, fragment, uniforms, art, max = 220) {
    const g = new THREE.InstancedBufferGeometry(),
      p = new THREE.PlaneGeometry(1, 1);
    g.index = p.index;
    g.setAttribute('position', p.attributes.position);
    g.setAttribute('uv', p.attributes.uv);
    const a = (n) => new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aOrt', (this.ort = a(4)));
    g.setAttribute('aMass', (this.mass = a(2)));
    g.setAttribute('aKeim', (this.keim = a(1)));
    this.max = max;
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VS,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: { flamme: THREE.CustomBlending, schein: THREE.AdditiveBlending, rauch: THREE.NormalBlending }[art],
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    gruppe.add(this.mesh);
  }
  /** mal: so viel größer als die Flamme selbst, um deren Mitte */
  setze(l, mal = 1) {
    const n = Math.min(l.length, this.max);
    for (let i = 0; i < n; i++) {
      const f = l[i];
      if (mal === 1) {
        this.ort.setXYZ(i, f.x, f.z, f.y);
        this.mass.setXY(i, f.breite, f.hoehe);
      } else {
        const g = Math.max(f.breite, f.hoehe) * mal;
        this.ort.setXYZ(i, f.x, f.z + f.hoehe * 0.4 - g / 2, f.y);
        this.mass.setXY(i, g, g);
      }
      // Wer sich bewegt, hat eine Kennung; sonst flackerte die Flamme mit jedem Schritt anders.
      this.keim.setX(i, f.id !== undefined ? (Math.abs(+f.id || 0) * 0.137) % 1 : (f.x * 0.37 + f.y * 0.71) % 1);
    }
    this.mesh.geometry.instanceCount = n;
    this.mesh.visible = n > 0;
    this.ort.needsUpdate = this.mass.needsUpdate = this.keim.needsUpdate = true;
  }
}
const OFFEN = [-1e6, 1e6, -1e6, 1e6, 1e6];
export class Feuer {
  constructor(gruppe) {
    this.nacht = { value: 0 };
    this.sonne = { value: new THREE.Vector3(0, 1, 0) };
    this.hell = { value: 1 };
    const gemeinsam = { uUhr: uhr, uNacht: this.nacht, uSonne: this.sonne, uHell: this.hell };
    this.flammen = new Karten(gruppe, FLAMME, gemeinsam, 'flamme');
    this.schein = new Karten(gruppe, SCHEIN, gemeinsam, 'schein');
    this.rauch = new Karten(gruppe, RAUCH, gemeinsam, 'rauch', 12);
    // Feste Anzahl: ein Wechsel der Lichterzahl würde alle Shader neu übersetzen.
    this.lichter = Array.from({ length: LAMPENRAUM.ab.length }, () => {
      const l = new THREE.PointLight('#ff9d4a', 0, 60, ABNAHME);
      gruppe.add(l);
      return l;
    });
    // Welche Flamme jede Lampe gerade beleuchtet; kraft 0…1 blendet beim Wechsel über
    this.plaetze = this.lichter.map(() => ({ wer: null, kraft: 0, f: null }));
    this.zuletzt = 0;
  }
  /** @param dunkel (Flamme) → 0 … 1: so dunkel ist es an ihrem Ort; sonne: Richtung zu ihr */
  setze(flammen, rauch, nacht, auge, zeit, einheit = 1, dunkel = () => nacht, sonne = null) {
    if (sonne) this.sonne.value.copy(sonne);
    this.flammen.setze(flammen);
    this.nacht.value = nacht;
    this.schein.setze(nacht > 0.05 ? flammen.filter((f) => f.licht !== 0) : [], 6.5);
    this.rauch.setze(rauch);
    this.hell.value = 0.18 + 0.82 * (1 - nacht);
    const wer = (f) => f.id ?? `${Math.round(f.x)}|${Math.round(f.y)}|${Math.round(f.z)}`,
      nah = flammen
        .filter((f) => f.licht !== 0)
        .map((f) => ({ f, wer: wer(f), d: Math.hypot(f.x - auge[0], f.y - auge[1], f.z - auge[2]) / (f.licht || 1) }))
        .sort((a, b) => a.d - b.d),
      gewollt = new Map(nah.slice(0, this.lichter.length).map((n) => [n.wer, n.f])),
      alle = new Map(nah.map((n) => [n.wer, n.f])),
      jetzt = performance.now() / 1000, // auch bei angehaltener Zeit geht jemand umher
      dt = Math.min(0.5, jetzt - this.zuletzt);
    this.zuletzt = jetzt;
    // Eine Lampe bleibt bei ihrer Flamme; wechselt sie, geht sie erst aus und dann an der neuen Stelle an.
    for (const p of this.plaetze) {
      p.f = alle.get(p.wer) ?? p.f;
      if (gewollt.has(p.wer)) p.kraft = Math.min(1, p.kraft + dt * 3);
      else p.kraft = alle.has(p.wer) ? Math.max(0, p.kraft - dt * 3) : 0;
    }
    const versorgt = new Set(this.plaetze.map((p) => p.wer)),
      offen = [...gewollt].filter(([w]) => !versorgt.has(w)),
      ersteMal = this.plaetze.every((p) => !p.kraft);
    for (const p of this.plaetze)
      if (!p.kraft && !gewollt.has(p.wer)) {
        const [w, f] = offen.shift() ?? [null, null];
        Object.assign(p, { wer: w, f, kraft: f && ersteMal ? 1 : 0 });
      }
    this.lichter.forEach((l, i) => {
      const { f, kraft } = this.plaetze[i];
      l.intensity = 0;
      if (!f || !kraft) return;
      const t = zeit + i * 7.3,
        flackern = 0.88 + 0.07 * Math.sin(t * 11) * Math.sin(t * 4.7) + 0.05 * Math.sin(t * 23 + Math.sin(t * 3.1) * 2);
      l.intensity = (f.licht || 1) * einheit * einheit * STAERKE * (0.1 + 0.9 * dunkel(f)) * flackern * kraft;
      // Das Licht zittert mit der Flamme ein wenig hin und her, dadurch leben auch die beleuchteten Flächen.
      l.position.set(f.x + Math.sin(t * 7) * 0.05, f.z + f.hoehe * 1.3, f.y + Math.sin(t * 6.1 + 2) * 0.05);
      l.distance = 45 * einheit * Math.sqrt(f.licht || 1);
      // In einer Kammer bleibt das Licht drinnen: Ein Punktlicht kennt sonst keine Wände.
      const [x0, x1, y0, y1, h] = f.raum ?? OFFEN;
      LAMPENRAUM.ab[i].set(x0, -1e6, y0);
      LAMPENRAUM.bis[i].set(x1, h, y1);
    });
  }
}
