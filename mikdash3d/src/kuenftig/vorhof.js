// Der äußere Hof zum Erleben (Jecheskel 40:6–27; 44:1–14; 46:21–24), drei Dienste in der Form von eigen.js:
//   vorhof          als Pilger durch Tor, Hof und Säulenhalle hinauf zu den dreißig Kammern, zum Mahl und gegenüber hinaus
//   hofkueche       als Diener des Hauses in einer der vier Küchen
//   torwache-aussen als Levi am äußeren Tor: wer hineindarf, wer wartet und wie man jeden ehrt
//
// Wie in eigen.js: Belegt sind die Sätze mit ihrer Stelle; Annahme sind Uhrzeiten, Plätze und wer gerade neben einem steht. Wer vor
// dem Tor warten muss, wird freundlich empfangen. Meinungen stehen nebeneinander: Raschi hebt das Pflaster mit den dreißig Kammern
// auf Säulen in die Höhe der Tore; Malbim sieht es unten im Hof, Radak unten und darüber vielleicht ein zweites auf Säulen.
import { glied } from '../mikdash/blutdienst.js';
import { BRONZE, HOLZ, WASSER } from '../mikdash/stoffe.js';
import {
  ECKHOEFE,
  GALERIE,
  HOCH,
  HOF,
  LESARTEN,
  TORE,
  TREPPE,
  aufBlatt,
  dreissig,
  kammerraum,
  toepfe,
} from './jecheskel.js';
import { NASSI, gaeste, glut, koeche, nassitisch, speisen, toepfeVoll, torwachen } from './hofvolk.js';

const { PI, sin, cos, min, max, atan2 } = Math,
  SUED = 0,
  OST = PI / 2,
  NORD = PI,
  WEST = -PI / 2,
  ha = HOCH.aussen,
  A = HOF.aussen;
const weich = (u) => ((u = max(0, min(1, u))), u * u * (3 - 2 * u));
const zwischen = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Leute aus hofvolk.js; mehr(p, i) ändert einzelne */
const stelle = (B, erste, liste, mehr = () => null) => liste.forEach((p, i) => B.steh(erste + i, p.x, p.y, { modell: p.modell, dreh: p.dreh, clip: p.clip ?? (p.sitzt ? 'Sit' : 'Idle'), ...mehr(p, i) })); // prettier-ignore
/** Einer geht von a nach b, während k von 0 bis 1 läuft; dann steht er */
function geht(B, id, a, b, k, { am = null, ...mehr } = {}) {
  const [x, y] = zwischen(a, b, weich(k)),
    unterwegs = k > 0.01 && k < 0.97;
  B.steh(id, x, y, { ...mehr, geht: unterwegs, dreh: unterwegs || am === null ? atan2(b[0] - a[0], b[1] - a[1]) : am });
}

// ---------- Der Weg durch den äußeren Hof ----------
const OSTTOR = TORE.find((t) => t.id === 'aussen-ost'),
  ost = (s, q) => aufBlatt(OSTTOR, s, q);
/** Die Kammer, in der man isst: im Osten, die nördlichste. art = Lesart */
function esskammer(art) {
  const k = dreissig(art)
    .filter((q) => q.seite === 'ost')
    .sort((a, b) => a.s0 - b.s0)[art === 'raschi' ? 0 : 2];
  return kammerraum(k, art);
}
function rundweg(art) {
  const oben = LESARTEN[art].galerie,
    R = esskammer(art),
    boden = oben ? LESARTEN[art].mauer : GALERIE.stufe,
    // Man sitzt an der Außenwand und sieht durch die offene Tür in den Hof
    platz = oben ? R.plaetze.findLastIndex(([s, , vor]) => s < R.m && vor < 0) : 1,
    [s, q] = R.plaetze[platz],
    gedeckt = (B, frei) => {
      speisen(B.m, R, ha + boden);
      gaeste(R, 1, frei).forEach((g) => B.steh(5300 + g.nr, g.x, g.y, { modell: g.modell, dreh: g.dreh, clip: 'Sit', hub: 0.05 })); // prettier-ignore
    };
  // prettier-ignore
  return [
    {
      id: 'stufen', kapitel: 1, zug: [[2.4, -192], [2.4, -175]], tempo: 2.4, steht: [2.4, -192], schau: [2.4, -174, 9],
      titel: 'Sieben Stufen hinauf', he: 'וּבְמַעֲלוֹת שֶׁבַע יַעֲלוּ בוֹ',
      text: 'Du kommst von Norden. Vor dir steht ein Torhaus, im Vers fünfzig Ellen und fünfundzwanzig breit.',
      frage: { text: 'Wie viele Stufen führen hinauf?', wahl: ['Sieben', 'Zwölf'], richtig: 0, falsch: 'Hier sind es sieben. Zwölf nennt Raschi für das Osttor.', quelle: 'Jecheskel 40:22; Raschi zu Jecheskel 40:6' },
      tat: 'Barfuß hinaufgehen', dabei: 'Stab, Schuhe und Geldgürtel sind unten geblieben. Vor dir gehen andere hinein.',
      quelle: 'Jecheskel 40:22', de: 'Und auf sieben Stufen steigt man hinauf, und seine Halle liegt vor ihnen.',
      hier: ['weise', 'Fünfzig Ellen: Für Raschi ist das die Höhe des Tores, für Radak und Malbim seine Länge.', 'Jecheskel 40:15; Raschi zu Jecheskel 40:15; Radak zu Jecheskel 40:15; Malbim zu Jecheskel 40:15'],
      zeige(B, t, { ich }) {
        const y = ich[1];
        B.steh(5200, -2.2, y + 6, { modell: 'pilger', dreh: SUED, geht: B.geht });
        B.steh(5201, -0.2, y + 7.4, { modell: 'pilgerin', dreh: SUED, geht: B.geht });
        B.steh(5202, 3.6, y + 11, { modell: 'pilger', dreh: SUED, geht: B.geht });
        B.steh(5001, -4, -171, { dreh: NORD });
      },
    },
    {
      id: 'zellen', kapitel: 1, steht: [-2.6, -165.1], schau: [14, -165, 6], dauer: 8,
      titel: 'Sechs Zellen der Wächter', he: 'וְתָאָו שְׁלוֹשָׁה מִפּוֹ וּשְׁלֹשָׁה מִפּוֹ',
      text: 'Im Tor liegen auf jeder Seite drei Zellen. Darin sitzen die Wächter.',
      frage: { text: 'Wer wacht an diesen Toren?', wahl: ['Soldaten des Königs', 'Leviim'], richtig: 1, falsch: 'Nein, Leviim. »Sie dienen in Meinem Heiligtum, Ämter an den Toren des Hauses.«', quelle: 'Jecheskel 44:11' },
      tat: 'Die Wächter grüßen', dabei: 'Einer kommt heraus und fragt, ob du rein bist. Du bist es. Er weist dir den Weg.',
      quelle: 'Jecheskel 40:21', de: 'Und seine Zellen, drei hier und drei dort …',
      hier: ['weise', 'Zu beiden Seiten drei Zellen, und von einer geht man in die nächste.', 'Raschi zu Jecheskel 40:7; 40:13'],
      geste: 'weist',
      zeige(B, t) {
        stelle(B, 5400, torwachen().filter((w) => w.y < -A));
        geht(B, 5001, [13.4, -165], [5.4, -167.4], t < 0 ? 0 : t / 3, { am: -PI / 2 - 0.5, clip: t > 4 && t < 7 ? 'Greet' : 'Idle' });
      },
    },
    {
      id: 'platz', kapitel: 1, zug: [[0, -158], [0, -138]], tempo: 2.6, steht: [0, -158], schau: [0, -106, 9],
      titel: 'Auf dem großen Platz', he: 'אֶל הֶחָצֵר הַחִיצוֹנָה',
      text: 'Hinter dem Tor öffnet sich der äußere Hof. Hundert Ellen sind es bis zum inneren Tor (Jecheskel 40:23).',
      tat: 'Hinaustreten', dabei: 'Hier steht das Volk. Du gehst langsam und mit Ehrfurcht.',
      quelle: 'Tehillim 84:3', de: 'Meine Seele sehnt sich, ja sie verzehrt sich nach den Höfen des Ewigen; mein Herz und mein Leib jubeln dem lebendigen G-tt entgegen.',
      hier: ['weise', 'Radak: Das ist die Esrat Naschim, der Hof, in dem alle stehen, Männer und Frauen.', 'Radak zu Jecheskel 40:17'],
      zeige(B, t, { ich }) {
        const y = ich[1];
        for (const [i, [x, v]] of [[-4, 5], [3.4, 8], [5, 4]].entries()) B.steh(5200 + i, x, y + v, { modell: i === 1 ? 'pilgerin' : 'pilger', dreh: SUED, geht: B.geht });
        for (const [i, [x, v, d]] of [[-14, -128, 1.2], [-12, -126.6, -2], [22, -131, -0.6], [24, -129, -2.4]].entries()) B.steh(5210 + i, x, v, { modell: i % 2 ? 'pilgerin' : 'pilger', dreh: d });
      },
    },
    {
      id: 'osttor', kapitel: 2, steht: [124, 5], schau: [151, 0, 11], dauer: 7,
      titel: 'Das verschlossene Tor', he: 'הַשַּׁעַר הַזֶּה סָגוּר יִהְיֶה',
      text: 'Im Osten steht das dritte Torhaus. Seine Flügel sind zu.',
      frage: { text: 'Warum bleibt es zu?', wahl: ['Die Gegenwart G-ttes kam hindurch', 'Im Osten wohnt niemand'], richtig: 0, falsch: 'Nein. Der Vers nennt den Grund: Die Gegenwart G-ttes ist hier eingezogen.', quelle: 'Jecheskel 43:4; 44:2' },
      tat: 'Davor stehen bleiben', dabei: 'Niemand geht durch dieses Tor. Alle anderen Tore stehen offen.',
      quelle: 'Jecheskel 44:2', de: 'Dieses Tor bleibt verschlossen, es wird nicht geöffnet, und niemand kommt hindurch; denn der Ewige, der G-tt Jisraels, ist hindurchgekommen.',
      hier: ['weise', 'Malbim liest den Vers von diesem Tor. Mischna und Raschi denken an die kleine Pforte am Tor des Heichal.', 'Malbim zu Jecheskel 44:2; Raschi zu Jecheskel 44:2; Middot 4:2'],
      zeige(B) {
        B.steh(5001, 146, -5.4, { dreh: WEST });
        B.steh(5002, 146, 5.4, { dreh: WEST });
        for (const [i, [x, y, d]] of [[131, 7.4, 1.8], [132.6, 9, 1.8], [129, -8, 1.3]].entries()) B.steh(5200 + i, x, y, { modell: i === 1 ? 'pilgerin' : 'pilger', dreh: d });
      },
    },
    {
      id: 'nassi', kapitel: 2, steht: [141.6, 3.6], schau: [151.4, 0, 6], dauer: 7,
      titel: 'Der Tisch des Nassi', he: 'הַנָּשִׂיא נָשִׂיא הוּא יֵשֶׁב בּוֹ',
      text: 'In der Halle dieses Tores ist ein Tisch gedeckt. Der Nassi, der Fürst, sitzt dort.',
      frage: { text: 'Auf welchem Weg kam er herein?', wahl: ['Von draußen durch dieses Tor', 'Vom Hof her, durch die Halle'], richtig: 1, falsch: 'Das Tor bleibt auch für ihn zu. Er kommt durch ein anderes Tor in den Hof und vom Hof in die Halle.', quelle: 'Malbim zu Jecheskel 44:3' },
      tat: 'Ehrerbietig stehen bleiben', dabei: 'Er isst hier von seinen Schelamim, vor dem Ewigen. Dann geht er auf demselben Weg hinaus.',
      quelle: 'Jecheskel 44:3', de: 'Der Nassi, als Nassi sitzt er darin, um Brot zu essen vor dem Ewigen; durch die Halle des Tores kommt er, und auf demselben Weg geht er hinaus.',
      hier: ['weise', 'Radak und Malbim: Der Nassi ist der König, der Maschiach. Eine andere Meinung bei Raschi denkt an den Kohen Gadol.', 'Radak zu Jecheskel 44:3; Malbim zu Jecheskel 44:3; Raschi zu Jecheskel 44:3'],
      annahme: 'Tisch, Bank und Stunde; wer dort sitzt, ist niemand Bestimmtes',
      zeige(B) {
        nassitisch(B.m);
        B.steh(5300, NASSI.x, NASSI.y, { modell: 'gelehrter', dreh: NASSI.dreh, clip: 'Sit' });
        B.steh(5001, 148.6, -5, { dreh: 0.4 });
      },
    },
    oben
      ? {
          id: 'saeulen', kapitel: 3, zug: [ost(-57, -1.7), ost(-92, -1.7)], tempo: 3, steht: ost(-57, -1.7), schau: [A - 4.6, -92, 9],
          titel: 'In der Säulenhalle', he: 'כְּעַמּוּדֵי הַחֲצֵרוֹת',
          text: 'An drei Seiten des Hofes läuft eine Halle aus Säulen an der Mauer entlang.',
          tat: 'Im Schatten entlanggehen', dabei: 'Hier ist es kühl, und wenn es regnet, bleibt man trocken. Hoch über dir tragen die Säulen das Pflaster mit den Kammern.',
          quelle: 'Jecheskel 42:6', de: 'Denn dreigeschossig sind sie, und sie haben keine Säulen wie die Säulen der Höfe.',
          hier: ['weise', '»Kammern und ein Pflaster«: Nach Raschi ist das ein Obergeschoss auf Säulen, so hoch wie die Tore.', 'Raschi zu Jecheskel 40:17–18'],
          annahme: 'dass man darunter Schatten sucht; der Prophet sagt nur, dass die Höfe Säulen haben',
          zeige: halle,
        }
      : {
          id: 'saeulen', kapitel: 3, zug: [ost(-56, -7.4), ost(-92, -7.4)], tempo: 3, steht: ost(-56, -7.4), schau: [A - 7.4, -92, 7],
          titel: 'Am Pflaster entlang', he: 'הָרִצְפָה הַתַּחְתּוֹנָה',
          text: 'Nach Malbim liegt das Pflaster unten im Hof, sechs Ellen breit, und darauf stehen die Kammern.',
          tat: 'Entlanggehen', dabei: 'Türen und Fenster, eins neben dem anderen, und drei Geschosse übereinander.',
          quelle: 'Jecheskel 40:18', de: 'Und das Pflaster war an der Seite der Tore, entsprechend der Länge der Tore: das untere Pflaster.',
          hier: ['weise', 'Zu beiden Seiten der drei Tore je fünf Kammern, das sind dreißig.', 'Malbim zu Jecheskel 40:17–18'],
          zeige: halle,
        },
    ...(oben
      ? [
          {
            id: 'treppe', kapitel: 3, steht: ost(-122.4, -TREPPE - 7), schau: [...ost(-123, -3), 9.4], dauer: 6,
            titel: 'Die Treppe hinauf', he: 'וְנָסְבָה לְמַעְלָה לְמַעְלָה',
            text: 'Am Ende der Halle steht ein Turm. Darin windet sich eine Treppe hinauf, hundert Stufen.',
            tat: 'Hinaufsteigen', dabei: 'Langsam, Stufe um Stufe. Von oben fällt Licht herein.',
            quelle: 'Jecheskel 41:7', de: 'Und es wurde breiter und wand sich höher und höher …',
            hier: ['annahme', 'Wie man zu den Kammern kommt, sagt Jecheskel nicht. Die Wendeltreppe kennen wir von den Zellen am Haus.', 'Jecheskel 41:7; Raschi zu Jecheskel 41:7'],
            zeige(B, t) {
              const [x, y] = ost(-123, -TREPPE - 0.6);
              geht(B, 5200, [x - 5.4, y + 4], [x + 1.2, y], t < 0 ? 0 : t / 4, { modell: 'pilger', am: OST });
              B.steh(5201, x - 6, y + 6.4, { modell: 'pilgerin', dreh: 2 });
            },
          },
          {
            id: 'galerie', kapitel: 3, boden, steht: ost(-106, -GALERIE.tief + 1.5), schau: [-40, 4, 26], dauer: 8,
            titel: 'Hoch über dem Hof', he: 'וְהִנֵּה לְשָׁכוֹת וְרִצְפָה',
            text: 'Fünfzig Ellen über dem Hof gehst du auf einem Pflaster aus Stein. Unter dir liegt alles: Höfe, Altar und Haus.',
            frage: { text: 'Wie viele Kammern stehen an diesem Pflaster?', wahl: ['Dreißig', 'Siebzig'], richtig: 0, falsch: '»Dreißig Kammern an dem Pflaster.« Zehn auf jeder der drei Seiten, fünf neben jedem Tor.', quelle: 'Jecheskel 40:17' },
            tat: 'Über den Hof schauen', dabei: 'Vom Altar steigt der Rauch gerade auf. Leise kommt der Gesang der Leviim herauf.',
            quelle: 'Jecheskel 40:17', de: 'Und siehe, Kammern und ein Pflaster, rings um den Hof gemacht; dreißig Kammern an dem Pflaster.',
            hier: ['weise', 'So hoch liegt es nach Raschi. Malbim sieht das Pflaster unten am Boden. Radak: eines unten und darüber eines auf Säulen, wie eine Galerie.', 'Raschi zu Jecheskel 40:17–18; Radak zu Jecheskel 40:17; Malbim zu Jecheskel 40:17–18'],
            zeige(B) {
              for (const [i, [v, w]] of [[-112, -3], [-96, -4.2], [-94.6, -4.2]].entries()) B.steh(5200 + i, ...ost(v, w), { modell: i === 2 ? 'pilgerin' : 'pilger', dreh: i ? WEST : 0.3 });
            },
          },
        ]
      : []),
    {
      id: 'kammer', kapitel: 4, boden, zug: [ost(R.m - (oben ? 0.7 : 0), oben ? -0.5 : -5.8), ost(R.m, oben ? 0.3 : -2.9)], tempo: 1.9, steht: ost(R.m - (oben ? 0.7 : 0), oben ? -0.5 : -5.8), schau: [...ost(R.m + (oben ? 4.6 : 0), oben ? 2.3 : 1), ha + boden + 2.4],
      titel: 'In eine der dreißig Kammern', he: 'שְׁלֹשִׁים לְשָׁכוֹת אֶל הָרִצְפָה',
      text: 'Eine Tür steht offen. Drinnen stehen Tische und Bänke, und es riecht nach Brot und Fleisch.',
      tat: 'Eintreten', dabei: '»Komm, setz dich zu uns!« Man rückt zusammen, und du hast einen Platz.',
      quelle: 'Devarim 16:14', de: 'Und du freust dich an deinem Fest, du, dein Sohn und deine Tochter, dein Knecht und deine Magd, der Levi, der Fremde, die Waise und die Witwe in deinen Toren.',
      hier: ['weise', 'Wozu die Kammern dienen, sagt Jecheskel nicht. Radak schreibt: Auch Israel darf seinen Teil hier im äußeren Hof essen.', 'Radak zu Jecheskel 46:24'],
      annahme: 'dass man es in diesen Kammern tut, und wie sie eingerichtet sind',
      zeige(B) { gedeckt(B, platz); },
    },
    {
      id: 'mahl', kapitel: 4, boden, hoch: -0.9, steht: ost(s, q), schau: [...ost(s + (oben ? 2.3 : 0), q - 5), ha + boden + 1.5], dauer: 9,
      titel: 'Das Mahl vor dem Ewigen', he: 'לִפְנֵי ה׳ אֱלֹקֶיךָ תֹּאכְלֶנּוּ',
      text: 'Vor dir steht Fleisch von den Schelamim, dazu Brot. Brust und Schenkel sind schon bei den Kohanim.',
      frage: { text: 'Was geschieht mit dem, was am dritten Tag übrig ist?', wahl: ['Man verbrennt es', 'Man nimmt es mit nach Hause'], richtig: 0, falsch: 'Nein. Zwei Tage und die Nacht dazwischen darf man essen, den Rest verbrennt man.', quelle: 'Wajikra 7:16–17; Sewachim 5:7' },
      tat: 'Den Segen sprechen und essen', dabei: 'Ihr esst in Reinheit und in Freude. Durch die offene Tür siehst du den Himmel über dem Hof.',
      quelle: 'Devarim 12:18', de: 'Vor dem Ewigen, deinem G-tt, sollst du es essen, an dem Ort, den Er erwählt … und dich freuen vor dem Ewigen, deinem G-tt.',
      hier: ['haus2', 'Schelamim darf man auch überall in der Stadt essen, in jeder Zubereitung und jeder, der rein ist.', 'Sewachim 5:7'],
      geste: 'reicht',
      zeige(B) { gedeckt(B, platz); },
    },
    {
      id: 'hinaus', kapitel: 5, steht: [-2, 140], zug: [[-2, 140], [-2, 171]], tempo: 2.8, schau: [0, 172, 8],
      titel: 'Gegenüber hinaus', he: 'יֵצֵא דֶּרֶךְ שַׁעַר נֶגֶב',
      text: 'Du bist von Norden gekommen. Darum gehst du durch das Südtor hinaus.',
      frage: { text: 'Warum nicht auf demselben Weg zurück?', wahl: ['Das Nordtor ist schon zu', 'So will es der Vers'], richtig: 1, falsch: 'Das Nordtor ist offen. Aber wer von Norden kommt, geht nach Süden hinaus.', quelle: 'Jecheskel 46:9' },
      tat: 'Langsam hinausgehen', dabei: 'So geht das Volk einmal durch den ganzen Hof, und auch der Nassi geht mitten unter ihnen.',
      quelle: 'Jecheskel 46:9', de: 'Wer durch das Nordtor kommt, um sich niederzuwerfen, geht durch das Südtor hinaus … er kehre nicht durch das Tor zurück, durch das er gekommen ist, sondern gehe gegenüber hinaus.',
      hier: ['vers', '»Und der Nassi ist in ihrer Mitte: Wenn sie kommen, kommt er, und wenn sie hinausgehen, gehen sie hinaus.«', 'Jecheskel 46:10'],
      zeige(B, t, { ich }) {
        const y = ich[1];
        for (const [i, [x, v]] of [[2.4, 7], [-4, 10], [3.6, 11.4]].entries()) B.steh(5200 + i, x, min(178, y + v), { modell: i === 1 ? 'pilgerin' : 'pilger', dreh: SUED, geht: B.geht });
        stelle(B, 5400, torwachen().filter((w) => w.y > A));
      },
    },
  ];
  function halle(B, t, { ich }) {
    const x = ich[0];
    B.steh(5200, x - 0.8, -74, { modell: 'pilger', dreh: -1.2 });
    B.steh(5201, x - 2, -72.4, { modell: 'pilgerin', dreh: 2.4 });
    for (const i of [0, 1])
      B.steh(5203 + i, x - 1 - i * 1.3, -104 + max(0, t) * 1.6 + i, {
        modell: 'pilger',
        dreh: SUED,
        geht: t > 0 && t < 11.9,
      });
  }
}

// ---------- In der Küche ----------
const HOFK = ECKHOEFE.find((e) => e.x0 > 0 && e.y0 > 0),
  TUER = (HOFK.y0 + HOFK.y1) / 2,
  TISCH = [126, 138.4], // der Tisch, auf dem geteilt und ausgeteilt wird; Annahme
  TOPF = toepfe(HOFK).filter((t) => t[3]);
/** Was in der Küche immer zu sehen ist; ohne = Nummern der Köche, deren Platz man selbst einnimmt */
function kueche(B, { kalt = -1, ohne = [], wartet = true } = {}) {
  toepfeVoll(B.m, HOFK);
  glut(HOFK).forEach(([x, y, h], i) => i !== kalt && B.flamme(x, y, h, 0.6, 0.9));
  toepfe(HOFK).forEach(([x, y], i) => i !== kalt && B.rauch(x, y, ha + 3.5, 0.9, 5));
  koeche(HOFK).forEach((p, i) => !ohne.includes(i) && i < 5 && B.steh(5010 + i, p.x, p.y, { modell: 'levi', dreh: p.dreh, clip: p.clip })); // prettier-ignore
  if (wartet) {
    B.steh(5200, 120.6, 145, { modell: 'pilger', dreh: 1.2 });
    B.steh(5201, 121.4, 147, { modell: 'pilgerin', dreh: 1.4 });
  }
  const [x, y] = TISCH;
  B.m.box(x - 2.6, y - 0.9, ha + 1.7, 5.2, 1.8, 0.2, '#8d5a34', HOLZ);
  for (const [a, b] of [[-2.3, -0.7], [2, -0.7], [-2.3, 0.4], [2, 0.4]]) B.m.box(x + a, y + b, ha, 0.3, 0.3, 1.7, '#7d4f2c', HOLZ); // prettier-ignore
}
const stuecke = ['glied_brust', 'glied_huefte', 'glied_seiten', 'glied_beine'];
// prettier-ignore
const KUECHE = [
  {
    id: 'eintreten', kapitel: 1, zug: [[107, TUER], [122.4, TUER]], tempo: 2.4, steht: [107, TUER], schau: [140, TUER + 4, 6],
    titel: 'In den Hof der Köche', he: 'חֲצֵרוֹת קְטֻרוֹת',
    text: 'Du dienst heute in einer der vier Küchen, in der Ecke des äußeren Hofes. Vierzig Ellen ist sie lang und dreißig breit.',
    frage: { text: 'Warum hat dieser Hof kein Dach?', wahl: ['Damit der Rauch abzieht', 'Damit man ihn von oben bewacht'], richtig: 0, falsch: 'Nein. Hier brennen viele Feuer, und der Rauch muss hinaus.', quelle: 'Metzudat David zu Jecheskel 46:22; Malbim zu Jecheskel 46:22' },
    tat: 'Hineingehen', dabei: 'Du trägst deine einfachen Kleider. Mit den Kleidern des Dienstes geht niemand in den äußeren Hof hinaus (Jecheskel 44:19).',
    quelle: 'Jecheskel 46:22', de: 'In den vier Ecken des Hofes waren kleine Höfe, vierzig lang und dreißig breit, ein Maß für alle vier.',
    hier: ['haus2', 'Auch im Zweiten Tempel lag in jeder Ecke der Esrat Naschim ein Hof ohne Dach.', 'Middot 2:5'],
    zeige(B) { kueche(B); },
  },
  {
    id: 'teilen', kapitel: 1, steht: [TISCH[0], TISCH[1] + 2.7], schau: [TISCH[0], TISCH[1], ha + 2], dauer: 8,
    titel: 'Was gehört wem?', he: 'חֲזֵה הַתְּנוּפָה וְשׁוֹק הַתְּרוּמָה',
    text: 'Das Fleisch eines Schelem liegt auf dem Tisch. Blut und Fett sind schon auf dem Altar.',
    frage: { text: 'Was bekommen die Kohanim?', wahl: ['Brust und rechten Schenkel', 'Den Kopf'], richtig: 0, falsch: 'Nein. Brust und rechter Schenkel sind ihr Teil, für immer.', quelle: 'Wajikra 7:31–34' },
    tat: 'Ihren Teil beiseitelegen', dabei: 'Brust und Schenkel kommen in einen eigenen Topf. Alles andere gehört der Familie, die es gebracht hat.',
    quelle: 'Wajikra 7:34', de: 'Denn die Brust der Schwingung und den Schenkel der Hebe nehme Ich von den Kindern Jisraels, von ihren Schelamim, und gebe sie Aharon, dem Kohen, und seinen Söhnen.',
    hier: ['vers', 'Chatat, Ascham und Mincha kommen nicht hierher. Dafür haben die Kohanim ihre eigene Küche am Haus, »um es nicht in den äußeren Hof hinauszutragen«.', 'Jecheskel 46:20'],
    geste: 'reicht',
    zeige(B, t) {
      kueche(B);
      const k = weich((t - 2) / 4);
      stuecke.forEach((art, i) => glied(B.m, art, TISCH[0] - 1.9 + i * 1.15 - (i ? 0 : k * 0.3), TISCH[1] + (i ? 0 : -0.35 * k), ha + 1.92, 1.1));
      B.steh(5002, TISCH[0] + 3.4, TISCH[1] - 1.4, { dreh: -0.9, clip: t > 0 ? 'Work' : 'Idle' });
    },
  },
  {
    id: 'feuer', kapitel: 2, steht: [TOPF[3][0], TOPF[3][1] - 4.4], schau: [TOPF[3][0], TOPF[3][1] - 1.5, ha + 0.9], dauer: 8,
    titel: 'Feuer unter den Reihen', he: 'וּמְבַשְּׁלוֹת עָשׂוּי מִתַּחַת הַטִּירוֹת',
    text: 'An der Mauer laufen Reihen aus Stein. Oben sitzen die Töpfe, darunter brennt das Feuer. Hier ist es noch aus.',
    frage: { text: 'An welchen Tagen bleiben die Herde kalt?', wahl: ['Am Schabbat und an Jom Kippur', 'An jedem Fest'], richtig: 0, falsch: 'Am Fest kocht man, was man an diesem Tag isst.', quelle: 'Schemot 35:3; 12:16' },
    tat: 'Das Feuer anzünden', dabei: 'Das trockene Holz fängt schnell. Bald steigt Dampf aus dem Topf.',
    quelle: 'Jecheskel 46:23', de: 'Und eine Reihe lief rings in ihnen, rings um alle vier, und Kochherde waren unter den Reihen ringsum gemacht.',
    hier: ['weise', 'Raschi, Radak und Metzudat: eine Reihe aus Stein ringsum an den Wänden, mit Löchern für die Töpfe, und darunter das Feuer.', 'Raschi zu Jecheskel 46:23; Radak zu Jecheskel 46:23; Metzudat David zu Jecheskel 46:23'],
    geste: 'reicht',
    zeige(B, t) {
      kueche(B, { kalt: t > 3 ? -1 : toepfe(HOFK).indexOf(TOPF[3]), ohne: [1] });
      const [x, y] = [TOPF[3][0], TOPF[3][1] - 0.85];
      for (let i = 0; i < 5; i++) B.m.beam([x - 0.55 + i * 0.1, ha + 0.1 + (i % 2) * 0.13, y - 0.25], [x + 0.45 - i * 0.12, ha + 0.14 + (i % 2) * 0.13, y + 0.25], 0.07, i % 2 ? '#7d5a36' : '#8f6b43', 7);
    },
  },
  {
    id: 'kochen', kapitel: 2, hoch: 1, steht: [TOPF[3][0], TOPF[3][1] - 2.9], schau: [TOPF[3][0], TOPF[3][1], ha + 3.1], dauer: 8,
    titel: 'Im Kessel rühren', he: 'אֲשֶׁר יְבַשְּׁלוּ שָׁם מְשָׁרְתֵי הַבַּיִת',
    text: 'Das Wasser kocht, und das Fleisch liegt darin. Du stehst auf einem Tritt und siehst in den Kessel.',
    frage: { text: 'Muss man Schelamim kochen?', wahl: ['Ja, nur gekocht', 'Nein, jede Art ist erlaubt'], richtig: 1, falsch: 'Nein. Schelamim isst man »in jeder Speise«: gekocht, gebraten oder geschmort. Nur das Pessach muss gebraten sein.', quelle: 'Sewachim 5:7–8' },
    tat: 'Umrühren', dabei: 'Es duftet durch den ganzen Hof. Neben dir rühren andere in ihren Töpfen.',
    quelle: 'Jecheskel 46:24', de: 'Dies ist das Haus der Köche, wo die Diener des Hauses das Opfer des Volkes kochen.',
    hier: ['weise', 'Wer sind die Diener des Hauses? Radak und Metzudat: Kohanim, die auch ihren eigenen Teil hier kochen. Nach 44:11 dienen auch die Leviim dem Haus.', 'Radak zu Jecheskel 46:24; Metzudat David zu Jecheskel 46:24; Jecheskel 44:11'],
    geste: 'ruehrt',
    zeige(B) {
      kueche(B, { ohne: [1] });
      B.m.box(TOPF[3][0] - 1.1, TOPF[3][1] - 3.7, ha, 2.2, 1.5, 0.96, '#cfc4a8');
    },
  },
  {
    id: 'austeilen', kapitel: 3, steht: [TISCH[0] + 0.4, TISCH[1] - 2.7], schau: [TISCH[0] - 1.4, TISCH[1] + 1.4, ha + 2.6], dauer: 8,
    titel: 'Die Schüssel füllen', he: 'זֶבַח הָעָם',
    text: 'Das Fleisch ist gar. Die Familie ist an den Tisch gekommen und hält dir ihre Schüssel hin.',
    frage: { text: 'Wer darf von diesem Fleisch essen?', wahl: ['Nur die Kohanim', 'Jeder, der rein ist'], richtig: 1, falsch: 'Das gilt für Brust und Schenkel. Den Teil der Familie isst jeder, der rein ist.', quelle: 'Wajikra 7:19; Sewachim 5:7' },
    tat: 'Ihnen das Fleisch geben', dabei: 'Sie danken und gehen damit in eine der Kammern am Hof.',
    quelle: 'Wajikra 7:19', de: 'Und das Fleisch: Jeder Reine darf Fleisch essen.',
    hier: ['weise', 'Radak: Wenn Israel will, isst es seinen Teil gleich hier im äußeren Hof.', 'Radak zu Jecheskel 46:24'],
    geste: 'reicht',
    zeige(B, t) {
      kueche(B, { wartet: false });
      const [x, y] = TISCH;
      B.steh(5200, x - 1.6, y + 2, { modell: 'pilger', dreh: NORD + 0.3, clip: t > 1 && t < 7 ? 'Receive' : 'Idle' });
      B.steh(5201, x + 0.4, y + 2.6, { modell: 'pilgerin', dreh: NORD });
      B.m.cylinder(x - 1.3, y + 0.1, ha + 1.9, 0.34, 0.2, '#b0713a', 20, 0.6, BRONZE);
      if (t > 3) for (let i = 0; i < 5; i++) B.m.ellipsoid(x - 1.3 + 0.24 * sin(i * 2.4), y + 0.1 + 0.24 * cos(i * 2.4), ha + 2.14, 0.2, 0.17, 0.11, i % 2 ? '#8a4632' : '#a8604a', 10, 6);
      B.m.cylinder(x - 1.3, y + 0.1, ha + 2.1, 0.53, 0.012, '#4a2415', 20, 0.53); // das Innere der Schüssel
      B.m.ellipsoid(x + 0.9, y, ha + 1.98, 0.5, 0.4, 0.1, '#d3a765', 16, 6);
    },
  },
  {
    id: 'ausreiben', kapitel: 3, steht: [TISCH[0], TISCH[1] + 2.7], schau: [TISCH[0], TISCH[1], ha + 2.3], dauer: 8,
    titel: 'Den Kessel ausreiben', he: 'וּמֹרַק וְשֻׁטַּף בַּמָּיִם',
    text: 'Der Kessel aus Kupfer ist leer. Du reibst ihn mit heißem Wasser aus und spülst ihn kalt nach.',
    frage: { text: 'Und wenn der Topf aus Ton war?', wahl: ['Dann stellt man ihn in die Sonne', 'Dann zerbricht man ihn'], richtig: 1, falsch: 'Nein. Ton nimmt den Geschmack auf und gibt ihn nicht mehr her. Darum zerbricht man ihn.', quelle: 'Wajikra 6:21' },
    tat: 'Ausreiben und spülen', dabei: 'Nichts vom Opfer bleibt daran. Morgen kocht man wieder darin.',
    quelle: 'Wajikra 6:21', de: 'Ein Gefäß aus Ton, in dem es gekocht wird, werde zerbrochen; wurde es aber in einem Gefäß aus Kupfer gekocht, so werde es ausgerieben und mit Wasser gespült.',
    hier: ['haus2', 'Die Tora sagt es vom Chatat. Die Mischna dehnt es auf alle Opfer aus; Rabbi Schimon nimmt die leichteren aus.', 'Sewachim 11:7'],
    geste: 'kopf',
    zeige(B) {
      kueche(B, { wartet: false });
      const [x, y] = TISCH;
      B.m.cylinder(x, y, ha + 1.9, 0.5, 0.95, '#b0713a', 28, 0.66, BRONZE);
      B.m.cylinder(x, y, ha + 2.85, 0.6, 0.015, '#9cc3cc', 24, 0.6, WASSER); // das Wasser bis unter den Rand
      B.m.cylinder(x + 1.7, y, ha + 1.9, 0.3, 0.6, '#b0713a', 18, 0.24, BRONZE);
      B.steh(5002, TISCH[0] + 3.4, TISCH[1] - 1.4, { dreh: -0.9 });
    },
  },
];

// ---------- Levi am äußeren Tor ----------
const wache = (B, mehr) => {
  stelle(
    B,
    5400,
    torwachen().filter((w) => w.y > A),
  );
  B.steh(5001, -3.8, 170.6, { dreh: SUED, ...mehr });
};
const DRAUSSEN = 189.4; // am Fuß der Stufen
// prettier-ignore
const TORDIENST = [
  {
    id: 'antreten', kapitel: 1, steht: [3.2, 168.6], schau: [0, 186, 5], dauer: 7,
    titel: 'Dein Dienst am Tor', he: 'פְּקֻדּוֹת אֶל שַׁעֲרֵי הַבַּיִת',
    text: 'Du bist Levi und stehst heute im äußeren Südtor. Wer hineinwill, kommt an dir vorbei.',
    frage: { text: 'Worauf achtest du zuerst?', wahl: ['Ob jemand rein ist', 'Ob jemand reich ist'], richtig: 0, falsch: 'Nein. Der Reiche und der Arme gehen durch dasselbe Tor. Du fragst nach der Reinheit.', quelle: 'II Diwrei HaJamim 23:19' },
    tat: 'Den Dienst beginnen', dabei: 'Die ersten Pilger kommen die Stufen herauf. Du grüßt jeden.',
    quelle: 'Jecheskel 44:11', de: 'Sie werden in Meinem Heiligtum dienen, Ämter an den Toren des Hauses …',
    hier: ['vers', '»Er stellte Torhüter an die Tore des Hauses, damit niemand hineinkomme, der in irgendeiner Sache unrein ist.«', 'II Diwrei HaJamim 23:19'],
    geste: 'weist',
    zeige(B, t) {
      wache(B);
      for (const i of [0, 1, 2]) geht(B, 5200 + i, [-1.4 + i * 1.3, 192 + i * 2], [-1.2 + i * 1.1, 160 + i * 2], t < 0 ? 0 : t / 11, { modell: i === 1 ? 'pilgerin' : 'pilger' });
    },
  },
  {
    id: 'toter', kapitel: 1, steht: [2.6, 173.4], schau: [-0.4, 184, 3.4], dauer: 8,
    titel: 'Einer kommt von einer Beerdigung', he: 'הַנֹּגֵעַ בְּמֵת … וְטָמֵא שִׁבְעַת יָמִים',
    text: 'Ein Mann bleibt von selbst unten stehen. Gestern hat er seinen Vater begraben.',
    frage: { text: 'Was braucht er, ehe er hineingeht?', wahl: ['Nur ein Tauchbad', 'Sieben Tage und das Wasser der Chatat'], richtig: 1, falsch: 'Das Tauchbad kommt erst am Ende. Vorher besprengt man ihn am dritten und am siebten Tag.', quelle: 'Bamidbar 19:11–12, 19' },
    tat: 'Ihn trösten und es ihm sagen', dabei: 'Er dankt dir. Nach dem siebten Tag taucht er unter, und am Abend ist er rein.',
    quelle: 'Bamidbar 19:12', de: 'Er entsündige sich damit am dritten Tag und am siebten Tag, dann wird er rein.',
    hier: ['haus2', 'Auf dem Berg darf er stehen. Am Cheil, zehn Ellen vor dem Hof, ist die Grenze für ihn.', 'Kelim 1:8; Middot 2:3'],
    geste: 'weist',
    zeige(B, t) {
      wache(B);
      geht(B, 5200, [-0.6, DRAUSSEN - 4], [-1.4, DRAUSSEN + 9], (t - 4.6) / 5, { modell: 'pilger', am: t > 8 ? SUED : NORD });
      B.steh(5201, -4.6, DRAUSSEN + 1, { modell: 'pilger', dreh: NORD });
    },
  },
  {
    id: 'abend', kapitel: 1, steht: [2.6, 173.4], schau: [0.6, 184, 3.4], dauer: 8,
    titel: 'Heute erst untergetaucht', he: 'וּבָא הַשֶּׁמֶשׁ וְטָהֵר',
    text: 'Eine Frau kommt aus der Mikwe. Sie ist untergetaucht, aber die Sonne steht noch hoch.',
    frage: { text: 'Darf sie jetzt hinein?', wahl: ['Nein, erst am Abend', 'Ja, sofort'], richtig: 0, falsch: 'Noch nicht. Wer heute untergetaucht ist, geht erst in diesen Hof, wenn die Sonne untergegangen ist.', quelle: 'Kelim 1:8; Wajikra 22:7' },
    tat: 'Ihr einen Platz im Schatten zeigen', dabei: 'Sie setzt sich draußen auf eine Bank und wartet. Am Abend lässt du sie als Erste hinein.',
    quelle: 'Wajikra 22:7', de: 'Geht die Sonne unter, so ist er rein, und danach darf er vom Heiligen essen.',
    hier: ['haus2', 'So galt es in der Esrat Naschim; die Weisen haben es festgelegt. Mit ihr vergleicht Radak diesen Hof.', 'Kelim 1:8; Radak zu Jecheskel 40:17'],
    annahme: 'die Bank vor dem Tor',
    geste: 'weist',
    zeige(B, t) {
      wache(B);
      const sitzt = t > 6.4;
      B.m.box(8.6, DRAUSSEN - 2, B.grund(10, DRAUSSEN), 4.8, 1.1, 0.88, '#d8caa6');
      if (sitzt) B.steh(5200, 11, DRAUSSEN - 1.3, { modell: 'pilgerin', dreh: SUED, clip: 'Sit' });
      else geht(B, 5200, [0.8, DRAUSSEN - 4], [10.6, DRAUSSEN + 0.4], (t - 2.4) / 4, { modell: 'pilgerin', am: NORD });
    },
  },
  {
    id: 'gast', kapitel: 2, steht: [2.2, 173.4], schau: [-0.6, 184, 3], dauer: 9,
    titel: 'Ein Gast aus einem fernen Land', he: 'וְגַם אֶל הַנָּכְרִי … וּבָא מֵאֶרֶץ רְחוֹקָה',
    text: 'Ein Mann aus einem anderen Volk ist weit gereist. Er bringt ein Lamm und will es dem Ewigen schenken.',
    frage: { text: 'Nimmt man es an?', wahl: ['Ja, als freiwilliges Ola', 'Nein, von keinem Fremden'], richtig: 0, falsch: 'Doch. Was man gelobt oder freiwillig gibt, nimmt man von allen Völkern an.', quelle: 'Schekalim 1:5; 7:6' },
    tat: 'Ihn ehren und helfen', dabei: 'Ein Levi übernimmt das Lamm. Der Gast betet hier draußen mit dem Gesicht zum Haus.',
    quelle: 'I Melachim 8:41–43', de: 'Und auch auf den Fremden, der nicht von Deinem Volk Jisrael ist und aus fernem Land kommt um Deines Namens willen … höre Du im Himmel.',
    hier: ['vers', 'In das Heiligtum selbst kommt kein Fremder, unbeschnitten an Herz und Leib. Die Mischna zieht die Grenze am Cheil.', 'Jecheskel 44:9; Kelim 1:8'],
    geste: 'weist',
    zeige(B, t) {
      wache(B);
      const k = (t - 3) / 5,
        [x, y] = zwischen([-1.8, DRAUSSEN - 5], [-1.8, 166], weich(k)),
        los = k > 0.01 && k < 0.97;
      B.tier('sheep', 1, x, y, NORD, los);
      B.steh(5002, x - 1.5, y + 0.4, { dreh: los || k > 0.9 ? NORD : OST, geht: los });
      B.steh(5200, 0.6, DRAUSSEN - 4, { modell: 'gelehrter', dreh: NORD, clip: 'Idle', schuhe: true });
      B.steh(5201, 2.4, DRAUSSEN - 2, { modell: 'pilger', dreh: NORD, schuhe: true });
    },
  },
  {
    id: 'ger', kapitel: 2, steht: [2.6, 169.4], schau: [-0.6, 182, 4], dauer: 8,
    titel: 'Eine, die dazugehört', he: 'כָּכֶם כַּגֵּר יִהְיֶה לִפְנֵי ה׳',
    text: 'Eine Frau sagt leise: »Ich bin in einem anderen Volk geboren. Jetzt gehöre ich zu Jisrael.«',
    frage: { text: 'Gilt für sie etwas anderes?', wahl: ['Sie bleibt beim Gast draußen', 'Nein, sie geht hinein wie alle'], richtig: 1, falsch: 'Nein. Wer dem Bund beigetreten ist, steht vor dem Ewigen wie jeder in Jisrael.', quelle: 'Bamidbar 15:14–15' },
    tat: 'Ihr den Weg freimachen', dabei: 'Sie geht neben den anderen hinein. »Ich bringe sie zu Meinem heiligen Berg und erfreue sie im Haus Meines Gebets.«',
    quelle: 'Jeschajahu 56:7', de: 'Ich bringe sie zu Meinem heiligen Berg und erfreue sie im Haus Meines Gebets … denn Mein Haus wird ein Haus des Gebets genannt für alle Völker.',
    hier: ['vers', 'Auch beim Verteilen des Landes bekommt der Ger ein Erbe wie jeder in Jisrael.', 'Jecheskel 47:22–23'],
    geste: 'weist',
    zeige(B, t) {
      wache(B);
      const k = t < 0 ? 0 : (t - 1) / 9;
      geht(B, 5200, [-1, 180.6], [-1, 158], k, { modell: 'pilgerin', am: NORD });
      geht(B, 5201, [-2.6, 184], [-2.6, 161], k, { modell: 'pilgerin', am: NORD });
      geht(B, 5202, [0.4, 185], [0.4, 162], k, { modell: 'pilger', am: NORD });
    },
  },
  {
    id: 'gegenueber', kapitel: 3, steht: [2.8, 162], schau: [-1, 150, 7], dauer: 8,
    titel: 'Nicht auf demselben Weg', he: 'לֹא יָשׁוּב דֶּרֶךְ הַשַּׁעַר אֲשֶׁר בָּא בוֹ',
    text: 'Ein Mann kommt vom Hof zurück zum Tor. Du erkennst ihn: Am Morgen kam er hier herein.',
    frage: { text: 'Wohin schickst du ihn?', wahl: ['Zum Nordtor gegenüber', 'Hier hinaus'], richtig: 0, falsch: 'Nein. Wer von Süden kam, geht nach Norden hinaus.', quelle: 'Jecheskel 46:9' },
    tat: 'Ihm den Weg zeigen', dabei: 'Er lacht und dreht um. So geht er noch einmal durch den ganzen Hof.',
    quelle: 'Jecheskel 46:9', de: 'Wer durch das Südtor kommt, geht durch das Nordtor hinaus; er kehre nicht durch das Tor zurück, durch das er gekommen ist.',
    hier: ['vers', 'So ist es an den Festen, wenn das Volk des Landes vor den Ewigen kommt.', 'Jecheskel 46:9'],
    geste: 'weist',
    zeige(B, t) {
      stelle(B, 5400, torwachen().filter((w) => w.y > A));
      B.steh(5001, -3.8, 166, { dreh: NORD });
      const k = (t - 3) / 6;
      geht(B, 5200, [-0.8, 153], [-3, 132], k, { modell: 'pilger', am: k > 0.5 ? NORD : SUED });
      for (const i of [0, 1]) geht(B, 5201 + i, [-4.4 - i * 1.4, 138 + i], [-3 - i * 1.3, 164 + i], t < 0 ? 0 : t / 11, { modell: i ? 'pilgerin' : 'pilger' });
    },
  },
];

const rundwege = {};
/** Die drei Dienste in der Form von EIGENE (eigen.js); der Rundgang hängt davon ab, welche Lesart gerade steht */
export const VORHOF = {
  vorhof: {
    titel: 'Durch den äußeren Hof',
    nachLesart: (art) => (rundwege[art] ??= rundweg(art)),
    KAPITEL: [
      { nr: 1, name: 'Durch das Nordtor' },
      { nr: 2, name: 'Das verschlossene Tor' },
      { nr: 3, name: 'Säulen und Pflaster' },
      { nr: 4, name: 'In den Kammern' },
      { nr: 5, name: 'Hinaus' },
    ],
    SCHLUSS: {
      quelle: 'Tehillim 84:11',
      de: 'Denn besser ist ein Tag in Deinen Höfen als tausend.',
      text: 'Du bist durch den ganzen äußeren Hof gegangen, von Norden nach Süden.',
    },
  },
  hofkueche: {
    titel: 'In der Küche des Volkes',
    KAPITEL: [
      { nr: 1, name: 'Ankommen' },
      { nr: 2, name: 'Kochen' },
      { nr: 3, name: 'Austeilen' },
    ],
    SCHLUSS: {
      quelle: 'Jecheskel 46:24',
      de: 'Dies ist das Haus der Köche, wo die Diener des Hauses das Opfer des Volkes kochen.',
      text: 'Die Familie sitzt beim Mahl, und dein Kessel glänzt wieder.',
    },
    schritte: KUECHE,
  },
  'torwache-aussen': {
    titel: 'Levi am äußeren Tor',
    KAPITEL: [
      { nr: 1, name: 'Wer rein ist' },
      { nr: 2, name: 'Wer von weit her kommt' },
      { nr: 3, name: 'Der Weg hinaus' },
    ],
    SCHLUSS: {
      quelle: 'Jeschajahu 26:2',
      de: 'Öffnet die Tore, dass ein gerechtes Volk einziehe, das Treue bewahrt.',
      text: 'Du hast niemanden beschämt. Jeder weiß jetzt, wann und wie weit er kommen darf.',
    },
    schritte: TORDIENST,
  },
};
