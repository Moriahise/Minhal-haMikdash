// Genaue Belegstellen für die Erklärungen (src/oberflaechen/erklaerung.js).
// Hier steht nur, was dem Bestand fehlt: wo dort eine pauschale Angabe (»Tamid 1–7«) oder gar keine Quelle steht.
// Jede Stelle wurde auf Sefaria im hebräischen Text nachgelesen; der Vermerk sagt, was dort steht.
// Findet sich keine Quelle, steht es unter »annahme«.
//
// Eintrag: { text?, stellen?: [[Stelle, Vermerk], …], meinung?: [Satz, …], annahme?: [Satz, …] }
//   text     nur, wo der Bestand keinen erklärenden Text hat; der erste Satz ist die Kurzfassung
//   stellen  ersetzt in der Anzeige die pauschale Angabe; genaue Angaben des Bestands bleiben daneben stehen
// Zählung der Bibelverse nach der hebräischen Ausgabe bei Sefaria.

/** Dienste nach dem Anfang ihres Titels; der längste passende Anfang gilt */
const dienst = {
  'Vor Tagesanbruch: Tevila, Payis 1': {
    text: 'Wer den Altar räumen will, taucht unter, ehe der Aufseher kommt; dann lost man. Der Aufseher klopft um den Hahnenschrei an, die Kohanim öffnen ihm: »Wer untergetaucht ist, komme und lose!« Früher entschied ein Wettlauf auf der Rampe. Seit sich dabei einer das Bein brach, entscheidet das Los.',
    stellen: [
      ['Tamid 1:1–2', 'Tewila vor dem Kommen des Aufsehers, dann das erste Los'],
      ['Joma 2:1–2', 'warum gelost wird; dies ist das erste von vier Losen'],
    ],
  },
  'Kiddush Yadayim veRaglayim, Terumat HaDeshen': {
    text: 'Ein Kohen heiligt Hände und Füße am Kijor und hebt die erste Asche vom Altar. Er geht allein und ohne Licht, nur beim Schein des Altarfeuers. Die anderen hören am Holzrad des Ben Katin, dass er am Kijor ist. Mit silberner Pfanne nimmt er von den inneren, ausgebrannten Kohlen und legt sie östlich der Rampe nieder.',
    stellen: [
      ['Tamid 1:4', 'Ablauf vom Kijor bis zum Ablegen der Kohlen drei Tefachim von der Rampe'],
      ['Schemot 30:18–20', 'Waschen von Händen und Füßen am Becken vor dem Dienst'],
      [
        'Joma 1:8',
        'um den Hahnenschrei; an Jom Kippur ab Mitternacht, an den Wallfahrtsfesten ab der ersten Nachtwache',
      ],
    ],
    annahme: ['An den Wallfahrtsfesten zeigt das Modell die gewöhnliche Zeit, nicht die erste Nachtwache.'],
  },
  "Sidur Ma'aracha Gedola": {
    text: 'Die Kohanim schichten das große Altarfeuer und daneben ein zweites für das Ketoret. Vorher schieben sie die Asche zur Mitte, auf den »Apfel«. Alles Holz ist erlaubt außer Ölbaum und Weinstock; üblich sind Feige, Nuss und Ölholz. Das zweite Feuer aus Feigenholz liegt nahe der Südwestecke. Das Altarfeuer darf nie erlöschen.',
    stellen: [
      ['Tamid 2:1–5', 'Asche, Holzarten, große und zweite Schichtung'],
      ['Wajikra 6:5–6', 'jeden Morgen Holz nachlegen; ein ständiges Feuer, es soll nicht erlöschen'],
    ],
    meinung: ['Zahl der Feuer an gewöhnlichen Tagen: Rabbi Jehuda zwei, Rabbi Jossi drei, Rabbi Meir vier (Joma 4:6).'],
  },
  'Payis 2': {
    text: 'Das zweite Los verteilt den Tamid auf dreizehn Kohanim. Es bestimmt, wer schlachtet, wer das Blut sprengt, wer den inneren Altar und die Menora reinigt und wer die Teile, das Mehl, die Chawitin und den Wein zur Rampe trägt.',
    stellen: [
      ['Joma 2:3', 'das zweite Los mit allen Aufgaben; dreizehn Kohanim gewinnen darin'],
      ['Tamid 3:1', 'derselbe Aufruf des Aufsehers im Tagesablauf'],
      ['Joma 25a', 'die Quaderhalle: gelost wird in ihrem Osten; Kreis der Kohanim'],
    ],
  },
  'Bringen des Tamid': {
    text: 'Aus der Lämmerkammer holt man ein Lamm und prüft es noch einmal bei Fackellicht. Schon am Vorabend wurde es auf Makel untersucht. Es bekommt aus einem goldenen Becher zu trinken. Stets liegen dort mindestens sechs geprüfte Lämmer bereit.',
    stellen: [
      ['Tamid 3:3–4', 'das Lamm holen, tränken und bei Fackellicht prüfen'],
      ['Arachin 2:5', 'mindestens sechs geprüfte Lämmer in der Lämmerkammer'],
    ],
    meinung: [
      'Lage der Lämmerkammer: Tamid 3:3 nennt die nordwestliche Ecke, Middot 1:6 die südwestliche Kammer im Beit HaMoked.',
    ],
  },
  "'Barkai'": {
    text: 'Ein Kohen hält Ausschau, ob der Morgen angebrochen ist, und ruft: »Barkai!« Man fragt ihn: »Bis nach Chewron?« Erst wenn er ja sagt, darf geschlachtet werden. Einmal hatte man das Mondlicht für den Morgen gehalten.',
    stellen: [
      ['Joma 3:1–2', 'Ausruf, Rückfrage und der Grund dafür'],
      ['Tamid 3:2', 'derselbe Ausruf im täglichen Ablauf'],
    ],
    meinung: [
      'Wortlaut: Nach der Mischna »Barkai«; Matitja ben Schmuel: »Erhellt ist der ganze Osten« (Tamid 3:2; Joma 3:1).',
    ],
  },
  "Dishun Mizbe'ach HaPnimi": {
    text: 'Zwei Kohanim reinigen den goldenen Altar und fünf Lampen der Menora. Der eine sammelt die Asche in den goldenen Korb. Der andere säubert die Lampen und lässt zwei brennende östliche an ihrem Platz. Vor der Menora steht ein Stein mit drei Stufen.',
    stellen: [
      ['Tamid 3:9', 'Reinigung des inneren Altars und der Menora, Stein mit drei Stufen'],
      ['Joma 33a', 'Reihenfolge Abajes: innerer Altar, fünf Lampen, dann das Blut des Tamid'],
      ['Rambam Temidin uMusafin 6:1–3', 'Reihenfolge nach Rambam'],
    ],
    meinung: [
      'Reihenfolge: Nach Joma 33a werden die fünf Lampen vor dem Sprengen des Blutes gereinigt, nach Rambam (Temidin uMusafin 6:3) danach.',
    ],
  },
  'Shechitat HaTamid': {
    text: 'Das Lamm des Morgens wird im Norden des Altars dargebracht, sobald das große Tor aufgeht. Das Blut wird an zwei gegenüberliegende Ecken gegeben, nordöstlich und südwestlich; so erreichen zwei Gaben alle vier Seiten.',
    stellen: [
      ['Tamid 3:7', 'erst wenn man das große Tor aufgehen hört, wird geschlachtet'],
      ['Tamid 4:1', 'Platz am zweiten Ring und die beiden Ecken'],
      ['Sewachim 5:4', 'Ganzopfer: im Norden, »zwei Gaben, die vier sind«'],
      ['Bamidbar 28:3–8', 'das Gebot der beiden täglichen Lämmer'],
    ],
  },
  'Hatavat 2 Nerot': {
    text: 'Die beiden übrigen Lampen werden versorgt; draußen richtet man die Teile des Tamid her. Neun Kohanim tragen sie auf die untere Hälfte der Rampe und salzen sie. Dann gehen alle zum Schma in die Quaderhalle.',
    stellen: [
      ['Tamid 4:2–3', 'Zerlegen, neun Träger, Salz auf der Rampe'],
      ['Tamid 6:1', 'die östliche Lampe wird gereinigt, die westliche brennt weiter'],
      ['Joma 33a', 'zwei Lampen nach dem Blut und vor dem Ketoret'],
    ],
  },
  'Kriat Shma': {
    text: 'In der Quaderhalle sprechen die Kohanim eine Beracha, die Zehn Worte und das Schma. Danach folgen drei Berachot mit dem Volk: Emet wejaziw, Awoda und Birkat Kohanim. Am Schabbat kommt eine Beracha für die scheidende Mischmar hinzu.',
    stellen: [
      ['Tamid 4:3', 'Schluss: sie kommen in die Quaderhalle, um das Schma zu lesen'],
      ['Tamid 5:1', 'Reihenfolge der Lesungen und Berachot'],
    ],
  },
  'Payis 3': {
    text: 'Das dritte Los vergibt das Ketoret nur an Kohanim, die es noch nie dargebracht haben. Beim vierten Los treten Neue und Erfahrene an: Es bestimmt, wer die Teile von der Rampe auf den Altar hebt.',
    stellen: [
      ['Joma 2:4', 'drittes und viertes Los'],
      ['Tamid 5:2', 'Ausrufe des Aufsehers'],
    ],
    meinung: [
      'Nach Rabbi Elieser ben Jaakow gibt es für das Heben auf den Altar kein eigenes Los: Wer die Teile zur Rampe trug, hebt sie auch hinauf (Tamid 5:2).',
    ],
  },
  'Haktarat Ketoret': {
    text: 'Ein Kohen breitet das Ketoret auf den Kohlen des goldenen Altars aus. Er beginnt erst, wenn der Aufseher ruft: »Bring dar!« Währenddessen verlassen alle den Bereich, und er wirft sich nieder und geht hinaus. Den Klang der Magrefa hört man in ganz Jerusalem.',
    stellen: [
      ['Tamid 6:3', 'Ausbreiten, Ruf des Aufsehers, das Volk zieht sich zurück'],
      ['Tamid 5:4–6', 'Löffel, Kohlenpfanne und Magrefa'],
      ['Schemot 30:7–8', 'das Gebot, morgens und gegen Abend Ketoret zu räuchern'],
    ],
  },
  'Birkat Kohanim auf den Stufen': {
    text: 'Die Kohanim stehen auf den Stufen des Ulam und segnen das Volk. Im Mikdasch gilt dies als eine einzige Beracha, mit dem Gottesnamen, wie er geschrieben wird, und mit über den Kopf erhobenen Händen.',
    stellen: [
      ['Tamid 7:2', 'Segen auf den Stufen; Unterschiede zwischen Mikdasch und Land'],
      ['Bamidbar 6:24–27', 'die Worte des Segens'],
    ],
    meinung: ['Der Kohen Gadol hebt die Hände nicht über den Ziz; Rabbi Jehuda: auch er hebt sie darüber (Tamid 7:2).'],
  },
  "Ha'ala'at Evarim": {
    text: 'Die Teile des Tamid kommen auf den Altar, danach Mehl, Chawitin und Wein. Beim Weinguss winkt der Segan mit dem Tuch, Ben Arsa schlägt die Zimbel, und die Levi’im singen. An jedem Abschnitt blasen zwei Kohanim, und das Volk wirft sich nieder.',
    stellen: [
      ['Tamid 7:3', 'Darbringen der Teile, Weinguss und Gesang'],
      ['Joma 33a', 'Reihenfolge: Teile, Mincha, Chawitin, Guss'],
      ['Menachot 4:5', 'Chawitin des Kohen Gadol: halb am Morgen, halb gegen Abend'],
    ],
  },
  'Korbanot Yachid': {
    text: 'Zwischen den beiden Tamid bringen Einzelne ihre Gaben dar. Vor dem Tamid des Morgens und nach dem des Nachmittags wird kein Korban dargebracht; allein das Pessach-Opfer folgt noch danach.',
    stellen: [
      ['Rambam Temidin uMusafin 1:3', 'nichts vor dem Morgen-Tamid, nichts nach dem Nachmittags-Tamid außer Pessach'],
    ],
  },
  "Korbanot Yachid · Olat Re'ija, Chagiga, Simcha": {
    text: 'Dreimal im Jahr kommt ganz Jisrael hinauf, und jeder bringt drei Opfer mit: die Ola fürs Erscheinen, die Schelamim der Chagiga und die der Freude. Am besten am ersten Tag; wer ihn versäumt hat, holt es an den übrigen nach, an Sukkot bis Schemini Azeret, nach Schawuot noch sechs Tage. Am Schabbat bringt man sie nicht dar, am Jom Tow schon, und Gelübde warten bis nach dem Jom Tow.',
    stellen: [
      ['Chagiga 1:1–6', 'wer verpflichtet ist, wie viel, und das Nachholen'],
      ['Devarim 16:14–17', 'erscheinen, feiern, sich freuen, »jeder nach der Gabe seiner Hand«'],
      ['Rambam Chagiga 1:1–8', 'die drei Gebote, ihre Tage und was sie verdrängen'],
      ['Beiza 20a', 'Hillel stützt am Jom Tow auf'],
    ],
    annahme:
      'Welches Opfer wann an der Reihe ist und wie viele gleichzeitig kommen, ist Annahme; in Wirklichkeit waren es sehr viele.',
  },
  Musafim: {
    text: 'Nach dem Tamid des Morgens folgen die zusätzlichen Korbanot dieses Tages. Was häufiger vorkommt, geht voran: erst Schabbat, dann Rosch Chodesch, dann Rosch HaSchana. Am Schabbat sind es zwei Lämmer, an Rosch Chodesch und an jedem der sieben Tage Pessach zwei Stiere, ein Widder und sieben Lämmer als Ola und ein Ziegenbock als Chatat. Im Bild geschieht jedes Tier für sich; an den übrigen Festen steht dafür noch ein Zeichen.',
    stellen: [
      ['Bamidbar 28:9–15', 'die Tiere an Schabbat und Rosch Chodesch'],
      ['Bamidbar 28:19–24', 'die Tiere an Pessach, jeden Tag gleich'],
      ['Sewachim 10:2', 'das Blut der Chatat vor dem der Ola, die Glieder der Ola vor den Fettteilen der Chatat'],
      ['Rambam Temidin uMusafin 4:9', 'am Schabbat dienen beim Mussaf dieselben wie beim Tamid des Morgens'],
      [
        'Rambam Temidin uMusafin 6:3',
        'wo die Glieder liegen: der Mussaf im Osten der Rampe, Rosch Chodesch oben zwischen den Hörnern',
      ],
      ['Sewachim 10:1', 'das Häufigere geht voran: Tamid, Schabbat, Rosch Chodesch, Rosch HaSchana'],
      ['Joma 33a', 'die Musafim folgen auf den Weinguss des Tamid'],
    ],
  },
  'Lishkot & Werkstätten': {
    stellen: [
      ['Middot 2:5', 'Holzkammer: Kohanim mit Makel prüfen das Holz'],
      ['Schekalim 5:1', 'die Aufseher und ihre Aufgaben, darunter Vorhänge und Gewänder'],
    ],
  },
  'Ketoret & Menora · Abend': {
    text: 'Gegen Abend brennt noch einmal das Ketoret, und die Lampen der Menora werden entzündet. Das Ketoret des Nachmittags liegt zwischen den Teilen des Tamid und dem Weinguss. Jede Lampe erhält ein halbes Log Öl, genug für die ganze Nacht.',
    stellen: [
      ['Joma 3:5', 'das Ketoret des Nachmittags zwischen Opferteilen und Weinguss'],
      ['Rambam Temidin uMusafin 3:1', 'Ketoret zweimal täglich'],
      ['Rambam Temidin uMusafin 3:10–12', 'Lampen am Morgen und gegen Abend; ein halbes Log je Lampe'],
      ['Schemot 30:7–8', 'Ketoret, wenn die Lampen gegen Abend entzündet werden'],
    ],
  },
  'Shekalim · Sammlung': {
    text: 'Jedes Jahr gibt Jisrael den halben Schekel für die Korbanot der Gemeinde. Am 1. Adar wird er angekündigt. Ab dem 15. sitzen die Wechsler im Land, ab dem 25. im Mikdasch.',
    stellen: [
      ['Schekalim 1:1', 'Ankündigung am 1. Adar'],
      ['Schekalim 1:3', 'Tische am 15. im Land, am 25. im Mikdasch'],
    ],
  },
  'Terumat HaLishka': {
    text: 'Dreimal im Jahr hebt man Geld aus der Kammer für die Korbanot der Gemeinde. Drei Körbe zu je drei Sea tragen die Buchstaben Alef, Bet und Gimel. Wer hebt, geht ohne umgeschlagenen Saum und ohne Schuhe hinein, damit niemand ihn verdächtigt.',
    stellen: [
      ['Schekalim 3:1', 'drei Zeiten: vor Pessach, vor Schawuot, vor Sukkot'],
      ['Schekalim 3:2–4', 'drei Körbe, Kleidung und Ablauf'],
    ],
    meinung: [
      'Genaue Tage: Ben Asai nennt 29. Adar, 1. Siwan und 29. Aw; Rabbi Elasar und Rabbi Schimon nennen 1. Nissan, 1. Siwan und 29. Elul (Schekalim 3:1).',
    ],
  },
  'Kurban Etzim': {
    text: 'Bestimmte Familien bringen an festen Tagen Holz für den Altar. Die Mischna zählt neun solche Zeiten im Jahr.',
    stellen: [['Taanit 4:5', 'die neun Zeiten des Holzes mit den Namen der Familien']],
  },
  'Ketzirat HaOmer': {
    text: 'Am Ausgang des ersten Tages Pessach gehen drei Boten des Beit Din aufs Feld. Aus allen Orten ringsum kommt das Volk zusammen, denn der Omer wird mit großem Aufsehen geschnitten. Dreimal fragt jeder Schnitter nach jedem Ding, und dreimal rufen alle: »Ja!« Das geschieht wegen der Baitusim, die sagten: Der Omer wird nicht am Ausgang des Festtags geschnitten.',
    stellen: [
      ['Menachot 10:3', 'die gebundenen Büschel, das Volk, Fragen und Antworten'],
      ['Menachot 10:2', 'der Omer kommt aus der Nähe'],
      ['Tosefta Menachot 10:5–6', 'das Feld im Tal des Kidron'],
      ['Rambam Temidin uMusafin 7:11', 'drei Sea, drei Männer, drei Körbe und drei Sicheln, auch am Schabbat'],
    ],
    meinung: [
      'Rabbi Jischmael: Am Schabbat kommt er aus drei Sea, am Wochentag aus fünf. Die Weisen: immer aus drei. Rabbi Chanina, der Stellvertreter der Kohanim: am Schabbat ein Mann mit einer Sichel und einem Korb (Menachot 10:1).',
    ],
  },
  'Omer · Zubereitung': {
    text: 'Die Gerste kommt in den Hof. Man schlägt sie weich mit Rohren aus, röstet sie im durchlöcherten Abuw, breitet sie im Wind aus und mahlt sie grob. Durch dreizehn Siebe gewinnt man daraus ein Zehntel feines Mehl.',
    stellen: [
      ['Menachot 10:4', 'Ausschlagen, Abuw, Ausbreiten, Mahlen, dreizehn Siebe'],
      ['Menachot 8:2', 'der Schatzmeister prüft das Mehl mit der Hand'],
      ['Rambam Temidin uMusafin 7:12', 'die Reihenfolge der Arbeit'],
    ],
    meinung: [
      'Rabbi Meir: Man röstet im Feuer selbst, um die Mizwa »am Feuer geröstet« zu erfüllen. Die Weisen: Erst schlägt man das Korn aus, dann kommt es ins Abuw (Menachot 10:4).',
    ],
  },
  'Minchat HaOmer': {
    text: 'Am Morgen des 16. Nissan mischt der Kohen das Mehl der neuen Gerste mit einem Log Öl und legt eine Handvoll Lewona darauf. Er schwingt es hin und zurück, hinauf und hinab, bringt es an die Ecke im Südwesten und nimmt die Handvoll ab. Sie kommt aufs Feuer; den Rest essen die Kohanim. Danach ist die neue Ernte erlaubt.',
    stellen: [
      ['Menachot 10:4', 'Öl und Lewona, Tenufa, Hagascha, Kemiza'],
      ['Wajikra 23:10–14', 'die erste Garbe, das Schwingen und das Lamm'],
      ['Menachot 5:6', 'der Omer braucht Tenufa und Hagascha'],
      ['Menachot 10:5', 'ab wann das Neue erlaubt ist'],
    ],
  },
  'Keves HaOmer': {
    text: 'Zum Omer gehört ein Lamm im ersten Jahr als Ola. Sein Mehl ist doppelt so viel wie sonst: zwei Zehntel. Der Wein bleibt bei einem Viertel Hin.',
    stellen: [
      ['Wajikra 23:12–13', 'das Lamm, zwei Zehntel Mehl, ein Viertel Hin Wein'],
      ['Menachot 9:4', 'das Mehl ist verdoppelt, der Wein nicht'],
      ['Rambam Temidin uMusafin 7:3', 'das Lamm neben dem Mussaf des Tages'],
    ],
  },
  'Kelim · Tevila': {
    text: 'Nach dem Fest reinigt man die Asara und taucht die Geräte des Mikdasch unter. Dabei mahnt man: »Gebt acht, dass ihr den Schulchan nicht berührt!« Für jedes Gerät gibt es Ersatz.',
    stellen: [['Chagiga 3:8', 'Reinigung der Asara nach dem Fest, zweite und dritte Geräte']],
    meinung: [
      'Rabbi Elieser nimmt den goldenen und den kupfernen Altar aus, »denn sie gelten wie der Boden«; die Weisen: weil sie überzogen sind (Chagiga 3:8).',
    ],
  },
  'Mizbe’ach · Kalkpflege': {
    text: 'Zweimal im Jahr wird der Altar frisch geweißt: zu Pessach und zu Sukkot. Eine eiserne Kelle ist verboten: Eisen verkürzt das Leben, der Altar verlängert es.',
    stellen: [['Middot 3:4', 'Kalken zu Pessach und zum Fest, das Heichal einmal zu Pessach; kein Eisen']],
    meinung: ['Rabbi: Jeden Freitag weißt man ihn mit einem Tuch, wegen des Blutes (Middot 3:4).'],
  },
  'Korban Pesach Sheni': {
    text: 'Wer am 14. Nissan unrein war oder weit weg, bringt sein Pessach einen Monat später, am 14. Ijar. Auch jetzt singt man beim Schlachten das Hallel. Beim Essen in der Nacht sagt man es nicht, und Chamez darf neben der Mazza im Haus sein. Gezeigt ist eine einzige Gruppe.',
    stellen: [
      ['Bamidbar 9:9–13', 'für den Unreinen und den, der fern ist'],
      ['Pessachim 9:3', 'was das erste vom zweiten unterscheidet'],
      ['Rambam Korban Pesach 10:15', 'alle Unterschiede und was gleich bleibt'],
    ],
  },
  'Korban Pesach': {
    text: 'Das Pessach wird in drei Gruppen dargebracht. Ist die Asara voll, schließt man die Tore und bläst Tekia, Terua, Tekia. Jisrael schlachtet, der Kohen empfängt. Die Kohanim stehen in Reihen und reichen silberne und goldene Schalen weiter; der letzte gießt das Blut an den Jesod. Solange man darbringt, singen die Levi’im das Hallel. Der Chalil spielt dazu.',
    stellen: [
      ['Pessachim 5:5–7', 'drei Gruppen, Reihen der Kohanim, Hallel'],
      ['Pessachim 5:9–10', 'Aufhängen, Enthäuten, die Fettteile; danach die nächste Gruppe'],
      ['Arachin 2:3', 'zwölf Tage im Jahr spielt der Chalil vor dem Altar'],
      ['Rambam Korban Pesach 1:9–17', 'der ganze Ablauf'],
    ],
    meinung: [
      'Rabbi Jehuda: Die dritte Gruppe kam nie bis »Ahawti«, weil sie klein war (Pessachim 5:7).',
      'Die Mischna: Der letzte Kohen sprengt das Blut. Rambam: Er gießt es aus (Pessachim 5:6; Korban Pesach 1:6). Gezeigt ist das Gießen.',
    ],
  },
  'Tamid · Nachmittag': {
    text: 'Nach achteinhalb Stunden des Tages wird das zweite Lamm geschlachtet. Eine Stunde später wird es dargebracht. Vor Pessach geschieht es eine Stunde früher; fällt dieser Tag auf einen Freitag, noch eine Stunde früher.',
    stellen: [
      ['Pessachim 5:1', 'Zeiten an gewöhnlichen Tagen und vor Pessach'],
      ['Tamid 4:1', 'das Nachmittagslamm am nordöstlichen Eck'],
      ['Rambam Temidin uMusafin 1:3', 'warum der Tamid des Nachmittags so spät liegt'],
    ],
  },
  'Korbanot der Shtei HaLechem': {
    text: 'An Schawuot gibt es zwei getrennte Gruppen. Erst kommt der Mussaf, dann die Opfer, die zu den zwei Broten gehören: ein Bock als Chatat, ein Stier, zwei Widder und sieben Lämmer als Ola. Mit den zwei Lämmern der Schelamim sind es an diesem Tag vierundzwanzig Tiere, dazu die beiden des Tamid.',
    stellen: [
      ['Wajikra 23:18–19', 'die Opfer zu den Broten'],
      ['Rambam Temidin uMusafin 8:1', 'beide Gruppen zusammengezählt'],
      ['Rambam Temidin uMusafin 9:9', 'erst, was wegen des Tages kommt, dann, was wegen des Brotes kommt'],
      ['Menachot 45b', 'die Opfer von Bamidbar 28 und die von Wajikra 23 sind zweierlei'],
    ],
  },
  'Shtei HaLechem': {
    text: 'Zwei Brote mit Sauerteig aus dem neuen Weizen. Der Kohen legt sie auf zwei lebende Lämmer, legt beide Hände darunter und schwingt alles zusammen, hin und her, hinauf und hinab. Nach der Schechita schwingt er die Brote noch einmal, mit Brust und Schenkel. Eines nimmt der Kohen Gadol, das andere teilen alle Mischmarot. Auf den Altar kommt davon nichts. Von nun an darf man im Mikdasch vom neuen Getreide bringen.',
    stellen: [
      ['Wajikra 23:17–20', 'zwei gesäuerte Brote, ihre Korbanot und das Schwingen'],
      ['Menachot 5:6', 'das Schwingen der Brote über den beiden Lämmern'],
      ['Rambam Temidin uMusafin 8:11', 'zweimal Tenufa, Fettteile, Verteilung'],
      ['Sewachim 5:5', 'Schelamim der Gemeinde: Schechita im Norden, zwei Gaben, die vier sind'],
      ['Menachot 10:6', 'der Omer erlaubt das Neue im Land, die zwei Brote im Mikdasch'],
    ],
    meinung: [
      'Die Mischna: die Brote auf die Lämmer. Rabbi Jose ben Meschullam: die Lämmer auf die Brote (Menachot 62a). Gezeigt ist die Mischna.',
      'Rabbi Akiwa: Ohne die Brote bringt man die Lämmer nicht. Schimon ben Nanas: umgekehrt (Menachot 4:3). Rambam folgt Rabbi Akiwa (Temidin 8:15).',
    ],
  },
  'Backen der zwei Brote': {
    text: 'Am Tag vor Schawuot nimmt man drei Sea neuen Weizen, reibt ihn dreihundertmal und stößt ihn fünfhundertmal. Durch zwölf Siebe gewinnt man zwei Zehntel feines Mehl. Jedes Brot wird für sich mit Sauerteig geknetet und für sich gebacken: sieben Tefachim lang, vier breit, mit vier Hörnern. Das Backen verdrängt weder das Fest noch den Schabbat.',
    stellen: [
      ['Menachot 6:5–7', 'reiben, stoßen und die zwölf Siebe'],
      ['Menachot 11:1–2', 'eines nach dem anderen; geknetet draußen, gebacken drinnen'],
      ['Menachot 11:4', 'Maße und Hörner'],
      ['Menachot 11:9', 'gegessen werden sie am zweiten oder dritten Tag nach dem Backen'],
      ['Rambam Temidin uMusafin 8:3–10', 'die ganze Bereitung'],
    ],
    meinung: [
      'Rabbi Jehuda: Alles geschieht drinnen. Rabbi Schimon: Sie sind tauglich, ob in der Asara oder in Bet Pagi bereitet (Menachot 11:2).',
    ],
  },
  Bikkurim: {
    text: 'Die Orte ziehen gemeinsam herauf, voraus ein Ochse mit vergoldeten Hörnern und einem Kranz aus Olivenzweigen. Die Flöte spielt, bis sie zum Har HaBajit kommen. Dort nimmt jeder den Korb selbst auf die Schulter, auch der König. Im Hof singen die Levi’im. Man liest den Abschnitt »Arami owed awi«, der Kohen legt die Hand unter den Korb und schwingt ihn, und der Korb kommt neben den Altar.',
    stellen: [
      ['Devarim 26:1–11', 'der Korb, das Bekenntnis und die Freude'],
      ['Bikkurim 3:2–6', 'der Zug, der Empfang, die Lesung und die Tenufa'],
      ['Bikkurim 3:8', 'Körbe der Reichen und der Armen'],
      ['Bikkurim 1:3', 'nicht vor Schawuot'],
      ['Rambam Bikkurim 3:10–14', 'die Reihenfolge und die sieben Dinge, die dazugehören'],
    ],
    meinung: [
      'Frauen bringen und lesen nicht (Bikkurim 1:5). Ein Ger liest nach der Mischna nicht (1:4); Rambam entscheidet, dass er liest (Bikkurim 4:3).',
    ],
  },
  'Arava um den Mizbe’ach': {
    stellen: [
      ['Sukka 4:3', 'die Arawa am Schabbat nur, wenn der siebte Tag darauf fällt'],
      ['Sukka 4:5', 'Zweige aus Moza, ein Umgang täglich, sieben am siebten Tag'],
    ],
    meinung: [
      'Womit man umgeht: Nach Rambam (Schofar, Sukka weLulaw 7:23) mit dem Lulaw; im Talmud (Sukka 43b) ist strittig, ob mit dem Lulaw oder mit der Arawa.',
    ],
  },
  'Tekiat Schofar': {
    text: 'Im Mikdasch bläst man an Rosch HaSchana ein Schofar zwischen zwei silbernen Trompeten. Das Schofar tönt lang, die Trompeten kurz, denn das Gebot des Tages ist das Schofar. Dreimal Tekia, Terua, Tekia: nach Malchujot, nach Sichronot und nach Schofarot.',
    stellen: [
      ['Rosch HaSchana 3:3', 'ein Schofar in der Mitte, zwei Trompeten an den Seiten'],
      ['Rosch HaSchana 4:1', 'im Mikdasch auch am Schabbat'],
      ['Rosch HaSchana 4:5', 'nach welchen Berachot man bläst'],
      ['Rosch HaSchana 4:9', 'drei Reihen zu je drei Tönen'],
      ['Rosch HaSchana 27a', 'Schofar und Trompeten zusammen nur im Mikdasch'],
      ['Rambam Schofar 1:1–2', 'das gebogene Horn eines Widders, dazu zwei Trompeten'],
    ],
    meinung: [
      'Das Horn: Nach der Mischna das gerade eines Ja’el, mit Gold belegt; nach Rabbi Jehuda und Rambam das gebogene eines Widders (Rosch HaSchana 26b).',
      'Rabbi Jochanan ben Nuri: Man bläst nach der Heiligung des Tages, nach Sichronot und nach Schofarot (Rosch HaSchana 4:5).',
    ],
  },
  'Magrefa-Signal': {
    text: 'Der Klang der Magrefa ruft die Levi’im zum Gesang. Zum Weinguss singen sie den Psalm des Tages. Zwei Kohanim blasen Tekia, Terua, Tekia auf silbernen Trompeten, und Ben Arsa schlägt die Zimbel. An jedem Abschnitt wirft sich das Volk nieder.',
    stellen: [
      ['Tamid 5:6', 'die Magrefa ruft Kohanim und Levi’im'],
      ['Tamid 7:3–4', 'Trompeten, Zimbel und die Psalmen der Woche'],
    ],
  },
  'Darbringung · Nachmittag': {
    text: 'Die Teile des zweiten Lamms kommen auf den Altar, dann folgen Ketoret, Mehl und Wein.',
    stellen: [
      ['Pessachim 5:1', 'Darbringung eine Stunde nach der Schechita'],
      ['Joma 3:5', 'das Ketoret des Nachmittags zwischen Opferteilen und Weinguss'],
    ],
  },
  'Nisuch HaMayim': {
    text: 'Ein Kohen gießt Wasser aus dem Schiloach auf den Altar, neben dem Wein. Eine goldene Kanne fasst drei Log; am Wassertor bläst man Tekia, Terua, Tekia. Oben stehen zwei silberne Schalen bereit, westlich die für Wasser, östlich die für Wein. Seit einmal jemand das Wasser über seine Füße goss, ruft man dem Kohen zu: »Hebe deine Hand!«',
    stellen: [
      ['Sukka 4:9', 'Kanne, Wassertor, Schalen und Guss'],
      ['Sukka 4:10', 'am Schabbat: Wasser vom Vortag in einem goldenen Gefäß'],
      ['Rambam Temidin uMusafin 10:6–10', 'mit dem Wein des Tamid, an sieben Tagen'],
      ['Rambam Klei HaMikdasch 7:6', 'drei Töne am Wassertor, drei auf dem Altar'],
    ],
    meinung: ['Rabbi Jehuda: Er gießt mit einem Log, und zwar an allen acht Tagen (Sukka 4:9).'],
  },
  'Millui HeChavit · Wasser für den Schabbat': {
    text: 'Am Schabbat trägt man kein Wasser durch die Stadt. Darum füllt man am Rüsttag am Schiloach ein goldenes Fass, deckt es zu und stellt es in die Kammer. Geheiligt ist es nicht: Ein geheiligtes Gerät würde das Wasser heiligen, und dann wäre es über Nacht untauglich.',
    stellen: [
      ['Sukka 4:10', 'das goldene Fass, am Rüsttag gefüllt'],
      ['Sukka 50a', 'warum es kein geheiligtes Gerät ist'],
      ['Rambam Temidin uMusafin 10:9–10', 'so auch der Rambam; stand es offen, füllt man aus dem Kijor'],
    ],
    annahme: ['Die Stunde, wer trägt und wie, und welche Kammer: hier die am Wassertor.'],
  },
  'Erev Shabbat · Ruf zur Ruhe': {
    text: 'Drei Tekiot am Rüsttag des Schabbat. Bei der ersten hört man auf den Feldern auf, bei der zweiten schließen die Läden, bei der dritten stellt man das Essen warm und zündet die Lichter an.',
    stellen: [
      ['Sukka 5:5', 'sechs Töne mehr am Rüsttag des Schabbat'],
      ['Schabbat 35b', 'was man bei jedem Ton lässt'],
      ['Rambam Schabbat 5:18–20', 'von einem hohen Ort, damit alle es hören'],
    ],
    annahme: [
      'Die Uhrzeit, und der Ort: Verlangt ist nur eine Höhe, von der alle es hören. Für die Südwestecke sprechen Josephus (Krieg 4,582) und der Stein mit der Inschrift »Zum Haus der Tekia«, der dort lag.',
    ],
  },
  'Erev Shabbat · Shabbat beginnt': {
    text: 'Nach der dritten Tekia wartet man so lange, wie man einen kleinen Fisch brät. Dann Tekia, Terua, Tekia, und es ist Schabbat.',
    stellen: [
      ['Sukka 5:5', 'drei, um Heiliges und Alltägliches zu trennen'],
      ['Schabbat 35b', 'die Wartezeit und die letzten drei Töne'],
      ['Rambam Schabbat 5:19–20', 'der Wortlaut für die Städte Jisraels'],
    ],
    annahme: ['Der Ort an der Südwestecke der Mauer, erschlossen aus Josephus und dem Stein »Zum Haus der Tekia«.'],
  },
  'Simchat Beit HaSho’eva': {
    text: 'In der Ezrat Naschim brennen goldene Leuchter, und Fromme tanzen mit Fackeln vor dem Volk. Auf den fünfzehn Stufen spielen die Levi’im ohne Zahl. Kein Hof in Jeruschalajim blieb ohne dieses Licht. Um den Hahnenschrei blasen zwei Kohanim und ziehen zum Osttor.',
    stellen: [
      ['Sukka 5:1', 'nicht am Schabbat und nicht am Jom Tow'],
      ['Sukka 5:2–4', 'Leuchter, Tanz mit Fackeln, Levi’im auf den fünfzehn Stufen'],
      ['Rambam Lulaw 8:12–15', 'wer tanzt und wer zusieht'],
    ],
  },
  'Nacht: Wachbleiben': {
    text: 'Die Ältesten lernen die Nacht hindurch mit dem Kohen Gadol und halten ihn wach. Man liest ihm aus Ijow, Esra und Diwrej HaJamim vor. Wird er müde, schnippen junge Kohanim mit den Fingern und lassen ihn auf dem kalten Boden stehen.',
    stellen: [['Joma 1:6–7', 'Lernen, Vorlesen und Wachhalten bis zur Zeit der Schechita']],
    meinung: ['Secharja ben Kewutal las ihm oft aus Daniel vor (Joma 1:6).'],
  },
  'Tevila 1': {
    text: 'Der Kohen Gadol taucht zum ersten Mal unter und legt die goldenen Gewänder an. Darin bringt er den Tamid des Morgens dar, räuchert das Ketoret und versorgt die Lampen. Ein Leinentuch trennt ihn vom Volk.',
    stellen: [
      ['Joma 3:4', 'erste Tewila, goldene Gewänder, Dienst des Morgens'],
      ['Joma 3:3', 'fünf Tewilot und zehn Heiligungen; alle auf der Parwa außer dieser ersten'],
      ['Rambam Awodat Jom HaKippurim 2:2', 'die fünf Tewilot der Reihe nach'],
      ['Joma 19a', 'die erste Tewila im Chol, über dem Wassertor'],
    ],
    annahme: ['Der genaue Platz des Tauchbads über dem Wassertor ist nicht überliefert.'],
  },
  'Musaf des Tages': {
    text: 'Nach dem Wein des Tamid bringt er den Stier und die sieben Lämmer des Mussaf, noch in den goldenen Gewändern. Er schächtet, fängt das Blut auf und sprengt es selbst. Oben am Feuer reicht man ihm die Glieder, und er wirft sie hinein.',
    stellen: [
      ['Bamidbar 29:7–11', 'Stier, Widder, sieben Lämmer und ein Bock'],
      ['Rambam Awodat Jom HaKippurim 4:1', 'Stier und Lämmer am Morgen, vor der zweiten Tewila'],
      ['Joma 3:4', 'er schächtet das meiste, ein anderer vollendet'],
      ['Tamid 7:3', 'man reicht ihm die Glieder'],
    ],
    meinung: [
      'Wann der Mussaf dargebracht wird: So wie hier Rambam. Rabbi Elieser: mit den Widdern nach der dritten Tewila. Rabbi Akiwa: die Lämmer mit dem Tamid des Morgens, Stier und äußerer Bock mit dem des Nachmittags (Joma 7:3).',
    ],
    annahme: ['Dass andere enthäuten, zerlegen und die Glieder bis zu ihm tragen.'],
  },
  'Tevila 2': {
    text: 'Zum zweiten Mal taucht er unter; in weißem Leinen spricht er das erste Bekenntnis. Er stützt beide Hände auf seinen Stier zwischen Ulam und Altar und bekennt für sich und sein Haus. Das Volk antwortet: »Baruch schem kewod malchuto leolam waed.«',
    stellen: [
      ['Joma 3:6', 'Tewila auf der Parwa, weiße Gewänder'],
      ['Joma 3:8', 'der Stier und der Wortlaut des ersten Bekenntnisses'],
    ],
    meinung: ['Reihenfolge: Nach Rabbi Meir legt er erst die Kleider ab und heiligt dann Hände und Füße (Joma 3:6).'],
  },
  'Goral über die 2': {
    text: 'Zwei Lose entscheiden, welcher Bock »für den Ewigen« und welcher »für Asasel« ist. Er greift in den Kasten und zieht mit jeder Hand ein Los. Die Lose waren aus Buchsbaum, bis Ben Gamla goldene machte.',
    stellen: [
      ['Joma 3:9', 'Ort, Kasten und die goldenen Lose'],
      ['Joma 4:1', 'Ziehen der Lose, Ausruf und Antwort des Volkes'],
      ['Wajikra 16:7–10', 'das Gebot der beiden Böcke'],
    ],
  },
  'Vidui 2': {
    text: 'Am Stier bekennt er ein zweites Mal, nun auch für die Söhne Aharons. Danach wird der Stier geschlachtet; ein Kohen rührt das Blut, damit es nicht gerinnt. Dem Bock für Asasel hat er zuvor einen roten Wollfaden an den Kopf gebunden.',
    stellen: [
      ['Joma 4:2', 'roter Faden und zweites Bekenntnis'],
      ['Joma 4:3', 'Schechita des Stiers, das Blut wird gerührt'],
    ],
  },
  'Ketoret lifnai': {
    text: 'Mit Pfanne und Löffel tritt er hinter die Parochet und räuchert das Ketoret. Er hat beide Hände voll genommen; das Haus füllt sich mit Rauch. Beim Hinausgehen betet er im Heichal nur kurz, um Jisrael nicht zu beunruhigen.',
    stellen: [
      ['Joma 5:1', 'Weg zwischen den Vorhängen, Räuchern und kurzes Gebet'],
      ['Joma 5:2', 'im Zweiten Haus stellt er die Pfanne auf den Grundstein'],
      ['Wajikra 16:12–13', 'das Gebot: Kohlenpfanne und beide Hände voll Ketoret'],
    ],
    meinung: ['Zwei Vorhänge mit einer Elle Abstand; Rabbi Jossi: nur einer (Joma 5:1).'],
  },
  "Haza'at Dam HaPar": {
    text: 'Er sprengt vom Blut des Stiers einmal nach oben und siebenmal nach unten. Dabei zählt er laut: »Eins, eins und eins, eins und zwei …« Dann stellt er das Gefäß auf den goldenen Ständer im Heichal.',
    stellen: [
      ['Joma 5:3', 'Sprengen und Zählen'],
      ['Wajikra 16:14', 'das Gebot des Sprengens'],
    ],
  },
  "Shechitat Se'ir laShem": {
    text: 'Der Bock für den Ewigen folgt; auch sein Blut sprengt er im Innersten. Wieder einmal nach oben und siebenmal nach unten, an derselben Stelle und mit derselben Zählung.',
    stellen: [
      ['Joma 5:4', 'Blut des Bocks im Innersten'],
      ['Wajikra 16:15', 'das Gebot dazu'],
    ],
    meinung: ['Zwei goldene Ständer im Heichal; Rabbi Jehuda: nur einer (Joma 5:4).'],
  },
  "Haza'ot auf die Parochet": {
    text: 'Vom Heichal aus sprengt er gegen die Parochet, dann an den goldenen Altar. Zuerst mit dem Blut des Stiers, dann mit dem des Bocks. Danach mischt er beide und gibt davon an die vier Ecken und siebenmal auf die Fläche des Altars.',
    stellen: [
      ['Joma 5:4', 'Sprengen gegen die Parochet, Mischen des Blutes'],
      ['Joma 5:5–6', 'die Ecken und die Fläche des goldenen Altars'],
    ],
    meinung: ['Rabbi Elieser: Er bleibt an einem Platz stehen und erreicht von dort alle vier Ecken (Joma 5:5).'],
  },
  'Vidui 3': {
    text: 'Über dem Bock für Asasel bekennt er für ganz Jisrael. Dann wird dieser in die Wüste geführt. Er nimmt die Fettteile von Stier und Bock heraus; ihr Fleisch trägt man hinaus und verbrennt es im Beit HaDeschen. Hören Kohanim und Volk den Namen aus seinem Mund, knien sie, werfen sich nieder und fallen auf ihr Angesicht.',
    stellen: [
      ['Joma 6:2', 'das dritte Bekenntnis und die Antwort des Volkes'],
      ['Joma 6:3–6', 'der Weg in die Wüste mit zehn Hütten'],
      ['Joma 6:7', 'die Fettteile; das Fleisch zum Beit HaDeschen'],
      ['Wajikra 16:21–22', 'das Gebot'],
    ],
  },
  'Kriat HaTorah': {
    text: 'In der Ezrat Naschim liest der Kohen Gadol dem Volk die Abschnitte des Tages vor. Aus der Rolle liest er »Acharej Mot« und »Ach beAssor«, den Abschnitt aus Bamidbar auswendig. Danach spricht er acht Berachot.',
    stellen: [
      ['Joma 7:1', 'Lesung und acht Berachot'],
      ['Rambam Awodat Jom HaKippurim 3:8–10', 'Ort der Lesung: Ezrat Naschim'],
    ],
  },
  'Tevila 3': {
    text: 'Nach der dritten Tewila trägt er wieder Gold. Er bringt den Bock des Mussaf dar, dann seinen Widder und den des Volkes, darauf die Fettteile von Stier und Bock. Danach folgt das Tamid des Nachmittags.',
    stellen: [
      ['Joma 7:3', 'dritte Tewila, die beiden Widder'],
      ['Rambam Awodat Jom HaKippurim 4:2', 'Bock, Widder, Fettteile, Tamid des Nachmittags'],
      ['Rambam Awodat Jom HaKippurim 2:2', 'die fünf Tewilot der Reihe nach'],
    ],
    meinung: [
      'Wann der Musaf dargebracht wird: Rabbi Elieser jetzt mit den Widdern; Rabbi Akiwa mit dem Tamid des Morgens, Stier und äußerer Bock erst mit dem des Nachmittags (Joma 7:3).',
    ],
  },
  'Tevila 4': {
    text: 'Noch einmal in weißem Leinen holt er Löffel und Pfanne aus dem Innersten. Es ist sein letzter Gang hinter die Parochet an diesem Tag.',
    stellen: [
      ['Joma 7:4', 'vierte Tewila, Herausholen von Löffel und Pfanne'],
      ['Rambam Awodat Jom HaKippurim 2:2', 'die fünf Tewilot der Reihe nach'],
    ],
  },
  'Tevila 5': {
    text: 'Nach der fünften Tewila bringt er das Ketoret des Nachmittags dar und versorgt die Lampen. Danach bekommt er seine eigenen Kleider, und man begleitet ihn nach Hause. Weil er in Frieden herauskam, feiert er mit seinen Freunden.',
    stellen: [['Joma 7:4', 'fünfte Tewila, Ketoret und Lampen, Geleit nach Hause']],
    meinung: [
      'Das Tamid des Nachmittags zeigt das Modell nach Rambam (Awodat Jom HaKippurim 4:2) schon vor der vierten Tewila.',
    ],
  },
};

/** Orte im maßstäblichen Modell (Kennungen aus src/mikdash/orte.js) */
const ort = {
  menora: { stellen: [['Joma 33b', 'Schulchan und Menora je zweieinhalb Ellen von der Wand']] },
  ketoret: {
    stellen: [
      ['Tamid 6:2–3', 'Kohlen und Ketoret auf dem goldenen Altar'],
      ['Joma 33b', 'der Altar in der Mitte, etwas nach außen gerückt'],
    ],
  },
  altar: {
    stellen: [
      ['Middot 3:1', 'Maße, roter Faden, Jesod, Sowew und Hörner'],
      ['Middot 3:4', 'unbehauene Steine, zweimal im Jahr gekalkt'],
      ['Tamid 2:4–5', 'große Schichtung und zweite für das Ketoret'],
    ],
  },
  gasit: {
    stellen: [
      ['Middot 5:4', 'Sitz des großen Sanhedrin'],
      ['Joma 25a', 'halb im Heiligen, halb im Chol; Ort der Lose'],
      ['Tamid 5:1', 'hier liest man das Schma'],
    ],
  },
  schulchan: {
    stellen: [['Rambam Beit HaBechira 3:12', 'Maße; die Länge folgt der Länge des Hauses']],
  },
};

/** Räume und Außenanlagen (Kennungen aus src/data/raeume.js) */
const raum = {
  heichal: {
    stellen: [
      ['Schemot 26:35', 'Schulchan im Norden, Menora ihm gegenüber im Süden'],
      ['Tamid 6:1–3', 'Reinigen, Kohlen und Ketoret am goldenen Altar'],
    ],
  },
  roofbath: {
    stellen: [
      ['Joma 3:3–4', 'fünf Tewilot, Leinentuch, goldene Gewänder'],
      ['Joma 3:6–7', 'weiße Gewänder am Morgen und am Nachmittag'],
    ],
  },
  oils: {
    stellen: [
      ['Middot 2:5', 'südwestliche Kammer: Wein und Öl nach Abba Schaul'],
      ['Menachot 8:3–6', 'Herkunft und Güte von Öl und Wein'],
    ],
  },
  chavitin: {
    stellen: [
      ['Middot 1:4', 'die Kammer am Tor Nikanor'],
      ['Menachot 4:5', 'halb am Morgen, halb gegen Abend'],
      ['Rambam Temidin uMusafin 3:18–19', 'Kneten und Backen auch am Schabbat, Mahlen und Sieben nicht'],
    ],
  },
  inner: {
    stellen: [
      ['Joma 5:1–4', 'Ketoret und Sprengen im Innersten'],
      ['Joma 7:4', 'Herausholen von Löffel und Pfanne'],
      ['Wajikra 16:2', 'nicht zu jeder Zeit darf Aharon hineingehen'],
    ],
  },
  altar: {
    stellen: [
      ['Middot 3:1–4', 'Bau des Altars und der Rampe'],
      ['Tamid 2:1–5', 'Asche und Schichtung des Feuers'],
      ['Tamid 7:3', 'Darbringung und Weinguss'],
    ],
  },
  ulam: { stellen: [['Middot 3:6–8', 'Stufen, Öffnung, Balken und goldener Weinstock']] },
  bread: {
    stellen: [
      ['Middot 1:6', 'südöstliche Kammer des Beit HaMoked: Schaubrot'],
      ['Menachot 11:1–2', 'Kneten, Backen und Formen'],
      ['Menachot 11:9', 'am Freitag gebacken, am Schabbat der folgenden Woche gegessen'],
    ],
    meinung: [
      'Die vier Kammern: Middot 1:6 nennt für das Beit HaMoked Lämmer, Schaubrot, Altarsteine und den Abstieg zur Tewila; Tamid 3:3 nennt Lämmer, Siegel, Feuerraum und Schaubrot.',
    ],
  },
  women: {
    stellen: [
      ['Middot 2:5–6', 'Maße, vier Kammern, Empore und fünfzehn Stufen'],
      ['Sukka 5:2–4', 'die Nächte des Wasserschöpfens'],
    ],
  },
  levi: {
    stellen: [
      ['Tamid 7:3–4', 'Gesang beim Weinguss, die Psalmen der Woche'],
      ['Arachin 2:3–6', 'Zahl der Instrumente und Sänger'],
    ],
  },
  gazit: {
    stellen: [
      ['Middot 5:4', 'Sitz des großen Sanhedrin'],
      ['Sanhedrin 4:3', 'halbrunde Sitzordnung und die Schreiber'],
      ['Joma 25a', 'halb im Heiligen, halb im Chol; Ort der Lose'],
    ],
    meinung: ['Zahl der Schreiber: zwei; Rabbi Jehuda: drei (Sanhedrin 4:3).'],
  },
  stock: {
    stellen: [
      ['Tamid 3:4', 'Kammer der Geräte: 93 silberne und goldene'],
      ['Menachot 8:1', 'Herkunft des feinen Mehls'],
      ['Menachot 8:3–4', 'Herkunft und drei Güten des Öls'],
      ['Menachot 8:6', 'Herkunft des Weins'],
    ],
  },
  wood: {
    stellen: [
      ['Rambam Klei HaMikdasch 8:13', 'Leinen, Techelet, Argaman und Karmesin der Gewänder'],
      ['Middot 3:4', 'Steine des Altars, Kalken ohne eiserne Kelle'],
    ],
  },
  city_wall: { stellen: [['Jecheskel 48:30–35', 'die zwölf Tore nach den Stämmen']] },
  shiloach: {
    stellen: [
      ['Sukka 4:9', 'von hier schöpft man das Wasser für Sukkot'],
      ['Nechemja 3:15', 'die Mauer am Teich Schelach beim Garten des Königs'],
    ],
  },
  gihon: { stellen: [['Divrei HaYamim II 32:30', 'Chiskijahu leitet das Wasser des Gichon zur Stadt Davids']] },
  aqueduct: { stellen: [['Joma 31a', 'die Quelle Etam liegt 23 Ellen höher als der Boden der Asara']] },
  olives: { stellen: [['Secharja 14:4', 'der Ölberg »vor Jeruschalajim im Osten«']] },
  kidron: { stellen: [['II Schmuel 15:23', 'David überquert den Bach Kidron']] },
  gehinnom: { stellen: [['Jehoschua 15:8', 'das Tal Ben Hinnom an der Südseite Jeruschalajims']] },
  cedarGarden: { stellen: [['II Schmuel 5:11', 'Zedernholz von Chiram für das Haus Davids']] },
};

/** Landschaftsansichten von Jerusalem (Schlüssel aus LANDSCAPE_PRESETS); raum: dort steht der Text */
const landschaft = {
  overview: {
    text: 'Der Tempelberg, im Osten das Kidrontal, im Süden und Westen das Tal Gehinnom. Die Karte ist verdichtet: Wege, Häuser und Abstände sind vereinfacht.',
    stellen: [
      ['II Schmuel 15:23', 'der Bach Kidron auf dem Weg zur Wüste'],
      ['Jehoschua 15:8', 'das Tal Ben Hinnom an der Südseite Jeruschalajims'],
    ],
    annahme: ['Abstände, Häuser und Straßen sind ein verdichtetes Lernmodell.'],
  },
  shiloach: { raum: 'shiloach' },
  olives: { raum: 'olives' },
  water: { raum: 'aqueduct' },
  walls: { raum: 'city_wall' },
  david: { raum: 'royalCourt' },
  palace: { raum: 'royalAudience' },
  cedars: { raum: 'cedarGarden' },
  eastlink: { raum: 'eastApproach' },
  tribalroad: {
    text: 'Innen an der Stadtmauer verbindet eine Straße alle zwölf Stammestore mit dem Schiloach.',
    stellen: [['Jecheskel 48:30–35', 'die zwölf Tore nach den Stämmen; von einer Straße steht dort nichts']],
    annahme: ['Die Straße selbst und die Reihenfolge des Weges sind eine Ergänzung des Modells.'],
  },
  paraBridge: { schritt: 'Über das Kidrontal' },
};

/** Verse in Jehoschua 21 je Levitenstadt; Bezer, Jahza, Kedemot und Mefaat stehen genau im Bestand */
const VERSE = {
  13: 'hebron libnah',
  14: 'jattir eshtemoa',
  15: 'holon debir',
  16: 'ain juttah bethshemesh',
  17: 'gibeon geba',
  18: 'anathoth almon',
  21: 'shechem gezer',
  22: 'kibzaim bethhoron',
  23: 'eltekeh gibbethon',
  24: 'aijalon gathrimmon_dan',
  25: 'taanach gathrimmon_manasseh',
  27: 'golan beeshterah',
  28: 'kishion daberath',
  29: 'jarmuth engannim',
  30: 'mishal abdon',
  31: 'helkath rehob',
  32: 'kedesh hammothdor kartan',
  34: 'jokneam kartah',
  35: 'dimnah nahalal',
  38: 'ramothgilead mahanaim',
  39: 'heshbon jazer',
};
const stadt = {
  jerusalem: {
    text: 'David wohnt in der Burg und nennt sie Stadt Davids. Er baut sie ringsum aus.',
    stellen: [['II Schmuel 5:9', 'David wohnt in der Burg und nennt sie Stadt Davids']],
  },
  bethlehem: {
    text: 'Am Weg nach Efrat, »das ist Beit Lechem«, wurde Rachel begraben.',
    stellen: [['Bereschit 35:19', 'Rachel wird am Weg nach Efrat begraben, »das ist Beit Lechem«']],
  },
  shiloh: {
    text: 'In Schilo versammelte sich ganz Jisrael und stellte dort das Zelt der Begegnung auf.',
    stellen: [['Jehoschua 18:1', 'ganz Jisrael versammelt sich in Schilo; dort steht das Zelt']],
  },
  jericho: {
    text: 'Die Stadt war vor Jisrael fest verschlossen, bis der Ewige sie in Jehoschuas Hand gab.',
    stellen: [['Jehoschua 6:1–2', 'Jericho verschlossen vor Jisrael']],
  },
  beersheba: {
    text: 'Der Name erinnert an den Schwur, den Awraham und Awimelech hier leisteten.',
    stellen: [['Bereschit 21:31', 'Name des Ortes: dort schworen beide']],
  },
  dan: { stellen: [['Schoftim 18:29', 'die Stadt hieß früher Lajisch']] },
  elath: {
    text: 'Hafen am Schilfmeer: In Ezjon-Gewer bei Elot baute König Schlomo Schiffe.',
    stellen: [['I Melachim 9:26', 'Ezjon-Gewer bei Elot am Schilfmeer']],
  },
};
for (const [vers, namen] of Object.entries(VERSE))
  for (const id of namen.split(' '))
    stadt[id] = { stellen: [['Jehoschua 21:' + vers, 'im Verzeichnis der Levitenstädte']] };

/** Landschaften und Naturräume: Belegt ist der Name in der Schrift, nicht die Beschreibung des Geländes */
const land = {
  uebersicht: {
    text: 'Achtundvierzig Städte gehören den Levi’im, dreizehn davon den Kohanim. Sechs von ihnen sind besondere Zufluchtsstädte, drei auf jeder Seite des Jordans. Jeder Stamm gibt Städte aus seinem Gebiet ab.',
    stellen: [
      ['Jehoschua 21:41', 'zusammen achtundvierzig Städte'],
      ['Jehoschua 21:19', 'dreizehn Städte der Söhne Aharons'],
      ['Jehoschua 20:7–8', 'die sechs Zufluchtsstädte'],
    ],
    annahme: ['Küste, Flüsse, Gebirge und Abstände sind vereinfacht; alle Orte sind ungefähre Modelllagen.'],
  },
  galil: { geo: 'uppergalil', stellen: [['Jehoschua 20:7', 'Kedesch im Galil, im Bergland Naftalis']] },
  golan: { geo: 'golan', stellen: [['Devarim 4:43', 'Golan im Baschan für Menasche']] },
  shomron: { geo: 'shomron', stellen: [['I Melachim 16:24', 'Omri kauft den Berg und nennt die Stadt Schomron']] },
  judea: { geo: 'judea', stellen: [['Jehoschua 20:7', 'Chewron im Bergland Jehudas']] },
  shefela: {
    text: 'Niedriges Hügelland zwischen dem Bergland Jehudas und der Küstenebene.',
    stellen: [['Jehoschua 15:33–35', 'Städte in der Schefela']],
  },
  sharon: { geo: 'coastal', stellen: [['Divrei HaYamim I 27:29', 'die Rinder, die im Scharon weiden']] },
  negev: { geo: 'negev', stellen: [['Devarim 34:3', 'Mosche sieht den Negew']] },
  arava: { geo: 'arava', stellen: [['Devarim 2:8', 'der Weg der Arawa bei Elat und Ezjon-Gewer']] },
  gilead: {
    text: 'Bergland östlich des Jordans. Hier liegt Ramot im Gebiet Gads, eine der sechs Zufluchtsstädte.',
    stellen: [['Jehoschua 20:8', 'Ramot im Gilad aus dem Stamm Gad']],
  },
  plateau: {
    text: 'Hochebene östlich des Toten Meers. Hier liegt Bezer im Gebiet Re’uwens, eine der sechs Zufluchtsstädte.',
    stellen: [['Jehoschua 20:8', 'Bezer in der Wüste, in der Ebene (Mischor), aus dem Stamm Re’uwen']],
  },
  'geo:hermon': { stellen: [['Devarim 3:8–9', 'der Berg Chermon und seine Namen']] },
  'geo:uppergalil': { stellen: [['Jehoschua 20:7', 'Kedesch im Galil, im Bergland Naftalis']] },
  'geo:golan': { stellen: [['Devarim 4:43', 'Golan im Baschan für Menasche']] },
  'geo:kinneret': { stellen: [['Bamidbar 34:11', 'die Grenze am Ufer des Kinneret']] },
  'geo:carmel': { stellen: [['I Melachim 18:19–20', 'Elijahu versammelt Jisrael am Karmel']] },
  'geo:jezreel': { stellen: [['Jehoschua 17:16', 'das Tal Jisreel']] },
  'geo:coastal': { stellen: [['Divrei HaYamim I 27:29', 'die Rinder, die im Scharon weiden']] },
  'geo:shomron': { stellen: [['I Melachim 16:24', 'Omri kauft den Berg Schomron']] },
  'geo:jordan': { stellen: [['Bamidbar 34:12', 'die Grenze den Jarden hinab bis zum Salzmeer']] },
  'geo:judea': { stellen: [['Jehoschua 20:7', 'Chewron im Bergland Jehudas']] },
  'geo:judeandesert': { stellen: [['Jehoschua 15:61–62', 'Städte in der Wüste, darunter Ejn Gedi']] },
  'geo:deadsea': { stellen: [['Bamidbar 34:3', 'die Südgrenze beginnt am Ende des Salzmeers']] },
  'geo:negev': { stellen: [['Devarim 34:3', 'Mosche sieht den Negew']] },
  'geo:arava': { stellen: [['Devarim 2:8', 'der Weg der Arawa bei Elat und Ezjon-Gewer']] },
  'geo:eilat': { stellen: [['Devarim 2:8', 'der Weg an Elat vorbei']] },
  'geo:gulf': { stellen: [['I Melachim 9:26', 'Elot am Ufer des Schilfmeers']] },
};

/** Schritte der Themen nach dem Anfang ihres Titels, wo der Bestand nur ein ganzes Kapitel nennt oder falsch zählt */
const thema = {
  'Erklärung, Tenufa': {
    stellen: [
      ['Devarim 26:3–10', 'die Worte des Bringers; der Kohen nimmt den Korb'],
      ['Rambam Bikkurim 3:12', 'Korb auf der eigenen Schulter, Lesung und Schwingen'],
    ],
  },
  'Ma’aser Ani · zum Übergeben': {
    stellen: [
      ['Devarim 14:28–29', 'der Zehnt des dritten Jahres für Levi, Fremde, Waise und Witwe'],
      ['Rambam Ma’aser Scheni 1:1', 'im dritten und sechsten Jahr anstelle des zweiten Zehnts'],
    ],
  },
  'Ma’aser Ani · empfangen': {
    stellen: [['Devarim 14:28–29', 'der Zehnt des dritten Jahres für Levi, Fremde, Waise und Witwe']],
  },
  'Ernte & Erntejahr': {
    stellen: [
      ['Rambam Ma’aser 2:1', 'pflichtig ist, wer für sich selbst erntet'],
      ['Rambam Ma’aser Scheni 1:2', 'Grenztage des Erntejahrs'],
    ],
  },
  'Aufbereitung & Tevel': {
    stellen: [
      ['Rambam Ma’aser 3:1', 'nach Abschluss der Arbeit ist der Verzehr verboten'],
      ['Rambam Terumot 3:23', 'Reihenfolge der Abgaben'],
    ],
  },
  'Terumat Ma’aser': {
    stellen: [
      ['Bamidbar 18:26–28', 'der Zehnte vom Zehnten'],
      ['Rambam Terumot 3:12', 'der Levi trennt den Zehnten seines Zehnten ab'],
    ],
  },
  'Früchte oder Auslösung': {
    stellen: [
      ['Devarim 14:24–26', 'das Geld in die Hand binden'],
      ['Rambam Ma’aser Scheni 4:1', 'wie man auslöst'],
      ['Rambam Ma’aser Scheni 5:1', 'bei eigener Auslösung ein Fünftel mehr'],
    ],
  },
  'Zum jeweiligen Empfänger': {
    stellen: [
      ['Devarim 14:26–29', 'Freude am erwählten Ort, Zehnt für die Bedürftigen'],
      ['Bamidbar 18:21–24', 'der Zehnt für die Levi’im'],
    ],
  },
  'Übergabe & Verwendung': {
    stellen: [
      ['Rambam Ma’aser Scheni 2:1', 'Verzehr innerhalb der Mauer Jeruschalajims'],
      ['Devarim 14:26–29', 'Kauf mit dem Geld; der Zehnt des dritten Jahres'],
    ],
  },
  'Abschluss & Bi’ur': {
    stellen: [
      ['Devarim 26:12–15', 'die Worte des Bekenntnisses'],
      ['Rambam Ma’aser Scheni 11:1–8', 'Zeitpunkt, Bi’ur und Bekenntnis'],
    ],
  },
  'Schemitta · frei': {
    stellen: [
      ['Rambam Matnot Anijim 6:5', 'das Schemitta-Jahr ist ganz herrenlos: weder Teruma noch Zehnte'],
      ['Rambam Terumot 2:11', 'Herrenloses ist von Teruma und Zehnten frei'],
    ],
  },
  'Jahresnachwuchs sammeln': {
    stellen: [
      ['Rambam Bechorot 6:1', 'jedes zehnte Jungtier eines Jahres, nur Rinder und Kleinvieh'],
      ['Rambam Bechorot 7:1', 'das Sammeln im Pferch'],
    ],
  },
  'Die bestimmten Tiere': {
    stellen: [
      ['Wajikra 27:32–33', 'das zehnte unter dem Stab ist heilig'],
      ['Rambam Bechorot 6:4', 'das Fleisch gehört ganz den Besitzern, nichts davon den Kohanim'],
    ],
  },
  'Dem Kohen geben': {
    stellen: [
      ['Bamidbar 18:15–18', 'die Erstlinge gehören den Kohanim'],
      ['Rambam Bechorot 1:2', 'Darbringung; das Fleisch essen die Kohanim'],
    ],
  },
  'Der Kohen übernimmt': {
    stellen: [
      ['Mischna Bechorot 1:5', 'womit ausgelöst wird'],
      ['Rambam Bikkurim 12:2', 'das Lamm geht an den Kohen'],
    ],
  },
  'Siebter Tag · Untertauchen': {
    stellen: [
      ['Bamidbar 19:19', 'Tewila am siebten Tag, rein am Abend'],
      ['Rambam Para Aduma 11:2', 'Besprengung am dritten und siebten Tag, Tewila und Sonnenuntergang'],
    ],
  },
};

/** Die Stellen des Musaf je Tagesart stehen genau im Tagesplan (plan.items) und werden von dort gelesen. */
export const STELLEN = { dienst, ort, raum, landschaft, stadt, land, thema };
