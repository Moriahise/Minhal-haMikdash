// »In der Synagoge«: von Halt zu Halt durch den Saal, als Helfer des »Chasan HaKnesset«, des Dieners der Synagoge (Sota 7:7).
// Jeder Satz mit seiner Quelle; Maße und Ablauf in saal.js, gebaut in saalbau.js.
const GRUPPE = 'In der Synagoge';
const AZARA = 'https://moriahise.github.io/azara/';
const grad = (g) => (g * Math.PI) / 180;

// punkt = Name in saal.js; w = Grad rechts vom Aron; nur = Sätze, die vom Ort abhängen: lage → [[stufe, text, quelle]]
// prettier-ignore
const HALTE = [
  {
    id: 'saal-tor',
    name: 'Am Tor der Synagoge',
    kurz: 'Am Tor',
    he: 'פֶּתַח בֵּית הַכְּנֶסֶת',
    unterzeile: 'Zwei Türbreiten weit hinein',
    punkt: (lage) => (lage.tor === 'seite' ? 'ost' : 'hinten'),
    w: (lage) => (lage.tor === 'seite' ? -62 : 0),
    neigung: 0.1,
    tipp: 'Du hilfst heute dem Diener der Synagoge. Geh von Halt zu Halt oder frei durch den Saal.',
    punkte: [
      ['weise', 'Man geht erst zwei Türbreiten hinein und betet dann.', 'Berachot 8a; Schulchan Aruch Orach Chajim 90:20'],
      ['weise', 'Die Synagoge steht an der höchsten Stelle und überragt alle Häuser.', 'Rambam Tefilla 11:2; Tosefta Megilla 3:14'],
      ['weise', 'Man benutzt sie nicht als Abkürzung, auch nicht, wenn sie in Trümmern liegt.', 'Megilla 3:3'],
      ['weise', 'Die Synagogen und Lehrhäuser Babels werden einst im Land Israel stehen.', 'Megilla 29a'],
    ],
    nur: (lage) => lage.von === 'jerusalem'
      ? [
          ['weise', 'Das Tor liegt im Osten, wie am Zelt der Begegnung.', 'Rambam Tefilla 11:2; Bamidbar 3:38'],
          ['haus2', 'In Jerusalem gab es 394 Gerichte und ebenso viele Synagogen, Lehrhäuser und Schulen. Eine andere Überlieferung zählt 480 Synagogen.', 'Ketubot 105a; Jeruschalmi Megilla 3:1'],
        ]
      : [['weise', 'Das Tor liegt dem Aron gegenüber, damit man sich beim Eintreten zu ihm hin verneigt.', 'Schulchan Aruch Orach Chajim 150:5']],
  },
  {
    id: 'saal-mitte',
    name: 'Der Saal',
    he: 'בֵּית הַכְּנֶסֶת',
    unterzeile: 'Bima in der Mitte, Aron vorn, 71 Plätze',
    punkt: 'quer',
    w: 0,
    neigung: 0.06,
    punkte: [
      ['weise', 'Die Bima steht in der Mitte, damit alle den Vorleser hören.', 'Rambam Tefilla 11:3'],
      ['weise', 'Die Ältesten sitzen mit dem Rücken zum Aron und blicken zum Volk. Das Volk sitzt Reihe hinter Reihe und blickt zu ihnen und zum Aron.', 'Rambam Tefilla 11:4; Tosefta Megilla 3:14'],
      ['haus2', 'In der großen Synagoge von Alexandria standen 71 goldene Sessel, so viele wie im großen Sanhedrin, und in der Mitte eine Bima aus Holz.', 'Sukka 51b'],
      ['weise', 'Man betet in einem Haus mit Fenstern. Gut sind zwölf.', 'Berachot 34b; Schulchan Aruch Orach Chajim 90:4'],
      ['weise', 'Man hält den Saal sauber und zündet Lampen zu seiner Ehre an.', 'Rambam Tefilla 11:5'],
      ['annahme', 'Der Saal folgt dem Projekt Azara: 22 mal 28 Meter, 71 Sessel, Parochet und Bima. Höhe, Empore und Leuchter haben wir ergänzt. Wir zeigen in jeder Stadt denselben Saal, auch wo das Haus außen kleiner gezeichnet ist.', 'Projekt Azara', AZARA],
    ],
  },
  {
    id: 'saal-platz',
    name: 'Dein fester Platz',
    kurz: 'Dein Platz',
    he: 'מָקוֹם קָבוּעַ',
    unterzeile: 'Am Mittelgang, mit Blick zum Aron',
    punkt: 'platz',
    fest: true,
    w: -8,
    neigung: 0.07,
    punkte: [
      ['weise', 'Wer einen festen Platz für sein Gebet hat, dem hilft der G-tt Awrahams.', 'Berachot 6b; Schulchan Aruch Orach Chajim 90:19'],
      ['weise', '»Wenn ihr betet, wisst, vor wem ihr steht.« Daran erinnert die Schrift über dem Aron.', 'Berachot 28b'],
      ['haus2', 'Wenn die Wache an der Reihe war, ging ein Teil der Männer nach Jerusalem. Die anderen kamen in ihren Städten zusammen und lasen von der Schöpfung.', 'Taanit 4:2'],
    ],
    nur: (lage) => [lage.von === 'jerusalem'
      ? ['weise', 'Wer in Jerusalem betet, richtet sein Herz zum Haus.', 'Berachot 30a']
      : ['weise', 'Wer im Land Israel betet, richtet sein Herz nach Jerusalem.', 'Berachot 30a']],
  },
  {
    id: 'saal-aron',
    name: 'Vor dem Aron',
    he: 'אֲרוֹן הַקֹּדֶשׁ',
    unterzeile: 'Die Parochet öffnen, die Rolle nehmen',
    punkt: 'aron',
    w: -3,
    neigung: 0.2,
    punkte: [
      ['haus2', 'Der Diener der Synagoge nimmt die Rolle und reicht sie weiter. So war es auch auf dem Berg des Hauses, am Jom Kippur und wenn der König las.', 'Joma 7:1; Sota 7:7–8'],
      ['weise', 'Der Aron steht an der Seite, zu der man betet.', 'Rambam Tefilla 11:2–3'],
      ['weise', 'Steht man vor denen auf, die Tora lernen, dann erst recht vor der Tora selbst.', 'Kidduschin 33b'],
      ['weise', 'Man hält die Rolle rechts und nie mit bloßer Hand am Pergament.', 'Schulchan Aruch Orach Chajim 134:2; 147:1'],
      ['weise', 'Der Vorhang vor dem Aron hat dieselbe Würde wie der Mantel der Rolle.', 'Rambam Tefilla 11:15'],
    ],
    nur: (lage) => [['annahme', `Von hier sind es rund ${Math.round(lage.km)} Kilometer ${lage.zum}, in Richtung ${lage.seite}.${lage.von === 'jerusalem' ? ' Das Haus steht in unserem Modell nördlich der Stadt, in der Hebe des Landes.' : ' Gerechnet bis zum Berg in Jerusalem.'}`]],
  },
  {
    id: 'saal-bima',
    name: 'Auf der Bima',
    he: 'בִּימָה',
    unterzeile: 'Die Tora wird gelesen',
    punkt: 'bima',
    w: -3,
    neigung: -0.2,
    punkte: [
      ['weise', 'Am Schabbat liest man mit sieben, am Montag und Donnerstag mit drei, und jeder liest mindestens drei Verse.', 'Megilla 4:1–2; 4:4'],
      ['weise', 'Zuerst liest ein Kohen, dann ein Levi, dann ein Jisrael, um des Friedens willen.', 'Gittin 5:8'],
      ['weise', 'Man öffnet drei Spalten, hebt die Rolle und zeigt allen die Schrift, Männern und Frauen.', 'Soferim 14:14; Schulchan Aruch Orach Chajim 134:2'],
      ['weise', 'Wir zeigen die Schrift vor der Lesung, wie es hier steht. In aschkenasischen Gemeinden hebt man die Rolle nach der Lesung.', 'Schulchan Aruch Orach Chajim 134:2'],
      ['weise', 'Neben dem Vorleser steht immer noch jemand, denn die Tora wurde durch einen Mittler gegeben.', 'Schulchan Aruch Orach Chajim 141:4'],
      ['weise', 'Mosche setzte fest, am Schabbat, am Montag und am Donnerstag zu lesen, damit keine drei Tage ohne Tora vergehen.', 'Rambam Tefilla 12:1; Bawa Kamma 82a'],
      ['haus2', 'In Alexandria war der Saal so groß, dass der Diener ein Tuch schwenkte, und alle antworteten: Amen.', 'Sukka 51b'],
      ['annahme', 'Wir zeigen immer denselben Abschnitt: »Sie sollen mir ein Heiligtum machen«, Schemot 25:2–40. Die Aufteilung ist unsere eigene. Der erste Vers fehlt im Bild, weil er den Namen enthält, und die Segen sprechen wir nicht nach. Die Druckschrift ersetzt die Schrift eines Schreibers.'],
    ],
  },
  {
    id: 'saal-empore',
    name: 'Auf der Empore',
    he: 'עֶזְרַת נָשִׁים',
    unterzeile: 'Der Saal von oben',
    punkt: 'empore',
    fest: true,
    w: 0,
    neigung: -0.3,
    punkte: [
      ['haus2', 'Für das Wasserschöpfen baute man im Vorhof der Frauen ringsum Emporen: die Frauen oben, die Männer unten.', 'Sukka 51b; Middot 2:5'],
      ['weise', 'Auch die Frauen sollen die Schrift sehen, wenn man die Rolle hebt.', 'Schulchan Aruch Orach Chajim 134:2'],
      ['annahme', 'Die Empore auf drei Seiten und ihre Treppe. Azara hat keine.'],
    ],
  },
  {
    id: 'saal-tisch',
    name: 'Am Tisch zum Lernen',
    kurz: 'Lerntisch',
    he: 'בֵּית הַמִּדְרָשׁ',
    unterzeile: 'Nach dem Gebet bleibt man und lernt',
    punkt: 'ecke',
    w: -107,
    neigung: -0.22,
    punkte: [
      ['weise', 'Wer aus der Synagoge gleich ins Lehrhaus geht und lernt, »geht von Kraft zu Kraft«.', 'Berachot 64a; Tehillim 84:8'],
      ['weise', 'Ein Lehrhaus ist noch heiliger als eine Synagoge. Aus der Synagoge darf ein Lehrhaus werden, aber nicht umgekehrt.', 'Megilla 26b; Rambam Tefilla 11:14'],
      ['weise', 'Wer nur jemanden rufen will, liest oder lernt zuerst etwas.', 'Rambam Tefilla 11:9'],
      ['haus2', 'Am Fest des Wasserschöpfens ging Rabbi Jehoschua ben Chananja vom Morgenopfer zum Gebet, von dort zum Mussaf-Opfer und wieder zum Gebet und dann ins Lehrhaus.', 'Sukka 53a'],
      ['annahme', 'Tisch und Bücher stehen hinten im Saal, wie in vielen Synagogen.'],
    ],
  },
];
export const SAALBLICKE = HALTE.map((h, i) => {
  const wert = (x, lage) => (typeof x === 'function' ? x(lage) : x);
  return {
    gruppe: GRUPPE,
    ...h,
    /** Wo man steht und wohin man sieht, je nach Ort der Synagoge */
    saal: (lage) => ({ punkt: wert(h.punkt, lage), w: grad(wert(h.w, lage)), neigung: h.neigung, fest: !!h.fest }),
    weiter: HALTE[i + 1] && { id: HALTE[i + 1].id, name: HALTE[i + 1].kurz ?? HALTE[i + 1].name },
    zurueck: HALTE[i - 1] && { id: HALTE[i - 1].id },
  };
});
