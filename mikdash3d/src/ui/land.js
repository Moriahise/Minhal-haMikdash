// Bedienung: Land, Städte, Bikkurim
import './kamera.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $, sunlight } from '../simulation/tagesablauf.js';
import { closeModal, elapsed, modal, plan, sim } from '../simulation/engine.js';
import { closeRoom, holyAccess, roomView, setFollowService } from './raumpanel.js';
import { DPR, H, W, ctx, view } from './karte.js';
import { templeDisplay } from '../scene/tore-wachen.js';
import { landscape, routePoint3, setLandscape } from '../scene/landschaft.js';
import { ANSICHT, V3, camera3Matrices, drawSoftware3, drawWebGL3, orbit3, scene3d } from '../scene/mesh3d.js';
import {
  BIK_SPECIES,
  BIK_STAGES,
  BIOMES,
  EXTRA_SITES,
  LAND_CITIES,
  LAND_CITY_BY_ID,
  LAND_REGIONS,
  LAND_SITE_BY_ID,
  bikkurimEligibility,
  country,
  landCityPosition,
  landXY,
} from '../data/orte.js';
import { CITY_BUILDINGS, CITY_VIEWS, regionalProfile, setCityView } from '../scene/stadt3d.js';
import { GEO_BY_ID, landHeight } from '../scene/gelaende.js';
import { RITUAL_SCOPES } from '../data/riten.js';
import {
  buildCity3,
  buildCityMotion3,
  buildLand3,
  buildLandMotion3,
  landInspectionActive,
  landTravelPath,
  landVisible,
} from '../scene/land3d.js';
import { bikCameraHome, bikJump, bikPhase, buildBik3, buildBikMotion3 } from '../scene/bikkurim3d.js';
import { renderRitual3, ritualCameraHome } from '../scene/mond-zehnt3d.js';
import { drawCompass3, drawLabels3, updateCamera3UI } from './kamera.js';
import { startTithes, updateRitualUI } from './riten.js';
import { focusGeography3 } from './erstgeburt.js';

function updateScopeVisibility() {
  for (const id of ['parasettings', 'paraledger', 'parasteps']) $(id).hidden = country.scope !== 'para';
  if (document.documentElement.dataset) document.documentElement.dataset.scope = country.scope;
  $('ritualpanel').hidden = !RITUAL_SCOPES.includes(country.scope);
  $('ritualstory').hidden = !RITUAL_SCOPES.includes(country.scope);
  const foreign = country.scope !== 'jerusalem';
  document
    .querySelectorAll?.('.landscapebar,.landscapecaption,.royalnav,.servicebar,.visioncontrol,.legend')
    .forEach((e) => (e.hidden = foreign));
  $('countrypanel').hidden = country.scope !== 'land';
  $('bikpanel').hidden = country.scope !== 'bikkurim';
  $('citydirectory').hidden = country.scope !== 'land';
  $('countrybadge').hidden = !foreign || !!ANSICHT[country.scope];
  $('mikdashpanel').hidden = $('mikdashinfo').hidden = country.scope !== 'mikdash';
  $('countrysources').textContent = country.scope === 'mikdash' ? 'Maße & Quellen ↗' : 'Land & Bikkurim · Quellen ↗';
  document
    .querySelectorAll?.('button[data-scope]')
    .forEach((b) => b.classList.toggle('active', b.dataset.scope === country.scope));
}
function countryToJerusalem() {
  country.scope = 'jerusalem';
  country.city = null;
  scene3d.key = '';
  updateScopeVisibility();
}
function setCountryScope(scope) {
  if (
    !ANSICHT[scope] &&
    !['jerusalem', 'land', 'bikkurim', 'moon', 'tithes', 'firstborn', 'pidyon', 'refuge', 'eglah', 'para'].includes(
      scope,
    )
  )
    return;
  if (roomView) closeRoom();
  setFollowService(false);
  $('follow').textContent = 'Dienst folgen: aus';
  country.scope = scope;
  scene3d.focusNext = false;
  $('focuspoint').classList.toggle('active', false);
  scene3d.key = '';
  country.lastPanel = -1;
  updateScopeVisibility();
  if (ANSICHT[scope]) {
    ANSICHT[scope].start();
    updateCamera3UI();
    return;
  }
  if (scope === 'jerusalem') {
    setLandscape(landscape.mode);
    return;
  }
  if (scope === 'bikkurim') {
    country.bik.lastStage = -1;
    bikCameraHome(bikPhase().stage);
  }
  if (RITUAL_SCOPES.includes(scope)) {
    ritualCameraHome();
    updateRitualUI();
  }
  updateCountryUI();
  updateCamera3UI();
}
function selectLandCity(id) {
  const c = LAND_SITE_BY_ID.get(id);
  if (!c) return;
  setCountryScope('land');
  country.city = id;
  country.cityBuilding = null;
  country.focusPlace = null;
  setCityView('all');
  $('placechoice').value = id;
  scene3d.key = '';
  updateCountryUI();
}
function landFocus(id) {
  if (id.startsWith('geo:')) {
    focusGeography3(id.slice(4));
    return;
  }
  const region = id.startsWith('region:') ? id.slice(7) : null,
    c = region ? null : LAND_SITE_BY_ID.get(id),
    r = LAND_REGIONS.find((r) => r[0] === (region || id));
  if (!c && !r) return;
  setCountryScope('land');
  country.city = null;
  country.cityBuilding = null;
  country.focusPlace = id;
  const p = c ? landCityPosition(c) : landXY(r[2], r[3]);
  Object.assign(country.camera, {
    target: [p[0], landHeight(...p) + 3, p[1]],
    distance: c ? 150 : 280,
    pitch: 0.85,
    lastPitch: 0.85,
    bird: false,
    orbit: false,
  });
  $('placechoice').value = id;
  scene3d.key = '';
  updateCountryUI();
  updateCamera3UI();
}

function countryOverview() {
  country.city = null;
  country.cityBuilding = null;
  country.focusPlace = null;
  Object.assign(country.camera, {
    target: [155, 7, 277],
    distance: 900,
    pitch: 1.2,
    lastPitch: 1.2,
    yaw: Math.PI / 2,
  });
  scene3d.key = '';
  updateCountryUI();
}
function cityDirectory() {
  const key = country.filter + '|' + country.query;
  if (country.directoryKey === key) return;
  country.directoryKey = key;
  const list = LAND_CITIES.filter(landVisible);
  $('citycount').textContent = `${list.length} / 48 Städte · 13 Priesterstädte · 6 besondere Zufluchtsstädte`;
  $('citylist').innerHTML = list
    .map(
      (c) =>
        `<button data-city="${c.id}" class="cityrow ${c.priest ? 'kohanim' : ''} ${c.refuge ? 'refuge' : ''}" title="${esc(c.note)}"><span>${c.refuge ? '◈' : c.priest ? '◆' : '•'}</span><b>${esc(c.name)}<small>${esc(c.tribe)} · ${esc(c.family)}</small></b><span lang="he" dir="rtl">${c.he}</span></button>`,
    )
    .join('');
}
function updateCountryUI() {
  const scope = country.scope;
  if (scope === 'jerusalem') return;
  if (RITUAL_SCOPES.includes(scope)) {
    updateRitualUI();
    return;
  }
  $('backmap').hidden = true;
  $('vieweyebrow').textContent = scope === 'land' ? 'ERETZ JISRAEL · VERSION 14' : 'BIKKURIM · VOM FELD ZUM TEMPEL';
  $('countrybadge').textContent =
    scope === 'land' ? '◆ Kohanim   • Levi’im   ◈ Sechs Zufluchtsstädte' : 'Automatische Lernreise · eigener Takt';
  if (scope === 'land') {
    const c = LAND_SITE_BY_ID.get(country.city);
    const focused =
      (String(country.focusPlace).startsWith('geo:') ? GEO_BY_ID.get(String(country.focusPlace).slice(4)) : null) ||
      LAND_SITE_BY_ID.get(country.focusPlace) ||
      LAND_REGIONS.find((r) => r[0] === String(country.focusPlace).replace(/^region:/, ''));
    $('viewtitle').textContent = c
      ? c.name + (country.cityBuilding != null ? ' · ' + CITY_BUILDINGS[country.cityBuilding].name : '')
      : focused
        ? (focused.name || focused[1]) + ' · Kartenausschnitt'
        : 'Ein Land. Viele Wege nach Jerusalem.';
    $('citytitle').textContent = c
      ? `${c.name} · ${c.he}`
      : focused
        ? (focused.name || focused[1]) + ' · näher betrachtet'
        : '48 Levitenstädte · 13 davon für die Kohanim';
    $('citydescription').textContent = c
      ? `${c.tribe} · ${c.family}${c.refuge ? ' · besondere Zufluchtsstadt' : ''}. ${c.note} ${c.location}.${['hammothdor', 'kartan'].includes(c.id) ? ' Das ungefähre Kartenzeichen ist an das modellierte Westufer gerückt.' : ''}`
      : focused
        ? focused.note ||
          'Gewählte Region in der freien 3D-Karte. Wald, Gestein und Agrarflächen lassen sich zuschalten.'
        : 'Galil, Schomron, Jehuda, Küstenland, Negev und Arava; jenseits des Jordans die drei östlichen Zufluchtsstädte. Klick auf einen Ort öffnet sein animiertes Stadtmodell.';
    $('countrybadge').textContent = c
      ? (c.refuge
          ? '◈ Zufluchtsstadt · '
          : c.priest
            ? '◆ Kohanim · '
            : LAND_CITY_BY_ID.has(c.id)
              ? '• Levitenstadt · '
              : '⌖ Orientierungsort · ') + regionalProfile(c).name
      : '◆ Kohanim   • Levi’im   ◈ Sechs Zufluchtsstädte';
    $('geolegend').hidden = !!c;
    $('citystartfirstborn').hidden = !c;
    $('citystartrefuge').hidden = !c;
    $('croplegend').hidden = !c;
    if (c) {
      const palm = [BIOMES.oasis, BIOMES.desert, BIOMES.arava].includes(regionalProfile(c));
      $('croplegend').innerHTML = [
        ['#c9b46a', 'Weizen'],
        ['#b8aa63', 'Gerste'],
        ['#89965e', 'Reben'],
        ['#879a61', 'Obst'],
        [palm ? '#b6a478' : '#8b9b73', palm ? 'Palmen' : 'Oliven'],
        ['#8d9e6b', 'Weide'],
      ]
        .map(([color, name]) => `<span><i style="background:${color}"></i>${name}</span>`)
        .join('');
    }
    $('citybackbuilding').hidden = country.cityBuilding == null;
    $('citybiome').textContent = c
      ? regionalProfile(c).name + ' · ' + regionalProfile(c).note
      : 'Wald · Wüste · Fels · Landwirtschaft';
    $('cityview').hidden = !c;
    $('citystarttithe').hidden = !c;
    $('citysource').textContent = c
      ? c.source +
        ' · ' +
        (landInspectionActive() ? '15. Adar · Wegekontrolle aktiv · ' : '') +
        'Architektur und Umland schematisch'
      : 'Levitenstädte: Jehoschua 21; Divrei HaYamim I 6:63–64 · Landschaften: Lernmodell ohne Quellenangabe';
    $('citystartbik').hidden = !c;
    $('citydetails').hidden = !c;
    $('landanimation').textContent = country.running ? 'Ⅱ Stadtleben' : '▶ Stadtleben';
    cityDirectory();
  } else {
    const b = country.bik,
      p = bikPhase(),
      st = BIK_STAGES[p.stage],
      e = bikkurimEligibility();
    $('viewtitle').textContent = st[0];
    $('bikstep').textContent = `${p.stage + 1} / 10 · ${BIK_SPECIES[b.species].name}`;
    $('bikdescription').textContent = st[1];
    $('biksource').textContent = st[2];
    $('bikmark').textContent = BIK_SPECIES[b.species].mark;
    $('bikseasonstatus').textContent = e.text + ' · ' + e.reason;
    $('bikplay').textContent = b.running ? 'Ⅱ Reise pausieren' : '▶ Reise fortsetzen';
    $('bikstage').value = p.stage;
    $('bikprogress').style.width = p.u * 100 + '%';
    $('bikfollow').checked = b.follow;
    document
      .querySelectorAll?.('[data-species]')
      .forEach((btn) => btn.classList.toggle('active', Number(btn.dataset.species) === b.species));
  }
}
function cityDetails() {
  const c = LAND_SITE_BY_ID.get(country.city);
  if (!c) return;
  modal(
    c.name + ' · ' + c.he,
    `<p><b>${esc(c.family)} · Stamm ${esc(c.tribe)}</b></p><p>${esc(c.note)} ${esc(c.location)}.</p><p>Das begehbare Stadtbild zeigt Wohnhäuser, Lehrplatz, Wasser, Felder, Obstgärten, Herden und offenes Umland. ${esc(regionalProfile(c).note)} Bauformen und Tätigkeiten sind gestalterische Modelle.</p>${c.refuge ? '<div class="modalinfo">Eine der sechs ausdrücklich bestimmten Zufluchtsstädte: Kedesch, Schechem, Hebron; Bezer, Ramot Gilead und Golan. Schutz bei unbeabsichtigter Tötung gehört zu einem gerichtlichen Verfahren, nicht zu einer allgemeinen Strafbefreiung.</div>' : ''}${LAND_CITY_BY_ID.has(c.id) ? '<p>Die sechs besonderen Städte und die weiteren Levitenstädte nehmen nach Rambam auf, mit anderen Bedingungen als die sechs besonderen Städte. Modellweg: freie breite Zufahrt, Brücke und Wegweiser „מקלט מקלט“. Wegbreite nach Rambam: mindestens 32 Amot; jährliche Kontrolle am 15. Adar. Die gezeichnete Straße ist kein archäologischer Trassenplan.</p>' : ''}<p class="source">${esc(c.source)}${LAND_CITY_BY_ID.has(c.id) ? '; Bamidbar 35; Rambam Rotzeach uSchmirat Nefesch 8:5–10.' : ''}</p><button data-bik-origin="${c.id}">Bikkurim-Reise aus diesem Ortsgebiet →</button> <button data-tithe-origin="${c.id}">Zehntabgaben →</button>`,
  );
}
function countrySources() {
  modal(
    'Landeskarte & Bikkurim · Quellen',
    `<p>Die Karte zeigt ein biblisch-topografisches Lernmodell mit Jehuda und Schomron. Keine moderne Grenzkarte. Küste, Fluss, Gebirge und Ortsabstände sind vereinfacht; alle Stadtpunkte sind ungefähre Modelllagen. Unklare Gleichsetzungen stehen an den Orten.</p><p>Die 48 Namen folgen Jehoschua 21. Die vier Orte Reuvens sind in manchen Textfassungen dort nicht enthalten; sie sind hier nach Divrei HaYamim I 6:63–64 (englische Zählung 6:78–79) ergänzt. Gleichnamige Orte werden getrennt geführt. Die biblische Zuteilung, der Ablauf nach Mischna/Rambam und die weiter bestehende Jecheskel-Toransicht werden als verschiedene Quellenebenen erklärt.</p><p>Die sechs namentlichen Zufluchtsstädte sind historisch überliefert. Rambam 8:4 nennt für die Zukunft drei weitere; ohne gesicherte Namen werden keine zusätzlichen Orte erfunden.</p><p>Bikkurim: nur die sieben Arten, Bestimmung noch an der Pflanze, Reife vor dem Pflücken, Körbe, Gruppe, Flöte, Empfang, eigene Schulter, Gesang, Tenufa, Übergabe und Übernachtung. Der Ablauf verwendet Rambams Entscheidung; abweichende Mischna-Meinungen werden nicht vermischt. Getreide-Markierung und Oliven-/Dattelzeichen sind sichtbare Modellhilfen. Die Bikkurim sind eine private Gabe; Omer und Schtei HaLechem bleiben eigene öffentliche Dienste.</p><p>Zeiten: ab Shavuot; Lesung bis Ende Sukkot, danach Bringen ohne Lesung bis vor Chanukka. Das Modell setzt die Tagesgrenze auf den Abschluss des 21. Tischrei und beendet die Bringzeit vor dem 25. Kislev. Eine Reise außerhalb der Saison ist ausdrücklich Lernvorschau. Weitere Voraussetzungen wie Landbesitz, Fruchtqualität und rituelle Reinheit sind angenommen; das ist keine vollständige halachische Fallprüfung.</p><div class="source-links"><a href="https://www.chabad.org/library/bible_cdo/aid/15805/jewish/Chapter-21.htm" target="_blank" rel="noopener">Jehoschua 21</a><a href="https://www.chabad.org/library/bible_cdo/aid/15804/jewish/Chapter-20.htm" target="_blank" rel="noopener">Jehoschua 20</a><a href="https://www.chabad.org/library/bible_cdo/aid/16526/jewish/Chapter-6.htm" target="_blank" rel="noopener">Divrei HaYamim I 6</a><a href="https://www.chabad.org/library/article_cdo/aid/1088924/jewish/Rotzeach-uShmirat-Nefesh-Chapter-8.htm" target="_blank" rel="noopener">Rambam · Zufluchtsstädte</a><a href="https://www.sefaria.org/Mishnah_Bikkurim.3" target="_blank" rel="noopener">Mischna Bikkurim 3</a><a href="https://www.chabad.org/library/article_cdo/aid/1002528/jewish/Bikkurim-Chapter-2.htm" target="_blank" rel="noopener">Rambam Bikkurim 2</a><a href="https://www.chabad.org/library/article_cdo/aid/1002529/jewish/Bikkurim-Chapter-3.htm" target="_blank" rel="noopener">Rambam Bikkurim 3</a><a href="https://www.chabad.org/library/article_cdo/aid/1002530/jewish/Bikkurim-Chapter-4.htm" target="_blank" rel="noopener">Rambam Bikkurim 4</a></div>`,
  );
}
function bikDetail(kind) {
  const s = BIK_SPECIES[country.bik.species],
    idx = bikPhase().stage;
  let body = BIK_STAGES[idx][1];
  if (kind === 'mark' || kind === 'species') body = s.mark + ' ' + BIK_STAGES[1][1];
  if (kind === 'grain')
    body =
      'Weizen und Gerste sind Bikkurim-Arten. Die Animation zeigt Auswahl, Reife, Schneiden, Dreschen und Worfeln. Das Feldschild ist eine illustrative Gedächtnishilfe. Omer und Schtei HaLechem sind andere, öffentliche Darbringungen.';
  if (kind === 'basket') body = BIK_STAGES[3][1];
  modal(
    'Bikkurim · ' + s.name,
    `<p>${esc(body)}</p><p class="source">${BIK_STAGES[idx][2]}</p><button id="bikdetailclose">Animation fortsetzen</button>`,
  );
  $('bikdetailclose').onclick = closeModal;
}
function activateCountryTarget(t) {
  if (t.kind === 'city') selectLandCity(t.id);
  else if (t.kind === 'town') {
    if (t.extra === 'jerusalem') {
      setCountryScope('jerusalem');
      setLandscape('temple');
    } else selectLandCity(t.extra);
  } else if (t.kind === 'landfeature') {
    focusGeography3(t.extra);
  } else if (t.kind === 'region') {
    landFocus('region:' + t.extra[0]);
  } else if (t.kind === 'geography') {
    modal(
      t.name || t.extra,
      '<p>Natürlicher Orientierungspunkt der Landeskarte. Kinneret und Totes Meer liegen am Jordan; das Mittelmeer liegt westlich des Landes. Höhen und Umrisse sind schematisch.</p>',
    );
  } else if (t.kind === 'cityfeature') {
    if (t.extra === 'bikkurim') startBikkurim(country.city);
    else if (t.extra === 'tithes') startTithes(country.city);
    else if (CITY_VIEWS[t.extra]) setCityView(t.extra);
    else cityDetails();
  } else if (t.kind === 'species') {
    country.bik.species = Number(t.extra);
    updateCountryUI();
  } else bikDetail(t.extra);
}
function startBikkurim(origin = country.city || country.bik.origin) {
  if (!LAND_SITE_BY_ID.has(origin)) return;
  if ($('modal').open) closeModal();
  country.bik.origin = origin;
  $('bikorigin').value = origin;
  country.bik.clock = 0;
  country.bik.running = true;
  setCountryScope('bikkurim');
}
function renderCountry3(dt) {
  const eigene = ANSICHT[country.scope];
  if (eigene) {
    eigene.zeichne(dt);
    drawLabels3();
    drawCompass3();
    ctx.font = '10px Segoe UI,Arial';
    ctx.textAlign = 'left';
    ctx.fillStyle = scene3d.day > 0.5 ? '#23392e' : '#e3dcc5';
    const [kopf, fuss] = eigene.unterschrift();
    if (view.randtexte) {
      ctx.fillText(kopf, 18, 52);
      ctx.fillText(fuss, 18, H - 14);
    }
    if (elapsed - country.lastPanel > 0.3 || country.lastPanel === -1) {
      updateCamera3UI();
      country.lastPanel = elapsed;
    }
    return;
  }
  if (RITUAL_SCOPES.includes(country.scope)) {
    renderRitual3(dt);
    return;
  }
  const b = country.bik;
  if (country.scope === 'land') {
    if (country.running && !$('modal').open) country.clock += dt * country.speed;
    scene3d.time = country.clock;
  } else {
    if (b.running && !$('modal').open) b.clock += dt * b.speed;
    scene3d.time = b.clock;
  }
  const p = bikPhase();
  b.stage = p.stage;
  if (country.scope === 'bikkurim' && p.stage !== b.lastStage) {
    if (b.follow) bikCameraHome(p.stage);
    b.lastStage = p.stage;
    scene3d.key = '';
    updateCountryUI();
  }
  const c = orbit3();
  if (c.orbit && !scene3d.drag && !$('modal').open) c.yaw += dt * 0.13;
  if (country.scope === 'bikkurim' && p.stage === 5 && b.follow && !scene3d.drag) {
    const path = landTravelPath(LAND_SITE_BY_ID.get(b.origin)).map((q) => [...q, landHeight(...q) + 2]),
      q = routePoint3(path, 0.04 + p.u * 0.89);
    c.target = [q[0], q[2] + 3, q[1]];
  }
  camera3Matrices();
  const key =
    country.scope +
    '|' +
    country.city +
    '|' +
    country.filter +
    '|' +
    country.query +
    '|' +
    JSON.stringify(country.layers) +
    '|' +
    country.cityBuilding +
    '|' +
    (country.cityBuilding != null
      ? (scene3d.eye[0] >= CITY_BUILDINGS[country.cityBuilding].x + CITY_BUILDINGS[country.cityBuilding].w / 2
          ? 'e'
          : 'w') +
        (scene3d.eye[2] >= CITY_BUILDINGS[country.cityBuilding].y + CITY_BUILDINGS[country.cityBuilding].d / 2
          ? 's'
          : 'n')
      : '') +
    '|' +
    (country.scope === 'bikkurim'
      ? p.stage +
        '|' +
        b.species +
        '|' +
        b.origin +
        '|' +
        b.basket +
        '|' +
        holyAccess() +
        '|' +
        templeDisplay.gateModel +
        '|' +
        plan.fest.shabbat +
        '|' +
        plan.heb.day
      : '');
  if (key !== scene3d.key) {
    scene3d.mesh = country.scope === 'land' ? (country.city ? buildCity3() : buildLand3()) : buildBik3(p.stage);
    scene3d.key = key;
    scene3d.upload = true;
  }
  scene3d.dynamic =
    country.scope === 'land' ? (country.city ? buildCityMotion3() : buildLandMotion3()) : buildBikMotion3(p.stage, p.u);
  const sun = sunlight(sim.iso),
    night = country.scope === 'bikkurim' ? [4, 9].includes(p.stage) : sim.h < sun.rise || sim.h >= sun.set;
  scene3d.day = night ? 0.4 : 1;
  scene3d.light = V3.norm([-0.5, 0.85, 0.45]);
  scene3d.sky = night ? [0.15, 0.23, 0.29] : [0.71, 0.79, 0.81];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  $('world3d').hidden = scene3d.backend !== 'webgl';
  if (scene3d.backend === 'webgl') drawWebGL3();
  else drawSoftware3();
  drawLabels3();
  drawCompass3();
  ctx.font = '10px Segoe UI,Arial';
  ctx.textAlign = 'left';
  ctx.fillStyle = night ? '#e3dcc5' : '#23392e';
  if (view.randtexte) {
    ctx.fillText(
      country.scope === 'land'
        ? country.city
          ? 'STADTMODELL · BEGEHBARE LERNANSICHT'
          : 'ERETZ JISRAEL · VON DAN BIS ELAT'
        : 'BIKKURIM · ' + (p.stage + 1) + '/10 · ' + BIK_STAGES[p.stage][0].toUpperCase(),
      18,
      52,
    );
    ctx.fillText(
      country.scope === 'bikkurim' && p.stage === 1
        ? 'Detailansicht · Früchte und Band zur Sichtbarkeit vergrößert'
        : country.scope === 'bikkurim' && p.stage === 3
          ? 'Korb-Schnittmodell · Fruchtzahlen sind keine Mengenvorgabe'
          : 'Landschaft, Bauformen und Wege schematisch · Quellen im Programm',
      18,
      H - 44,
    );
  }
  if (elapsed - country.lastPanel > 0.3 || country.lastPanel === -1) {
    updateCountryUI();
    updateCamera3UI();
    country.lastPanel = elapsed;
  }
}
$('citysearch').oninput = (e) => {
  country.query = e.target.value;
  scene3d.key = '';
  cityDirectory();
};
$('cityfilter').onchange = (e) => {
  country.filter = e.target.value;
  scene3d.key = '';
  cityDirectory();
};
$('landoverview').onclick = () => {
  setCountryScope('land');
  countryOverview();
};
$('citydetails').onclick = cityDetails;
$('citystartbik').onclick = () => startBikkurim();
$('countrysources').onclick = () => {
  const eigene = ANSICHT[country.scope];
  if (eigene) modal('Maße, Quellen, Annahmen', eigene.quellen());
  else countrySources();
};
$('landanimation').onclick = () => {
  country.running = !country.running;
  updateCountryUI();
};
$('bikplay').onclick = () => {
  country.bik.running = !country.bik.running;
  updateCountryUI();
};
$('bikprev').onclick = () => bikJump((bikPhase().stage + 9) % 10);
$('biknext').onclick = () => bikJump((bikPhase().stage + 1) % 10);
$('bikstage').onchange = (e) => bikJump(Number(e.target.value));
$('bikspeed').onchange = (e) => (country.bik.speed = Number(e.target.value));
$('bikseason').onchange = (e) => {
  country.bik.season = e.target.value;
  updateCountryUI();
};
$('bikpresenter').onchange = (e) => {
  country.bik.presenter = e.target.value;
  updateCountryUI();
};
$('bikbasket').onchange = (e) => {
  country.bik.basket = e.target.value;
  scene3d.key = '';
  if (country.bik.follow) bikCameraHome();
  updateCountryUI();
};
$('bikfollow').onchange = (e) => {
  country.bik.follow = e.target.checked;
  if (country.bik.follow) bikCameraHome(bikPhase().stage);
};
$('bikorigin').innerHTML = [...LAND_CITIES, ...EXTRA_SITES.filter((c) => c.id !== 'jerusalem')]
  .map((c) => `<option value="${c.id}"${c.id === 'hebron' ? ' selected' : ''}>${esc(c.name)}</option>`)
  .join('');
$('bikorigin').onchange = (e) => {
  country.bik.origin = e.target.value;
  scene3d.key = '';
  bikCameraHome();
};
$('bikstage').innerHTML = BIK_STAGES.map((s, i) => `<option value="${i}">${i + 1}. ${s[0]}</option>`).join('');
$('bikspecies').innerHTML = BIK_SPECIES.map(
  (s, i) =>
    `<button data-species="${i}"${i === 3 ? ' class="active"' : ''}><span style="background:${s.color}"></span>${s.name}<small lang="he">${s.he}</small></button>`,
).join('');
document.addEventListener?.('click', (e) => {
  const scope = e.target.closest?.('button[data-scope]');
  if (scope) setCountryScope(scope.dataset.scope);
  const city = e.target.closest?.('[data-city]');
  if (city) selectLandCity(city.dataset.city);
  const sp = e.target.closest?.('[data-species]');
  if (sp) {
    country.bik.species = Number(sp.dataset.species);
    bikJump(0);
  }
  const origin = e.target.closest?.('[data-bik-origin]');
  if (origin) startBikkurim(origin.dataset.bikOrigin);
});
globalThis.countryReady = true;
updateScopeVisibility();
cityDirectory();

export {
  activateCountryTarget,
  countryOverview,
  countrySources,
  countryToJerusalem,
  landFocus,
  renderCountry3,
  selectLandCity,
  setCountryScope,
  updateCountryUI,
};
