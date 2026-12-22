// Bedienung: Ir Miklat, Eglah Arufah
import './erstgeburt.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $ } from '../simulation/tagesablauf.js';
import { closeModal, modal } from '../simulation/engine.js';
import { EXTRA_SITES, LAND_CITIES, LAND_CITY_BY_ID, country } from '../data/orte.js';
import { ritual, ritualJump, ritualPhase, ritualState, ritualStepData } from '../data/riten.js';
import {
  EGLAH_STAGES,
  REFUGE_CASES,
  REFUGE_STAGES,
  eglahMeasurements,
  eglahOutcome,
  eglahResponsible,
  eglahStepData,
  refugeCity,
  refugeOutcome,
  refugeStepData,
} from '../data/recht.js';
import { setCountryScope } from './land.js';
import { numberDE } from './riten.js';

function updateJusticeUI() {
  const refuge = country.scope === 'refuge',
    r = ritualState(),
    p = ritualPhase(),
    s = ritualStepData(),
    steps = refuge ? REFUGE_STAGES : EGLAH_STAGES;
  for (const id of [
    'moonsettings',
    'tithesettings',
    'firstbornsettings',
    'pidyonsettings',
    'titheledger',
    'firstbornledger',
  ])
    $(id).hidden = true;
  $('refugesettings').hidden = !refuge;
  $('eglahsettings').hidden = refuge;
  $('justiceledger').hidden = false;
  $('vieweyebrow').textContent = refuge ? 'IR MIKLAT · עיר מקלט' : 'EGLAH ARUFAH · עגלה ערופה';
  $('viewtitle').textContent = s[0];
  $('ritualtitle').textContent = p.stage + 1 + ' / 10 · ' + s[0];
  $('ritualdescription').textContent = s[1];
  $('ritualsource').textContent = s[2];
  $('ritualplay').textContent = r.running ? 'Ⅱ Ablauf pausieren' : '▶ Ablauf fortsetzen';
  $('ritualfollow').checked = r.follow;
  $('ritualspeed').value = r.speed;
  $('ritualprogress').style.width = p.u * 100 + '%';
  const optionKey = country.scope + ':' + r.case + ':' + r.hp + ':' + r.population;
  if ($('ritualstage').dataset.options !== optionKey) {
    $('ritualstage').innerHTML = steps
      .map(
        (x, i) => `<option value="${i}">${i + 1}. ${esc((refuge ? refugeStepData(i) : eglahStepData(i))[0])}</option>`,
      )
      .join('');
    $('ritualstage').dataset.options = optionKey;
  }
  $('ritualstage').value = p.stage;
  let rows = [];
  if (refuge) {
    const o = refugeOutcome(p.stage, p.u);
    $('countrybadge').textContent = refugeCity().name + ' · ' + REFUGE_CASES[r.case];
    rows = [
      [
        'Gericht',
        !o.judged
          ? 'Prüfung ausstehend'
          : o.eligible
            ? 'Galut-pflichtig'
            : o.free
              ? 'Keine Galut'
              : 'Kein Galut-Schutz',
      ],
      [
        'Aufenthalt',
        o.released
          ? 'Heimkehr erlaubt'
          : o.exile
            ? 'Wohnen in der Ir Miklat'
            : p.stage < 3
              ? 'Flucht & erste Aufnahme'
              : o.free
                ? 'Freigabe'
                : 'Verfahren',
      ],
      [
        'Kohen Gadol',
        r.hp === 'none'
          ? 'Beim Urteil kein Amtsinhaber'
          : (o.deathNotice && p.u >= 0.5) || o.released
            ? 'Tod im Lehrfall'
            : r.hp === 'alive'
              ? 'Lebt · keine Heimkehr'
              : 'Lebt bis zum Zeitsprung',
      ],
    ];
    $('ritualcounter').textContent = o.released
      ? 'Galut beendet · Rückkehr geschützt'
      : o.exile
        ? 'Schutzgebiet beachten · kein Loskauf der Galut'
        : 'Flucht → Gericht → Entscheidung';
    $('ritualnote').textContent =
      'Sechs besondere Städte, je drei westlich und östlich des Jordans. Die weiteren 42 Levitenstädte besitzen zusätzliche Aufnahmeregeln. Historischer Lehrfall: Wege, Häuser und 2000-Amot-Linie sind schematisch. Der Tod des Kohen Gadol ist ein gewählter Zeitsprung, kein jährlich angesetztes Ereignis.';
  } else {
    const o = eglahOutcome(p.stage, p.u),
      city = eglahResponsible();
    $('countrybadge').textContent = o.cancelled
      ? 'Täter identifiziert · lebende Färse'
      : o.known
        ? 'Täter später gefunden · Gericht bleibt zuständig'
        : 'Unbekannter Täter · Verantwortung der Gemeinschaft';
    rows = [
      [
        'Stadt',
        p.stage < 2
          ? 'Messung folgt'
          : city.name + (r.population === 'majority' ? ' · Mehrheit' : ' · gleiche Bevölkerung'),
      ],
      [
        'Färse',
        o.buried
          ? 'Am Ort begraben'
          : o.dead
            ? 'Nach Arifa'
            : o.cancelled
              ? 'Lebend zurück zur Herde'
              : p.stage < 3
                ? 'Noch nicht bereitgestellt'
                : 'Ohne Arbeit / Joch',
      ],
      [
        'Verantwortung',
        o.prosecution
          ? 'Gerichtliches Verfahren'
          : o.soilForbidden
            ? 'Bodenarbeit & Aussaat verboten'
            : p.stage >= 4 && !o.cancelled
              ? 'Kein Nutzen an der Färse'
              : 'Tat aufklären',
      ],
    ];
    $('ritualcounter').textContent =
      p.stage === 1 || p.stage === 2
        ? eglahMeasurements()
            .map((c) => c.name + ': ' + numberDE(c.distance) + ' ME · ' + c.population + ' Einwohner')
            .join(' · ')
        : o.cancelled
          ? 'Keine Arifa · keine rituelle Händewaschung'
          : p.stage === 6
            ? 'Stadtälteste waschen · Kohanim sprechen danach'
            : p.stage === 7
              ? 'Älteste: Unsere Hände vergossen dieses Blut nicht; unsere Augen sahen es nicht.'
              : p.stage === 8
                ? 'Kohanim: Sühne für Dein Volk Israel.'
                : 'Feldfund → Messung → Stadt → Nachal Eitan';
    $('ritualnote').textContent =
      'Städte A–C, Bevölkerungen und Strecken sind fiktive Vergleichswerte in Modelleinheiten (ME), keine Landvermessung. Geeignete Gerichte und weitere Voraussetzungen sind angenommen; Jerusalem ist ausgenommen. Nachal Eitan folgt hier Rambam. In der Mischna erscheint auch das harte Tal. Keine Tempelgabe und keine Rote Kuh.';
  }
  $('justiceledger').innerHTML = rows
    .map(([name, value]) => `<div><small>${esc(name)}</small><b>${esc(value)}</b></div>`)
    .join('');
}
function startRefuge(city = refugeCity().id) {
  if (!LAND_CITY_BY_ID.get(city)?.refuge) return;
  if ($('modal').open) closeModal();
  const r = ritual.refuge;
  r.city = city;
  if (r.origin === city) r.origin = 'bethlehem';
  r.clock = 0;
  r.running = true;
  r.follow = true;
  $('refugecity').value = city;
  $('refugeorigin').value = r.origin;
  setCountryScope('refuge');
}
function justiceSources() {
  modal(
    'Ir Miklat & Eglah Arufah · Quellen',
    `<p>Diese zwei Verfahren haben verschiedene Auslöser: bei Ir Miklat ist der Tötende bekannt; bei Eglah Arufah ist die Tat zunächst ungeklärt. Die Ansichten folgen den angegebenen Tora-Stellen, der Mischna und Rambams halachischem Modell. Sie bilden keinen bestimmten historischen Vorfall ab.</p><p><b>Ir Miklat:</b> Aufnahme und Urteil sind getrennt. Schogeg, Nähe zu Ones, schwere Fahrlässigkeit und Vorsatz führen zu verschiedenen Ergebnissen. Der Aufenthalt des gewählten Grundfalls endet mit dem Tod des beim Urteil maßgeblichen Kohen Gadol. Ohne maßgeblichen Hohenpriester beim Urteil gilt ein anderer Ausgang. Der Techum schützt ebenfalls; gewohnt wird in der Stadt. Torgebäude, Gerichtssaal und Laufwege sind Modelle.</p><p><b>Eglah Arufah:</b> Fünf Mitglieder des großen Gerichts messen; Stadtälteste führen das weitere Verfahren aus. Jerusalem und Städte ohne geeigneten Gerichtshof werden bei der Messung nicht berücksichtigt. In den auswählbaren Fällen sind sonstige Voraussetzungen angenommen. Gleiche Bevölkerung macht Nähe maßgeblich; die größere Bevölkerung kann Vorrang haben. Die örtlich gezeigten fünf Stadtältesten und zwei Kohanim stehen für die jeweiligen Gruppen; diese Zahlen bestimmen nicht deren vollständige Teilnehmerzahl.</p><p>Die Bachansicht folgt Rambams kräftiger Strömung; Mischna Sotah 9:5 erklärt Eitan als hartes Tal. Die Arifa ist eine Tötung am Nacken von hinten, traditionell „Genickbrechen“ genannt. Die Symbolszene bleibt verdeckt. Händewaschung und Erklärung gehören den Stadtältesten, die Sühnebitte den Kohanim. Ein vorher identifizierter Täter verhindert Arifa; spätere Identifizierung beseitigt seine gerichtliche Verantwortung nicht. Der Ablauf verändert keine Jahresbestände.</p><div class="source-links">${[['Bamidbar 35', 'https://www.sefaria.org/Numbers.35'], ['Devarim 19', 'https://www.sefaria.org/Deuteronomy.19'], ['Jehoschua 20 · sechs Namen', 'https://www.sefaria.org/Joshua.20'], ['Devarim 21:1–9', 'https://www.sefaria.org/Deuteronomy.21.1-9'], ['Mischna Makkot 2', 'https://www.sefaria.org/Mishnah_Makkot.2'], ['Mischna Sotah 9', 'https://www.sefaria.org/Mishnah_Sotah.9'], ...Array.from({ length: 6 }, (_, i) => ['Rambam Rotzeach ' + (i + 5), 'https://www.chabad.org/library/article_cdo/aid/' + (1088921 + i) + '/jewish/Rotzeach-uShmirat-Nefesh-Chapter-' + (i + 5) + '.htm'])].map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`).join('')}</div>`,
  );
}
function justiceDetail(kind) {
  const s = ritualStepData(),
    texts = {
      sign: 'Die vorbereiteten Zufahrten besitzen Wegweiser „מקלט מקלט“. Kontrolle und Reparatur erfolgen am 15. Adar. · Rambam Rotzeach 8:5–6',
      boundary:
        'Der Techum von 2000 Amot gehört zum Schutzgebiet; der Wohnort bleibt die Stadt. Die gestrichelte Modelllinie ist nicht maßstäblich. · Rambam Rotzeach 8:11',
      study:
        'Lernen gehört zum Leben in der Zuflucht; im Schülerfall wird auch sein Lehrer ins Exil geschickt. · Rambam Rotzeach 7:1',
      stream:
        'Hier ist Nachal Eitan nach Rambam als kräftiger Wasserlauf dargestellt. Mischna Sotah 9:5 nennt ein hartes Tal.',
      washing:
        'Stadtgericht und Stadtälteste waschen die Hände über der Färse; anschließend erklären sie sich. Die Kohanim sprechen die Sühnebitte. · Devarim 21:6–8',
      heifer:
        'Weibliches Jungtier, höchstens zwei Jahre alt. Keine verrichtete Arbeit und kein getragenes Joch im angenommenen Fall. · Rambam Rotzeach 10:2–4',
      court:
        'Das Gericht prüft die Umstände. Zuflucht bedeutet keine automatische Strafbefreiung. · Mischna Makkot 2:6',
    };
  modal(
    s[0],
    `<p>${esc(texts[kind] || s[1])}</p><p class="source">${esc(s[2])}</p><p>Die Kamera kann frei gedreht, geneigt und auf einen einzelnen Punkt herangezogen werden.</p>`,
  );
}
for (const [id, scope, key] of [
  ['refugecity', 'refuge', 'city'],
  ['refugeorigin', 'refuge', 'origin'],
  ['refugecase', 'refuge', 'case'],
  ['refugehp', 'refuge', 'hp'],
  ['eglahcase', 'eglah', 'case'],
  ['eglahpopulation', 'eglah', 'population'],
])
  $(id).onchange = (e) => {
    ritual[scope][key] = e.target.value;
    if (scope === 'refuge' && ritual.refuge.city === ritual.refuge.origin) {
      ritual.refuge.origin = 'bethlehem';
      $('refugeorigin').value = 'bethlehem';
    }
    ritualJump(0);
  };
$('refugecity').innerHTML = LAND_CITIES.filter((c) => c.refuge)
  .map((c) => `<option value="${c.id}">${esc(c.name)} · ${c.he}</option>`)
  .join('');
$('refugecity').value = 'hebron';
$('refugeorigin').innerHTML = [...EXTRA_SITES, ...LAND_CITIES]
  .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
  .join('');
$('refugeorigin').value = 'bethlehem';
$('citystartrefuge').onclick = () =>
  startRefuge(LAND_CITY_BY_ID.get(country.city)?.refuge ? country.city : ritual.refuge.city);

export { justiceDetail, justiceSources, updateJusticeUI };
