// Bestandsliste: Jedes Bedienelement der klassischen Seite und sein Weg in »Betrachten«. Geprüft von tests/themen.mjs.
//
//   Kennung: { weg, in?, vorher?, wirkt?, statt? }
//
// Kennung  #id, [data-…=wert], [data-…] für erzeugte Listen, a@datei für Verweise in erzeugtem Text
// weg      Schritte im Browser: Knopf der Leiste, Text eines Eintrags, Selektor. »#feld=*« wählt in einem Auswahlfeld
//          einen anderen Wert und zählt zwei Schritte (öffnen, wählen); »⌨text« tippt etwas ein und zählt nicht.
// in       wo man dafür steht (sonst im Mikdash): Thema, »stadt« oder »raum:kennung«. Gezählt wird ab dort.
// vorher   Zustand, in dem es das Element überhaupt gibt (JavaScript)
// wirkt    Bedingung danach (JavaScript). Ohne sie muss das Element selbst den Klick oder die Änderung bekommen haben.
// statt    Grund: Das Element ist bewusst ersetzt, der Weg führt zum Ersatz.
// entfällt Grund: Es gibt bewusst keinen Weg.
const ORT = '.bt-ort',
  ZWEITER = '.bt-dienst', // Dienst, Ablauf oder Karte
  ZEIT = '.bt-zeit',
  MUSIK = '.bt-musik',
  MEHR = '.bt-mehr',
  ZURUECK = '.bt-zurueck';

const thema = (id, name) => ({
  weg: [ORT, 'Andere Themen', name],
  in: id === 'mikdash' ? 'jerusalem' : 'mikdash',
  wirkt: `P.l.country.scope === '${id}' && !P.o.roomView`,
});
const gegend = (id, name) => ({
  in: 'jerusalem',
  vorher: `P.w.setLandscape('${id === 'overview' ? 'temple' : 'overview'}')`,
  weg: [ORT, name],
});
// Abläufe stehen auf ihrem ersten Lehrfall; andere Lehrfälle blenden Felder aus.
const GRUNDFALL = `P.waehle('tithekind', 'produce'), P.waehle('firstbornkind', 'kosher')`;
const ablauf = (scope, ...ids) =>
  Object.fromEntries(ids.map((id) => [`#${id}`, { in: scope, vorher: GRUNDFALL, weg: [ZWEITER, `#${id}=*`] }]));
const taste = (scope, ...ids) =>
  Object.fromEntries(ids.map((id) => [`#${id}`, { in: scope, vorher: GRUNDFALL, weg: [ZWEITER, `#${id}`] }]));
const LEER = `for (const f of [roomsearch, citysearch]) (f.value = ''), f.dispatchEvent(new Event('input'))`; // Suche
const amZiel = { entfällt: 'Verweis im Text; er steht im selben Dialog oder unter »Mehr« der Erklärkarte' };
const geste = (name, statt, wirkt) => ({ geste: name, statt, wirkt });

export const ZUORDNUNG = {
  // ---- Kopf, Zeit, Tag ----
  '#oberflaechenwahl': {
    statt: 'Menü »Ansicht« mit denselben Ansichten',
    weg: ['.bt .ob-knopf', 'Klassisch'],
    wirkt: `P.r.aktuelle() === 'klassisch'`,
  },
  '#help': {
    statt: 'eigener kurzer Text für »Betrachten«, Modell und Quellen aus dem klassischen',
    weg: [MEHR, 'Anleitung'],
    wirkt: `modaltitle.textContent === 'Anleitung' && modal.open && !/Doppelklick|\\.bat/.test(modalbody.textContent)`,
  },
  '#full': { weg: [MEHR, 'Vollbild'] },
  '#time': { weg: [ZEIT, '.bt-tagregler⌨600'], statt: 'Regler im Zeit-Menü', wirkt: 'Math.floor(P.e.sim.h) === 10' },
  '#play': {
    statt: 'Pausenknopf im Zeit-Menü',
    vorher: 'P.z.setzeLauf(true)',
    weg: [ZEIT, '.bt-rundknopf'],
    wirkt: '!P.e.sim.running',
  },
  '#israelnow': {
    statt: 'gleicher Befehl im Zeit-Menü, läuft danach mit',
    weg: [ZEIT, 'Jetzt in Jerusalem'],
    wirkt: 'P.z.mitlaufend()',
  },
  '#next': {
    statt: 'gleicher Befehl im Zeit-Menü',
    vorher: 'P.e.sim.h = 7.01',
    weg: [ZEIT, 'Zum nächsten Dienst'],
    wirkt: 'P.e.sim.h > 7.02',
  },
  '#speed': {
    statt: 'vier benannte Stufen im Zeit-Menü',
    weg: [ZEIT, 'Ruhig'],
    wirkt: 'P.e.sim.speed === 8640',
  },
  '[data-step]': {
    statt: 'Dienstmenü nennt dieselben Dienste mit Uhrzeit',
    weg: [ZWEITER, 'Alle Dienste des Tages', '.ob-eintrag:nth-child(3)'],
    wirkt: 'Math.abs(P.e.sim.h - P.e.events[1].h) < 0.02 || Math.abs(P.e.sim.h - P.e.events[2].h) < 0.02',
  },
  '#mikdashdienst': {
    statt: 'Dienstmenü',
    weg: [ZWEITER, 'Alle Dienste des Tages', 'Ketoret'],
    wirkt: `/Ketoret/.test(P.e.events.filter((e) => e.h <= P.e.sim.h).pop().title)`,
  },
  '#mikdashtour': { weg: [ZWEITER, 'Dienst für Dienst'] },
  '#follow': { weg: [ZWEITER, 'Von Raum zu Raum'] },

  // ---- Bild und Kamera ----
  '#home': { in: 'jerusalem', weg: [ORT, 'Bild ausrichten'] },
  '#zoomin': geste('näher', 'Mausrad, zwei Finger oder Taste +', 'nachher.distance !== vorher.distance'),
  '#zoomout': geste('weiter', 'Mausrad, zwei Finger oder Taste −', 'nachher.distance !== vorher.distance'),
  '#turnleft': geste('drehen', 'Ziehen oder Taste Q', 'nachher.yaw !== vorher.yaw'),
  '#turnright': geste('drehen', 'Ziehen oder Taste E', 'nachher.yaw !== vorher.yaw'),
  '#pitch3': geste('neigen', 'Ziehen nach oben und unten oder Tasten R und F', 'nachher.pitch !== vorher.pitch'),
  '#viewbird': { weg: [ORT, 'Vogelperspektive'] },
  '#viewperspective': { vorher: `document.getElementById('viewbird').click()`, weg: [ORT, 'Vogelperspektive'] },
  '#vieworbit': { weg: [ORT, 'Rundfahrt'] },
  '#focuspoint': { weg: [ORT, 'Punkt heranziehen'] },
  '#labels': { weg: [MEHR, 'Ortsnamen im Bild'] },
  '#interior': { in: 'raum:heichal', weg: [MEHR, 'Wände öffnen'] },
  '#grafikwahl': { weg: [MEHR, 'Grafikqualität', '.ob-eintrag[aria-checked=false]'] },

  // ---- Mikdash ----
  '#mikdashort': { weg: [ORT, 'Alle Orte', 'Kijor'] },
  '[data-mikdashblick]': { weg: [ORT, 'Misbeach'], statt: 'Ort-Menü', wirkt: `P.a.mikdash.blick === 'altar'` },
  '#mikdashschnitt': { weg: [MEHR, 'Heichal öffnen'] },
  '#mikdashkammern': { weg: [MEHR, 'Lage der Kammern', 'Rambam'] },
  '#countrysources': { weg: [MEHR, 'Maße, Quellen, Annahmen'] },

  // ---- Themen ----
  '[data-scope=mikdash]': { ...thema('mikdash'), weg: [ZURUECK] },
  '[data-scope=jerusalem]': thema('jerusalem', 'Jerusalem'),
  '[data-scope=land]': thema('land', 'Ganzes Land'),
  '[data-scope=bikkurim]': thema('bikkurim', 'Bikkurim'),
  '[data-scope=moon]': thema('moon', 'Neumond'),
  '[data-scope=tithes]': thema('tithes', 'Zehntabgaben'),
  '[data-scope=firstborn]': thema('firstborn', 'Bechor'),
  '[data-scope=pidyon]': thema('pidyon', 'Pidjon HaBen'),
  '[data-scope=refuge]': thema('refuge', 'Ir Miklat'),
  '[data-scope=eglah]': thema('eglah', 'Eglah Arufah'),
  '[data-scope=para]': thema('para', 'Para Aduma'),

  // ---- Jerusalem ----
  '[data-landscape=overview]': gegend('overview', 'Umgebung'),
  '[data-landscape=temple]': gegend('temple', 'Tempelberg'),
  '[data-landscape=shiloach]': gegend('shiloach', 'Shiloach & Aufstieg'),
  '[data-landscape=olives]': gegend('olives', 'Ölberg'),
  '[data-landscape=eastlink]': gegend('eastlink', 'Ost-Verbindung'),
  '[data-landscape=paraBridge]': gegend('paraBridge', 'Para-Aduma-Übergang'),
  '[data-landscape=water]': gegend('water', 'Wasserwege'),
  '[data-landscape=walls]': gegend('walls', 'Stadtmauer'),
  '[data-landscape=tribalroad]': gegend('tribalroad', 'Stammesstraße'),
  '[data-landscape=david]': gegend('david', 'Davidstadt'),
  '[data-landscape=palace]': gegend('palace', 'Palast'),
  '[data-landscape=cedars]': gegend('cedars', 'Zederngarten'),
  '[data-room=city_wall]': { in: 'jerusalem', weg: [ORT, 'Zwölf Stadttore'] },
  '[data-room=royalAudience]': { in: 'jerusalem', weg: [ORT, '[aria-label=Betreten] .ob-eintrag:has-text("Palast")'] },
  '[data-room=cedarGarden]': {
    in: 'jerusalem',
    weg: [ORT, '[aria-label=Betreten] .ob-eintrag:has-text("Zederngarten")'],
  },
  '#landscapesources': { in: 'jerusalem', weg: [MEHR, 'Landschaft und Wasser'] },
  '#royalcitysources': { in: 'jerusalem', weg: [MEHR, 'Stadtmauer und Palast'] },
  '#routeinmodal': { in: 'jerusalem', weg: [MEHR, 'Stadtmauer und Palast', '#routeinmodal'] },
  '#focusmusic': { in: 'jerusalem', weg: [ORT, 'Levi’im und Musiker'] },
  '#focuswatch': { in: 'jerusalem', weg: [ORT, 'Wachen'] },
  '#gatedirectory': { in: 'jerusalem', weg: [ORT, 'Tore des Tempels'] },
  '#tribalroute': { in: 'jerusalem', weg: [ORT, 'Tore → Shiloach'] },
  '#gatemodel': { in: 'jerusalem', weg: [ORT, '[aria-label="Namen der Tore"] .ob-eintrag[aria-checked=false]'] },
  '#visionwater': { in: 'jerusalem', weg: [ORT, 'Wasser nach Osten'] },

  // ---- Räume ----
  '#allrooms': {
    statt: 'Raumverzeichnis mit Suche statt des Dialogs',
    weg: [ORT, 'Kammern von innen'],
    wirkt: `!!document.querySelector('.bt-tafel #roomlist [data-room=moked]')`,
  },
  '#roomsearch': {
    weg: [ORT, 'Kammern von innen', '#roomsearch⌨Heichal'],
    wirkt: `document.querySelectorAll('#roomlist [data-room]').length < 20`,
  },
  '[data-room]': {
    vorher: LEER,
    weg: [ORT, 'Kammern von innen', '#roomlist [data-room=moked]'],
    wirkt: `P.o.roomView === 'moked'`,
  },
  '[data-fixture]': {
    in: 'raum:moked',
    weg: [ORT, '[aria-label=Einrichtung] .ob-eintrag'],
    statt: 'Einrichtung im Ort-Menü; antippen im Bild geht auch',
    wirkt: 'P.o.selectedFixture === 0',
  },
  '#backmap': { in: 'raum:moked', weg: [ZURUECK], statt: 'Knopf »Zurück«', wirkt: '!P.o.roomView' },
  '#roomanimplay': { in: 'raum:moked', weg: [ORT, 'Bewegung im Raum'] },
  '#roomanimspeed': { in: 'raum:moked', weg: [ORT, 'Tempo der Bewegung', '.ob-eintrag[aria-checked=false]'] },
  '#gotoYK': {
    weg: [ZWEITER, 'Festtage, anderer Tag', 'Eintritt ins Allerheiligste'],
    wirkt: `P.o.roomView === 'inner' && P.e.plan.fest.code.includes('yk')`,
  },

  // ---- Land und Stadt ----
  '#citysearch': {
    in: 'land',
    weg: [ORT, 'Stadt suchen', '#citysearch⌨Hebron'],
    wirkt: `document.querySelectorAll('#citylist [data-city]').length === 1`,
  },
  '[data-city]': {
    vorher: LEER,
    in: 'land',
    weg: [ORT, 'Stadt suchen', '#citylist [data-city=hebron]'],
    wirkt: `P.l.country.city === 'hebron'`,
  },
  'summary@index.html': { in: 'land', weg: [ORT, 'Stadt suchen', '#citydirectory > summary'] },
  '#cityfilter': { in: 'land', weg: [ZWEITER, 'Zufluchtsstädte'] },
  '#landoverview': { in: 'land', weg: [ORT, 'Das ganze Land'] },
  '#landanimation': { in: 'land', weg: [ZWEITER, 'Bewegung'] },
  '#placechoice': { in: 'land', weg: [ORT, 'Regionen', '.ob-eintrag:nth-child(3)'] },
  '#placefocus': { in: 'land', weg: [ORT, 'Berge, Täler', '.ob-eintrag:nth-child(3)'] },
  '#placecity': { in: 'land', weg: [ORT, 'Jericho'] },
  '#cityview': { in: 'stadt', weg: [ZWEITER, 'Stadttor'] },
  '#layercover': { in: 'land', weg: [ZWEITER, 'Wald'] },
  '#layergeology': { in: 'land', weg: [ZWEITER, 'Gestein'] },
  '#layeragriculture': { in: 'land', weg: [ZWEITER, 'Landwirtschaft'] },
  '#geosources': { in: 'land', weg: [MEHR, 'Relief und Gestein'] },
  '#citybackbuilding': { in: 'stadt', vorher: 'P.l.country.cityBuilding = 0', weg: [ZWEITER, 'Haus verlassen'] },
  '#citydetails': { in: 'stadt', weg: [ZWEITER, 'Ort und Quellen'] },
  '#citystartbik': { in: 'stadt', weg: [ZWEITER, 'Bikkurim'] },
  '#citystarttithe': { in: 'stadt', weg: [ZWEITER, 'Zehntabgaben'] },
  '#citystartfirstborn': { in: 'stadt', weg: [ZWEITER, 'Erstgeburt'] },
  '#citystartrefuge': { in: 'stadt', weg: [ZWEITER, 'Ir Miklat'] },
  '[data-bik-origin]': { in: 'stadt', weg: [ZWEITER, 'Ort und Quellen', '[data-bik-origin]'] },
  '[data-tithe-origin]': { in: 'stadt', weg: [ZWEITER, 'Ort und Quellen', '[data-tithe-origin]'] },

  // ---- Bikkurim ----
  ...taste('bikkurim', 'bikplay', 'bikprev', 'biknext', 'bikfollow'),
  ...ablauf('bikkurim', 'bikstage', 'bikspeed', 'bikorigin', 'bikseason', 'bikpresenter', 'bikbasket'),
  '[data-species]': { in: 'bikkurim', weg: [ZWEITER, '[data-species="0"]'] },
  '#bikdetailclose': {
    in: 'bikkurim',
    vorher: `P.u.activateCountryTarget({ kind: 'mark', extra: 'mark' })`,
    weg: ['#bikdetailclose'],
    wirkt: '!modal.open',
  },

  // ---- Abläufe ----
  ...taste('moon', 'ritualplay', 'ritualprev', 'ritualnext', 'ritualfollow'),
  ...ablauf('moon', 'ritualstage', 'ritualspeed', 'mooncase', 'moonsignal'),
  '#expansionsources': { in: 'moon', weg: [MEHR, 'Quellen zum Thema'] },
  ...ablauf('tithes', 'tithekind', 'titheyear', 'titheorigin'),
  '#titheamount': {
    in: 'tithes',
    vorher: GRUNDFALL,
    weg: [ZWEITER, '#titheamount⌨500'],
    wirkt: `titheamount.value === '500'`,
  },
  '#titheanimal': { in: 'tithes', vorher: `P.waehle('tithekind', 'animals')`, weg: [ZWEITER, '#titheanimal=*'] },
  ...taste('tithes', 'titheredeem'),
  ...ablauf('firstborn', 'firstbornkind', 'firstbornanimal', 'firstbornstatus', 'firstbornorigin'),
  '#donkeyway': { in: 'firstborn', vorher: `P.waehle('firstbornkind', 'donkey')`, weg: [ZWEITER, '#donkeyway=*'] },
  '#donkeyseh': {
    in: 'firstborn',
    vorher: `P.waehle('firstbornkind', 'donkey'), P.waehle('donkeyway', 'redeem')`,
    weg: [ZWEITER, '#donkeyseh=*'],
  },
  ...ablauf('pidyon', 'pidyoncase', 'pidyoncalendar'),
  ...ablauf('refuge', 'refugecity', 'refugeorigin', 'refugecase', 'refugehp'),
  ...ablauf('eglah', 'eglahcase', 'eglahpopulation'),
  ...taste('para', 'parareplay', 'parabridge', 'paraking', 'paraloop'),
  '[data-para-step]': {
    vorher: 'parareplay.click()',
    in: 'para',
    statt: 'Schrittliste im Ablauf-Menü, dieselben 16 Schritte',
    weg: [ZWEITER, '#ritualstage=*'],
    wirkt: `Number(ritualstage.value) > 0`,
  },

  // ---- Musik ----
  '#musikan': { weg: [MUSIK, '#musikan'] },
  '#musikweiter': { vorher: `musikan.click()`, weg: [MUSIK, '#musikweiter'] },
  '#musiklaut': { weg: [MUSIK, '#musiklaut⌨30'], wirkt: `musiklaut.value === '30'` },
  '#musikart': { weg: [MUSIK, '#musikart=*'] },
  '#musikseite': { vorher: `musikan.click()`, weg: [MUSIK, '#musikseite'] },

  // ---- Verwaltung ----
  '#calendar': {
    statt: 'gleicher Kalender, direkt im Menü',
    weg: [MEHR, 'Kalender'],
    wirkt: `modal.open && !!document.querySelector('[data-date]')`,
  },
  '#chooseyear': { weg: [MEHR, 'Kalender', '#chooseyear⌨5788'], wirkt: `chooseyear.value === '5788'` },
  '#showyear': { weg: [MEHR, 'Kalender', '#showyear'] },
  '[data-date]': { weg: [MEHR, 'Kalender', '[data-date]'] },
  '#report': {
    statt: 'gleiche Bilanz, direkt im Menü',
    weg: [MEHR, 'Jahresbilanz'],
    wirkt: `modal.open && /Jahresbilanz/.test(modaltitle.textContent)`,
  },
  '[data-month]': { weg: [MEHR, 'Monate und Stand', '[data-month]:nth-child(3)'] },
  '#demand': { weg: [MEHR, 'Vorräte', '#demand'] },
  '#loop': { weg: [MEHR, 'Sicherung', '#loop'] },
  '#export': { weg: [MEHR, 'Sicherung', '#export'] },
  '#importbtn': { weg: [MEHR, 'Sicherung', '#importbtn'] },
  '#importfile': { weg: [MEHR, 'Sicherung', '#importbtn'] },
  'a@index.html': { weg: [MEHR, 'Sicherung', '#archivlink a'] },
  '#reset': { weg: [MEHR, 'Neues Jahr'] },
  '#resyear': { weg: [MEHR, 'Neues Jahr', '#resyear⌨5788'], wirkt: `resyear.value === '5788'` },
  '#doreset': { weg: [MEHR, 'Neues Jahr', '#doreset'] },
  '#close': { weg: [MEHR, 'Anleitung', '#close'], wirkt: '!modal.open' },

  // ---- Verweise in erzeugten Texten ----
  'a@src/ui/para.js': amZiel,
  'a@src/ui/erstgeburt.js': amZiel,
  'a@src/ui/riten.js': amZiel,
  'a@src/ui/stadtquellen.js': amZiel,
  'a@src/ui/recht.js': amZiel,
  'a@src/ui/land.js': amZiel,
  'a@src/scene/landschaft.js': amZiel,
  'a@src/scene/tore-wachen.js': amZiel,
  'a@src/simulation/engine.js': { entfällt: 'unsichtbarer Hilfsverweis, mit dem »Sicherung« die Datei speichert' },
};
