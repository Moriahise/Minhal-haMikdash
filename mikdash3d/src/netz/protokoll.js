// Was zwischen Gerät und Raum hin- und hergeht. Kurze JSON-Listen; das erste Element nennt die Art.
//
// Gerät → Raum
//   ['da', FASSUNG, schluessel | null, platz, posten]   eintreten; platz aus PLAETZE, posten = Nummer oder null
//          (Posten 0–20, Fackelträger 0–1, Junge 0–16, Älteste 0–3). »waechter« ohne Nummer heißt: wo man die anderen trifft, sonst ein freier Posten
//   ['g', nr, vx, vy, d]  gehen (Ellen je Sekunde, Blick) · ['z', nr, x, y]  zu einem Ort gehen · ['h', nr, d]  anhalten
//   ['w', was]  ein Knopf · ['s', satz]  ein fester Satz · ['r', platz, posten]  den Platz wechseln
//   'p'  ich lebe noch · 'x'  ich gehe
//   nr zählt die Bewegungsbefehle; der Raum nennt den letzten, den er ausgeführt hat.
// Raum → Gerät
//   ['will', { fassung, ich, schluessel, code, iso, h, gang, nr, tore, wache, figuren: [[i, id, fest, x, y, z, d], …], leute, meins }]
//   ['b', nr, [i, x, y, z, d, …], [i, befehl, vor, …]]  Bild: wer sich bewegt hat (Hundertstel); welcher Befehl vor wie vielen
//          Schritten ausgeführt wurde
//   ['f', i, id, fest | null]  Was eine Figur trägt und tut; null = sie ist fort · ['n', wache]  Stand der Nacht
//   ['m', …]  nur für einen selbst, siehe raumarten.js, meins() · ['e', [ereignis, …]] · ['l', [[id, name, platz], …]]  wer da ist
//   ['t', tore, h, iso, gang]  Tore, Tag oder Gang der Uhr haben gewechselt (gang = Stunden je wirkliche Stunde) · ['nein', grund]  abgelehnt · 'q'  Antwort auf 'p'
export const FASSUNG = 1;
/**
 * Plätze je Art des Raums; der erste gilt, wenn man keinen Wunsch hat.
 * Nachtwache: auf Wache · Isch Har HaBajit · Gesellschaft beim Wächter am Parbar · mit der Fackel vor dem Isch Har HaBajit
 * Beit HaMoked: junger Kohen · einer der Ältesten des Beit Aw · der auf der Platte über den Schlüsseln schläft
 */
export const PLAETZE = {
  wache: ['waechter', 'aufseher', 'begleiter', 'fackel'],
  moked: ['jung', 'aeltester', 'platte'],
};
/** Die Art des Raums steht in der Adresse der Verbindung und im Link: wss://…/raum/CODE und #raum=CODE, …/moked/… und #moked=… */
export const WEGE = { wache: 'raum', moked: 'moked' };
export const artVon = (weg) => Object.keys(WEGE).find((art) => WEGE[art] === weg) ?? null;
export const BILDTAKT = 2; // Rechenschritte je Bild: zehnmal in der Sekunde
export const PULS = 20; // Sekunden zwischen zwei Lebenszeichen
export const LAENGE = 160; // Zeichen, mehr nimmt der Raum nicht an
/** Einladungen: ohne I, L, O, U, 0 und 1, damit man sie auch vorlesen kann. Zehn Zeichen sind fast 50 Bit und nicht zu erraten. */
const ZEICHEN = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
export function neuerCode() {
  let code = '';
  while (code.length < 10) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 240 && code.length < 10) code += ZEICHEN[b % 30]; // prettier-ignore
  return code;
}
export const istCode = (c) => typeof c === 'string' && /^[A-HJKMNP-TV-Z2-9]{10}$/.test(c);
/** Gründe, aus denen der Server die Verbindung schließt (WebSocket-Code → Satz) */
export const GRUND = {
  4000: 'Diese Seite ist älter als der Server. Bitte lade sie neu.',
  4001: 'Der Raum ist voll.',
  4002: 'Zu viele Nachrichten auf einmal.',
  4003: 'Lange kein Lebenszeichen.',
  4004: 'Die Verbindung wurde von einem anderen Fenster übernommen.',
  4005: 'Unverständliche Nachricht.',
  4006: 'Gerade sind alle Räume besetzt. Versuche es in ein paar Minuten noch einmal.',
  4007: 'Für heute ist die kostenlose Zeit des Servers aufgebraucht.', // die Uhrzeit ergänzt leitung.js
  4008: 'Lange hat sich niemand gerührt, darum wurde der Raum geschlossen.',
  4009: 'Aus deinem Netz sind schon mehrere Räume offen. Tritt einem davon bei oder schließe einen.',
  4010: 'Zu viele Versuche in kurzer Zeit. Warte eine Minute.',
};
