// Flammen, Glut, Rauchsäule und Lichterpool.
import * as THREE from 'three';
import { uhr } from './materialien.js';

const RAUSCHEN = `float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float ff(vec2 p){return nn(p)*.55+nn(p*2.1+3.)*.3+nn(p*4.3+7.)*.15;}`;
const VS = `attribute vec4 aOrt;attribute vec2 aMass;attribute float aKeim;varying vec2 vUv;varying float vKeim;
void main(){vUv=uv;vKeim=aKeim;vec3 rechts=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=aOrt.xyz+rechts*position.x*aMass.x+vec3(0.,(position.y+.5)*aMass.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FLAMME = `precision highp float;varying vec2 vUv;varying float vKeim;uniform float uUhr;${RAUSCHEN}
void main(){vec2 p=vUv;float t=uUhr*1.7+vKeim*17.;float w=ff(vec2(p.x*3.+vKeim*9.,p.y*2.4-t))-.5;p.x+=w*.42*p.y;float b=mix(.36,.04,pow(p.y,.75));float f=smoothstep(b,b*.25,abs(p.x-.5))*smoothstep(1.,.45,p.y+w*.7)*smoothstep(0.,.05,p.y);
 float kern=smoothstep(b*.7,0.,abs(p.x-.5))*(1.-p.y);vec3 c=mix(vec3(2.6,.55,.06),vec3(3.6,2.1,.62),clamp(kern*1.6,0.,1.));gl_FragColor=vec4(c,f*.92);if(gl_FragColor.a<.01)discard;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// Die Rauchsäule steigt senkrecht: »Kein Wind bezwang die Rauchsäule« (Avot 5:5).
const RAUCH = `precision highp float;varying vec2 vUv;varying float vKeim;uniform float uUhr;uniform float uHell;${RAUSCHEN}
void main(){vec2 p=vUv;float t=uUhr*.16;float b=mix(.10,.34,pow(p.y,.6));float w=(ff(vec2(p.x*3.5,p.y*5.5-t*3.))-.5);float x=abs(p.x-.5+w*.13*p.y);float d=ff(vec2(p.x*7.+vKeim*5.,p.y*15.-t*8.));float a=smoothstep(b,b*.15,x)*smoothstep(.1,.75,d)*smoothstep(0.,.03,p.y)*pow(1.-p.y,1.35);
 vec3 c=mix(vec3(.42),vec3(.86),d)*uHell;gl_FragColor=vec4(c,a*.62);if(gl_FragColor.a<.004)discard;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
class Karten {
  constructor(gruppe, fragment, uniforms, additiv, max = 220) {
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
        blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    gruppe.add(this.mesh);
  }
  setze(l) {
    const n = Math.min(l.length, this.max);
    for (let i = 0; i < n; i++) {
      const f = l[i];
      this.ort.setXYZ(i, f.x, f.z, f.y);
      this.mass.setXY(i, f.breite, f.hoehe);
      this.keim.setX(i, (f.x * 0.37 + f.y * 0.71 + i * 0.13) % 1);
    }
    this.mesh.geometry.instanceCount = n;
    this.mesh.visible = n > 0;
    this.ort.needsUpdate = this.mass.needsUpdate = this.keim.needsUpdate = true;
  }
}
export class Feuer {
  constructor(gruppe) {
    this.flammen = new Karten(gruppe, FLAMME, { uUhr: uhr }, true);
    this.hell = { value: 1 };
    this.rauch = new Karten(gruppe, RAUCH, { uUhr: uhr, uHell: this.hell }, false, 12);
    // Feste Anzahl: ein Wechsel der Lichterzahl würde alle Shader neu übersetzen.
    this.lichter = Array.from({ length: 6 }, () => {
      const l = new THREE.PointLight('#ff9d4a', 0, 60, 1.6);
      gruppe.add(l);
      return l;
    });
  }
  setze(flammen, rauch, nacht, auge, zeit, einheit = 1) {
    this.flammen.setze(flammen);
    this.rauch.setze(rauch);
    this.hell.value = 0.18 + 0.82 * (1 - nacht);
    const l = flammen
      .filter((f) => f.licht !== 0)
      .map((f) => ({
        f,
        d: Math.hypot(f.x - auge[0], f.z - auge[1], f.y - auge[2]) / (f.licht || 1),
      }))
      .sort((a, b) => a.d - b.d);
    this.lichter.forEach((p, i) => {
      const f = l[i]?.f;
      p.intensity = f
        ? (f.licht || 1) *
          einheit *
          einheit *
          26 *
          (0.18 + 0.82 * nacht) *
          (0.9 + 0.1 * Math.sin(zeit * 9 + i * 2) * Math.sin(zeit * 5.3 + i))
        : 0;
      if (f) {
        p.position.set(f.x, f.z + f.hoehe * 0.7, f.y);
        p.distance = 45 * einheit * Math.sqrt(f.licht || 1);
      }
    });
  }
}
