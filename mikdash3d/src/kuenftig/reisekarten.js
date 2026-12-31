// Was unterwegs in Jerusalem und der Hebe zu lesen ist, je nach Mittel, und die Halte am Strom nach Westen.
import { UFERENDE, ZIELE, amUferweg } from './hebewege.js';

const WAGEN = [
  ['prophet', '»Sie bringen alle eure Brüder aus allen Völkern, auf Pferden, in Wagen und in gedeckten Wagen, zu meinem heiligen Berg nach Jerusalem.«', 'Jeschajahu 66:20'],
  ['weise', 'Gedeckte Wagen haben Wände und ein Zelt darüber. Radak: Es sind schöne und ehrenvolle Wagen.', 'Raschi zu Jeschajahu 66:20; Radak zu Jeschajahu 66:20'],
  ['prophet', '»Zieht durch die Tore, macht dem Volk den Weg frei! Schüttet die Straße auf, räumt die Steine weg!«', 'Jeschajahu 62:10'],
]; // prettier-ignore
const RUHE = ['tora', 'Am Schabbat ruhen Mensch und Tier. Hier ruht dann auch aller Verkehr.', 'Dewarim 5:14'];
const ZU_FUSS_HINAUF = ['weise', 'Vom Schiloach an geht es zu Fuß weiter. Auf den Berg des Hauses geht man ohne Stab, Schuhe und Geldgürtel.', 'Berachot 9:5; Rambam Beit HaBechira 7:2']; // prettier-ignore
const STROM = ['vorgabe', 'Fährt mit Strom, ohne Erdöl, Gas und Kohle.'];
const wagen = (...eigen) => [...WAGEN, ZU_FUSS_HINAUF, RUHE, STROM, ...eigen.map((t) => ['annahme', t])];
/** he = hebräischer Name, wie = eine Zeile für das Menü, punkte = der Text unterwegs */
export const MITTELKARTE = {
  fuss: {
    he: 'בָּרֶגֶל',
    wie: 'Auf Gehwegen, Uferwegen und Pfaden. »Gehen« halten: selbst weitergehen.',
    punkte: [
      ['schrift', '»Unsere Füße standen in deinen Toren, Jerusalem.«', 'Tehillim 122:2'],
      ['weise', 'Groß genug für die Wallfahrt ist nach Beit Hillel ein Kind, das an der Hand seines Vaters zu Fuß von Jerusalem auf den Berg des Hauses gehen kann.', 'Chagiga 1:1'], // prettier-ignore
      ['weise', 'Auf den Berg geht man ohne Stab, Schuhe und Geldgürtel und ohne Staub an den Füßen.', 'Berachot 9:5; Rambam Beit HaBechira 7:2'], // prettier-ignore
      ['weise', 'Man kürzt nicht über ihn ab, sondern geht außen herum. Darum führt der Rundweg vor der Mauer entlang.', 'Rambam Beit HaBechira 7:2'], // prettier-ignore
      ['annahme', 'Verlauf aller Wege.'],
    ],
  },
  rad: {
    he: 'אוֹפַנַּיִם',
    wie: 'Auf Radwegen, Landstraßen und Uferwegen, auch durch die Landschaft.',
    punkte: wagen('Radwege und Uferwege.'),
  },
  auto: { he: 'מְכוֹנִית', wie: 'Auf allen Straßen, auch die Bergstraße hinauf.', punkte: wagen('Straßen und Tempo.') },
  taxi: { he: 'מוֹנִית', wie: 'Holt dich ab und hält vor dem Ziel.', punkte: wagen('Straßen und Tempo.') },
  shuttle: { he: 'הַסָּעָה', wie: 'Kleiner Bus ohne Umsteigen bis zum Ziel.', punkte: wagen('Straßen und Tempo.') },
  bus: {
    he: 'אוֹטוֹבּוּס',
    wie: 'Von Haltestelle zu Haltestelle, durch Stadt und Land.',
    punkte: wagen('Linien, Halte und Tempo.'),
  },
  bahn: {
    he: 'רַכֶּבֶת',
    wie: 'Von den Toren durch die Stadt bis hinauf zum Schiloach.',
    punkte: [
      ...WAGEN,
      ZU_FUSS_HINAUF,
      RUHE,
      STROM,
      ['annahme', 'Strecke, Bahnhöfe und Tempo. Den Berg hinauf greift ein Zahnrad: Der Hang ist hier bis zu 46 % steil, die steilste Zahnradbahn der Welt schafft 48 %.', 'Pilatusbahn', 'https://de.wikipedia.org/wiki/Pilatusbahn'], // prettier-ignore
    ],
  },
};

const fuss = (id, neigung = -0.05) => {
  const [x, y, w] = ZIELE.find((z) => z.id === id).fuss;
  return { x, y, w, neigung };
};
const [qx, qy] = amUferweg(70, 1, -1);
/** Der Arm nach Westen: vom Berg bis ans Mittelmeer */
export const WESTBLICKE = [
  {
    id: 'west-quelle',
    name: 'Der Strom nach Westen',
    he: 'אֶל הַיָּם הָאַחֲרוֹן',
    unterzeile: 'Am Westrand des Berges',
    fuss: { x: qx, y: qy, w: -1.2, neigung: -0.08 },
    wege: [
      ['Zu Fuß zum Westufer', 'reise:uferwest:fuss'],
      ['Mit dem Rad ans Mittelmeer', 'reise:mittelmeer:rad'],
      ['Hinüber zum Ostarm', 'strom-quelle'],
    ],
    punkte: [
      ['prophet', '»An jenem Tag geht lebendiges Wasser von Jerusalem aus: die Hälfte zum östlichen Meer, die Hälfte zum westlichen Meer. Im Sommer und im Winter wird es so sein.«', 'Secharja 14:8'], // prettier-ignore
      ['weise', 'Es ist derselbe Strom, den Jecheskel sah. Eine Hälfte wendet sich nach Westen zum westlichen Meer.', 'Raschi zu Secharja 14:8; Radak zu Secharja 14:8'], // prettier-ignore
      [
        'weise',
        'Er versiegt nie, weder in der Hitze des Sommers noch in der Trockenheit des Winters.',
        'Radak zu Secharja 14:8',
      ],
      [
        'annahme',
        'Lauf, Breite und Tiefe nach Westen. Jecheskel misst nur den Strom nach Osten; hier wächst der andere ebenso.',
      ],
    ],
  },
  {
    id: 'west-ufer',
    name: 'Westufer des Stroms',
    he: 'עַל שְׂפַת הַנַּחַל',
    unterzeile: 'Uferweg unter Obstbäumen',
    fuss: fuss('uferwest'),
    wege: [
      ['Weiter zum Mittelmeer', 'reise:mittelmeer:fuss'],
      ['Mit dem Rad weiter', 'reise:mittelmeer:rad'],
      ['Zurück zum Berg', 'reise:quellewest:fuss'],
    ],
    punkte: [
      [
        'vers',
        '»Am Strom, an seinem Ufer, hüben und drüben, wachsen allerlei Bäume mit essbarer Frucht.«',
        'Jecheskel 47:12',
      ],
      [
        'annahme',
        'Der Vers spricht vom Strom nach Osten. Dass auch am westlichen Arm solche Bäume stehen, nehmen wir an.',
      ],
    ],
  },
  {
    id: 'west-meer',
    name: 'Am Mittelmeer',
    he: 'הַיָּם הַגָּדוֹל',
    unterzeile: 'Hier kommt der Strom ins große Meer',
    fuss: fuss('mittelmeer', -0.03),
    wege: [
      ['Mit dem Taxi zum Schiloach', 'reise:schiloach:taxi'],
      ['Zu Fuß am Strom zurück', 'reise:quellewest:fuss'],
      ['Mit dem Rad zurück', 'reise:quellewest:rad'],
    ],
    punkte: [
      ['vers', '»Die Westseite: das große Meer.« Bis hierher reicht das Land.', 'Jecheskel 47:20'],
      [
        'prophet',
        '»… und die Hälfte zum westlichen Meer.« Gemeint ist dieses Meer.',
        'Secharja 14:8; Radak zu Secharja 14:8',
      ],
      [
        'weise',
        'Auch in das große Meer kommt der Strom und heilt sein salziges Wasser.',
        'Tosefta Sukka 3:3; Raschi zu Jecheskel 47:8',
      ],
      [
        'annahme',
        'Im Modell liegt die Küste gerade und das Land ist vereinfacht. Wo der Strom mündet, sagt der Vers nicht.',
      ],
    ],
  },
].map((b) => ({ ...b, gruppe: 'Der Strom nach Westen', gehen: true }));
