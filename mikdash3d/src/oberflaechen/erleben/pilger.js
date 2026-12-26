// Der Weg des Pilgers zum Mitgehen: sagt in einem Satz, was gerade zu tun ist, nennt die Quelle und bietet den einen Knopf
// an. Was wann geschieht, entscheidet der Kern (kern/rollen/pilger.js); wer wohin darf, kern/zugang.js.
import { LINKS, SAETZE } from '../../dienste/pilgerweg.js';
import { ICH, PERSON, lageDesPilgers } from '../../kern/rollen/pilger.js';
import { regelZu } from '../../kern/zugang.js';
import { erzeugeAufgabe } from './aufgabe.js';

const KNOEPFE = {
  ablegen: 'Stab, Schuhe, Geldgürtel ablegen',
  abwischen: 'Staub von den Füßen wischen',
  folgen: 'Weitergehen',
  voraus: 'Bis kurz davor springen',
  dank: 'Dich niederwerfen',
  niederwerfen: 'Dich niederwerfen',
  beten: 'Beten',
  antworten: 'Antworten',
  umkehren: 'Umkehren, rechts herum',
  hinausgehen: 'Hinausgehen',
  beenden: 'Weg beenden',
};
/** Leise Knöpfe: Man darf, muss aber nicht. */
const LEISE = new Set(['voraus']);

/** Wohin es gerade geht: Station → Text und Quelle; o = { links, person } */
const WEGE = {
  begegnung: () => ({
    text: 'Du gehst links herum. Daran erkennt man, dass dich etwas getroffen hat.',
    quelle: 'Middot 2:2; Semachot 6:11',
  }),
  soreg: ({ links }) =>
    links
      ? { text: 'Du gehst weiter links herum, im Westen und Norden um die Höfe.', quelle: 'Middot 2:2' }
      : {
          text: 'Geh rechts herum, nach Osten. Wer eintritt, geht rechts hinein und links hinaus.',
          he: 'נִכְנָסִין דֶּרֶךְ יָמִין, וּמַקִּיפִין',
          quelle: 'Middot 2:2; Rambam, Beit HaBechira 7:3',
        },
  chel: () => ({
    text: 'Durch die Öffnung im Soreg kommst du in den Chel, zehn Ellen breit, mit zwölf Stufen.',
    quelle: 'Middot 2:3',
  }),
  nashim: () => ({
    text: 'Durch das Osttor geht es in die Ezrat Naschim, 135 mal 135 Ellen.',
    quelle: 'Middot 2:3; 2:5',
  }),
  nikanor: () => ({
    text: 'Geh durch die Ezrat Naschim und die fünfzehn Stufen hinauf bis vor Schaar Nikanor.',
    quelle: 'Middot 2:5; Sota 1:5',
  }),
  hof: () => ({
    text: 'Geh ruhig und mit Ehrfurcht hinauf in den Hof Jisraels. Vor Schaar Nikanor ist man nicht leichtfertig: Es liegt dem Allerheiligsten gegenüber.',
    quelle: 'Rambam, Beit HaBechira 7:5; Berachot 9:5',
  }),
  rueckwaerts: () => RUECKWAERTS,
  ausgang: ({ links }) => ({
    text: links
      ? 'Du gehst weiter herum und durch das andere Tor hinaus.'
      : 'Geh weiter herum, im Norden und Westen, und links hinaus. Den Weg abzukürzen gehört sich nicht.',
    he: links ? '' : 'וְיוֹצְאִין דֶּרֶךְ שְׂמֹאל',
    quelle: links ? 'Middot 2:2; 1:3' : 'Middot 2:2; Berachot 9:5',
  }),
};
const RUECKWAERTS = {
  text: 'Geh langsam rückwärts hinaus, das Gesicht zum Heichal. Niemand kehrt ihm den Rücken.',
  quelle: 'Joma 53a; Rambam, Beit HaBechira 7:4',
};
/** Lage → was dort steht; o = { person, links, wer, jomKippur, halt } */
const LAGEN = {
  tor: () => ({
    text: 'Du stehst vor dem Tor. Auf den Tempelberg geht man ohne Stab, ohne Schuhe und ohne Geldgürtel.',
    he: 'לֹא יִכָּנֵס לְהַר הַבַּיִת בְּמַקְלוֹ, וּבְמִנְעָלוֹ, וּבְפֻנְדָּתוֹ',
    quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2',
  }),
  ablegen: () => ({ text: 'Du legst alles an der Schwelle ab.', quelle: 'Berachot 9:5' }),
  staub: () => ({
    text: 'Auch mit Staub an den Füßen tritt man nicht ein.',
    he: 'וּבְאָבָק שֶׁעַל רַגְלָיו',
    quelle: 'Berachot 9:5; Rambam, Beit HaBechira 7:2',
  }),
  abwischen: () => ({ text: 'Du wischst den Staub von den Füßen.', quelle: 'Berachot 9:5' }),
  halt: ({ halt }) => {
    if (halt === 'stab')
      return {
        text: 'Der Torhüter hält dich an: So geht man nicht auf den Tempelberg.',
        quelle: 'Berachot 9:5; wer einen anhält, ist Annahme',
      };
    const r = regelZu(halt);
    return { text: `${r.grund} ${r.dann}`, quelle: r.quelle };
  },
  gehen: (o) => WEGE[o.station](o),
  gefragt: () => ({ text: 'Zwei kommen dir entgegen und fragen:', ...spruch(SAETZE.frage) }),
  verirrt: () => ({
    text: 'Du gehst links herum. Zwei kommen dir entgegen und fragen besorgt:',
    ...spruch(SAETZE.frage),
  }),
  redet: ({ gewuenscht, links }) =>
    gewuenscht
      ? { text: 'Sie wünschen dir:', ...spruch(LINKS[links].wunsch) }
      : { text: 'Du sagst:', ...spruch(LINKS[links].antwort) },
  soreg: ({ person }) =>
    person === 'fremder'
      ? {
          text: 'Du stehst vor dem Soreg. Schlomo bat bei der Einweihung: Kommt ein Fremder aus fernem Land und betet zu diesem Haus hin, so erhöre ihn.',
          quelle: 'I Melachim 8:41–43; Tosafot Jom Tow zu Middot 2:3',
        }
      : {
          text: 'Der Soreg, ein Gitter von zehn Tefachim. Die griechischen Könige brachen dreizehn Breschen hinein; man schloss sie und wirft sich ihnen gegenüber nieder.',
          quelle: 'Middot 2:3; Bartenura zu Middot 2:3',
        },
  dank: () => ({
    text: 'Du dankst für das Ende ihrer Herrschaft. Auf dem Steinboden darf man sich nur im Mikdasch niederwerfen.',
    quelle: 'Bartenura zu Middot 2:3; Megilla 22b',
  }),
  chel: () => ({
    text: 'Bis hierher kommst du heute. Du bist untergetaucht; ist die Sonne untergegangen, bist du rein.',
    he: 'שֶׁאֵין טְבוּל יוֹם נִכְנָס לְשָׁם',
    quelle: 'Kelim 1:8; Wajikra 22:7',
  }),
  nashim: () => ({
    text: 'Du stehst in der Ezrat Naschim. Vor dir führen fünfzehn Stufen hinauf, so viele wie die Schir HaMaalot in den Tehillim.',
    quelle: 'Middot 2:5',
  }),
  beten: () => ({
    text: 'Du betest zum Haus hin.',
    he: 'וְהָיוּ עֵינַי וְלִבִּי שָׁם כׇּל הַיָּמִים',
    de: 'Meine Augen und mein Herz sind dort alle Tage.',
    quelle: 'I Melachim 9:3; Rambam, Beit HaBechira 7:5',
  }),
  gesang: ({ jomKippur, station }) =>
    jomKippur
      ? {
          text: 'Du stehst dicht gedrängt mit dem Volk. Der Kohen Gadol bekennt; hört man den Namen, wirft man sich nieder.',
          quelle: 'Joma 6:2; 3:8',
        }
      : station === 'nikanor'
        ? {
            text: 'Durch das offene Tor siehst du den Altar und hörst die Levi’im. Nach jedem Abschnitt wird geblasen.',
            quelle: 'Tamid 7:3; Middot 2:5–6',
          }
        : {
            text: 'Du stehst im Hof Jisraels, elf Ellen breit; hier sitzt niemand. Die Levi’im singen. Wenn geblasen wird, wirf dich nieder.',
            quelle: 'Tamid 7:3; Middot 2:6; Rambam, Beit HaBechira 7:6',
          },
  tekia: ({ jomKippur }) =>
    jomKippur
      ? {
          text: 'Der Name! Alle knien und fallen auf ihr Angesicht.',
          he: 'הָיוּ כּוֹרְעִים וּמִשְׁתַּחֲוִים וְנוֹפְלִים עַל פְּנֵיהֶם',
          quelle: 'Joma 6:2',
        }
      : {
          text: 'Tekia! Das ganze Volk wirft sich nieder.',
          he: 'תָּקְעוּ, וְהִשְׁתַּחֲווּ הָעָם',
          quelle: 'Tamid 7:3; Rambam, Temidin 6:7',
        },
  niederwerfen: ({ jomKippur }) =>
    jomKippur
      ? {
          text: 'Alle sagen:',
          he: 'בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד',
          de: 'Gesegnet der Name der Herrlichkeit seines Reichs, auf immer und ewig.',
          quelle: 'Joma 6:2',
        }
      : {
          text: 'Du wirfst dich nieder.',
          he: 'עַל כָּל פֶּרֶק — תְּקִיעָה, וְעַל כָּל תְּקִיעָה — הִשְׁתַּחֲוָיָה',
          quelle: 'Tamid 7:3',
        },
  gebeugt: ({ jomKippur }) => ({
    text: jomKippur
      ? 'Du darfst bleiben, solange du willst.'
      : 'Dreimal wird geblasen. Bleib, solange du willst; dann geh, wie man vom Mikdasch weggeht.',
    quelle: jomKippur ? 'Joma 6:2' : 'Tamid 7:3; Rambam, Beit HaBechira 7:4',
  }),
  rueckwaerts: () => RUECKWAERTS,
  ende: ({ links, person }) => ({
    text: links
      ? 'Du bist links herum gegangen, und niemand hat dich allein gelassen.'
      : person === 'jisrael'
        ? 'Du bist rechts herein und links hinaus gegangen. Dein Stab und deine Schuhe liegen noch am anderen Tor.'
        : 'Du bist rechts herein und links hinaus gegangen, und jeder Schritt dazwischen hatte seine Grenze und seinen Grund.',
    quelle: links ? 'Middot 2:2; Semachot 6:11' : person === 'jisrael' ? 'Middot 2:2; Berachot 9:5' : 'Kelim 1:8',
    knopf: 'beenden',
  }),
};
const spruch = ({ he, de, quelle }) => ({ he, de, quelle });

/** Was man an der Schwelle abgelegt hat: Stab, Schuhe und Geldgürtel; x, y = neben dem Tor */
export function zeichneAbgelegtes(netz, z) {
  const p = z.pilger;
  if (!p?.abgelegt) return;
  const [x, y] = PERSON.get(p.person).links ? [113.6, 390.6] : [193.6, 390.6],
    h = z.figuren[ICH] && p.schwelle;
  if (h === undefined) return;
  netz.box(x - 0.05, y - 1.7, h, 0.12, 3.1, 0.12, '#7a5a35', 0.2); // Stab, an die Mauer gelegt
  for (const dx of [-0.75, -0.42]) netz.box(x + dx, y - 0.2, h, 0.24, 0.62, 0.12, '#5b3d26', 0.2);
  netz.box(x - 0.95, y - 1.15, h, 0.62, 0.34, 0.16, '#8c6a3f', 0.2);
}

/**
 * @param o.gang aus gehen.js, mit den Regeln des Pilgers im Kern
 * @param o.jomKippur Statt des Gesangs hört man an diesem Tag die Bekenntnisse
 * @param o.zumGesang () => void: stellt die Uhr kurz vor die Tekia
 * @param o.beende () => void
 */
export function erzeugePilgerspiel({ eltern, gang, person, jomKippur, zumGesang, beende }) {
  const { links } = PERSON.get(person),
    aufgabe = erzeugeAufgabe({ eltern, tue });
  function tue(was) {
    if (was === 'beenden') return beende();
    if (was === 'voraus') {
      aufgabe.ruhe();
      return aufgabe.schleier.blende(() => (gang.pilger(was), zeige()));
    }
    gang.pilger(was);
    zeige();
  }
  function zeige() {
    const z = gang.zustand,
      p = z.pilger;
    if (!p) return;
    const l = lageDesPilgers(z),
      t = LAGEN[l.lage]({
        ...l,
        person,
        links,
        jomKippur,
        halt: p.halt?.regel,
        gewuenscht: p.gewuenscht,
      }),
      knopf = l.knopf ?? t.knopf ?? null;
    aufgabe.zeige({
      ...t,
      lage: l.lage,
      frist: l.frist,
      knopf,
      aufschrift: KNOEPFE[knopf],
      leise: LEISE.has(knopf) || (knopf === 'hinausgehen' && l.lage === 'gesang'),
    });
  }
  return {
    ereignis(e) {
      const f = gang.zustand.figuren;
      if (e.art === 'da') {
        gang.blicke(e.d);
        if (e.id === 'hof' || e.id === 'nikanor') aufgabe.schleier.blende(zumGesang, 0.7);
      } else if (e.art === 'gefragt') gang.blicke(f.b1);
      else if (e.art === 'angehalten' && e.wer === ICH) {
        // nur zeigen, warum es nicht weitergeht
      } else if (!['getan', 'station', 'sagt', 'ende'].includes(e.art)) return;
      zeige();
    },
    zeige,
    entferne: aufgabe.entferne,
  };
}
