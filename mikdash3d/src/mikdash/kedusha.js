// Die Stufen der Heiligkeit als Orte: »Zehn Heiligkeiten sind es« (Kelim 1:6–9; Rambam, Beit HaBechira 7:12–22).
// Reine Rechnung ohne Seite und Grafik. Dieselbe Tabelle trägt die Ansicht »Ort der Welt« und später die Frage, wer wo
// stehen darf (Etappe 5): Der Ort bestimmt den Menschen, nicht der Mensch den Ort.
import { kammerstufe } from './kammern.js';
import { ALTAR, ASARA, BERG, HEICHAL, MOKED, NASHIM } from './masse.js';

const CHEL = 10; // Ellen breit, Middot 2:3
/** Von außen nach innen. Ohne das Land zählt Rambam (7:13) genau zehn; die Mischna beginnt die Aufzählung beim Land. */
export const STUFEN = [
  {
    id: 'land',
    name: 'Land Israel',
    he: 'אֶרֶץ יִשְׂרָאֵל',
    stelle: 'Kelim 1:6',
    regel: 'Von hier kommen Omer, Erstlinge und die zwei Brote.',
  },
  {
    id: 'mauerstadt',
    name: 'Ummauerte Städte',
    he: 'עֲיָרוֹת הַמֻּקָּפוֹת חוֹמָה',
    stelle: 'Kelim 1:7',
    regel: 'Wer Zaraat hat, wird hinausgeschickt.',
  },
  {
    id: 'jerusalem',
    name: 'Jerusalem',
    he: 'לִפְנִים מִן הַחוֹמָה',
    stelle: 'Kelim 1:8',
    regel: 'Hier isst man Kodaschim Kalim und den zweiten Zehnten.',
  },
  {
    id: 'berg',
    name: 'Tempelberg',
    he: 'הַר הַבַּיִת',
    stelle: 'Kelim 1:8',
    regel: 'Sawim, Sawot, Niddot und Wöchnerinnen treten nicht ein.',
  },
  {
    id: 'chel',
    name: 'Chel',
    he: 'הַחֵיל',
    stelle: 'Kelim 1:8',
    regel: 'Nichtjuden und wer durch einen Toten unrein ist, treten nicht ein.',
  },
  {
    id: 'nashim',
    name: 'Ezrat Naschim',
    he: 'עֶזְרַת נָשִׁים',
    stelle: 'Kelim 1:8',
    regel: 'Ein Tewul Jom tritt nicht ein.',
  },
  {
    id: 'jisrael',
    name: 'Ezrat Jisrael',
    he: 'עֶזְרַת יִשְׂרָאֵל',
    stelle: 'Kelim 1:8',
    regel: 'Wem noch das Sühnopfer fehlt, der tritt nicht ein.',
  },
  {
    id: 'kohanim',
    name: 'Ezrat Kohanim',
    he: 'עֶזְרַת הַכֹּהֲנִים',
    stelle: 'Kelim 1:8',
    regel: 'Jisrael nur, wenn nötig: zum Handauflegen, Schlachten und Schwingen.',
  },
  {
    id: 'ulam-altar',
    name: 'Zwischen Ulam und Altar',
    he: 'בֵּין הָאוּלָם וְלַמִּזְבֵּחַ',
    stelle: 'Kelim 1:9',
    regel: 'Nicht mit Makel und nicht mit wildem Haar.',
  },
  { id: 'heichal', name: 'Heichal', he: 'הַהֵיכָל', stelle: 'Kelim 1:9', regel: 'Nur mit geheiligten Händen und Füßen.' },
  {
    id: 'kodaschim',
    name: 'Kodesch HaKodaschim',
    he: 'קֹדֶשׁ הַקֳּדָשִׁים',
    stelle: 'Kelim 1:9',
    regel: 'Nur der Kohen Gadol, an Jom Kippur, zur Stunde des Dienstes.',
  },
];
/**
 * Der Punkt: Even HaSchetija im Kodesch HaKodaschim (Joma 5:2). Dass er genau in der Mitte des Raums liegt, ist Annahme;
 * Tanchuma, Kedoschim 10 setzt ihn »vor den Aron«.
 */
export const PUNKT = {
  x: (HEICHAL.kodaschim[0] + HEICHAL.kodaschim[1]) / 2,
  y: (HEICHAL.innen[0] + HEICHAL.innen[1]) / 2,
};
const in2 = (x, y, x0, x1, y0, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Innerste Stufe an einem Ort des Modells (Ellen; kammern: nach welcher Meinung die Kammern der Asara liegen); außerhalb des Bergs ist man in Jerusalem. */
export function stufe(x, y, kammern = 'mischna') {
  const { kodaschim, innen, x0, ulamwand, hinten, vorn, ulam } = HEICHAL;
  if (in2(x, y, ...kodaschim, ...innen)) return 'kodaschim';
  if (in2(x, y, x0, ulam[0], ...hinten) || in2(x, y, ulam[0], ulamwand[1], ...vorn)) return 'heichal';
  if (in2(x, y, ASARA.x0, ASARA.x1, ASARA.y0, ASARA.y1)) {
    if (x > ASARA.x1 - 11) return 'jisrael'; // elf Ellen im Osten, Middot 5:1
    // Annahme: der ganze Streifen der 22 Ellen vor der Front des Ulam
    if (in2(x, y, ulamwand[1], ALTAR.x0, ...vorn)) return 'ulam-altar';
    return 'kohanim';
  }
  if (in2(x, y, NASHIM.x0, NASHIM.x1, NASHIM.y0, NASHIM.y1)) return 'nashim';
  const kammer = kammerstufe(x, y, kammern);
  if (kammer) return kammer;
  // Beit HaMoked reicht bis in den Chel; seine südliche Hälfte zählt zum Heiligen (Middot 1:6), siehe imMoked().
  if (imMoked(x, y)) return 'chel';
  if (in2(x, y, ASARA.x0 - CHEL, NASHIM.x1 + CHEL, ASARA.y0 - CHEL, ASARA.y1 + CHEL)) return 'chel';
  return in2(x, y, BERG.x0, BERG.x1, BERG.y0, BERG.y1) ? 'berg' : 'jerusalem';
}
/** Im Beit HaMoked: 'heilig' oder 'profan' (»zwei im Heiligen und zwei im Profanen«, Middot 1:6), sonst null */
export function imMoked(x, y) {
  if (!in2(x, y, MOKED.x0, MOKED.x1, MOKED.y0, MOKED.y1)) return null;
  return y > MOKED.grenze ? 'heilig' : 'profan';
}
export const rang = (id) => STUFEN.findIndex((s) => s.id === id);
