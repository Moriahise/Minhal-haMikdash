// »Dienst folgen« im dritten Tempel: zu jedem Dienst des Tages, von wo aus man ihn sieht und was dort eben geschieht. Die Sekunden
// zählen vom Beginn des Dienstes und folgen den Handlungen in mikdash/tageslauf.js, sukkot.js und festlauf.js. Die Plätze
// liegen auf dem Blatt des Hauses (x = Osten, y = Süden, der Altar in der Mitte) und sind im Bild geprüft: Weder Altar noch
// Säule, Tisch oder Mauer steht vor dem, was man sehen soll.
const { atan2, hypot } = Math;
/** Von (x, y) nach (zx, zy); hoch = wie hoch über dem Boden das liegt, was man sieht. Weil unten der Kasten steht, geht der Blick etwas tiefer */
const P = (x, y, zx, zy, hoch = 2.6) => ({
  x,
  y,
  w: atan2(zx - x, y - zy),
  neigung: atan2(hoch - 3.3, hypot(zx - x, zy - y)) - 0.1,
});

const SUEDTOR = P(-15, 41, 0, 53),
  LOS = P(-11, 42, -25, 37),
  KIJOR = P(-12.5, 22, -23.5, 12, 2.6),
  SAMMELN = P(-14, 44, -17, 22),
  RAMPE = P(15, 44, 0, 14, 9),
  RAMPE_HINAUF = P(-15, 47, 0, 28, 7),
  RING = P(-15.5, -30, -12, -38.5, 1.6),
  RING_ABEND = P(2, -33, 11.5, -38.5, 2),
  ECKE_NO = P(27, -27, 17, -16.5, 4),
  ECKE_SW = P(-30, 27, -17.5, 17.5, 3.5),
  NORDEN = P(4, -20, -3, -30, 2.4),
  VOR_DEM_ULAM = P(-24, -14, -41, 0, 5),
  GOLDALTAR = P(-84, 4.5, -95, -1, 2),
  MENORA = P(-89, 3.2, -101, 5.6, 3),
  SCHULCHAN = P(-89, -3.2, -101, -5.6, 3),
  DUCHAN = P(18, -12, 32, -25, 5),
  TIERE = P(0, -29, 0, -58),
  VOLK = P(46, -4, 24, 2, 7),
  WEIN = P(-30, 24, -16, 16, 9),
  KUECHE = P(124, -139, 141, -152, 2.5),
  /** In einer der dreißig Kammern oben auf der Galerie (nach Raschi) */
  KAMMERMAHL = { ...P(104.4, -156.4, 112, -158.8, 2), oben: true },
  OSTTOR = P(112, 10, 86, 0, 5),
  /** Man geht mit dem Isch Har HaBajit, drei Schritte hinter ihm */
  ISCH = { mit: 'isch' };

const HEICHAL = 'Im Heichal stehst du nur als Lernender.';
/** [Titelanfang, Quelle, [Sekunden, Platz, was geschieht, Quelle?]…, Ende in Sekunden] */
const FOLGE = [
  [
    /^Nachtwache/,
    'Middot 1:1–2',
    [
      0,
      ISCH,
      'An einundzwanzig Posten wachen Leviim, an dreien Kohanim. Der Isch Har HaBajit geht mit Fackeln von Wache zu Wache.',
    ],
  ],
  [/^Vor Tagesanbruch/, 'Tamid 1:1–2', [0, P(-60, -50.8, -86, -53), 'Wer die Asche heben will, steht früh auf und taucht unter, bevor der Aufseher kommt.'], [40, P(-38, -33, -50, -50), 'Mit Fackeln gehen sie in zwei Gruppen durch den Hof und prüfen, ob alles an seinem Platz ist.', 'Tamid 1:3'], [66, P(22, -22, 8, -36), '»Alles in Ordnung?« – »Alles in Ordnung.« So treffen sich die beiden Gruppen.', 'Tamid 1:3'], [190, LOS, 'Das erste Los: Sie strecken die Finger aus, der Aufseher zählt. Wen es trifft, der hebt die Asche.', 'Joma 2:1–2'], 540], // prettier-ignore
  [/^Kiddush Yadayim veRaglayim, Terumat|^Terumat HaDeshen$/, 'Tamid 1:4; 2:1', [0, SUEDTOR, 'Allein geht er durch den dunklen Hof. Kein Licht trägt er, nur das Feuer auf dem Altar leuchtet ihm.'], [18, KIJOR, 'Am Kijor heiligt er Hände und Füße.'], [44, SAMMELN, 'Mit der silbernen Schaufel geht er zur Rampe.'], [68, RAMPE, 'Oben räumt er die Kohlen zur Seite und nimmt von den inneren, ganz verzehrten.'], [126, P(24, 44, 12, 36, 1.5), 'Er schüttet die Asche östlich der Rampe auf den Boden.'], [150, KIJOR, 'Seine Brüder sahen ihn herabkommen: Sie laufen, heiligen Hände und Füße und steigen mit Schaufeln und Gabeln hinauf.'], [180, RAMPE, 'Sie häufen die Asche in der Mitte des Altars auf.', 'Tamid 2:1–2'], 660], // prettier-ignore
  [
    /^Sidur Ma'aracha/,
    'Tamid 2:3–5',
    [
      0,
      RAMPE,
      'Auf dem Altar schichten sie das große Feuer, und daneben das zweite, von dem die Kohlen für das Ketoret kommen.',
    ],
    480,
  ],
  [/^Payis 2/, 'Tamid 3:1; Joma 2:3', [0, SUEDTOR, 'Alle kommen zum zweiten Los.'], [14, LOS, 'Das zweite Los verteilt dreizehn Dienste: wer schächtet, wer das Blut wirft, wer Altar und Menora reinigt, wer die Glieder trägt.'], 210], // prettier-ignore
  [/^'Barkai'/, 'Tamid 3:2; Joma 3:1', [0, VOLK, 'Die Lose sind gefallen. Noch ist es dunkel, und alle warten auf das erste Licht.'], [42, P(-77, -48.5, -62, -50), '»Geht und seht, ob die Zeit zum Schächten gekommen ist.« Einer hat Ausschau gehalten und ruft: »Der ganze Osten leuchtet!« – »Bis nach Chewron?« – »Ja.«'], 600], // prettier-ignore
  [/^Bringen des Tamid/, 'Tamid 3:3–4', [0, P(-22, 31, -13, 41, 2.4), 'Aus der Kammer der Geräte bringen sie dreiundneunzig Geräte aus Silber und Gold auf den silbernen Tisch.'], [126, P(-22, 31, -13, 41, 2), 'Die Geräte liegen bereit. Auch das Lamm wurde beim Licht der Fackeln noch einmal geprüft und trank aus einem goldenen Becher.'], 260], // prettier-ignore
  [/^Dishun/, 'Tamid 3:6–9', [0, SUEDTOR, 'Zwei Kohanim mit goldenem Gerät gehen zum Heichal: einer für den goldenen Altar, einer für die Menora.'], [14, SAMMELN, 'Sie gehen am Kijor vorbei.'], [33, VOR_DEM_ULAM, 'Die Stufen hinauf zum großen Tor, das eben geöffnet wurde.'], [54, MENORA, `Er reinigt fünf Lampen; der andere nimmt die Asche vom goldenen Altar. ${HEICHAL}`], 760], // prettier-ignore
  [/^Shechitat HaTamid/, 'Tamid 4:1', [0, RING, 'Im Norden, am Ring im Nordwesten, wird das Lamm geschächtet, das Gesicht nach Westen. Ein anderer fängt das Blut auf.'], [41, ECKE_NO, 'Zwei Würfe, die vier sind: an die nordöstliche Ecke, nach Osten und nach Norden.'], [62, ECKE_SW, 'Und an die südwestliche Ecke, nach Westen und nach Süden. Den Rest gießt er auf den Jesod im Süden.'], [97, NORDEN, 'An den Haken ziehen sie das Fell ab; auf den Tischen werden die Glieder geteilt und gewaschen.', 'Tamid 4:2–3'], 890], // prettier-ignore
  [/^Hatavat 2/, 'Tamid 6:1; 4:2–3', [0, NORDEN, 'Die Glieder werden geteilt. Jeder der neun trägt seinen Teil zur Rampe; dort werden sie gesalzen.'], [50, MENORA, `Nun die zwei übrigen Lampen. Die westliche bleibt brennen: An ihr zündet man am Abend die anderen an. ${HEICHAL}`], [240, NORDEN, 'Neun Kohanim bringen die Glieder zur Rampe und gehen zum Schma.', 'Tamid 4:3; 5:1'], 600], // prettier-ignore
  [/^Kriat Shma/, 'Tamid 5:1', [0, P(-38, 42, -52, 51), 'Sie kommen zum Gebet zusammen.'], [11, LOS, '»Sprecht einen Segen!« Sie lesen die Zehn Worte, das Schma und die Segenssprüche. Am Schabbat kommt einer für die scheidende Wache dazu.'], 300], // prettier-ignore
  [/^Payis 3/, 'Tamid 5:2; Joma 2:4', [0, LOS, '»Neue zum Ketoret, kommt und lost!« Nur wer es noch nie dargebracht hat. Dann das vierte Los: wer die Glieder hinaufträgt.'], 160], // prettier-ignore
  [/^Haktarat Ketoret/, 'Tamid 5:4–6:3', [0, SUEDTOR, 'Einer trägt das Ketoret in einer goldenen Schale, einer die Kohlen vom Altar.'], [18, SAMMELN, 'Sie gehen an der Rampe vorbei zum Haus. Im Hof klingt die Magrefa: Alle hören sie.'], [46, VOR_DEM_ULAM, 'Sie steigen die Stufen hinauf.'], [64, GOLDALTAR, `Auf dem goldenen Altar werden die Kohlen verteilt, dann steigt der Rauch auf. ${HEICHAL}`], [100, VOR_DEM_ULAM, 'Wer räuchert, ist allein; alle anderen haben den Platz zwischen Ulam und Altar verlassen.', 'Kelim 1:9; Joma 44a'], [124, VOLK, 'Draußen beten alle.'], [640, VOR_DEM_ULAM, 'Sie gehen hinein, verbeugen sich und kommen wieder heraus.', 'Tamid 6:3; 7:1'], 719], // prettier-ignore
  [/^Birkat Kohanim/, 'Tamid 7:2', [0, P(-17.5, -21, -41, -1, 7), 'Auf den Stufen des Ulam heben sie die Hände über den Kopf und segnen das Volk mit einem einzigen Segen. Der Name wird hier nicht gesprochen.'], 120], // prettier-ignore
  [/^Ha'ala'at/, 'Tamid 7:3', [0, SUEDTOR, 'Neun Kohanim und die mit Mehl, Chawitin und Wein kommen zur Rampe.'], [18, RAMPE_HINAUF, 'Glied um Glied wird die Rampe hinaufgereicht und ins Feuer gelegt; danach Mehl, Chawitin und Wein.'], [90, RAMPE, 'Das Feuer verzehrt das Tamid. »Ein beständiges Opfer.«', 'Bamidbar 28:3–8'], 320], // prettier-ignore
  [/Shir shel Yom/, 'Tamid 7:3–4', [0, DUCHAN, 'Zwei Kohanim stoßen in die Trompeten, das Becken klingt, der Wein wird ausgegossen, und die Leviim singen das Lied des Tages.'], 430], // prettier-ignore
  [/^Musafim/, 'Bamidbar 28–29; Joma 7:3', [0, VOLK, 'Nach dem Tamid kommt das Zusatzopfer des Tages.'], [62, RING, 'Die Tiere stehen an den Ringen.'], [125, NORDEN, 'Sie werden geteilt und gewaschen wie das Tamid.'], [405, RAMPE_HINAUF, 'Glied um Glied geht es die Rampe hinauf.'], [1000, RAMPE, 'Dann Mehl und Wein.'], [1610, DUCHAN, 'Und die Leviim singen dazu.', 'Rosch HaSchana 31a'], 1900], // prettier-ignore
  [/^Korbanot Yachid · Olat/, 'Chagiga 1:1–6', [0, TIERE, 'Durch das Nordtor kommen die Pilger mit ihren Tieren, mit dem Opfer des Erscheinens und der Festfreude.'], [28, P(-19, -34, -7.5, -40, 2), 'Der Eigentümer stützt beide Hände auf, dann wird geschächtet.'], [104, NORDEN, 'An Haken und Tischen wird geteilt.'], [420, RAMPE, 'Was dem Altar gehört, geht hinauf.'], [900, KUECHE, 'In den vier Ecken des äußeren Hofes brennen die Herde. Die Diener des Hauses kochen, was dem Volk von seinen Schelamim gehört.', 'Jecheskel 46:21–24'], [975, KAMMERMAHL, 'In den Kammern am Hof sitzen die Familien beim Mahl. Zwei Tage und die Nacht dazwischen darf man von den Schelamim essen.', 'Jecheskel 40:17; Radak zu Jecheskel 46:24; Sewachim 5:7'], 1050], // prettier-ignore
  [/^Korbanot Yachid/, 'Wajikra 1–7; Sewachim 5', [0, TIERE, 'Nach dem Tamid des Morgens bringen Einzelne ihre Opfer. Sie kommen durch das innere Nordtor.', 'Jecheskel 40:39–43; Pessachim 58b'], [28, P(-19, -34, -7.5, -40, 2), 'Er stützt beide Hände auf und spricht sein Bekenntnis; dann wird geschächtet.', 'Menachot 9:8; Joma 36a'], [104, NORDEN, 'An den Haken und auf den Tischen wird geteilt.'], [420, RAMPE, 'Was dem Altar gehört, geht hinauf.'], [700, VOLK, 'Israel steht im Hof, und die Männer des Maamad stehen für das ganze Volk.', 'Ta’anit 4:2'], [1200, KUECHE, 'In den vier Ecken des äußeren Hofes brennen die Herde. Die Diener des Hauses kochen, was dem Volk von seinen Schelamim gehört.', 'Jecheskel 46:21–24'], [1275, KAMMERMAHL, 'In den Kammern am Hof sitzen die Familien beim Mahl. Zwei Tage und die Nacht dazwischen darf man von den Schelamim essen.', 'Jecheskel 40:17; Radak zu Jecheskel 46:24; Sewachim 5:7'], 1350], // prettier-ignore
  [/^Lishkot|^Kurban Etzim/, 'Middot 2:5; Ta’anit 4:5', [0, VOLK, 'Zwischen den Opfern wird in Kammern und Werkstätten gearbeitet, für das Holz, das Brot, das Räucherwerk und die Kleider.'], [66, P(123, -31, 135, -41.5), 'Kohanim lesen das Holz aus: Was wurmstichig ist, kommt nicht auf den Altar.', 'Middot 2:5'], 900], // prettier-ignore
  [/^Lechem HaPanim/, 'Menachot 11:7', [0, SUEDTOR, 'Acht Kohanim: zwei mit den neuen Broten, zwei mit dem Weihrauch, und vier gehen voran, um das Alte abzunehmen.'], [30, VOR_DEM_ULAM, 'Sie tragen das Brot ins Haus.'], [56, SCHULCHAN, `Die einen ziehen weg, die anderen legen hin, Hand neben Hand, damit der Tisch nie leer ist. ${HEICHAL}`], [112, SAMMELN, 'Das Brot der vergangenen Woche wird hinausgetragen und geteilt. Der Weihrauch kommt auf den Altar.'], 300], // prettier-ignore
  [/^Mishmar/, 'Sukka 5:8; 56b', [0, VOLK, 'Am Schabbat wechseln die Wachen.'], [22, P(-22, -22, -40, -40), 'Die kommende zieht ein und heiligt sich zum Dienst.'], [62, P(-22, 32, -40, 45), 'Das Brot wird geteilt: Die scheidende Wache erhält ihren Teil im Süden. Zum Abschied sagt sie: »Der seinen Namen in diesem Haus wohnen lässt, lasse unter euch Liebe, Bruderschaft, Frieden und Freundschaft wohnen.«', 'Berachot 12a'], [112, P(-12, -20, 4, -25.5), 'Die kommende teilt im Norden. Von jetzt an dient sie bis zum nächsten Schabbat.'], 200], // prettier-ignore
  [/^Tamid · Nachmittag/, 'Pessachim 5:1; Tamid 4:1; 31b', [0, RING_ABEND, 'Das zweite Lamm des Tages. Nachmittags schächtet man am Ring im Nordosten, der Sonne gegenüber.'], [28, ECKE_NO, 'Zwei Würfe, die vier sind: an die nordöstliche Ecke …'], [47, ECKE_SW, '… und an die südwestliche. Der Rest auf den Jesod.'], [82, NORDEN, 'An Haken und Tischen wird geteilt.'], [520, LOS, 'Auch am Nachmittag entscheidet ein Los, wer das Ketoret darbringt.', 'Joma 26a'], [630, NORDEN, 'Die Glieder sind bereit.'], 1200], // prettier-ignore
  [/^Darbringung/, 'Tamid 4:3; Pessachim 5:1', [0, SUEDTOR, 'Die Kohanim kommen zur Rampe.'], [18, RAMPE_HINAUF, 'Die Glieder des Abendopfers gehen die Rampe hinauf, mit Mehl, Chawitin und Wein.'], [90, RAMPE, 'Sie bleiben die ganze Nacht im Feuer.', 'Berachot 1:1'], 290], // prettier-ignore
  [/^Ketoret & Menora/, 'Schemot 30:7–8; Joma 3:5', [0, SUEDTOR, 'Die zweite Hälfte des täglichen Ketoret.'], [18, RAMPE, 'Kohlen vom Altar.'], [42, SAMMELN, 'Sie gehen zum Haus.'], [70, VOR_DEM_ULAM, 'Die Stufen hinauf.'], [90, GOLDALTAR, `Der Rauch steigt auf. ${HEICHAL}`], [125, VOLK, 'Draußen betet das Volk.'], [372, MENORA, `Alle sieben Lampen werden angezündet, von der westlichen aus. Sie brennen vom Abend bis zum Morgen. ${HEICHAL}`, 'Schemot 27:21; Tamid 6:1'], [500, DUCHAN, 'Zum Wein singen die Leviim.'], 760], // prettier-ignore
  [
    /^Erev Shabbat · Ruf/,
    'Sukka 5:5; Schabbat 35b',
    [
      0,
      P(20, -16, 31.6, -27, 5),
      'Drei Töne, damit das Volk von der Arbeit ablässt. Wo man im künftigen Haus dazu steht, ist nicht überliefert; hier steht man auf dem Duchan.',
    ],
    120,
  ],
  [
    /^Erev Shabbat · Shabbat/,
    'Sukka 5:5; Schabbat 35b',
    [0, P(20, -16, 31.6, -27, 5), 'Drei Töne, um zwischen Heiligem und Alltag zu trennen. Der Schabbat beginnt.'],
    120,
  ],
  [
    /^Tore & Nachtwachen/,
    'Middot 1:1–2; Tamid 1:1',
    [0, P(0, 30, -32, 46), 'Die Tore werden geschlossen.'],
    [60, ISCH, 'Die Leviim beziehen ihre einundzwanzig Posten; der Isch Har HaBajit beginnt seine Runde.'],
  ],
  // ---------- Sukkot ----------
  [/^Nisuch HaMayim/, 'Sukka 4:9–10', [0, P(-14, 40, 0, 54), 'Am Schiloach füllen sie einen goldenen Krug mit drei Log Wasser und ziehen mit Gesang herauf. Am Südtor wird geblasen.'], [770, WEIN, 'Er steigt zur Ecke im Südwesten hinauf. Zwei silberne Schalen stehen dort: Wasser in die westliche, Wein in die östliche. »Heb deine Hand!« ruft das Volk.'], 834], // prettier-ignore
  [/^Millui HeChavit/, 'Sukka 4:10', [0, P(-14, 40, 0, 54), 'Am Schabbat trägt man kein Wasser. Darum wird vor Schabbat ein goldenes Fass gefüllt und in die Kammer gestellt.'], 900], // prettier-ignore
  [/^Arava/, 'Sukka 4:5–6', [0, P(-14, 40, 0, 52), 'Hohe Zweige der Bachweide, aus Moza geholt.'], [30, P(-30, 20, -17, 8, 6), 'Sie stellen sie an den Altar, die Spitzen neigen sich darüber. Dann umkreisen sie ihn: »Ana ה׳, hoschia na!«'], [92, P(28, -8, 17, 4, 5), 'Am siebten Tag siebenmal. Zum Abschied: »Schönheit dir, Altar!«'], 260], // prettier-ignore
  [/^Simchat/, 'Sukka 5:1–4', [0, P(146, 22, 112, 0, 8), '»Wer die Freude des Wasserschöpfens nicht gesehen hat, hat nie im Leben Freude gesehen.« Fromme tanzen mit Fackeln, und die Leviim spielen auf den Stufen.'], [60, P(118, -14, 128, 6, 5), 'Sie werfen brennende Fackeln hoch und fangen sie wieder.', 'Sukka 53a'], [150, P(102, 12, 85, 4, 5), 'Leviim ohne Zahl, mit Harfen, Leiern, Becken und Trompeten.']], // prettier-ignore
  // ---------- Rosch HaSchana und Jom Kippur ----------
  [/^Tekiat Schofar/, 'Rosch HaSchana 3:3; 27a', [0, OSTTOR, 'Das Schofar in der Mitte, zwei Trompeten zu beiden Seiten. Das Schofar tönt lang, die Trompeten kurz: Die Pflicht des Tages ist das Schofar.'], 300], // prettier-ignore
  [/^Nacht: Wachbleiben/, 'Joma 1:4–7', [0, P(-28, 34, -36, 44), 'Der Hohepriester schläft in dieser Nacht nicht. Die Ältesten lesen mit ihm, und junge Kohanim schnippen mit den Fingern, wenn er einnicken will.'], 600], // prettier-ignore
  [/^Tevila 1/, 'Joma 3:4–5', [0, SUEDTOR, 'Erste Tewila des Tages, in seiner Mikwe am Südtor. Ein Tuch aus Byssus hängt zwischen ihm und dem Volk. Dann zieht er die goldenen Kleider an und heiligt Hände und Füße.'], [64, RING, 'Er schächtet das Tamid selbst.'], [112, ECKE_NO, 'Das Blut an die nordöstliche Ecke …'], [143, ECKE_SW, '… und an die südwestliche.'], [180, RAMPE, 'Dann Ketoret, Menora und die Glieder: Heute dient er allein.'], 520], // prettier-ignore
  [/^Musaf des Tages/, 'Bamidbar 29:7–11', [0, RING, 'Der Stier und die sieben Lämmer des Mussaf.'], [38, ECKE_NO, 'Das Blut an die nordöstliche Ecke …'], [70, ECKE_SW, '… und an die südwestliche.'], [98, NORDEN, 'Geteilt wird an Haken und Tischen.'], [890, RAMPE, 'Dann geht es auf den Altar.'], 1200], // prettier-ignore
  [/^Tevila 2/, 'Joma 3:6–8', [0, SUEDTOR, 'Zweite Tewila. Nun trägt er die weißen Kleider aus Leinen, vier an der Zahl.'], [84, P(-37, -5, -24, -15), 'Zwischen Ulam und Altar stützt er die Hände auf seinen Stier und bekennt für sich und sein Haus.'], 260], // prettier-ignore
  [/^Goral/, 'Joma 3:9; 4:1', [0, P(13, -20, 23, -30, 3), 'Im Norden des Altars stehen zwei Böcke, gleich an Aussehen, Größe und Wert. Er greift in die Urne und hebt beide Lose zugleich heraus. Alle fallen nieder.'], 200], // prettier-ignore
  [/^Vidui 2/, 'Joma 4:2–3', [0, P(-37, -5, -24, -15), 'Das zweite Bekenntnis über den Stier, für die Söhne Aharons. Dann schächtet er ihn.'], [82, P(-26, 2, -37, 9), 'Auf den Stufen wird das Blut gerührt, damit es nicht gerinnt.'], 400], // prettier-ignore
  [/^Ketoret lifnai/, 'Joma 5:1; Wajikra 16:12–17', [0, RAMPE, 'Er nimmt Kohlen vom Altar in die goldene Pfanne.'], [80, P(-22, 2, -37, 9), 'Mit beiden Händen voll Ketoret geht er hinein. Kein Mensch ist im Haus, bis er herauskommt.'], [134, VOR_DEM_ULAM, 'Im Heichal spricht er ein kurzes Gebet, um das Volk nicht zu ängstigen. Was hinter dem Vorhang geschieht, zeigt diese Ansicht nicht.'], 600], // prettier-ignore
  [/^Haza'at Dam/, 'Joma 5:3', [0, P(-22, 2, -37, 9), 'Er nimmt das Blut dem ab, der es gerührt hat, und geht hinein. »Eins, eins und eins, eins und zwei …«: So zählt er.'], [14, VOR_DEM_ULAM, 'Kein Mensch ist im Haus.', 'Wajikra 16:17'], 400], // prettier-ignore
  [/^Shechitat Se'ir/, 'Joma 5:4', [0, P(13, -20, 23, -30, 3), 'Der Bock, auf den das Los »für ה׳« fiel, wird geschächtet.'], [42, VOR_DEM_ULAM, 'Mit seinem Blut geht er hinein, wie mit dem des Stiers.'], 400], // prettier-ignore
  [/^Haza'ot auf/, 'Joma 5:4–6', [0, VOR_DEM_ULAM, 'Er sprengt zum Vorhang hin, mischt das Blut beider und reinigt den goldenen Altar. Der Rest kommt auf den Jesod im Westen.'], 500], // prettier-ignore
  [/^Vidui 3/, 'Joma 6:2–8', [0, P(8, -20, 25, -24, 3), 'Das dritte Bekenntnis, für ganz Israel, über den Bock, der in die Wüste geht. Kohanim und Volk fallen nieder.'], [110, P(-37, -5, -24, -15), 'Was von Stier und Bock auf den Altar kommt, wird herausgenommen.'], 700], // prettier-ignore
  [/^Kriat HaTorah/, 'Joma 7:1; Sota 7:7', [0, P(112, 7, 101, 0, 4), 'Der Hohepriester liest aus der Tora »nach dem Tod« und »doch am zehnten«; den dritten Abschnitt sagt er auswendig. Dann acht Segenssprüche.'], 900], // prettier-ignore
  [/^Tevila 3/, 'Joma 7:3–4', [0, SUEDTOR, 'Dritte Tewila, wieder in den goldenen Kleidern.'], [84, RING, 'Sein Widder, der Widder des Volkes und der Bock des Mussaf.'], [286, NORDEN, 'Geteilt wird an Haken und Tischen.'], [620, RAMPE, 'Dann auf den Altar.'], [742, RING_ABEND, 'Das Tamid des Nachmittags.'], [792, ECKE_NO, 'Das Blut an die nordöstliche Ecke …'], [823, ECKE_SW, '… und an die südwestliche.'], [850, NORDEN, 'Und wieder wird geteilt.'], [986, RAMPE, 'Es geht hinauf.'], [1080, DUCHAN, 'Die Leviim singen.'], 1500], // prettier-ignore
  [/^Tevila 4/, 'Joma 7:4', [0, SUEDTOR, 'Vierte Tewila, zum letzten Mal Weiß: Er holt Löffel und Pfanne heraus.'], [84, VOR_DEM_ULAM, 'Nur dafür geht er noch einmal hinein.'], 300], // prettier-ignore
  [/^Tevila 5/, 'Joma 7:4', [0, SUEDTOR, 'Fünfte Tewila, in Gold: Ketoret und Menora des Abends.'], [100, VOR_DEM_ULAM, 'Er räuchert und zündet die Lampen an.'], [396, OSTTOR, 'Sie geleiten ihn nach Hause, und er macht ein Fest für seine Freunde, weil er in Frieden herauskam.'], 700], // prettier-ignore
  // ---------- Pessach, Omer, Schawuot, Bikkurim ----------
  [/^Korban Pesach Sheni/, 'Bamidbar 9:10–12; Pessachim 9:3', [0, P(20, -25, 0, -38), 'Wer am vierzehnten Nisan unrein oder fern war, bringt heute sein Pessach.'], 900], // prettier-ignore
  [/^Korban Pesach/, 'Pessachim 5:5–7', [0, P(24, -24, 2, -36), 'In drei Gruppen kommt Israel. Reihe um Reihe stehen Kohanim und reichen die Schalen weiter, eine Reihe aus Silber, eine aus Gold, bis zum Altar. Die Leviim singen das Hallel.'], 1400], // prettier-ignore
  [/^Ketzirat HaOmer/, 'Menachot 10:3', [0, P(-10, 40, 0, 52), 'Auf dem Feld wird jetzt die Gerste geschnitten. Unter »Ort« kannst du selbst dabei sein: Omer, der Schnitt. Dann bringen sie die Körbe in den Hof.']], // prettier-ignore
  [/^Omer · Zubereitung/, 'Menachot 10:4', [0, P(22, 46, 13, 40, 2), 'Die Gerste wird geröstet, auf dem Boden ausgebreitet, gemahlen und durch dreizehn Siebe gesiebt.'], 300], // prettier-ignore
  [/^Minchat HaOmer/, 'Menachot 5:6; 10:4', [0, P(18, -10, 27, -15, 3), 'Ein Zehntel Efa mit Öl und Weihrauch, hin und her und auf und ab geschwungen.'], [92, ECKE_SW, 'An der Ecke im Südwesten wird es an den Altar gebracht.'], [118, P(-26, 28, -14, 24), 'Die Handvoll kommt ins Feuer.'], 180], // prettier-ignore
  [/^Keves HaOmer/, 'Wajikra 23:12–13', [0, RING, 'Das Lamm, das zum Omer gehört.'], [78, ECKE_NO, 'Das Blut an die Ecken.'], [108, NORDEN, 'Geteilt an den Tischen.'], [240, RAMPE, 'Und auf den Altar, mit doppeltem Mehlopfer.', 'Menachot 89b'], 600], // prettier-ignore
  [
    /^Backen der/,
    'Menachot 11:1–2',
    [0, VOLK, 'In der Küche der Kohanim werden die zwei Brote gebacken. Unter »Ort« bäckst du sie selbst.'],
    300,
  ],
  [/^Korbanot der Shtei/, 'Wajikra 23:18–19', [0, VOLK, 'Sieben Lämmer, ein Stier und zwei Widder gehören zu den zwei Broten.'], [80, RING, 'Sie stehen an den Ringen.'], [140, NORDEN, 'Geteilt an Haken und Tischen.'], [470, RAMPE, 'Und hinauf.'], 1060], // prettier-ignore
  [/^Shtei HaLechem/, 'Menachot 5:6; 11:4', [0, P(18, -10, 28, -20, 3), 'Zwei Brote aus neuem Weizen, mit Sauerteig. Sie werden mit den lebenden Lämmern geschwungen.'], [110, P(-2, -33, 7, -38.5, 2), 'Die beiden Lämmer werden geschächtet.'], [205, NORDEN, 'Brust und Schenkel werden gelöst …'], [290, P(18, -10, 28, -20, 3), '… und noch einmal mit den Broten geschwungen.'], 360], // prettier-ignore
  [/^Bikkurim/, 'Bikkurim 3:2–8', [0, P(112, 12, 140, 0), 'Flöte und Gesang: Der Zug mit den Erstlingen kommt auf den Berg. Sogar König Agrippa nahm den Korb auf die Schulter.'], [290, P(24, 4, 38, 10), 'Im Hof singen die Leviim. Den Korb auf der Schulter liest jeder: »Ein umherirrender Aramäer …«', 'Devarim 26:5–10'], [560, P(-26, 28, -14, 18), 'Der Korb steht neben dem Altar; man verbeugt sich und geht.'], 760], // prettier-ignore
  // ---------- Was nur an einzelnen Tagen ist ----------
  [
    /^Mizbe'ach · Kalk/,
    'Middot 3:4',
    [
      0,
      P(26, 10, 16, 2, 4),
      'Zweimal im Jahr, zu Pessach und zu Sukkot, wird der Altar weiß getüncht. Eisen berührt ihn nicht, auch nicht dabei.',
    ],
    600,
  ],
  [/^Terumat HaLishka/, 'Schekalim 3:1–4', [0, SUEDTOR, 'Dreimal im Jahr hebt einer mit drei Körben von den halben Schekeln. Davon kauft man die Opfer für ganz Israel.'], [20, P(-28, 30, -44, 46), 'Er geht barfuß und ohne Saum hinein, damit niemand sagen kann, er habe sich bereichert.'], 400], // prettier-ignore
  [/^Shekalim/, 'Schekalim 1:1–3', [0, P(118, 14, 134, -6), 'Jeder gibt einen halben Schekel, der Reiche nicht mehr und der Arme nicht weniger.', 'Schemot 30:13–15'], 700], // prettier-ignore
  [
    /^Kelim · Tevila/,
    'Chagiga 3:8',
    [0, P(-28, 30, -44, 46), 'Nach dem Fest werden alle Geräte des Hofes untergetaucht.'],
    300,
  ],
];
const glatt = (e) => (e?.title ?? '').replace(/[’‘`]/g, "'");
export const ALLE_FOLGEN = FOLGE.map(([muster, quelle, ...rest]) => {
  const ende = typeof rest.at(-1) === 'number' ? rest.pop() : Infinity;
  return {
    muster,
    ende,
    phasen: rest.map(([ab, platz, text, stelle]) => ({ ab, platz, text, quelle: stelle ?? quelle })),
  };
});
/** Die Phasen eines Dienstes der Tagesliste: { ende, phasen: [{ ab, platz, text, quelle }] }, oder null */
export const folgeVon = (e) => ALLE_FOLGEN.find(({ muster }) => muster.test(glatt(e))) ?? null;
/** Was sek Sekunden nach Beginn an der Reihe ist */
export function phaseVon(e, sek) {
  const f = folgeVon(e);
  return (
    f && {
      ...f.phasen.findLast((p) => p.ab <= sek),
      nr: f.phasen.findLastIndex((p) => p.ab <= sek),
      vorbei: sek > f.ende,
    }
  );
}
