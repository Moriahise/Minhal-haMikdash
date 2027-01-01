// Der Mann mit der Messrute (Jecheskel 40:3) als flacher, durchscheinender Schatten: kein Körper, keine Gesichtszüge.
// In der Hand hält er die Schnur aus Leinen, neben ihm steht die Rute, sechs Ellen zu je einer Elle und einer Handbreit (40:5).
import * as THREE from 'three';

const { atan2, hypot, max, min } = Math,
  GROSS = 3.75, // Ellen; Annahme
  BREIT = 2.4,
  RUTE = 7; // sechs Ellen »zu einer Elle und einer Handbreit«: 6 × 7 Handbreit

/** Der Umriss in Gewand und Kopftuch, am Rand weich wie ein Schatten */
function umriss() {
  const c = document.createElement('canvas');
  [c.width, c.height] = [256, 400];
  // alphaMap liest Helligkeit: weißer Schatten auf Schwarz
  const g = c.getContext('2d'),
    form = new Path2D();
  form.ellipse(128, 48, 23, 29, 0, 0, 7); // Kopf
  form.closePath();
  // Gewand, unten weit
  form.moveTo(112, 68);
  form.bezierCurveTo(84, 80, 72, 92, 70, 130);
  form.bezierCurveTo(74, 230, 64, 310, 54, 384);
  form.bezierCurveTo(104, 394, 152, 394, 202, 384);
  form.bezierCurveTo(192, 310, 182, 230, 186, 130);
  form.bezierCurveTo(184, 92, 172, 80, 144, 68);
  form.closePath();
  // Der Arm mit der Schnur, und der andere zur Rute hin
  form.moveTo(74, 104);
  form.bezierCurveTo(50, 140, 42, 176, 44, 206);
  form.lineTo(66, 208);
  form.bezierCurveTo(68, 184, 78, 168, 92, 156);
  form.closePath();
  form.moveTo(180, 100);
  form.bezierCurveTo(208, 126, 224, 140, 242, 150);
  form.lineTo(236, 170);
  form.bezierCurveTo(208, 166, 184, 158, 168, 146);
  form.closePath();
  g.fillRect(0, 0, c.width, c.height);
  // Gezeichnet wird weit links außerhalb; ins Bild fällt nur der weiche Schatten der Form
  g.shadowColor = '#fff';
  g.shadowBlur = 9;
  g.shadowOffsetX = 1000;
  g.translate(-1000, 0);
  g.fill(form, 'nonzero');
  // Die Schnur aus Leinen, in Schlingen
  g.lineWidth = 2.5;
  g.shadowBlur = 2;
  for (const [x, r] of [[50, 9], [56, 12], [62, 8]]) (g.beginPath(), g.ellipse(x, 234, r, 27, 0, 0, 7), g.stroke()); // prettier-ignore
  return new THREE.CanvasTexture(c);
}

export function baueMann() {
  const bild = umriss(),
    // Ein Hauch von Kupfer: »sein Aussehen wie das Aussehen von Kupfer« (40:3)
    stoff = new THREE.MeshBasicMaterial({ color: '#3a2114', alphaMap: bild, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }), // prettier-ignore
    stab = new THREE.MeshBasicMaterial({ color: '#3a2114', transparent: true, opacity: 0.55, depthWrite: false, fog: false }), // prettier-ignore
    flaeche = new THREE.PlaneGeometry(BREIT, GROSS).translate(0, GROSS / 2, 0),
    rohr = new THREE.CylinderGeometry(0.035, 0.035, RUTE, 6).translate(0, RUTE / 2, 0),
    gruppe = new THREE.Group(),
    rute = new THREE.Mesh(rohr, stab);
  rute.position.set(1.08, 0, 0.02);
  gruppe.add(new THREE.Mesh(flaeche, stoff), rute);
  gruppe.visible = false;
  return {
    gruppe,
    /** platz = [x, y, h, Neigung der Rute]; ohne Platz ist er nicht da */
    stelle(platz) {
      gruppe.visible = !!platz;
      if (!platz) return;
      const [x, y, h, schraeg = 0] = platz;
      gruppe.position.set(x, h + 0.02, y);
      rute.rotation.x = schraeg; // in niedrigen Räumen zum Betrachter hin geneigt
    },
    /** Ein Schatten hat keine Tiefe: Er wendet sich immer dem zu, der hinsieht */
    wende(auge) {
      const { x, z } = gruppe.position,
        w = atan2(auge.x - x, auge.z - z);
      gruppe.rotation.y = w;
      // Ganz aus der Nähe löst er sich auf
      const nah = hypot(auge.x - x, auge.z - z),
        da = min(1, max(0, (nah - 1.2) / 2));
      stoff.opacity = 0.5 * da;
      stab.opacity = 0.55 * da;
    },
    entferne() {
      for (const t of [bild, stoff, stab, flaeche, rohr]) t.dispose();
    },
  };
}
