// Dienste, die im künftigen Haus eigene Orte haben: die Torhüter, die Wache der Kohanim, die Wache der Leviim und der Weg des Pilgers
// vom Kauf des Tieres bis zum Mahl. Hier stehen Ort, Text und wer dabei ist; die Karten macht opferkarten.js, die Figuren und Hände
// zeichnet eigenbau.js.
//
// Maße auf dem Blatt des Hauses (jecheskel.js), auch weit draußen; um = dieser Punkt ist dort der Nullpunkt (so bleiben die Zahlen
// klein und die Zeichnung genau). Wo es schon ein Opfer im Tageslauf gibt (ein Rind als Schelamim, »Opfer der Einzelnen«), sieht man
// genau dieses: tag = Sekunden vor oder nach seiner Tenufa.
//
// Belegt sind die Sätze mit ihrer Stelle. ANNAHME sind Uhrzeiten, Plätze und wer gerade neben einem steht.
import { GIPFEL, VERSATZ, stand } from './hebe.js';
import { ECKHOEFE, HOCH, KAMMERRAUM, nachHaus, nachWelt } from './jecheskel.js';
import { HAUS, HEILIG } from './masse.js';
import { IN_JERUSALEM } from './saal.js';
import { aufZug } from './dienst.js';
import { GERICHT } from './gericht.js';
import { VORHOF } from './vorhof.js';

const { PI, sin, cos, max, min, hypot } = Math,
  SUED = 0,
  OST = PI / 2,
  NORD = PI,
  WEST = -PI / 2;
/** Boden überall, über dem Gipfel: in den Höfen wie in jecheskel.js, draußen das Gelände der Hebe */
export const grundBei = (x, y) => stand(...nachWelt(x, y)) - GIPFEL;
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u));
const P = (x, y) => nachHaus(x, y);

// ---------- Die Orte ----------
const STALL = P(150, -16620), // ebener Boden am Hauptweg, gleich nördlich der Stadt
  TEICH = P(HAUS.x + 40, VERSATZ.weg.y + 1708),
  CHULDA = P(HAUS.x + 40, HAUS.y + HEILIG / 2);
const KOCHHOF = ECKHOEFE.find((e) => e.x0 > 0 && e.y0 > 0),
  TADI = P(HAUS.x, HAUS.y - HEILIG / 2);
/** Gegessen wird in der Stadt, innerhalb der Mauern (Sewachim 5:7): auf dem freien Platz vor einer Synagoge */
const PLATZ = P(IN_JERUSALEM[0] + 78, IN_JERUSALEM[1] + 20);
export const ORTE = { STALL, TEICH, CHULDA, TADI, KOCHHOF, PLATZ };

// ---------- Wer dabei ist ----------
/** Der Mann des Berges mit zwei Fackelträgern; k = 0 weit weg … 1 vor dem Posten */
function runde(B, [x, y], d, k, geht) {
  const weit = (1 - weich(k)) * 24,
    [s, c] = [sin(d), cos(d)];
  const an = (vor, quer) => [x - s * (vor + weit) + c * quer, y - c * (vor + weit) - s * quer];
  B.steh(5100, ...an(3.2, 0), { dreh: d, geht });
  for (const q of [-1, 1]) B.steh(5101 + (q > 0), ...an(2.6, q * 2.2), { dreh: d, geht, fackel: true });
}
const volk = (B, liste, mehr) => liste.forEach(([x, y, dreh], i) => B.steh(5200 + i, x, y, { modell: i % 4 === 2 ? 'pilgerin' : 'pilger', dreh, ...mehr })); // prettier-ignore

// ---------- Levi auf Wache ----------
// prettier-ignore
const WACHE = [
  {
    id: 'zelle', kapitel: 1, steht: [3.4, -170.5], schau: [-2, -186, 6], dauer: 7,
    titel: 'An der Zelle der Wächter', he: 'מְשָׁרְתִים פְּקֻדּוֹת אֶל שַׁעֲרֵי הַבַּיִת',
    text: 'Du bist Levi und stehst im Nordtor des äußeren Hofes. Neben dir liegen die Zellen. Zwei Pilger kommen die Stufen herauf.',
    frage: { text: 'Wofür sind die Zellen im Tor?', wahl: ['Für die Wächter der Tore', 'Für die Händler'], richtig: 0, falsch: 'Nein, für die Wächter der Tore. Gehandelt wird hier nicht.', quelle: 'Raschi zu Jecheskel 40:7' },
    tat: 'Sie einlassen', dabei: 'Du trittst zur Seite und weist ihnen den Weg. Sie gehen still hinein.',
    quelle: 'Jecheskel 44:11', de: 'Sie werden in Meinem Heiligtum dienen, Ämter an den Toren des Hauses …',
    hier: ['vers', 'Zu beiden Seiten des Tores liegen Zellen, jede eine Rute lang und eine Rute breit.', 'Jecheskel 40:7'],
    geste: 'weist',
    zeige(B, t) {
      const s = weich(t / 7) * 19;
      for (const i of [0, 1]) B.steh(5200 + i, -1.6 - i * 1.6, -185 + s - i * 2.4, { modell: i ? 'pilgerin' : 'pilger', dreh: SUED, geht: t > 0 && t < 6.6 });
      B.steh(5001, -3.6, -169, { dreh: OST });
    },
  },
  {
    id: 'stab', kapitel: 1, steht: [CHULDA[0] + 3.4, CHULDA[1] - 12], schau: [CHULDA[0], CHULDA[1] - 4, 3], dauer: 8,
    titel: 'Stab, Schuhe und Gürtel', he: 'לֹא יִכָּנֵס לְהַר הַבַּיִת בְּמַקְלוֹ',
    text: 'Dein Gefährte steht unten am Chulda-Tor und braucht Hilfe. Ein Mann will mit Wanderstab und Geldgürtel hinein.',
    frage: { text: 'Darf er so auf den Berg?', wahl: ['Ja, wenn er weit gereist ist', 'Nein, er legt es vorher ab'], richtig: 1, falsch: 'Nein. Stab, Schuhe und Geldgürtel bleiben draußen, auch nach einer langen Reise.', quelle: 'Berachot 9:5' },
    tat: 'Ihn freundlich bitten', dabei: 'Er lehnt den Stab an die Mauer, zieht die Schuhe aus und löst den Gürtel.',
    quelle: 'Berachot 9:5', spruch: 'לֹא יִכָּנֵס לְהַר הַבַּיִת בְּמַקְלוֹ, וּבְמִנְעָלוֹ, וּבְפֻנְדָּתוֹ',
    hier: ['haus2', 'Der Berg des Hauses hat fünf Tore, zwei davon im Süden: die Chulda-Tore.', 'Middot 1:3'],
    geste: 'weist',
    zeige(B, t) {
      const [x, y] = CHULDA;
      B.steh(5200, x - 0.5, y - 5.4, { modell: 'pilger', dreh: NORD, clip: t > 1 && t < 7 ? 'Work' : 'Idle', schuhe: t < 4 });
      B.steh(5002, x - 3.6, y - 11, { dreh: SUED });
      abgelegt(B, x + 1.6, y - 5, t < 0 ? 0 : t < 2.4 ? 1 : t < 5 ? 2 : 3, t <= 1.4 ? [x + 0.3, y - 5.2] : null);
    },
  },
  {
    id: 'nacht', kapitel: 2, abend: true, steht: [3.2, -89.5], schau: [-3, -112, 7], dauer: 8,
    titel: 'Die Nacht beginnt', he: 'שְׁמִירַת הַמִּקְדָּשׁ',
    text: 'Es ist Nacht. Du bist vor dem inneren Nordtor eingeteilt, draußen vor dem inneren Hof. Kein Feind droht.',
    frage: { text: 'Warum wacht man dann?', wahl: ['Zur Ehre des Hauses', 'Aus Angst vor Dieben'], richtig: 0, falsch: 'Nein. »Auch wenn keine Furcht vor Feinden und Räubern ist«: Die Wache ehrt das Haus.', quelle: 'Rambam, Beit HaBechira 8:1' },
    tat: 'Den Posten antreten', dabei: 'Der vor dir stand, geht. Die ganze Nacht bleibt der Ort nicht ohne Wache.',
    quelle: 'Middot 1:1', spruch: 'בִּשְׁלֹשָׁה מְקוֹמוֹת הַכֹּהֲנִים שׁוֹמְרִים בְּבֵית הַמִּקְדָּשׁ … וְהַלְוִיִּם בְּעֶשְׂרִים וְאֶחָד מָקוֹם',
    hier: ['vers', '»Ich setze sie als Hüter der Hut des Hauses ein, für all seine Arbeit.«', 'Jecheskel 44:14'],
    annahme: 'wie sich die einundzwanzig Orte der Mischna auf die Tore nach Jecheskel verteilen; der innere Hof hat hier drei Tore statt sieben',
    geste: 'fackel',
    zeige(B, t) {
      const s = weich((t - 1.5) / 6) * 16;
      B.steh(5001, -2.6 + s * 0.2, -91 - s, { dreh: t > 1.5 ? NORD : OST, geht: t > 1.5 && t < 7.4 });
      B.steh(5002, -3.4, -88.6, { dreh: NORD, fackel: true });
    },
  },
  {
    id: 'gruss', kapitel: 2, abend: true, steht: [3.2, -89.5], schau: [3.2, -96, 5.6], dauer: 9,
    titel: 'Der Mann des Berges kommt', he: 'אִישׁ הַר הַבַּיִת, שָׁלוֹם עָלֶיךָ',
    text: 'Fackeln nähern sich. Der Mann des Berges geht von Wache zu Wache, die ganze Nacht.',
    frage: { text: 'Woran merkt er, dass du wach bist?', wahl: ['Ich stehe auf und grüße ihn', 'Meine Fackel brennt'], richtig: 0, falsch: 'Die Fackel genügt nicht. Wer wach ist, steht auf und grüßt ihn.', quelle: 'Middot 1:2' },
    tat: 'Aufstehen und grüßen', dabei: '»Mann des Berges, Friede sei mit dir!« Er nickt. Wer schläft, den weckt er unsanft, und er darf ihm sogar das Gewand verbrennen.',
    quelle: 'Middot 1:2', spruch: 'אִישׁ הַר הַבַּיִת הָיָה מְחַזֵּר עַל כָּל מִשְׁמָר וּמִשְׁמָר, וַאֲבוּקוֹת דּוֹלְקִין לְפָנָיו',
    hier: ['haus2', 'Am Nordtor wachten oben die Kohanim und unten die Leviim.', 'Middot 1:5'],
    geste: 'fackel',
    zeige(B, t) {
      runde(B, [3.2, -89.5], SUED, t < 0 ? 0 : t / 4, t >= 0 && t < 3.8);
      B.steh(5002, -3.4, -88.6, { dreh: NORD, fackel: true });
    },
  },
  {
    id: 'mitgehen', kapitel: 2, abend: true, zug: [[147.4, -96], [147.4, -56], [143, -50], [118, -42], [106, -24]], tempo: 3.4, steht: [147.4, -96], schau: [147.4, -70, 7],
    titel: 'Ein Stück der Runde', he: 'מְחַזֵּר עַל כָּל מִשְׁמָר וּמִשְׁמָר',
    text: 'Er nimmt dich als Träger mit. Ihr seid schon im Osten des äußeren Hofes, der nächste Posten steht vor dem inneren Osttor.',
    tat: 'Mit der Fackel vorangehen', dabei: 'Der nächste Posten hat euch gesehen. Sie stehen schon auf.',
    quelle: 'Rambam, Beit HaBechira 8:10', spruch: 'וְהָיָה מְחַזֵּר עַל כָּל מִשְׁמָר וּמִשְׁמָר כָּל הַלַּיְלָה',
    hier: ['vers', 'Das innere Osttor bleibt an den sechs Werktagen geschlossen und wird am Schabbat und am Neumond geöffnet.', 'Jecheskel 46:1'],
    geste: 'fackel',
    zeige(B, t, { ich }) {
      const [x, y, d] = ich,
        geht = B.geht,
        [s, c] = [sin(d), cos(d)];
      B.steh(5100, x - s * 2.8 - c * 1.2, y - c * 2.8 + s * 1.2, { dreh: d, geht });
      B.steh(5101, x + c * 2.2, y - s * 2.2, { dreh: d, geht, fackel: true });
      for (const q of [0, 1]) B.steh(5003 + q, 96 + q * 1.5, -12 - q * 3, { dreh: 2.6, fackel: !q });
    },
  },
  {
    id: 'ecke', kapitel: 2, abend: true, steht: [60, -49.5], schau: [90, -47, 9], dauer: 7,
    titel: 'An der Ecke', he: 'עַל אַרְבַּע פִּנּוֹתֶיהָ מִבַּחוּץ',
    text: 'Auch an den vier Ecken wacht man. Am Berg steht die Wache innen, am inneren Hof draußen.',
    frage: { text: 'Warum hier draußen?', wahl: ['Drinnen ist es zu dunkel', 'Im heiligen Hof sitzt man nicht'], richtig: 1, falsch: 'Nein. Wer müde wird, will sich setzen, und im heiligen Hof sitzt niemand.', quelle: 'Rambam, Beit HaBechira 8:8' },
    tat: 'Ausschau halten', dabei: 'Alles ist still. Vom Altar kommt ein Schein, sein Feuer brennt die ganze Nacht.',
    quelle: 'Rambam, Beit HaBechira 8:8', spruch: 'וְעַל אַרְבַּע פִּנּוֹת הָעֲזָרָה מִבַּחוּץ שֶׁאָסוּר לֵישֵׁב בָּעֲזָרָה',
    hier: ['annahme', 'Der Platz an der Nordostecke des inneren Hofes, außen an der Mauer.', 'Middot 1:1'],
    geste: 'fackel',
    zeige(B) { B.steh(5002, 60.4, -46, { dreh: OST, fackel: true }); },
  },
  {
    id: 'hinter', kapitel: 2, abend: true, steht: [-155.5, 2], schau: [-155.5, -14, 11], dauer: 7,
    titel: 'Hinter dem Haus', he: 'וְאֶחָד לַאֲחוֹרֵי בֵית הַכַּפֹּרֶת',
    text: 'Der letzte Posten steht im Westen, hinter dem Haus. Näher kommt in dieser Nacht keiner von euch.',
    tat: 'Hier wachen', dabei: 'Vor dir die hohe Wand, dahinter der verschlossene Raum. Du sprichst leise einen Vers.',
    quelle: 'Tehillim 134:1', de: 'Siehe, segnet den Ewigen, alle Diener des Ewigen, die ihr in den Nächten im Haus des Ewigen steht.',
    hier: ['haus2', 'Einer der einundzwanzig Orte liegt »hinter dem Haus der Kapporet«.', 'Middot 1:1'],
    geste: 'fackel',
    zeige(B) { B.steh(5002, -156, -1.6, { dreh: NORD, fackel: true }); },
  },
  {
    id: 'morgen', kapitel: 3, steht: [3.4, -170.5], schau: [0, -192, 2], dauer: 7,
    titel: 'Am Morgen', he: 'וְהֵם עַל הַמַּפְתֵּחַ וְלַבֹּקֶר לַבֹּקֶר',
    text: 'Die Nacht ist um, du stehst wieder am Nordtor. Vor den Stufen warten schon Menschen.',
    tat: 'Das Tor freigeben', dabei: 'Sie treten ein, einer nach dem anderen. Deine Ablösung ist da.',
    quelle: 'I Chronik 9:27', de: 'Rings um das Haus G-ttes übernachteten sie, denn ihnen oblag die Wache, und sie öffneten Morgen für Morgen.',
    hier: ['vers', '»Wer durch das Nordtor hereinkommt, geht durch das Südtor hinaus.«', 'Jecheskel 46:9'],
    geste: 'weist',
    zeige(B, t) {
      const s = weich(t / 7) * 14;
      volk(B, [0, 1, 2, 3, 4, 5].map((i) => [-2.4 + (i % 3) * 1.7, -184 + s - Math.floor(i / 3) * 3 - (i % 2), SUED]), { geht: t > 0 && t < 6.6 });
      B.steh(5001, -3.6, -169, { dreh: OST });
    },
  },
];

// ---------- Torhüter ----------
/** Das innere Osttor: an den Werktagen zu, am Schabbat und am Neumond offen (46:1) */
const pfosten = (B) => B.steh(5001, 53, -3.4, { dreh: WEST });
// prettier-ignore
const TORWACHE = [
  {
    id: 'wort', kapitel: 1, steht: [66, 2.8], schau: [49, -0.6, 14.5], dauer: 8, tuer: 0,
    titel: 'Vor dem geschlossenen Tor', he: 'שַׁעַר הֶחָצֵר הַפְּנִימִית הַפֹּנֶה קָדִים',
    text: 'Schabbat, kurz vor Tag. Ihr zwei Leviim steht vor dem inneren Osttor. Sechs Tage war es zu.',
    frage: { text: 'Es wird hell. Öffnet ihr schon?', wahl: ['Ja, es ist Zeit', 'Nein, erst auf das Wort des Aufsehers'], richtig: 1, falsch: 'Über die Tore ist ein Aufseher gesetzt. Auf sein Wort schließt man, und auf sein Wort öffnet man.', quelle: 'Rambam, Klei HaMikdasch 7:3' },
    tat: 'Auf sein Wort warten', dabei: 'Er tritt heran, prüft den Himmel und gibt das Zeichen.',
    quelle: 'Jecheskel 46:1', de: 'Das Tor des inneren Hofes, das nach Osten schaut, soll geschlossen sein an den sechs Werktagen, und am Tag des Schabbat soll es geöffnet werden, und am Tag des Neumonds soll es geöffnet werden.',
    hier: ['vers', 'Die Leviim dienen als »Ämter an den Toren des Hauses«.', 'Jecheskel 44:11'],
    zeige(B, t) {
      pfosten(B);
      const u = weich((t < 0 ? 0 : t) / 4);
      B.steh(5110, 72 - u * 14, -0.8, { dreh: WEST, geht: t > 0 && t < 3.8, clip: t > 4.4 && t < 7 ? 'Point' : 'Idle' });
    },
  },
  {
    id: 'oeffnen', kapitel: 1, steht: [50.9, 2.6], schau: [46, 2.6, 11.4], dauer: 9, tuer: [1, 7.6], geste: 'drueckt',
    titel: 'Die Flügel aufdrücken', he: 'וּבְיוֹם הַשַּׁבָּת יִפָּתֵחַ',
    text: 'Das Wort ist gesprochen. Dein Gefährte steht am einen Flügel, du am anderen.',
    tat: 'Drücken', dabei: 'Schwer und langsam gehen sie auf. Dahinter liegt der innere Hof, in der Mitte der Altar.',
    quelle: 'Tehillim 118:19', de: 'Öffnet mir die Tore der Gerechtigkeit.',
    hier: ['annahme', 'Die Flügel aus Zeder gehen nach innen auf, und zwei Mann genügen. Jecheskel beschreibt sie nicht.', 'Jecheskel 46:1'],
    zeige(B, t) { B.steh(5001, 50.9, -2.6, { dreh: WEST, clip: t > 0.6 && t < 7.8 ? 'Work' : 'Idle' }); },
  },
  {
    id: 'mechussar', kapitel: 2, steht: [57, 3.3], schau: [61, 0.6, 10.4], dauer: 8, tuer: 1, geste: 'weist',
    titel: 'Einer bittet um Einlass', he: 'מְחֻסַּר כִּפּוּרִים',
    text: 'Einer sagt: »Ich bin untergetaucht, und die Sonne ist untergegangen.« Sein Opfer steht noch aus.',
    frage: { text: 'Lässt du ihn in den inneren Hof?', wahl: ['Ja, er ist untergetaucht', 'Nein, ihm fehlt noch die Sühne'], richtig: 1, falsch: 'Noch nicht. Wem das Opfer der Sühne noch fehlt, der geht nicht in den Hof Jisraels.', quelle: 'Kelim 1:8' },
    tat: 'Ihm den Platz zeigen', dabei: 'Er wartet draußen, bis sein Opfer dargebracht ist. Du sagst es ihm leise.',
    quelle: 'II Chronik 23:19', de: 'Und er stellte die Torhüter an die Tore des Hauses, damit kein in irgendetwas Unreiner hineinkomme.',
    hier: ['vers', '»Merke dir den Eingang des Hauses und alle Ausgänge des Heiligtums.«', 'Jecheskel 44:5'],
    zeige(B, t) {
      pfosten(B);
      const u = weich((t - 4) / 4) * 6;
      B.steh(5200, 61 + u, 0.4, { modell: 'pilger', dreh: t > 4 ? OST : -1, geht: t > 4 && t < 7.8 });
    },
  },
  {
    id: 'volk', kapitel: 2, steht: [75.6, 3], schau: [94, 0, 6], dauer: 9, tuer: 1,
    titel: 'Das Volk am offenen Tor', he: 'וְהִשְׁתַּחֲווּ עַם הָאָרֶץ פֶּתַח הַשַּׁעַר הַהוּא',
    text: 'Oben an den Stufen der Halle. Vor dir im äußeren Hof steht das Volk und sieht durch das offene Tor zum Haus.',
    tat: 'Still dabeistehen', dabei: 'Sie werfen sich nieder, alle zugleich. Dann stehen sie langsam wieder auf.',
    quelle: 'Jecheskel 46:3', de: 'Und das Volk des Landes wirft sich nieder am Eingang dieses Tores, an den Schabbatot und an den Neumonden, vor dem Ewigen.',
    hier: ['vers', 'Auch der Nassi kommt durch die Halle dieses Tores, bleibt am Pfosten stehen und wirft sich auf der Schwelle nieder.', 'Jecheskel 46:2'],
    zeige(B, t) {
      const u = t > 1 && t < 8;
      for (let i = 0; i < 18; i++) B.steh(5200 + i, 90 + Math.floor(i / 6) * 3.6, -7.5 + (i % 6) * 3 + (Math.floor(i / 6) % 2) * 1.2, { modell: i % 4 === 2 ? 'pilgerin' : 'pilger', dreh: WEST, clip: u ? 'Prostrate' : 'Pray', stand: u ? (t - 1) / 7 : null });
      B.steh(5001, 75.6, -3.4, { dreh: OST });
    },
  },
  {
    id: 'saenger', kapitel: 2, steht: [57, 3.3], schau: [53.6, 0.6, 10.6], dauer: 7, tuer: 1,
    titel: 'Ein Sänger fehlt', he: 'אִישׁ אִישׁ עַל עֲבֹדָתוֹ וְעַל מַשָּׂאוֹ',
    text: 'Ein Bote vom Duchan sagt: »Einer ist heiser. Du hast doch eine gute Stimme!«',
    frage: { text: 'Singst du für ihn?', wahl: ['Ja, das Lied geht vor', 'Nein, ich bleibe am Tor'], richtig: 1, falsch: 'Auch das Lied ist ein Dienst, aber nicht deiner.', quelle: 'Rambam, Klei HaMikdasch 3:10–11' },
    tat: 'Am Tor bleiben', dabei: 'Man holt einen anderen Sänger.',
    quelle: 'Bamidbar 4:49', de: 'Jeder Mann bei seiner Arbeit und bei seiner Last.',
    hier: ['vers', 'Die Kammern der Sänger liegen gleich hier im inneren Hof.', 'Jecheskel 40:44'],
    annahme: 'die Szene; belegt ist die Regel',
    zeige(B, t) {
      pfosten(B);
      const u = weich((t - 3) / 4) * 8;
      B.steh(5002, 53.4 - u, 0.5, { dreh: t > 3 ? WEST : 0.9, geht: t > 3 && t < 6.8 });
    },
  },
  {
    id: 'schliessen', kapitel: 3, abend: true, steht: [51.4, 2.6], schau: [47, 2.6, 11.4], dauer: 9, tuer: [7.6, 1], geste: 'zieht',
    titel: 'Am Abend', he: 'וְהַשַּׁעַר לֹא יִסָּגֵר עַד הָעָרֶב',
    text: 'Den ganzen Schabbat stand das Tor offen. Jetzt ist es Nacht, und der Aufseher gibt das Wort zum Schließen.',
    tat: 'Die Flügel zuziehen', dabei: 'Innen schiebt ein Kohen den Riegel vor. Einer von euch bleibt die Nacht über hier draußen.',
    quelle: 'Jecheskel 46:2', de: 'Und das Tor soll nicht geschlossen werden bis zum Abend.',
    hier: ['haus2', 'Der Kohen schließt von innen, und der Levi schläft draußen.', 'Middot 1:9'],
    zeige(B, t) {
      B.steh(5001, 51.4, -2.6, { dreh: WEST, clip: t > 0.6 && t < 7.8 ? 'Work' : 'Idle' });
      B.steh(5110, 60, -0.6, { dreh: WEST, fackel: true });
    },
  },
];

// ---------- Kohen auf Wache ----------
const hi = HOCH.innen,
  ha = HOCH.aussen,
  KMITTE = (KAMMERRAUM.x0 + KAMMERRAUM.x1) / 2;
/** Die Jungen liegen hinten auf dem Boden, jeder auf seiner Matte (Tamid 1:1); [x, y, Kopf] */
const LAGER = [-102.6, -99.6, -96.6].flatMap((y) => [[KMITTE - 3, y, WEST], [KMITTE + 3, y, OST]]); // prettier-ignore
// prettier-ignore
const KOHANIM = [
  {
    id: 'haus', kapitel: 1, steht: [-25, -36], schau: [0, 0, 18], dauer: 8,
    titel: 'Hüter des Hauses', he: 'הַלִּשְׁכָּה אֲשֶׁר פָּנֶיהָ דֶּרֶךְ הַדָּרוֹם',
    text: 'Mitternacht. Du stehst vor der Kammer am inneren Nordtor und siehst in den Hof. Auf dem Altar brennt es die ganze Nacht.',
    frage: { text: 'Wo wachen die Kohanim, wo die Leviim?', wahl: ['Kohanim innen, Leviim außen', 'Kohanim außen, Leviim innen'], richtig: 0, falsch: 'Umgekehrt: Die Kohanim wachen innen, die Leviim draußen vor den Toren.', quelle: 'Rambam, Beit HaBechira 8:4' },
    tat: 'Wachen', dabei: 'Auf der anderen Seite des Tores steht ein Levi. So wacht man von beiden Seiten.',
    quelle: 'Jecheskel 40:45', de: 'Diese Kammer, deren Front nach Süden geht, ist für die Kohanim, die Hüter der Hut des Hauses.',
    hier: ['haus2', 'An drei Orten wachen die Kohanim: im Beit Awtinas, im Beit HaNizoz und im Beit HaMoked.', 'Tamid 1:1'],
    annahme: 'dass die drei Wachen der Mischna hier in den Kammern stehen, die Jecheskel den Kohanim gibt',
    zeige(B) { B.steh(5400, -21.4, -34.6, { modell: 'kohen', dreh: 0.6 }); },
  },
  {
    id: 'ehre', kapitel: 1, steht: [-25, -36], schau: [-52, 0, 24], dauer: 8,
    titel: 'Wozu man wacht', he: 'אֵינוֹ דּוֹמֶה פַּלְטֵרִין שֶׁיֵּשׁ עָלָיו שׁוֹמְרִין',
    text: 'Alle Tore sind zu, und niemand droht.',
    frage: { text: 'Wozu steht ihr dann hier?', wahl: ['Gegen Diebe und Feinde', 'Zur Ehre des Hauses'], richtig: 1, falsch: 'Auch wenn weder Feinde noch Räuber zu fürchten sind, wacht man.', quelle: 'Rambam, Beit HaBechira 8:1' },
    tat: 'Weiter wachen', dabei: 'Es ist ein Gebot für jede Nacht, die ganze Nacht.',
    quelle: 'Rambam, Beit HaBechira 8:1', de: 'Ein Palast, über dem Wächter stehen, gleicht nicht einem Palast, über dem keine Wächter stehen.',
    hier: ['tora', '»Du und deine Söhne mit dir vor dem Zelt des Zeugnisses«: Daraus lernt man, dass Kohanim und Leviim wachen.', 'Bamidbar 18:2; Rambam, Beit HaBechira 8:2'],
    zeige(B) { B.steh(5400, -28.6, -34.4, { modell: 'kohen', dreh: -0.5 }); },
  },
  {
    id: 'altar', kapitel: 1, steht: [45, 6.2], schau: [10, 0, 20], dauer: 8,
    titel: 'Hüter des Altars', he: 'שֹׁמְרֵי מִשְׁמֶרֶת הַמִּזְבֵּחַ',
    text: 'Gegenüber, am inneren Osttor, schaut eine Kammer nach Norden. Hier wachen die Söhne Zadoks.',
    tat: 'Mit ihnen wachen', dabei: 'So singt es das letzte der fünfzehn Stufenlieder: »Die ihr in den Nächten im Haus des Ewigen steht.«',
    quelle: 'Jecheskel 40:46', de: 'Und die Kammer, deren Front nach Norden geht, ist für die Kohanim, die Hüter der Hut des Altars. Das sind die Söhne Zadoks.',
    hier: ['schrift', '»Siehe, segnet den Ewigen, alle Diener des Ewigen.«', 'Tehillim 134:1'],
    zeige(B) { B.steh(5400, 41.6, 6.4, { modell: 'kohen', dreh: -2.2 }); },
  },
  {
    id: 'kleider', kapitel: 2, steht: [KMITTE, -88.4], schau: [KMITTE, -97, ha + 0.4], dauer: 8,
    titel: 'Die Kleider der Heiligkeit', he: 'וְשָׁם יַנִּיחוּ בִגְדֵיהֶם',
    text: 'In der heiligen Kammer schlafen die, die gerade nicht wachen: vorn die Ältesten, hier hinten die Jungen auf dem Boden.',
    frage: { text: 'Einer legt sich hin. Behält er die Dienstkleider an?', wahl: ['Ja, er ist ja im Dienst', 'Nein, darin schläft man nicht'], richtig: 1, falsch: 'In den Kleidern der Heiligkeit schläft man nicht. Er faltet sie und schläft in eigener Kleidung.', quelle: 'Tamid 1:1' },
    tat: 'Leise vorbeigehen', dabei: 'Neben jedem Kopf liegt das gefaltete Gewand, obenauf der Gürtel.',
    quelle: 'Jecheskel 42:14', de: 'Dort legen sie ihre Kleider nieder, in denen sie dienen, denn heilig sind sie, und ziehen andere Kleider an.',
    hier: ['haus2', 'Die Ältesten schlafen dort, und die Schlüssel des Hofes sind in ihrer Hand. Die Jungen haben jeder sein Polster auf dem Boden.', 'Tamid 1:1'],
    annahme: 'dass man in dieser Kammer schläft; im Zweiten Tempel war es das Beit HaMoked',
    zeige: lager,
  },
  {
    id: 'schluessel', kapitel: 2, steht: [KMITTE, -88.4], schau: [KMITTE, -90.6, ha], dauer: 7,
    titel: 'Schlüssel unter der Platte', he: 'טַבְלָא שֶׁל שַׁיִשׁ וְטַבַּעַת',
    text: 'Vor dir im Boden liegt eine Marmorplatte mit einem Ring, eine Elle auf eine Elle. Darunter hängen die Schlüssel an einer Kette.',
    tat: 'Daneben wachen', dabei: 'Am Abend nahm einer sie heraus und schloss von innen ab. Gleich breitet er seine Decke über die Platte und schläft darauf.',
    quelle: 'Middot 1:9', spruch: 'וּמָקוֹם הָיָה שָׁם אַמָּה עַל אַמָּה, וְטַבְלָא שֶׁל שַׁיִשׁ וְטַבַּעַת הָיְתָה קְבוּעָה בָהּ',
    hier: ['annahme', 'Die Platte liegt hier in der Kammer der Kohanim, weil man hier schläft.', 'Middot 1:9'],
    zeige(B, t) {
      lager(B, t);
      const { m } = B;
      m.box(KMITTE - 0.5, -91.1, ha + 0.02, 1, 1, 0.05, '#dfe3e2');
      for (let i = 0; i < 12; i++) {
        const [a, b] = [(i * PI) / 6, ((i + 1) * PI) / 6];
        m.beam([KMITTE + 0.16 * sin(a), ha + 0.1, -90.6 + 0.16 * cos(a)], [KMITTE + 0.16 * sin(b), ha + 0.1, -90.6 + 0.16 * cos(b)], 0.025, '#8a6a3a', 6);
      }
    },
  },
  {
    id: 'klopfen', kapitel: 2, steht: [KMITTE, -70], schau: [KMITTE, -60, ha + 3], dauer: 9,
    titel: 'Der Memune klopft', he: 'הַמְמֻנֶּה בָּא וְדוֹפֵק עֲלֵיהֶם',
    text: 'Es klopft. Der Memune kommt, bald nach dem Hahnenruf, davor oder danach; nicht jede Nacht gleich.',
    frage: { text: 'Wer darf jetzt um das Heben der Asche losen?', wahl: ['Jeder, der hier geschlafen hat', 'Wer schon untergetaucht ist'], richtig: 1, falsch: 'Wer die Asche heben will, steht früh auf und taucht unter, ehe der Memune kommt.', quelle: 'Tamid 1:2' },
    tat: 'Ihm öffnen', dabei: '»Wer untergetaucht ist, komme und lose.« Die Nacht ist um, der Dienst beginnt.',
    quelle: 'Tamid 1:2', spruch: 'הַמְמֻנֶּה בָּא וְדוֹפֵק עֲלֵיהֶם, וְהֵם פָּתְחוּ לוֹ',
    hier: ['vers', 'Auch dieser Dienst gehört den Kohanim: »Sie treten an Meinen Tisch, um Mir zu dienen, und hüten Meine Hut.«', 'Jecheskel 44:16'],
    zeige(B, t) {
      const u = weich((t < 0 ? 0 : t) / 5);
      B.steh(5410, KMITTE, -54.6 - u * 8.6, { modell: 'kohen', dreh: NORD, geht: t > 0 && t < 4.8, fackel: true });
      B.steh(5400, KMITTE - 2.2, -65.4, { modell: 'kohen', dreh: 2.6 });
    },
  },
];
/** Sechs liegen hinten auf ihren Matten */
function lager(B, t) {
  LAGER.forEach(([x, y, kopf], i) => B.liegt(5420 + i, x, y, kopf, i));
  B.flamme(KMITTE - 8.4, -87, ha + 4.6, 0.3, 0.5, 1);
  return t;
}

// ---------- Der Pilger ----------
/** Was vor dem Tor bleibt: erst der Stab, dann die Schuhe, dann der Gürtel; hand = [x, y] hält den Stab noch jemand */
export function abgelegt(B, x, y, n, hand) {
  const h = B.grund(x, y),
    { m } = B;
  if (hand) m.beam([hand[0], h, hand[1]], [hand[0], h + 3.6, hand[1]], 0.06, '#7d5a36', 7);
  else if (n) m.beam([x, h, y], [x + 0.9, h + 3.5, y + 0.2], 0.06, '#7d5a36', 7);
  if (n > 1) for (const q of [0, 0.42]) m.ellipsoid(x - 0.9 + q, y + 0.5, h + 0.08, 0.15, 0.32, 0.08, '#6b4a2f', 10, 6);
  if (n > 2) {
    m.ellipsoid(x - 0.2, y + 0.9, h + 0.1, 0.42, 0.22, 0.1, '#8d6a44', 14, 6);
    m.ellipsoid(x - 0.2, y + 0.9, h + 0.2, 0.16, 0.13, 0.08, '#a88252', 10, 6);
  }
}
/** Ein niedriger Zaun um den Stall: vier Seiten, im Norden offen */
function pferch({ m, grund }, [x, y]) {
  const h = grund(x, y),
    balken = (a, b, c, d) => {
      for (const z of [0.9, 1.9]) m.beam([a, h + z, b], [c, h + z, d], 0.09, '#8a6a46', 6);
      const n = Math.round(hypot(c - a, d - b) / 3);
      for (let i = 0; i <= n; i++) m.beam([a + ((c - a) * i) / n, h - 0.2, b + ((d - b) * i) / n], [a + ((c - a) * i) / n, h + 2.3, b + ((d - b) * i) / n], 0.13, '#745637', 7); // prettier-ignore
    };
  balken(x - 9, y - 7, x - 9, y + 7);
  balken(x + 9, y - 7, x + 9, y + 7);
  balken(x - 9, y + 7, x + 9, y + 7);
  balken(x - 9, y - 7, x - 3, y - 7);
  balken(x + 3, y - 7, x + 9, y - 7);
}
/** Was in einem Kessel auf dem Herd kocht, das Feuer darunter und der Dampf (46:23); den Herd selbst baut hausbau.js */
function kessel(B, x, vorn, h) {
  const { m } = B,
    y = vorn + 1.5;
  m.cylinder(x, y, h + 3.3, 0.74, 0.02, '#7c4b2c', 20, 0.74);
  for (let i = 0; i < 7; i++) m.ellipsoid(x + 0.44 * sin(i * 2.4), y + 0.44 * cos(i * 2.4), h + 3.32, 0.2, 0.15, 0.1, i % 2 ? '#8d5138' : '#a9694a', 10, 6); // prettier-ignore
  B.flamme(x, vorn - 0.1, h + 0.3, 0.7, 0.9);
  B.rauch(x, y, h + 3.5, 0.9, 5);
}
/** Das Mahl: eine Matte mit Schüsseln und Brot, ringsum die Familie und die Gäste */
function mahl(B, [x, y]) {
  const h = B.grund(x, y) + 0.2, // auf dem Pflaster
    { m } = B;
  m.box(x - 3, y - 1.7, h + 0.02, 6, 3.4, 0.05, '#b6512f');
  m.box(x - 2.8, y - 1.5, h + 0.07, 5.6, 3, 0.02, '#d9c398');
  for (const [a, b, f] of [
    [-1.7, 0, '#a9694a'],
    [1.7, 0.1, '#a9694a'],
    [0, -0.5, '#c8b25a'],
  ]) {
    m.cylinder(x + a, y + b, h + 0.09, 0.3, 0.16, '#9a6b43', 16, 0.52);
    m.ellipsoid(x + a, y + b, h + 0.27, 0.42, 0.42, 0.13, f, 12, 6);
  }
  for (let i = 0; i < 5; i++) m.ellipsoid(x - 1.2 + i * 0.6, y + 0.85, h + 0.17, 0.27, 0.27, 0.07, '#d3a765', 14, 6);
  const runde = [[-2.4, -2.6, 0.1], [0, -2.8, 0], [2.4, -2.6, -0.1], [-4, -0.6, OST], [4, -0.6, WEST], [-4, 1.3, OST], [4, 1.3, WEST]]; // prettier-ignore
  runde.forEach(([a, b, dreh], i) => B.steh(5300 + i, x + a, y + b, { modell: i === 3 ? 'levi' : i % 3 === 1 ? 'pilgerin' : 'pilger', dreh, clip: 'Sit' })); // prettier-ignore
  for (const q of [-1, 1]) {
    m.cylinder(x + q * 0.75, y + 0.15, h + 0.09, 0.16, 0.1, '#b98a4a', 14, 0.2);
    B.flamme(x + q * 0.75, y + 0.15, h + 0.2, 0.12, 0.24, 0.35);
  }
  B.flamme(x - 5.4, y - 3.6, h + 2.6, 0.35, 0.6, 1);
  B.flamme(x + 5.4, y - 3.6, h + 2.6, 0.35, 0.6, 1);
  for (const q of [-5.4, 5.4]) m.beam([x + q, h, y - 3.6], [x + q, h + 2.6, y - 3.6], 0.08, '#745637', 7);
}
const MAHL = [0, 0];
const WEGMITTE = P(VERSATZ.weg.x + 190, 0)[0]; // die Mitte des Stufenwegs
// prettier-ignore
const WEG = [
  {
    id: 'tier', kapitel: 1, um: STALL, steht: [-0.8, -3.1], schau: [-0.8, -1.45, 3], dauer: 9,
    titel: 'Das Tier prüfen', he: 'תָּמִים יִהְיֶה לְרָצוֹן',
    text: 'Du bist genesen und hast gelobt, ein Rind als Schelamim zu bringen. Am Weg vor der Stadt suchst du es aus.',
    frage: { text: 'Worauf achtest du zuerst?', wahl: ['Dass es billig ist', 'Dass es keinen Makel hat'], richtig: 1, falsch: 'Nein. Man bringt vom Besten, und es darf keinen Makel haben.', quelle: 'Wajikra 22:20–22' },
    tat: 'Augen, Ohren und Beine ansehen', dabei: 'Kein Makel. Du bezahlst es, denn nur was dir gehört, kannst du bringen.',
    quelle: 'Wajikra 22:21', de: 'Ohne Fehl soll es sein, zum Wohlgefallen, kein Makel soll an ihm sein.',
    hier: ['annahme', 'Ein Gehege am Hauptweg vor der Stadt. Wer weit weg wohnt, nimmt Geld mit und kauft hier.', 'Devarim 14:24–26'],
    geste: 'kopf',
    zeige(B, t) {
      const [x, y] = [0, 0];
      pferch(B, [0, 0]);
      B.tier('cattle', 1, x + 1.5, y - 1.3, WEST);
      B.tier('cattle', 2, x - 5, y + 3, 0.6);
      B.tier('sheep', 3, x + 5, y + 2, 2.2);
      B.tier('sheep', 4, x + 6.4, y + 3.6, -2.4);
      B.steh(5200, x + 3.6, y - 3.4, { modell: 'pilger', dreh: -2.4, clip: t > 0 && t < 8 ? 'Point' : 'Idle', schuhe: true });
    },
  },
  {
    id: 'rein', kapitel: 1, steht: TEICH, schau: [TEICH[0], TEICH[1] + 40, grundBei(...TEICH) - 3], dauer: 6,
    titel: 'Rein werden', he: 'טָהֳרָה',
    text: 'Am Schiloach. Bevor du hinaufgehst, tauchst du unter; das zeigen wir nicht.',
    frage: { text: 'Darfst du gleich danach in den heiligen Hof?', wahl: ['Erst nach Sonnenuntergang', 'Ja, sofort'], richtig: 0, falsch: 'Noch nicht. Wer heute erst untergetaucht ist, wartet, bis die Sonne untergegangen ist.', quelle: 'Kelim 1:8' },
    tat: 'Den Abend abwarten', dabei: 'Die Sonne sinkt. Morgen früh gehst du hinauf.',
    quelle: 'Wajikra 22:6–7', de: '… sondern er bade seinen Leib in Wasser. Kommt die Sonne unter, so ist er rein, und danach darf er vom Heiligen essen.',
    hier: ['annahme', 'Schiloach und Stufenweg stehen in dieser Ansicht südlich des Berges. Dass du gerade hier untertauchst, ist Annahme.', 'Jeschajahu 8:6'],
    zeige() {},
  },
  {
    id: 'hinauf', kapitel: 1, steht: [WEGMITTE, 1900], zug: [[WEGMITTE, 1900], [WEGMITTE, 1850]], tempo: 2.6, schau: [WEGMITTE, 1800, -50],
    titel: 'Hinauf', he: 'שָׂמַחְתִּי בְּאֹמְרִים לִי',
    text: 'Früh am Morgen auf dem Stufenweg. Dein Rind geht am Strick neben dir, und von allen Seiten kommen Menschen dazu.',
    tat: 'Mit ihnen hinaufgehen', dabei: 'Vor dir singt einer, die anderen fallen ein. Oben siehst du schon die Mauer.',
    quelle: 'Tehillim 122:1', de: 'Ich freute mich, als man zu mir sagte: Zum Haus des Ewigen wollen wir gehen.',
    hier: ['prophet', '»Viele Völker werden gehen und sagen: Kommt, lasst uns hinaufziehen zum Berg des Ewigen.«', 'Jeschajahu 2:3'],
    geste: 'strick',
    zeige(B, t, { ich }) {
      const [x, y, d] = ich;
      B.tier('cattle', 1, x + 3.3, y - 0.2, d, B.geht);
      volk(B, [[-3.4, -7, NORD], [-1.6, -8.4, NORD], [0.4, -7.4, NORD], [-4.6, -12, NORD], [1.6, -13, NORD], [-1, -15, NORD]].map(([a, b, c]) => [x + a, y + b, c]), { geht: B.geht, schuhe: true });
    },
  },
  {
    id: 'ablegen', kapitel: 2, steht: [CHULDA[0], CHULDA[1] + 12], schau: [CHULDA[0] + 1.2, CHULDA[1] + 9.6, grundBei(CHULDA[0], CHULDA[1] + 9.6)], dauer: 7,
    titel: 'Was draußen bleibt', he: 'לֹא יִכָּנֵס לְהַר הַבַּיִת בְּמַקְלוֹ',
    text: 'Vor dem Chulda-Tor. Stab, Schuhe und Geldgürtel kommen nicht mit auf den Berg.',
    tat: 'Alles ablegen', dabei: 'Du wischst dir den Staub von den Füßen und gehst barfuß weiter.',
    quelle: 'Berachot 9:5', spruch: 'לֹא יִכָּנֵס לְהַר הַבַּיִת בְּמַקְלוֹ, וּבְמִנְעָלוֹ, וּבְפֻנְדָּתוֹ, וּבְאָבָק שֶׁעַל רַגְלָיו',
    hier: ['vers', 'Um den Berg läuft eine Mauer, »um zwischen dem Heiligen und dem Profanen zu trennen«.', 'Jecheskel 42:20'],
    zeige(B, t) {
      const [x, y] = CHULDA;
      abgelegt(B, x + 1.2, y + 9, t < 1 ? 0 : t < 3 ? 1 : t < 5 ? 2 : 3, t < 1 ? [x + 0.8, y + 10.2] : null);
      B.tier('cattle', 1, x - 3, y + 9.4, NORD);
      B.steh(5001, x - 3.6, y + 3, { dreh: SUED });
    },
  },
  {
    id: 'suedtor', kapitel: 2, steht: [2, 140], schau: [0, 100, 20], dauer: 9,
    titel: 'Durch das Südtor', he: 'וְהַבָּא דֶּרֶךְ שַׁעַר נֶגֶב יֵצֵא דֶּרֶךְ שַׁעַר צָפוֹנָה',
    text: 'Du bist durch das Südtor gekommen und stehst im äußeren Hof. Über der inneren Mauer steigt der Rauch des Altars auf.',
    frage: { text: 'Durch welches Tor gehst du nachher hinaus?', wahl: ['Durch dasselbe', 'Durch das Nordtor gegenüber'], richtig: 1, falsch: '»Er kehre nicht durch das Tor zurück, durch das er gekommen ist.« Du gehst im Norden hinaus.', quelle: 'Jecheskel 46:9' },
    tat: 'Dich niederwerfen', dabei: 'Du legst Hände und Stirn auf den Stein und stehst langsam wieder auf.',
    quelle: 'Jecheskel 46:9', de: 'Wer durch das Südtor hereinkommt, geht durch das Nordtor hinaus.',
    hier: ['weise', 'Der Vers spricht von den Festen. Hier hältst du dich auch an einem gewöhnlichen Tag daran.', 'Metzudat David zu Jecheskel 46:9'],
    neigt: true,
    zeige(B, t) {
      const u = t > 1 && t < 8;
      volk(B, [[-5, 128, NORD], [7, 126, NORD], [-9, 124, NORD], [11, 131, NORD]], { clip: u ? 'Prostrate' : 'Pray', stand: u ? (t - 1) / 7 : null });
    },
  },
  {
    id: 'siegel', kapitel: 2, steht: [32, 128.4], schau: [32, 124.4, 6.2], dauer: 7,
    titel: 'Mehl, Öl und Wein', he: 'חוֹתָם',
    text: 'Zum Rind gehören drei Issaron feines Mehl, ein halbes Hin Öl und ein halbes Hin Wein. Du musst nichts davon herschleppen.',
    frage: { text: 'Welches Siegel verlangst du für ein Rind?', wahl: ['»Egel«, das Kalb', '»Gedi«, das Böckchen'], richtig: 0, falsch: '»Gedi« ist für Schaf und Ziege. Für ein Rind nimmst du »Egel«.', quelle: 'Schekalim 5:3' },
    tat: 'Bezahlen', dabei: 'Du bekommst das Siegel. Beim Zweiten tauschst du es gegen Mehl, Öl und Wein.',
    quelle: 'Schekalim 5:4', spruch: 'מִי שֶׁהוּא מְבַקֵּשׁ נְסָכִים, הוֹלֵךְ לוֹ אֵצֶל יוֹחָנָן … נוֹתֵן לוֹ מָעוֹת וּמְקַבֵּל מִמֶּנּוּ חוֹתָם',
    hier: ['annahme', 'Wo die Vorsteher sitzen, sagt keine Quelle. Hier ist es im Süden des äußeren Hofes.', 'Schekalim 5:3–4'],
    geste: 'reicht',
    zeige(B, t) {
      const h = B.grund(32, 125), { m } = B;
      for (const x of [32, 39]) {
        m.box(x - 2.4, 124, h + 1.9, 4.8, 1.6, 0.18, '#9a7447');
        for (const [a, b] of [[-2.2, 124.2], [2, 124.2], [-2.2, 125.2], [2, 125.2]]) m.box(x + a, b, h, 0.2, 0.2, 1.9, '#7d5c38');
      }
      for (let i = 0; i < 4; i++) m.cylinder(30.3 + i * 0.5, 124.5, h + 2.08, 0.16, 0.06, '#c9a24a', 12, 0.16);
      if (t > 3) m.cylinder(32, 125.3, h + 2.08, 0.18, 0.07, '#b9843c', 12, 0.18);
      for (const [x, f, r] of [[37.6, '#a86f43', 0.3], [38.6, '#8d5a36', 0.26], [39.8, '#cfc09a', 0.36]]) m.cylinder(x, 124.7, h + 2.08, r * 0.7, 0.7, f, 14, r);
      B.steh(5001, 32, 122.6, { dreh: SUED, clip: t > 2 && t < 6 ? 'Work' : 'Idle' });
      B.steh(5002, 39, 122.6, { dreh: SUED });
    },
  },
  {
    id: 'semicha', kapitel: 3, tag: [-198, -184.5], schau: [162.12, 101.87, 18.45], geste: 'kopf',
    titel: 'Die Hände aufstützen', he: 'סְמִיכָה',
    text: 'Dein Rind steht im inneren Hof, den Kopf nach Westen, zum Haus. Jetzt bist nur du gefragt.',
    frage: { text: 'Kann das ein anderer für dich tun?', wahl: ['Ja, mein Diener', 'Nein, nur ich selbst'], richtig: 1, falsch: 'Nein. Die Hand des Dieners zählt nicht, du stützt dich selbst auf.', quelle: 'Menachot 9:8' },
    tat: 'Mit ganzer Kraft aufstützen', dabei: 'Beide Hände liegen auf dem Kopf. Bei Schelamim bekennst du nichts, du sprichst Worte des Lobes (Rambam, Maasse HaKorbanot 3:15).',
    quelle: 'Wajikra 3:2', de: 'Er stütze seine Hand auf den Kopf seines Opfers und schlachte es am Eingang des Zeltes der Begegnung.',
    hier: ['haus2', 'Schelamim schlachtet man überall im Hof, und dort stützt man auch auf. Frauen sind vom Aufstützen ausgenommen.', 'Sewachim 5:7; Menachot 9:8'],
  },
  {
    id: 'zusehen', kapitel: 3, tag: [-178, -163], platz: [168.6, 101.4], schau: [161.8, 103.4, 17.4],
    titel: 'Schechita', he: 'תֵּכֶף לִסְמִיכָה שְׁחִיטָה',
    text: 'Gleich nach dem Aufstützen wird geschlachtet, an derselben Stelle. Du könntest es selbst tun. Heute tut es ein geübter Schochet.',
    tat: 'Dabeistehen', dabei: 'Von jetzt an dienen nur Kohanim: Einer fängt das Blut im heiligen Gefäß auf.',
    quelle: 'Menachot 9:8', spruch: 'וּבַמָּקוֹם שֶׁסּוֹמְכִין שׁוֹחֲטִין, וְתֵכֶף לִסְמִיכָה שְׁחִיטָה',
    hier: ['vers', '»Sie schlachten das Ganzopfer und das Opfer für das Volk.« Raschi: Schächten darf auch, wer kein Kohen ist.', 'Jecheskel 44:11'],
  },
  {
    id: 'blut', kapitel: 3, tag: [-144, -137], platz: [170.6, 52.5], schau: [164, 61, 19],
    titel: 'Das Blut am Altar', he: 'זְרִיקָה',
    text: 'Der Kohen ist zur Nordostecke gegangen. Im Becken trägt er das Blut deines Opfers.',
    tat: 'Hinsehen', dabei: 'Ein Wurf trifft zwei Wände. Danach geht er schräg hinüber zur Südwestecke: »zwei Gaben, die vier sind«.',
    quelle: 'Sewachim 5:7', spruch: 'וְדָמָן טָעוּן שְׁתֵּי מַתָּנוֹת שֶׁהֵן אַרְבַּע',
    hier: ['vers', '»Die Kohanim … sie treten vor Mich, um Mir Fett und Blut darzubringen.«', 'Jecheskel 44:15'],
    annahme: 'dass du so weit mitgehst; ein Jisrael tritt sonst nur zum Aufstützen, Schlachten und Schwingen in den Hof der Kohanim (Kelim 1:8)',
  },
  {
    id: 'schwingen', kapitel: 3, tag: [-6, 16], schau: [166.9, 88, 17.2], geste: 'schwingt',
    titel: 'Gemeinsam schwingen', he: 'תְּנוּפָה',
    text: 'Ein Kohen legt dir Fett, Brust und rechten Schenkel auf die Hände und hält seine darunter.',
    frage: { text: 'Wie schwingt ihr?', wahl: ['Hin und her, auf und ab', 'Einmal im Kreis'], richtig: 0, falsch: 'Nicht im Kreis: hin und her, hinauf und hinab.', quelle: 'Menachot 5:6' },
    tat: 'Mit ihm schwingen', dabei: 'Das Fett kommt auf den Altar. Brust und Schenkel gehören den Kohanim, alles andere dir.',
    quelle: 'Menachot 5:6', spruch: 'מוֹלִיךְ וּמֵבִיא, מַעֲלֶה וּמוֹרִיד',
    hier: ['haus2', 'Geschwungen wird im Osten des Altars.', 'Menachot 5:6'],
  },
  {
    id: 'kochen', kapitel: 4, hoch: 1, steht: [KOCHHOF.x0 + 14, KOCHHOF.y1 - 4.4], schau: [KOCHHOF.x0 + 14, KOCHHOF.y1 - 1.5, ha + 3.1], dauer: 8,
    titel: 'Im Haus der Köche', he: 'בֵּית הַמְבַשְּׁלִים',
    text: 'In den vier Ecken des äußeren Hofes liegen Höfe zum Kochen, mit Herden ringsum an der Mauer.',
    frage: { text: 'Wer kocht hier das Opfer des Volkes?', wahl: ['Die Diener des Hauses', 'Jeder Pilger allein'], richtig: 0, falsch: '»Hier kochen die Diener des Hauses das Opfer des Volkes.« Du darfst zusehen und helfen.', quelle: 'Jecheskel 46:24' },
    tat: 'Umrühren helfen', dabei: 'Es duftet. Ein Levi hebt das Fleisch in deine Schüssel.',
    quelle: 'Jecheskel 46:24', de: 'Dies ist das Haus der Köche, wo die Diener des Hauses das Opfer des Volkes kochen.',
    hier: ['vers', 'Vier kleine Höfe in den Ecken, vierzig lang und dreißig breit, »und Kochherde waren unter den Reihen ringsum«.', 'Jecheskel 46:22–23'],
    geste: 'ruehrt',
    zeige(B, t) {
      const [x, vorn] = [KOCHHOF.x0 + 14, KOCHHOF.y1 - 3],
        h = B.grund(x, vorn - 2);
      for (const q of [-8, -4, 0, 4, 8]) kessel(B, x + q, vorn, h);
      B.m.box(x - 1.1, vorn - 2.2, h, 2.2, 1.5, 0.96, '#cfc4a8'); // ein Tritt, damit man in den Kessel sieht
      B.steh(5001, x - 4, vorn - 1.4, { dreh: SUED, clip: 'Work' });
      B.steh(5002, x + 4, vorn - 1.5, { dreh: SUED, clip: t > 0 ? 'Work' : 'Idle' });
      B.steh(5200, x + 7.4, vorn - 5, { modell: 'pilgerin', dreh: 0.5 });
    },
  },
  {
    id: 'nordtor', kapitel: 4, steht: [-2, -124], zug: [[-2, -124], [-2, -164]], tempo: 2.8, schau: [0, -170, 8],
    titel: 'Hinaus durch das Nordtor', he: 'לֹא יָשׁוּב דֶּרֶךְ הַשַּׁעַר אֲשֶׁר בָּא בוֹ',
    text: 'Du hast den Hof umrundet. Vor dir liegt das Nordtor, mit dir gehen die anderen, die im Süden hereinkamen.',
    tat: 'Hinausgehen', dabei: 'Du gehst langsam, ohne Eile. Der Wächter in der Zelle grüßt dich.',
    quelle: 'Jecheskel 46:9', de: 'Er kehre nicht durch das Tor zurück, durch das er gekommen ist, sondern gehe gegenüber hinaus.',
    hier: ['weise', 'Wer im inneren Hof fertig ist, dreht dem Heichal nicht den Rücken zu. Er geht langsam rückwärts und zur Seite, bis er draußen ist.', 'Rambam, Beit HaBechira 7:4'],
    zeige(B, t, { ich }) {
      const y = ich[1];
      volk(B, [[2.2, y - 8, NORD], [-4, y - 10, NORD], [3.4, y + 1, NORD]], { geht: B.geht });
      B.steh(5001, 4, -166, { dreh: WEST });
    },
  },
  {
    id: 'mahl', kapitel: 4, abend: true, um: PLATZ, steht: [MAHL[0], MAHL[1] + 3.4], schau: [MAHL[0], MAHL[1] - 1, 0.6], dauer: 10, sitzt: true,
    titel: 'Das Mahl', he: 'וְאָכַלְתָּ וְשָׂמַחְתָּ',
    text: 'In der Stadt sitzt ihr beisammen: deine Familie, der Levi, der Fremde, die Waise und die Witwe.',
    frage: { text: 'Wie lange darfst du vom Schelem essen?', wahl: ['Zwei Tage und die Nacht dazwischen', 'Eine Woche'], richtig: 0, falsch: 'Nein. Zwei Tage und eine Nacht, dann verbrennt man den Rest.', quelle: 'Sewachim 5:7' },
    tat: 'Den Segen sprechen und essen', dabei: '»… und uns geboten hat, Opfer zu essen.« Ihr esst in Reinheit, und jeder wird satt.',
    quelle: 'Devarim 16:11', de: 'Und du freust dich vor dem Ewigen, deinem G-tt, du, dein Sohn und deine Tochter … der Levi … der Fremde, die Waise und die Witwe in deiner Mitte.',
    hier: ['haus2', 'Schelamim isst man überall in der Stadt, auf jede Weise zubereitet.', 'Sewachim 5:7'],
    geste: 'reicht',
    zeige(B) { mahl(B, MAHL); },
  },
  {
    id: 'heim', kapitel: 4, um: STALL, steht: [-40, -20], schau: [-40, -60, 7], dauer: 7,
    titel: 'Nach Hause', he: 'וּפָנִיתָ בַבֹּקֶר וְהָלַכְתָּ לְאֹהָלֶיךָ',
    text: 'Die Nacht nach dem Opfer bist du in der Stadt geblieben. Jetzt ist Morgen, und der Weg nach Hause liegt vor dir.',
    tat: 'Dich noch einmal umsehen', dabei: 'Im Norden ragt der Berg auf. Du gehst heim, fröhlich und guten Herzens.',
    quelle: 'Devarim 16:7', de: 'Und am Morgen wendest du dich und gehst zu deinen Zelten.',
    hier: ['weise', 'Aus dem Vers lernt man: Die erste Nacht bleibt man in Jerusalem.', 'Sifrei Devarim 134'],
    zeige(B) {
      const [x, y] = [-40, -20];
      volk(B, [[x - 3, y - 6, NORD], [x + 2.6, y - 7, NORD], [x + 4.4, y - 5, NORD]], { schuhe: true });
    },
  },
];

/** Zwei Szenen dieses Weges, die auch der Fahrplan zeigt (fahrplan.js): der Tisch mit den Siegeln und das Haus der Köche */
export const SZENEN = Object.fromEntries(['siegel', 'kochen'].map((id) => [id, WEG.find((s) => s.id === id)]));

// ---------- Die Dienste ----------
export const EIGENE = {
  torhueter: {
    titel: 'Torhüter am Schabbat',
    KAPITEL: [
      { nr: 1, name: 'Öffnen' },
      { nr: 2, name: 'Am Tag' },
      { nr: 3, name: 'Schließen' },
    ],
    SCHLUSS: {
      quelle: 'Tehillim 84:11',
      de: 'Besser ist ein Tag in Deinen Höfen als tausend; ich wähle, an der Schwelle zu stehen im Haus meines G-ttes.',
      text: 'Das Tor ist zu und bewacht. Sechs Tage bleibt es geschlossen, bis zum nächsten Schabbat oder Neumond.',
    },
    schritte: TORWACHE,
  },
  kohenwache: {
    titel: 'Kohen auf Wache',
    KAPITEL: [
      { nr: 1, name: 'Im inneren Hof' },
      { nr: 2, name: 'In der heiligen Kammer' },
    ],
    SCHLUSS: {
      quelle: 'Tamid 1:3',
      de: 'Schalom, alles ist in Frieden.',
      text: 'Deine Wache ist zu Ende. Gleich gehen zwei Gruppen mit Fackeln um den Hof und sagen: »Schalom, alles ist in Frieden.«',
    },
    schritte: KOHANIM.map((s) => ({ ...s, abend: true })),
  },
  'levi-wache': {
    titel: 'Levi auf Wache',
    KAPITEL: [
      { nr: 1, name: 'Am Tag' },
      { nr: 2, name: 'In der Nacht' },
      { nr: 3, name: 'Am Morgen' },
    ],
    SCHLUSS: {
      quelle: 'Rambam, Beit HaBechira 8:1',
      de: 'Ein Palast, über dem Wächter stehen, gleicht nicht einem Palast, über dem keine Wächter stehen.',
      text: 'Deine Wache ist zu Ende. Heute Nacht stehen andere hier, und das Haus bleibt keine Stunde ohne sie.',
    },
    schritte: WACHE,
  },
  pilger: {
    titel: 'Der Weg des Pilgers',
    KAPITEL: [
      { nr: 1, name: 'Vorbereiten' },
      { nr: 2, name: 'Ankommen' },
      { nr: 3, name: 'Das Opfer' },
      { nr: 4, name: 'Mahl und Heimweg' },
    ],
    SCHLUSS: {
      quelle: 'I Melachim 8:66',
      de: 'Und sie gingen zu ihren Zelten, fröhlich und guten Herzens über all das Gute.',
      text: 'Du bist den ganzen Weg gegangen, vom Gehege bis zum Mahl.',
    },
    schritte: WEG,
  },
  gericht: {
    titel: 'Schüler im Gericht',
    KAPITEL: [
      { nr: 1, name: 'Drei im Ort' },
      { nr: 2, name: 'Dreiundzwanzig im Tor' },
      { nr: 3, name: 'Die Frage geht hinauf' },
      { nr: 4, name: 'Die Antwort' },
    ],
    SCHLUSS: {
      quelle: 'Jeschajahu 1:26',
      de: 'Ich gebe dir deine Richter zurück wie am Anfang und deine Ratgeber wie zu Beginn. Dann nennt man dich Stadt der Gerechtigkeit, treue Stadt.',
      text: 'Eine Frage ist hinaufgegangen und als Tora zurückgekommen. Morgen sitzt du wieder in der Reihe.',
    },
    schritte: GERICHT,
  },
  ...VORHOF,
};
/** Länge eines Weges in Ellen */
const lang = (z) => z.slice(1).reduce((s, p, i) => s + hypot(p[0] - z[i][0], p[1] - z[i][1]), 0);
/** Wo man bei einem eigenen Schritt t Sekunden nach dem Beginn steht: [x, y, Richtung, geht] */
export function wo(s, t) {
  if (!s.zug) return [...s.steht.slice(0, 2), null, false];
  const weg = max(0, t) * s.tempo,
    alle = lang(s.zug),
    [x, y, , d] = aufZug(s.zug, min(weg, alle));
  return [x, y, d, t > 0 && weg < alle - 0.05];
}
export const dauerVon = (s) => (s.zug ? lang(s.zug) / s.tempo + 0.6 : s.dauer);
