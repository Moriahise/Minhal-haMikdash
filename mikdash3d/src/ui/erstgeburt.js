// Bedienung: Erstgeburt, Pidjon HaBen, Geologie
import './riten.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $ } from '../simulation/tagesablauf.js';
import { closeModal, modal } from '../simulation/engine.js';
import { scene3d } from '../scene/mesh3d.js';
import { EXTRA_SITES, LAND_CITIES, LAND_SITE_BY_ID, country, landXY } from '../data/orte.js';
import { GEO_BY_ID, GEO_FEATURES, GEO_ROCKS, geoWater3, landHeight } from '../scene/gelaende.js';
import {
  PIDYON_CASES,
  PIDYON_STAGES,
  firstbornOutcome,
  firstbornSteps,
  pidyonCoins,
  pidyonEligible,
  ritual,
  ritualJump,
  ritualPhase,
  ritualState,
  ritualStepData,
} from '../data/riten.js';
import { updateCamera3UI } from './kamera.js';
import { setCountryScope, updateCountryUI } from './land.js';

function updateFirstbornUI() {
  const pid = country.scope === 'pidyon',
    r = ritualState(),
    p = ritualPhase(),
    s = ritualStepData(),
    steps = pid ? PIDYON_STAGES : firstbornSteps();
  $('vieweyebrow').textContent = pid ? 'PIDJON HABEN · פדיון הבן' : 'BECHOR & PETER CHAMOR · בכור ופטר חמור';
  $('viewtitle').textContent = s[0];
  $('ritualplay').textContent = r.running ? 'Ⅱ Ablauf pausieren' : '▶ Ablauf fortsetzen';
  $('ritualfollow').checked = r.follow;
  $('ritualspeed').value = r.speed;
  $('ritualtitle').textContent = p.stage + 1 + ' / 10 · ' + s[0];
  $('ritualdescription').textContent = s[1];
  $('ritualsource').textContent = s[2];
  $('ritualprogress').style.width = p.u * 100 + '%';
  $('moonsettings').hidden = true;
  $('tithesettings').hidden = true;
  $('titheledger').hidden = true;
  $('firstbornsettings').hidden = pid;
  $('pidyonsettings').hidden = !pid;
  $('firstbornledger').hidden = false;
  const optionKey = pid ? 'pidyon' : 'firstborn:' + r.kind + ':' + r.way;
  if ($('ritualstage').dataset.options !== optionKey) {
    $('ritualstage').innerHTML = steps.map((x, i) => `<option value="${i}">${i + 1}. ${esc(x[0])}</option>`).join('');
    $('ritualstage').dataset.options = optionKey;
  }
  $('ritualstage').value = p.stage;
  let rows = [];
  if (pid) {
    const eligible = pidyonEligible(),
      coins = pidyonCoins(p.stage, p.u),
      day =
        p.stage < 2
          ? 1
          : p.stage === 2
            ? Math.min(30, 1 + Math.floor(p.u * 30))
            : r.calendar === 'shabbat' && (p.stage > 3 || (p.stage === 3 && p.u >= 0.6))
              ? 32
              : 31;
    $('countrybadge').textContent = eligible ? 'Sohn → 30 Tage → fünf Selaim → Kohen' : 'Befreiter Familienfall';
    $('ritualcounter').textContent = eligible
      ? (p.stage === 3 && r.calendar === 'shabbat' && p.u < 0.6
          ? 'Tag 31 · Schabbat · Übergabe wartet'
          : 'Lebenstag ' + day + ' im Zeitschema') +
        ' · ' +
        coins.kohen +
        ' / 5 Selaim beim Kohen'
      : 'Keine Auslösung in diesem Fall';
    rows = eligible
      ? [
          ['Vater', coins.father + ' Selaim'],
          ['Kohen', coins.kohen + ' Selaim'],
          ['Sohn', coins.kohen === 5 ? 'Ausgelöst' : p.stage < 3 ? 'Wartezeit' : 'Noch nicht ausgelöst'],
        ]
      : [
          ['Familienfall', PIDYON_CASES[r.case]],
          ['Münzübergaben', '0'],
          ['Ergebnis', 'Befreit'],
        ];
    $('ritualnote').textContent =
      'Vereinfachter Fall mit jüdischen Eltern und unverändertem Familienstatus. Frühere Fehlgeburten und weitere Sonderfälle benötigen eigene Prüfung. Modellmünzen zeigen fünf Selaim, keine modernen Geldbeträge. Der Ablauf läuft unabhängig vom Jahresdienst.';
  } else {
    const donkey = r.kind === 'donkey',
      o = firstbornOutcome(p.stage, p.u);
    $('firstbornanimallabel').hidden = donkey;
    $('donkeywaylabel').hidden = !donkey;
    $('donkeysehlabel').hidden = !donkey || r.way === 'arifah';
    if ($('firstbornstatus').options) {
      $('firstbornstatus').options[1].disabled = donkey;
      $('firstbornstatus').options[0].textContent = donkey
        ? 'Männlicher Eselerstling · pflichtig'
        : 'Männlicher Erstling · ohne Makel';
    }
    $('countrybadge').textContent = !o.eligible
      ? 'Kein Bechor im ausgewählten Fall'
      : donkey
        ? r.way === 'arifah'
          ? 'Peter Chamor · Arifa-Zweig'
          : 'Peter Chamor · Auslösung mit Seh'
        : r.status === 'blemish'
          ? 'Bechor · anerkannter Makel'
          : 'Bechor → Kohen → Tempel';
    if (donkey) {
      rows = [
        ['Esel', o.buried ? 'Begraben' : o.dead ? 'Nach Arifa' : o.redeemed ? 'Ausgelöst' : 'Beim Besitzer'],
        [
          'Seh',
          r.way === 'arifah' || !o.eligible
            ? 'Keine Übergabe'
            : o.kohenSeh
              ? 'Beim Kohen'
              : o.redeemed
                ? 'Für den Kohen bestimmt'
                : 'Noch nicht bestimmt',
        ],
        ['Nutzung', !o.eligible ? 'Gewöhnlicher Nachwuchs' : o.benefit ? 'Nach Auslösung erlaubt' : 'Verboten'],
      ];
      $('ritualcounter').textContent = !o.eligible
        ? 'Erstgeburtsweg entfällt'
        : r.way === 'arifah'
          ? 'Arifa → Begraben · kein Nutzen'
          : o.redeemed
            ? 'Esel frei · Seh für den Kohen'
            : 'Auslösung hat Vorrang · Nutzen am Esel noch gesperrt';
    } else {
      rows = [
        ['Status', !o.eligible ? 'Kein Bechor' : r.status === 'blemish' ? 'Bleibender Makel' : 'Geheiligt'],
        ['Empfänger', o.eligible && p.stage >= 4 ? 'Kohen' : 'Besitzer versorgt'],
        [
          'Abschluss',
          o.meatRecipient
            ? 'Fleisch für Kohanim'
            : r.status === 'blemish'
              ? 'Kein Tempelopfer'
              : o.altar
                ? 'Altardienst'
                : 'Vorbereitung',
        ],
      ];
      $('ritualcounter').textContent = 'Erstgeburt der Mutter · keine Zehntzählung · Bechor nicht auf Geld auslösen';
    }
    $('ritualnote').textContent = donkey
      ? 'Abgabenpflichtiger Fall eines Israeliten, ohne geteiltes Eigentum. Peter Chamor kann ab Geburt ausgelöst werden; die 31-Tage-Wartezeit des Pidjon HaBen gilt hier nicht. Arifa ist symbolisch verdeckt; Tod und Begräbnis werden als eigener Zweig dargestellt.'
      : 'Tempelzeitlicher Lehrfall in Eretz Jisrael. Die acht Tagessteine stehen für das früheste Opferalter; Pflege und Übergabe werden zeitlich verdichtet. Ein bleibender Makel wird fachkundig anerkannt. Kennzeichnung, Architektur und Reisezeiten sind Modellannahmen.';
  }
  $('firstbornledger').innerHTML = rows
    .map(([name, value]) => `<div><small>${esc(name)}</small><b>${esc(String(value))}</b></div>`)
    .join('');
}
function startFirstborn(origin = country.city || ritual.firstborn.origin) {
  if (!LAND_SITE_BY_ID.has(origin)) return;
  if ($('modal').open) closeModal();
  const r = ritual.firstborn;
  r.origin = origin;
  r.clock = 0;
  r.running = true;
  r.follow = true;
  $('firstbornorigin').value = origin;
  setCountryScope('firstborn');
}
function firstbornSources() {
  modal(
    'Erstgeburt & Pidjon HaBen · Quellen',
    `<p>Die Lehrfälle trennen Bechor, Peter Chamor und Pidjon HaBen. Die Entstehung des Status bei der mütterlichen Erstgeburt und die Empfänger richten sich nach den angegebenen Texten. Tiermakel, Familienstatus und Besitzverhältnisse haben zusätzliche Einzelregeln.</p><p>Peter Chamor: die vorrangige Auslösung und der Arifa-Zweig sind getrennt wählbar. Die Tötung bleibt verdeckt; das Begräbnis und das fortdauernde Nutzungsverbot sind sichtbar.</p><p>Pidjon HaBen: Silbermünzen sind ein Größenmodell; der Silberwert wird nicht in heutige Währungen umgerechnet. Familie und Festhof sind gestalterische Ergänzungen. Die Szenen buchen keine Tiere oder Münzen aus dem Jahresbestand.</p><div class="source-links"><a href="https://www.chabad.org/library/article_cdo/aid/1062894/jewish/Bechorot-Chapter-1.htm" target="_blank" rel="noopener">Rambam · Bechorot 1</a><a href="https://www.chabad.org/library/article_cdo/aid/1062896/jewish/Bechorot-Chapter-3.htm" target="_blank" rel="noopener">Bechorot 3 · Makelprüfung</a><a href="https://www.chabad.org/library/article_cdo/aid/1002538/jewish/Bikkurim-Chapter-12.htm" target="_blank" rel="noopener">Bikkurim 12 · Peter Chamor</a><a href="https://www.chabad.org/library/article_cdo/aid/1002537/jewish/Bikkurim-Chapter-11.htm" target="_blank" rel="noopener">Bikkurim 11 · Pidjon HaBen</a><a href="https://www.chabad.org/library/article_cdo/aid/929724/jewish/When-Should-the-Pidyon-Haben-Take-Place.htm" target="_blank" rel="noopener">Pidjon-Termin · Schabbat</a></div>`,
  );
}
function focusGeography3(id) {
  const f = GEO_BY_ID.get(id);
  if (!f) return;
  setCountryScope('land');
  country.city = null;
  country.cityBuilding = null;
  country.focusPlace = 'geo:' + id;
  const p = landXY(f.lat, f.lon),
    w = geoWater3(...p);
  Object.assign(country.camera, {
    target: [p[0], (w ? w.level : landHeight(...p)) + 3, p[1]],
    distance: f.distance,
    pitch: 0.9,
    lastPitch: 0.9,
    bird: false,
    orbit: false,
  });
  $('placechoice').value = 'geo:' + id;
  scene3d.key = '';
  updateCountryUI();
  updateCamera3UI();
}
function geographySources3() {
  modal(
    'Landschaft & Gestein · regionales Lehrmodell',
    `<p>Geografische Bezugspunkte liegen in Breite und Länge. Höhen, Hangneigungen, Ufer und Gesteinsgrenzen sind für die Übersicht verdichtet und geglättet. Die Farben kennzeichnen vorherrschende Landschaftsmotive; sie ersetzen keine geologische Aufnahme. Die Karte zeigt auch das östliche Jordanland als historischen Kontext, keine politischen Grenzen.</p><p>Hula besitzt einen historischen See und Feuchtgebiete. Das Tote Meer hat eine zusammenhängende historische Modellfläche. Vegetation und Landwirtschaft zeigen typische Nutzungen, keine erhobenen antiken Flächen. Ramon ist ein durch Erosion geöffnetes Becken.</p><div class="source-links"><a href="https://www.gov.il/en/pages/rock-groups-map" target="_blank" rel="noopener">Geological Survey of Israel · Gesteinsgruppen</a><a href="https://www.gov.il/BlobFolder/reports/calvo-zvi-report-2004/he/report_2004_tr_TR-GSI-21-2004.pdf" target="_blank" rel="noopener">GSI · regionale Übersicht</a><a href="https://en.parks.org.il/reserve-park/hula-nature-reserve/" target="_blank" rel="noopener">INPA · Hula vor der Trockenlegung</a><a href="https://static-en.parks.org.il/wp-content/uploads/2017/08/brochureEn-15.pdf" target="_blank" rel="noopener">INPA · Machtesch Ramon</a><a href="https://www.parks.org.il/wp-content/uploads/2018/06/en-avdat-eng.pdf" target="_blank" rel="noopener">INPA · Negev und Wadi Zin</a></div>`,
  );
}
for (const [id, key] of [
  ['firstbornanimal', 'animal'],
  ['firstbornstatus', 'status'],
  ['donkeyway', 'way'],
  ['donkeyseh', 'seh'],
  ['firstbornorigin', 'origin'],
])
  $(id).onchange = (e) => {
    ritual.firstborn[key] = e.target.value;
    ritualJump(0);
  };
$('firstbornkind').onchange = (e) => {
  ritual.firstborn.kind = e.target.value;
  ritual.firstborn.status = 'whole';
  $('firstbornstatus').value = 'whole';
  ritualJump(0);
};
$('pidyoncase').onchange = (e) => {
  ritual.pidyon.case = e.target.value;
  ritualJump(0);
};
$('pidyoncalendar').onchange = (e) => {
  ritual.pidyon.calendar = e.target.value;
  ritualJump(0);
};
$('firstbornorigin').innerHTML = [...EXTRA_SITES, ...LAND_CITIES]
  .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
  .join('');
$('firstbornorigin').value = 'hebron';
$('citystartfirstborn').onclick = () => startFirstborn();
$('placechoice').innerHTML +=
  '<optgroup label="Naturraum & Geologie">' +
  GEO_FEATURES.map((f) => `<option value="geo:${f.id}">${esc(f.name)}</option>`).join('') +
  '</optgroup>';
$('placechoice').value = 'dan';
$('geolegend').innerHTML =
  Object.values(GEO_ROCKS)
    .map((r) => `<span><i style="background:${r.color}"></i>${esc(r.name)}</span>`)
    .join('') + '<button id="geosources" class="textbtn">Relief & Gestein · Quellen ↗</button>';
$('geosources').onclick = geographySources3;

export { firstbornSources, focusGeography3, geographySources3, updateFirstbornUI };
