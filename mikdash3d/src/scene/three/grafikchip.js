// Was für ein Grafikchip ist es, und wie lange rechnet er wirklich an einem Bild?

/** Name des Grafikchips, wie der Browser ihn nennt (Firefox nennt nur die Klasse) */
export function chipname(gl) {
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || 'nicht genannt').slice(0, 160);
}
/** Der Browser rechnet das Bild ohne Grafikchip auf dem Prozessor. */
export const ohneChip = (name) => /SwiftShader|llvmpipe|Basic Render/i.test(name);
/** Eingebaute Grafik teilt sich Strom und Kühlung mit dem Prozessor; volle Auslastung macht das Gerät heiß und laut. */
export const eingebaut = (name) =>
  ohneChip(name) ||
  (/Intel/i.test(name) && !/\bArc\b/i.test(name)) ||
  /Radeon(\(TM\))? (Vega \d+ |R\d |\d{3}M )?Graphics/i.test(name);

/** Misst jedes sechste Bild auf dem Grafikchip. Ohne die Erweiterung bleibt mittel undefined. */
export class Grafikuhr {
  constructor(gl) {
    this.gl = gl;
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    this.n = 0;
    this.neu();
  }
  neu() {
    this.werte = [];
    this.verwirf = !!this.offen; // die laufende Messung gehört noch zur alten Stufe
  }
  beginne() {
    const { gl, ext } = this;
    if (!ext) return;
    if (this.offen) {
      if (!gl.getQueryParameter(this.offen, gl.QUERY_RESULT_AVAILABLE)) return;
      const ms = gl.getQueryParameter(this.offen, gl.QUERY_RESULT) / 1e6;
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && !this.verwirf && ms > 0) this.werte.push(ms);
      if (this.werte.length > 9) this.werte.shift();
      gl.deleteQuery(this.offen);
      this.offen = null;
      this.verwirf = false;
    }
    if (++this.n % 6) return;
    this.offen = gl.createQuery();
    gl.beginQuery(ext.TIME_ELAPSED_EXT, this.offen);
    this.laeuft = true;
  }
  beende() {
    if (this.laeuft) this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
    this.laeuft = false;
  }
  /** Millisekunden je Bild, mittlerer von mindestens fünf Werten */
  get mittel() {
    if (this.werte.length < 5) return undefined;
    return [...this.werte].sort((a, b) => a - b)[this.werte.length >> 1];
  }
}
