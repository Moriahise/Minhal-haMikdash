// Welche Tore wann offen stehen, als Tabelle: für Bild (bau.js), Begehbarkeit (kern/gelaende.js) und Prüfungen dieselbe.
// Die Uhrzeiten dazu stehen in torzeiten.js.
const BERG = ['chulda-ost', 'chulda-west', 'kiponos', 'schuschan'],
  ASARA = [
    ...['moked', 'moked-chel', 'korban', 'nizoz', 'delek', 'bechorot', 'majim', 'nikanor-nord', 'nikanor-sued'],
    ...['gasit-chel', 'ez-chel'], // Türen der Kammern zum Chel (Joma 25a); durch die Gasit käme man sonst in den Hof
  ],
  zu = (...l) => Object.fromEntries(l.flat().map((id) => [id, false]));
/**
 * Fünf Zustände; was nicht genannt ist, steht offen (Tadi ist »ohne gewöhnlichen Gebrauch« immer geschlossen, Middot 1:3).
 *   offen  am Tag
 *   hof    die Höfe sind offen, das Haus ist noch oder schon geschlossen
 *   feier  Nächte der Simchat Beit HaSchoewa: Das Volk ist im Hof der Frauen, zwei Kohanim blasen am oberen Tor (Sukka 5:2–4)
 *   pessach  Eine Gruppe ist mit ihrem Korban Pessach im Hof: »Sie trat ein, der Hof wurde voll, man schloss die Tore« (Pessachim 5:5)
 *   zu     Nacht: »Es kam die Zeit des Schließens« (Middot 1:9)
 * Das Osttor der Ezrat Naschim bleibt nachts offen (Annahme): Vor Nikanor steht eine Wache, und der Isch Har HaBajit geht
 * zu jeder hin (Middot 1:1–2). Dass auch die Tore des Berges nachts geschlossen sind, sagt Josephus (Altertümer 18:2:2).
 */
export const TORSTAND = {
  offen: {},
  hof: zu('heichal'),
  feier: zu('heichal', ASARA),
  pessach: zu(ASARA, 'nikanor'),
  zu: zu('heichal', ASARA, 'nikanor', BERG),
};
/** Ob ein Tor offen steht. torOffen: Zustand aus TORSTAND, true = wie am Tag, false = alles zu */
export const istOffen = (torOffen, id, sonst = true) =>
  torOffen && typeof torOffen === 'object' ? (torOffen[id] ?? sonst) : torOffen ? sonst : false;

/**
 * Pförtchen im geschlossenen Tor zum Beit HaMoked: »ein kleines Pförtchen hatte es, durch das man hineinging, die Asara zu
 * prüfen« (Middot 1:7; Tamid 1:3). Es geht auf, wenn jemand davorsteht. Lage im westlichen Flügel und Maße: Annahme.
 */
export const PFORTE = { x0: 31.7, x1: 34.9, y: -2.5, h: 6 };
