// Straßen und Wanderwege im ganzen Land: die Plätze zum Aussteigen und was dort zu lesen ist. Die Knöpfe an jedem Platz baut
// die Oberfläche (oberflaechen/kuenftig/landreise.js). Heutige Namen stehen nur da, wo der Ort selbst gemeint ist.
const WEG = {
  breit: ['weise', 'Ein öffentlicher Weg ist 16 Ellen breit, der Weg zu den Zufluchtsstädten 32. Hier haben alle Straßen 32: in der Mitte 16 für die Wagen, auf jeder Seite 8 für Räder und Fußgänger.', 'Bawa Batra 6:7; 100b'],
  schild: ['weise', '»Zuflucht« stand an den Wegscheiden, damit jeder den Weg findet. Darum steht hier an jedem Platz ein Wegweiser.', 'Makkot 10b'],
  zeichen: ['prophet', '»Stelle dir Wegzeichen auf, achte auf die Straße, den Weg, den du gegangen bist.«', 'Jirmejahu 31:20 (31:21)'],
  adar: ['weise', 'Am 15. Adar richtet man die Wege, die Straßen und die Wasserbecken.', 'Schekalim 1:1'],
  gebet: ['weise', 'Wer sich auf den Weg macht, spricht das Gebet für die Reise.', 'Berachot 29b'],
  heim: ['weise', 'Um Regen bittet man erst fünfzehn Tage nach dem Fest, damit auch der Letzte trocken bis zum Euphrat heimkommt.', 'Ta’anit 1:3'],
  land: ['tora', '»Auf, durchzieh das Land in seiner Länge und in seiner Breite.«', 'Bereschit 13:17'],
  feld: ['weise', 'Zu Fuß darf man auf Wegen durch private Felder gehen, bis der zweite Herbstregen fällt. So hat es Jehoschua mit ganz Israel vereinbart.', 'Bawa Kamma 81a–b'],
  strom: ['vorgabe', 'Fährt mit Strom, ohne Erdöl, Gas und Kohle.'],
  ruhe: ['tora', 'Am Schabbat ruhen Mensch und Tier. Hier ruht dann auch aller Verkehr. Zu Fuß geht es bis 2.000 Ellen über den Ort hinaus.', 'Dewarim 5:14; Rambam Schabbat 27:1–2'],
  verlauf: ['annahme', 'Verlauf, Halte und Tempo. Gerechnet ist ein leichter Weg, nirgends steiler als 8 %, ohne Rücksicht auf heutige Orte. Die Höhen sind gemessen (Copernicus GLO-90).'],
  pfad: ['annahme', 'Der Pfad ist auf dem gemessenen Gelände gerechnet. Er ist keine Wanderkarte für heute.'],
}; // prettier-ignore
/** Womit man im Land unterwegs ist: Name, hebräisch, Zeile im Menü, Text unterwegs */
const wagen = [WEG.breit, WEG.schild, WEG.gebet, WEG.heim, WEG.ruhe, WEG.strom, WEG.verlauf];
export const LANDKARTE = {
  bus: { name: 'Autobus', he: 'אוֹטוֹבּוּס', wie: 'Hält an jedem Ort am Weg.', punkte: wagen },
  shuttle: { name: 'Shuttle', he: 'הַסָּעָה', wie: 'Kleiner Bus ohne Halt bis zum Ziel.', punkte: wagen },
  taxi: { name: 'Taxi', he: 'מוֹנִית', wie: 'Holt dich ab und fährt ohne Halt bis zum Ziel.', punkte: wagen },
  auto: { name: 'Auto', he: 'מְכוֹנִית', wie: 'Gefahren werden oder selbst lenken.', punkte: wagen },
  rad: {
    name: 'Fahrrad',
    he: 'אוֹפַנַּיִם',
    wie: 'Auf dem Radweg neben jeder Straße und auf den flacheren Pfaden.',
    punkte: wagen,
  },
  fuss: {
    name: 'Zu Fuß',
    he: 'בָּרֶגֶל',
    wie: 'Auf Gehwegen und Pfaden. »Gehen« halten: selbst weitergehen.',
    punkte: [WEG.land, WEG.feld, WEG.zeichen, WEG.gebet, WEG.ruhe, WEG.pfad],
  },
  bahn: { name: 'Bahn', he: 'רַכֶּבֶת', wie: 'Von Bahnhof zu Bahnhof, zwölf Hauptstädte und Jerusalem.', punkte: [] },
};

const platz = (id, name, he, unterzeile, punkte) => ({ id: 'ort-' + id, knoten: id, name, he, unterzeile, punkte });
const ende = (id, name, he, unterzeile, punkte) => ({
  id: 'pfad-' + id,
  knoten: 'ziel-' + id,
  name,
  he,
  unterzeile,
  punkte: [...punkte, WEG.pfad],
});
// prettier-ignore
const ORTSKARTEN = [
  platz('levanon', 'Hang des Levanon', 'הַלְּבָנוֹן', 'Oberhalb der Hochebene, im Anteil Naftali', [
    ['schrift', '»Der Gerechte blüht wie die Palme, wie eine Zeder im Levanon wächst er empor.«', 'Tehillim 92:13'],
    ['schrift', 'Von hier kamen die Zedern für das Haus, das Schelomo baute.', 'I Melachim 5:20'],
  ]),
  ende('levanon', 'Am Hang des Levanon', 'בְּהַר הַלְּבָנוֹן', 'Ende des Pfades, Blick über die Hochebene', [
    ['schrift', 'Schelomo schickte jeden Monat zehntausend Mann in den Levanon: einen Monat dort, zwei Monate zu Hause.', 'I Melachim 5:28'],
  ]),
  platz('dan', 'Quellen des Jordan bei Dan', 'דָּן', 'Im Norden, im Anteil Menasche', [
    ['weise', 'Der Jordan kommt aus der Höhle von Pamias. Er heißt Jarden, weil er von Dan herabkommt.', 'Bechorot 55a'],
    ['schrift', 'Die Kinder Dan eroberten Leschem und nannten es Dan, nach ihrem Vater.', 'Jehoschua 19:47'],
    ['annahme', 'Der künftige Anteil von Dan liegt weiter im Norden. Hier ist der alte Ort gemeint.'],
  ]),
  ende('dan', 'Am Fuß des Hermon', 'הַר חֶרְמוֹן', 'Ende des Pfades', [
    ['schrift', '»Wie der Tau des Hermon, der auf die Berge Zions herabfällt.«', 'Tehillim 133:3'],
  ]),
  platz('kinneret', 'Am See Kinneret', 'יָם כִּנֶּרֶת', 'Am Westufer, unter dem Meeresspiegel', [
    ['tora', '»Meer und Süden nimm in Besitz.« Gemeint ist das Meer Kinneret im Anteil Naftali.', 'Dewarim 33:23; Raschi zu Dewarim 33:23'],
    ['weise', 'Im See dürfen alle mit der Angel fischen. Auch das gehört zu den zehn Vereinbarungen Jehoschuas.', 'Bawa Kamma 81a–b'],
  ]),
  ende('arbel', 'Auf dem Arbel', 'אַרְבֵּל', 'Über dem Tal und dem See', [
    ['weise', 'Rabbi Chija und Rabbi Schimon ben Chalafta gingen vor Tag durch das Tal Arbel und sahen die Morgenröte aufgehen. »So kommt die Erlösung Israels: erst wenig und wenig, dann immer heller.«', 'Jeruschalmi Berachot 1:1'],
  ]),
  platz('tawor', 'Am Fuß des Tawor', 'הַר תָּבוֹר', 'In der Ebene', [
    ['schrift', 'Die Prophetin Dewora rief Barak: »Geh, zieh auf den Berg Tawor, und nimm zehntausend Mann mit dir.«', 'Schoftim 4:6'],
  ]),
  ende('tawor', 'Oben auf dem Tawor', 'רֹאשׁ תָּבוֹר', 'Rundblick über die Ebene', [
    ['schrift', 'Von hier stieg Barak hinab, zehntausend Mann hinter ihm.', 'Schoftim 4:14'],
  ]),
  platz('karmel', 'Oben auf dem Karmel', 'הַר הַכַּרְמֶל', 'Zwischen Ebene und Meer', [
    ['schrift', 'Hier versammelte Elijahu ganz Israel.', 'I Melachim 18:19–20'],
  ]),
  ende('karmel', 'Auf dem Rücken des Karmel', 'רֹאשׁ הַכַּרְמֶל', 'Ende des Pfades', [
    ['schrift', 'Elijahu beugte sich zur Erde. Siebenmal schickte er seinen Diener, nach dem Meer zu sehen. Dann stieg eine kleine Wolke auf, und der Regen kam.', 'I Melachim 18:42–45'],
  ]),
  platz('meer', 'Küste südlich des Karmel', 'שְׂפַת הַיָּם', 'Am Mittelmeer', [
    ['vers', '»Die Westseite: das große Meer.« Bis hierher reicht das Land.', 'Jecheskel 47:20'],
  ]),
  ende('gilboa', 'Am Gilboa', 'הַר הַגִּלְבֹּעַ', 'Am Hang über dem Tal', [
    ['schrift', 'David klagte um Schaul und Jonatan: »Berge von Gilboa, kein Tau und kein Regen komme auf euch.«', 'II Schmuel 1:21'],
    ['schrift', 'In dieser Gegend führte Gideon sein Heer ans Wasser. Nur mit den dreihundert, die aus der Hand leckten, zog er weiter.', 'Schoftim 7:1–7'],
  ]),
  platz('schechem', 'Schechem, zwischen den Bergen', 'שְׁכֶם', 'Zwischen Garisim und Ewal', [
    ['tora', 'Sechs Stämme standen auf dem Garisim und sechs auf dem Ewal, als Segen und Fluch gesprochen wurden.', 'Dewarim 27:12–13'],
    ['weise', 'Die Kohanim und Leviim standen unten in der Mitte. Ganz Israel antwortete »Amen«.', 'Sota 7:5'],
    ['schrift', 'In Schechem begrub man die Gebeine Josefs.', 'Jehoschua 24:32'],
  ]),
  ende('ewal', 'Auf dem Ewal', 'הַר עֵיבָל', 'Der höhere der beiden Berge', [
    ['schrift', 'Hier baute Jehoschua einen Altar aus ganzen Steinen und schrieb die Tora darauf.', 'Jehoschua 8:30–32'],
  ]),
  platz('schilo', 'Schilo', 'שִׁלֹה', 'Im Bergland, im Anteil Jehuda', [
    ['schrift', 'Hier versammelte sich ganz Israel und stellte das Zelt der Begegnung auf.', 'Jehoschua 18:1'],
    ['weise', 'Das Mischkan stand 369 Jahre in Schilo.', 'Sewachim 118b'],
  ]),
  ende('schilo', 'Im Hügelland von Schilo', 'כַּרְמֵי שִׁלֹה', 'Zwischen Weinbergen und Hügeln', [
    ['schrift', 'Beim Fest von Schilo kamen die Mädchen heraus und tanzten in den Weinbergen.', 'Schoftim 21:19–21'],
  ]),
  ende('machtesch', 'Am Rand des Kraters', 'הַנֶּגֶב', 'Blick in das Kratertal im Negev', [
    ['tora', 'Awram zog immer weiter, dem Negev zu.', 'Bereschit 12:9'],
  ]),
  ende('akrabim', 'Am Aufstieg der Skorpione', 'מַעֲלֵה עַקְרַבִּים', 'Über der Arawa', [
    ['tora', 'Hier läuft die Südgrenze des Landes: südlich am Aufstieg der Skorpione vorbei nach Zin.', 'Bamidbar 34:4'],
    ['annahme', 'Wo der Aufstieg genau lag, ist umstritten. Dieser Hang ist ein Beispiel.'],
  ]),
  ende('kadesch', 'In der Wüste Kadesch', 'מִדְבַּר קָדֵשׁ', 'Ganz im Süden', [
    ['tora', 'Das Volk blieb in Kadesch. Dort starb Mirjam und wurde dort begraben.', 'Bamidbar 20:1'],
  ]),
];
export const WEGBLICKE = [
  {
    id: 'strassen',
    name: 'Straßen durch das Land',
    he: 'דֶּרֶךְ וּמְסִלָּה',
    unterzeile: 'Autobus, Auto, Fahrrad und zu Fuß, ab Jerusalem',
    punkte: [
      ['prophet', '»Dort wird eine Straße sein und ein Weg, der heilige Weg wird er genannt.«', 'Jeschajahu 35:8'],
      WEG.breit, WEG.schild, WEG.zeichen, WEG.adar, WEG.gebet, WEG.ruhe, WEG.verlauf,
    ], // prettier-ignore
  },
  ...ORTSKARTEN,
].map((b) => ({
  ...b,
  weg: true,
  gruppe: 'Straßen und Wanderwege',
  kurz: b.id === 'strassen' ? 'Im Land' : undefined,
}));
