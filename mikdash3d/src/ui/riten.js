// Bedienung: Lernabläufe
import './land.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $ } from '../simulation/tagesablauf.js';
import { closeModal, modal, toast } from '../simulation/engine.js';
import { canvas } from './karte.js';
import { V3, camera3Matrices, camera3Ray, orbit3, rayTriangle3, scene3d } from '../scene/mesh3d.js';
import { EXTRA_SITES, LAND_CITIES, LAND_REGIONS, LAND_SITE_BY_ID, country } from '../data/orte.js';
import { setCityView } from '../scene/stadt3d.js';
import {
  ANIMAL_STAGES,
  MOON_STAGES,
  RITUAL_SCOPES,
  TITHE_STAGES,
  ritual,
  ritualJump,
  ritualPhase,
  ritualState,
  ritualStepData,
  titheAmounts,
} from '../data/riten.js';
import { JUSTICE_SCOPES } from '../data/recht.js';
import { ritualCameraHome } from '../scene/mond-zehnt3d.js';
import { releaseCameraFollow3, updateCamera3UI } from './kamera.js';
import { landFocus, selectLandCity, setCountryScope, updateCountryUI } from './land.js';
import { firstbornSources, updateFirstbornUI } from './erstgeburt.js';
import { justiceDetail, justiceSources, updateJusticeUI } from './recht.js';
import { PARA_TOTAL, paraJump, paraPhase } from '../data/para.js';
import { paraDetail, paraSources, updateParaUI } from './para.js';

function numberDE(n) {
  return Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 });
}
function updateRitualUI() {
  for (const id of ['parasettings', 'paraledger', 'parasteps']) $(id).hidden = country.scope !== 'para';
  if (country.scope === 'para') {
    updateParaUI();
    return;
  }
  if (JUSTICE_SCOPES.includes(country.scope)) {
    updateJusticeUI();
    return;
  }
  for (const id of ['refugesettings', 'eglahsettings', 'justiceledger']) $(id).hidden = true;
  if (['firstborn', 'pidyon'].includes(country.scope)) {
    updateFirstbornUI();
    return;
  }
  $('firstbornsettings').hidden = true;
  $('pidyonsettings').hidden = true;
  $('firstbornledger').hidden = true;
  if (!RITUAL_SCOPES.includes(country.scope)) return;
  const r = ritualState(),
    p = ritualPhase(),
    s = ritualStepData(),
    moon = country.scope === 'moon';
  $('vieweyebrow').textContent = moon
    ? 'KIDDUSCH HACHODESCH · HISTORISCHER ABLAUF'
    : 'TERUMOT & MA’ASROT · VOLLSTÄNDIGER LEHRFALL';
  $('viewtitle').textContent = s[0];
  $('countrybadge').textContent = moon
    ? r.case === 'valid'
      ? 'Sichtung → Zeugen → Beit Din → Verkündung'
      : 'Voller Monat · Entscheidungspfad'
    : r.kind === 'animals'
      ? 'Viehzehnt · jeder Zehnte'
      : r.year === 7
        ? 'Schemitta · herrenlose Ernte'
        : titheAmounts().kind === 'ani'
          ? 'Jahr ' + r.year + ' · Ma’aser Ani'
          : 'Jahr ' + r.year + ' · Ma’aser Scheni';
  $('ritualplay').textContent = r.running ? 'Ⅱ Ablauf pausieren' : '▶ Ablauf fortsetzen';
  $('ritualfollow').checked = r.follow;
  $('ritualspeed').value = r.speed;
  $('ritualtitle').textContent = p.stage + 1 + ' / 10 · ' + s[0];
  $('ritualdescription').textContent = s[1];
  $('ritualsource').textContent = s[2];
  $('ritualstage').value = p.stage;
  $('ritualprogress').style.width = p.u * 100 + '%';
  $('moonsettings').hidden = !moon;
  $('tithesettings').hidden = moon;
  $('titheledger').hidden = moon || r.kind === 'animals';
  $('ritualnote').textContent = moon
    ? 'Historische Bestimmung durch das Gericht; der Jahresdienst verwendet weiterhin seinen berechneten Kalender. Beobachtungshimmel und Datum dieser Lernreise sind ein Beispiel.'
    : 'Tempelzeitlicher Lehrfall mit angenommenen Voraussetzungen. Erntejahr und Verarbeitungsabschluss sind vorgegeben; Mengen sind Ernte-Einheiten. Die Reise läuft unabhängig vom Tempeldienst.';
  const options = moon ? MOON_STAGES : r.kind === 'animals' ? ANIMAL_STAGES : TITHE_STAGES,
    optionKey = moon ? 'moon' : r.kind;
  if ($('ritualstage').dataset.options !== optionKey) {
    $('ritualstage').innerHTML = options.map((x, i) => `<option value="${i}">${i + 1}. ${x[0]}</option>`).join('');
    $('ritualstage').dataset.options = optionKey;
    $('ritualstage').value = p.stage;
  }
  if (!moon) {
    $('titheyear').disabled = r.kind === 'animals';
    $('titheamount').disabled = r.kind === 'animals';
    $('titheredeem').disabled = r.kind === 'animals' || r.year === 7 || titheAmounts().kind === 'ani';
    $('titheanimal').hidden = r.kind !== 'animals';
    $('titheanimallabel').hidden = r.kind !== 'animals';
    const a = titheAmounts(),
      rows = [
        ['Ernte', a.gross, 'gross'],
        ['Teruma → Kohen', a.teruma, 'teruma'],
        ['Terumat Ma’aser → Kohen', a.terumat, 'terumat'],
        ['Levi behält', a.levi, 'levi'],
        [
          a.kind === 'ani' ? 'Ani → Bedürftige' : a.kind === 'hefker' ? 'Kein Zehnt' : 'Scheni → Jerusalem',
          a.second,
          'second',
        ],
        [a.kind === 'hefker' ? 'Herrenlose Ernte' : 'Besitzer behält', a.owner, 'owner'],
      ];
    $('titheledger').innerHTML = rows
      .map(([name, n, id]) => `<div class="tithemetric ${id}"><small>${name}</small><b>${numberDE(n)}</b></div>`)
      .join('');
    $('ritualcounter').textContent =
      r.kind === 'animals'
        ? '20 Jungtiere · 10. und 20. werden bestimmt'
        : r.year === 7
          ? 'Keine Zehnttrennung im dargestellten Hefker-Fall'
          : r.redeem && a.kind === 'sheni'
            ? 'Eigene Auslösung: ' +
              numberDE(a.second) +
              ' + ' +
              numberDE(a.second * 0.25) +
              ' = ' +
              numberDE(a.redemption) +
              ' Geldeinheiten'
            : 'Ma’aser Rischon: ' + numberDE(a.first) + '; daraus ' + numberDE(a.terumat) + ' an den Kohen';
  } else
    $('ritualcounter').textContent =
      p.stage === 5 || p.stage === 6
        ? 'Fragen: Lage zur Sonne · Höhe / Breite · Richtung der Hörner'
        : r.case === 'valid'
          ? '29 Tage bisheriger Monat · Heiligung am 30. Tag'
          : '30 Tage bisheriger Monat · neuer Monat am folgenden Tag';
}
function startMoon() {
  ritual.moon.clock = 0;
  ritual.moon.running = true;
  setCountryScope('moon');
}
function startTithes(origin = country.city || ritual.tithes.origin) {
  if (!LAND_SITE_BY_ID.has(origin)) return;
  if ($('modal').open) closeModal();
  ritual.tithes.origin = origin;
  $('titheorigin').value = origin;
  ritual.tithes.clock = 0;
  ritual.tithes.running = true;
  setCountryScope('tithes');
}
function focusPoint3(x, y) {
  releaseCameraFollow3();
  camera3Matrices();
  const ray = camera3Ray(x, y);
  let best = Infinity;
  for (const mesh of [scene3d.mesh, scene3d.dynamic]) {
    if (!mesh?.vertices) continue;
    for (let i = 0; i < mesh.vertices.length; i += 30) {
      const d = rayTriangle3(ray, mesh.vertices, i);
      if (d != null && d < best) best = d;
    }
  }
  if (!Number.isFinite(best)) return false;
  const c = orbit3();
  c.target = V3.add(ray.origin, V3.mul(ray.direction, best));
  c.target[1] += 0.5;
  c.distance = Math.max(10, c.distance * 0.4);
  c.orbit = false;
  if (country.scope === 'bikkurim') country.bik.follow = false;
  if (RITUAL_SCOPES.includes(country.scope)) ritualState().follow = false;
  updateCamera3UI();
  toast('Ausschnitt herangezogen · frei drehen und weiter zoomen');
  return true;
}
function ritualDetail(kind) {
  if (country.scope === 'para') {
    paraDetail(kind);
    return;
  }
  if (JUSTICE_SCOPES.includes(country.scope)) {
    justiceDetail(kind);
    return;
  }
  const s = ritualStepData();
  modal(
    s[0],
    `<p>${esc(s[1])}</p><p class="source">${esc(s[2])}</p><p>Die sichtbare Szene kann frei gedreht werden. „Punkt heranziehen“ setzt das Kameraziel auf eine Stelle der Darstellung.</p>`,
  );
}
function expansionSources() {
  modal(
    'Neumond, Zehntabgaben & Landschaft · Quellen',
    `<p>Neumond: historischer Ablauf nach Mischna Rosh HaShana 1–3 und Rambam Kiddusch HaChodesch 2–3. Zwei Zeugen werden getrennt befragt; mindestens drei Richter entscheiden bei Tag. Die Wolken- und Verspätungsfälle zeigen den vollen Monat. Beispielmonat ist Nisan; besondere Regeln für spät eintreffende Zeugen an Rosh HaShana werden hier nicht durchgespielt. Die Lage der Fackelstationen ist ein Schema. Die Botenvariante ist ein späterer Übermittlungsweg; Boten heben Schabbat und Festverbote nicht durch ihre Reise auf.</p><p>Ernteabgaben: Teruma Gedola, Ma’aser Rischon, Terumat Ma’aser und der Jahreszweig Scheni / Ani. 1/50 Teruma ist das mittlere rabbinische Lehrmaß. Geerntete Arten haben unterschiedliche Regeln für ihre Jahreszuordnung, unter anderem 1. Tischrei und 15. Schevat. Der ausgewählte Jahrgang ist deshalb ein vorgegebener Fall. Die Mengenanzeige erläutert die Reihenfolge und ist keine praktische Abtrennungsformel.</p><p>Viehzehnt: eigener jährlicher Jungtierfall nach Rambam Bechorot 6–7. Nur einzeln austreten; jedes zehnte Tier wird kenntlich gemacht. Die Darbringung zeigt den Lehrfall ohne Makel. Bikkurim bleiben eine andere Gabe.</p><p>Landschaft: regionale gestalterische Synthese mit Wasser, Wald, Weiden, Gesteinsgruppen und Kulturflächen. Tel Dan orientiert sich am Quellgebiet der INPA; Golan wird durch Basalt, das Bergland durch Kalk- und Terrassenmotive, der Süden durch trockene Wadis und Felsfarben unterschieden. Flächengrenzen, Gesteinsverteilung, Gebäude und Agrarflächen sind keine geologische Kartierung oder Rekonstruktion eines einzelnen antiken Jahres.</p><div class="source-links"><a href="https://www.sefaria.org/Mishnah_Rosh_Hashanah.2" target="_blank" rel="noopener">Mischna Rosh HaShana 2</a><a href="https://www.chabad.org/library/article_cdo/aid/947919/jewish/Kiddush-HaChodesh-Chapter-2.htm" target="_blank" rel="noopener">Rambam · Neumond 2</a><a href="https://www.chabad.org/library/article_cdo/aid/947920/jewish/Kiddush-HaChodesh-Chapter-3.htm" target="_blank" rel="noopener">Rambam · Übermittlung 3</a><a href="https://www.chabad.org/library/article_cdo/aid/992029/jewish/Terumot-Chapter-3.htm" target="_blank" rel="noopener">Terumot 3</a><a href="https://www.chabad.org/library/article_cdo/aid/997072/jewish/Maaser-Chapter-1.htm" target="_blank" rel="noopener">Ma’aser 1</a><a href="https://www.chabad.org/library/article_cdo/aid/997086/jewish/Maaser-Sheini-Chapter-1.htm" target="_blank" rel="noopener">Ma’aser Scheni 1</a><a href="https://www.chabad.org/library/article_cdo/aid/997090/jewish/Maaser-Sheini-Chapter-5.htm" target="_blank" rel="noopener">Auslösung · Zusatz</a><a href="https://www.chabad.org/library/article_cdo/aid/1062900/jewish/Bechorot-Chapter-7.htm" target="_blank" rel="noopener">Viehzehnt</a><a href="https://en.parks.org.il/reserve-park/tel-dan-nature-reserve/" target="_blank" rel="noopener">Tel Dan · INPA</a></div>`,
  );
}
function refreshRitualChoice() {
  ritualState().lastStage = -1;
  scene3d.key = '';
  updateRitualUI();
  if (ritualState().follow) ritualCameraHome();
}
$('ritualplay').onclick = () => {
  const r = ritualState();
  if (country.scope === 'para' && r.clock >= PARA_TOTAL) {
    r.running = true;
    paraJump(0);
  } else r.running = !r.running;
  updateRitualUI();
};
$('ritualprev').onclick = () =>
  country.scope === 'para' ? paraJump(paraPhase().stage - 1) : ritualJump((ritualPhase().stage + 9) % 10);
$('ritualnext').onclick = () =>
  country.scope === 'para' ? paraJump(paraPhase().stage + 1) : ritualJump((ritualPhase().stage + 1) % 10);
$('ritualstage').onchange = (e) => ritualJump(Number(e.target.value));
$('ritualspeed').onchange = (e) => (ritualState().speed = Number(e.target.value));
$('ritualfollow').onchange = (e) => {
  ritualState().follow = e.target.checked;
  if (e.target.checked) ritualCameraHome();
};
$('mooncase').onchange = (e) => {
  ritual.moon.case = e.target.value;
  refreshRitualChoice();
};
$('moonsignal').onchange = (e) => {
  ritual.moon.signal = e.target.value;
  refreshRitualChoice();
};
$('tithekind').onchange = (e) => {
  ritual.tithes.kind = e.target.value;
  ritualJump(0);
};
$('titheyear').onchange = (e) => {
  ritual.tithes.year = Number(e.target.value);
  refreshRitualChoice();
};
$('titheamount').onchange = (e) => {
  ritual.tithes.amount = Math.max(10, Math.min(100000, Number(e.target.value) || 1000));
  e.target.value = ritual.tithes.amount;
  refreshRitualChoice();
};
$('titheredeem').onchange = (e) => {
  ritual.tithes.redeem = e.target.checked;
  refreshRitualChoice();
};
$('titheanimal').onchange = (e) => {
  ritual.tithes.animal = e.target.value;
  refreshRitualChoice();
};
$('titheorigin').innerHTML = [...LAND_CITIES, ...EXTRA_SITES]
  .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
  .join('');
$('titheorigin').value = 'hebron';
$('titheorigin').onchange = (e) => {
  ritual.tithes.origin = e.target.value;
  refreshRitualChoice();
};
$('expansionsources').onclick = () =>
  country.scope === 'para'
    ? paraSources()
    : JUSTICE_SCOPES.includes(country.scope)
      ? justiceSources()
      : ['firstborn', 'pidyon'].includes(country.scope)
        ? firstbornSources()
        : expansionSources();
$('placechoice').innerHTML =
  '<optgroup label="Orte">' +
  [...EXTRA_SITES, ...LAND_CITIES].map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('') +
  '</optgroup><optgroup label="Regionen">' +
  LAND_REGIONS.map((c) => `<option value="region:${c[0]}">${esc(c[1])}</option>`).join('') +
  '</optgroup>';
$('placechoice').value = 'dan';
$('placefocus').onclick = () => landFocus($('placechoice').value);
$('placecity').onclick = () => {
  const id = $('placechoice').value;
  if (LAND_SITE_BY_ID.has(id)) selectLandCity(id);
  else landFocus(id);
};
$('cityview').onchange = (e) => setCityView(e.target.value);
$('citystarttithe').onclick = () => startTithes();
$('focuspoint').onclick = () => {
  scene3d.focusNext = !scene3d.focusNext;
  $('focuspoint').classList.toggle('active', scene3d.focusNext);
  toast(scene3d.focusNext ? 'Eine Stelle im Bild anklicken' : 'Freie Kamera');
};
for (const [id, key] of [
  ['layercover', 'cover'],
  ['layergeology', 'geology'],
  ['layeragriculture', 'agriculture'],
])
  $(id).onchange = (e) => {
    country.layers[key] = e.target.checked;
    scene3d.key = '';
  };
$('citybackbuilding').onclick = () => {
  country.cityBuilding = null;
  setCityView('all');
  updateCountryUI();
};
canvas.addEventListener('dblclick', (e) => {
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  focusPoint3(e.clientX - r.left, e.clientY - r.top);
});
document.addEventListener?.('click', (e) => {
  const a = e.target.closest?.('[data-tithe-origin]');
  if (a) startTithes(a.dataset.titheOrigin);
});
globalThis.ritualReady = true;

export { expansionSources, focusPoint3, numberDE, ritualDetail, startTithes, updateRitualUI };
