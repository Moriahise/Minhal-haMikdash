// Die Seite, wie sie in index.html steht. Sie ist immer da, deshalb gibt es nichts aufzubauen oder wegzuräumen.
export const klassisch = {
  id: 'klassisch',
  name: 'Klassisch',
  start() {
    // Nach einer Oberfläche mit anderer Bildgröße muss die Zeichenfläche wieder in die Seite passen.
    window.dispatchEvent(new Event('resize'));
  },
  stopp() {},
};
