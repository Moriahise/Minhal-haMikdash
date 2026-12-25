// Kamera, Auswahl, Beschriftung, Renderschleife der Szene
import '../scene/recht3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $, sunlight } from '../simulation/tagesablauf.js';
import { elapsed, sim } from '../simulation/engine.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import {
  closeRoom,
  fixtureDetail,
  followService,
  holyAccess,
  openRoom,
  roomView,
  selectedFixture,
  setFollowService,
} from './raumpanel.js';
import { roomAnimation } from '../simulation/raumarbeit.js';
import { DPR, H, W, canvas, ctx, view } from './karte.js';
import { gateStatus, showGate, showWatch, templeDisplay } from '../scene/tore-wachen.js';
import { landscape } from '../scene/landschaft.js';
import { CITY_GATES } from '../scene/koenigsstadt.js';
import { showTribalRoute } from '../scene/stammesstrasse.js';
import {
  ANSICHT,
  DREI,
  V3,
  camera3Matrices,
  camera3Ray,
  drawSoftware3,
  drawWebGL3,
  initWebGL3,
  orbit3,
  project3,
  rayBox3,
  rayTriangle3,
  scene3d,
} from '../scene/mesh3d.js';
import { buildWorld3 } from '../scene/welt3d.js';
import { buildWorldMotion3 } from '../scene/figuren3d.js';
import { buildRoom3, buildRoomMotion3 } from '../scene/raum3d.js';
import { country } from '../data/orte.js';
import { setCityView, showCityBuilding } from '../scene/stadt3d.js';
import { RITUAL_SCOPES, ritualState } from '../data/riten.js';
import { bikCameraHome } from '../scene/bikkurim3d.js';
import { ritualCameraHome } from '../scene/mond-zehnt3d.js';
import { activateCountryTarget, countryOverview, landFocus, renderCountry3 } from './land.js';
import { focusPoint3, ritualDetail } from './riten.js';
import { startPara } from '../data/para.js';

const CAMERA_PRESETS3 = {
  overview: { target: [63, 7, 78], distance: 380 },
  temple: { target: [54, 19, 35], distance: 140 },
  shiloach: { target: [81, 8, 102], distance: 125 },
  olives: { target: [164, 22, 44], distance: 125 },
  water: { target: [57, 10, 88], distance: 380 },
  tribalroad: { target: [34, 6, 65], distance: 410 },
};
function landscapeCamera3(mode) {
  const p = CAMERA_PRESETS3[mode];
  if (!p) return;
  Object.assign(scene3d.camera, {
    target: [...p.target],
    distance: p.distance,
  });
  scene3d.key = '';
  updateCamera3UI();
}
function roomCamera3Opened() {
  scene3d.key = '';
  scene3d.activeKey = roomView;
  scene3d.roomCamera.target = [28, 2, 21];
  scene3d.roomCamera.distance = ['gazit', 'outerCouncil'].includes(roomView) ? 85 : 79;
  updateCamera3UI();
}
function camera3Home() {
  if (!roomView && ANSICHT[country.scope]) {
    ANSICHT[country.scope].heim();
    updateCamera3UI();
    return;
  }
  if (globalThis.ritualReady && RITUAL_SCOPES.includes(country.scope)) {
    ritualCameraHome();
    return;
  }
  if (globalThis.countryReady && country.scope === 'land') {
    country.city ? setCityView('all') : country.focusPlace ? landFocus(country.focusPlace) : countryOverview();
    updateCamera3UI();
    return;
  }
  if (globalThis.countryReady && country.scope === 'bikkurim') {
    bikCameraHome();
    updateCamera3UI();
    return;
  }
  const c = orbit3(),
    bird = c.bird;
  Object.assign(c, {
    yaw: Math.PI / 4,
    pitch: bird ? Math.PI / 2 - 0.008 : roomView ? 0.7 : 0.64,
    target: roomView ? [28, 2, 21] : [...CAMERA_PRESETS3[landscape.mode].target],
    distance: roomView ? 79 : CAMERA_PRESETS3[landscape.mode].distance,
  });
  scene3d.key = '';
  updateCamera3UI();
}
function setView3(kind) {
  releaseCameraFollow3();
  const c = orbit3();
  if (kind === 'bird') {
    c.lastPitch = c.pitch;
    c.pitch = Math.PI / 2 - 0.008;
    c.bird = true;
  } else {
    c.bird = false;
    c.pitch = c.lastPitch > 1.4 ? (roomView ? 0.7 : 0.64) : c.lastPitch;
  }
  scene3d.key = '';
  updateCamera3UI();
}
// Manual camera input takes priority while the simulation itself keeps running.
function releaseCameraFollow3() {
  ANSICHT[country.scope]?.loslassen();
  if (followService) {
    setFollowService(false);
    $('follow').textContent = 'Dienst folgen: aus';
  }
  if (globalThis.countryReady && country.scope === 'bikkurim') {
    country.bik.follow = false;
    $('bikfollow').checked = false;
  }
  if (globalThis.ritualReady && RITUAL_SCOPES.includes(country.scope)) {
    ritualState().follow = false;
    $('ritualfollow').checked = false;
  }
}
function zoom3(factor) {
  releaseCameraFollow3();
  const c = orbit3();
  c.distance = Math.max(
    roomView ? 18 : globalThis.countryReady && country.scope !== 'jerusalem' ? 8 : 12,
    Math.min(
      roomView ? 160 : globalThis.countryReady && country.scope !== 'jerusalem' ? 1250 : 780,
      c.distance * factor,
    ),
  );
  updateCamera3UI();
}
function updateCamera3UI() {
  const c = orbit3();
  $('viewperspective').classList.toggle('active', !c.bird);
  $('viewbird').classList.toggle('active', c.bird);
  $('vieworbit').classList.toggle('active', c.orbit);
  $('vieworbit').textContent = c.orbit ? 'Ⅱ Rundfahrt' : '↻ Rundfahrt';
  $('pitch3').value = Math.round((c.pitch / Math.PI) * 180);
  $('camerareadout').textContent =
    `${c.bird ? 'Vogelperspektive' : 'Freie 3D-Sicht'} · ${Math.round(((((c.yaw * 180) / Math.PI) % 360) + 360) % 360)}° · Abstand ${Math.round(c.distance)}`;
  $('world').setAttribute?.(
    'aria-label',
    (roomView
      ? '3D-Innenansicht ' + ROOM_BY_ID.get(roomView).name
      : ANSICHT[country.scope]
        ? '3D-Modell des Beit HaMikdasch in Ellen'
        : globalThis.countryReady && country.scope === 'land'
          ? '3D-Landeskarte mit Levitenstädten'
          : globalThis.countryReady && country.scope === 'bikkurim'
            ? '3D-Bikkurim-Reise'
            : globalThis.ritualReady && country.scope === 'moon'
              ? '3D-Neumondsbestimmung'
              : globalThis.ritualReady && country.scope === 'refuge'
                ? '3D-Zufluchtsstadt und Gerichtsverfahren'
                : globalThis.ritualReady && country.scope === 'eglah'
                  ? '3D-Eglah Arufah und Gemeindeverantwortung'
                  : globalThis.ritualReady && country.scope === 'firstborn'
                    ? '3D-Bechor und Peter Chamor'
                    : globalThis.ritualReady && country.scope === 'pidyon'
                      ? '3D-Pidjon HaBen'
                      : globalThis.ritualReady && country.scope === 'tithes'
                        ? '3D-Zehntabgaben'
                        : '3D-Tempel und Jerusalem') +
      '. Ziehen zum Drehen. Umschalt und Ziehen zum Verschieben. Mausrad zum Zoomen. Q/E drehen, R/F neigen, V Vogelperspektive, P Perspektive.',
  );
}
function pointer3Down(e) {
  canvas.setPointerCapture?.(e.pointerId);
  scene3d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const c = orbit3();
  scene3d.drag = {
    x: e.clientX,
    y: e.clientY,
    yaw: c.yaw,
    pitch: c.pitch,
    distance: c.distance,
    target: [...c.target],
    pan: e.shiftKey || e.button === 2,
    moved: false,
  };
  if (scene3d.pointers.size === 2) {
    const ps = [...scene3d.pointers.values()];
    scene3d.drag.pinch = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    scene3d.drag.mid = {
      x: (ps[0].x + ps[1].x) / 2,
      y: (ps[0].y + ps[1].y) / 2,
    };
    scene3d.drag.moved = true;
  }
  canvas.style.cursor = scene3d.drag.pan ? 'grabbing' : 'move';
}
function panCamera3(c, start, dx, dy) {
  const units = c.distance * 0.0015,
    right = [-Math.sin(c.yaw), 0, Math.cos(c.yaw)],
    forward = [Math.cos(c.yaw), 0, Math.sin(c.yaw)];
  c.target = V3.add(start, V3.add(V3.mul(right, -dx * units), V3.mul(forward, dy * units)));
}
function pointer3Move(e) {
  if (scene3d.pointers.has(e.pointerId)) scene3d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const d = scene3d.drag,
    c = orbit3();
  if (!d) {
    canvas.style.cursor = 'grab';
    return;
  }
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y;
  if (Math.abs(dx) + Math.abs(dy) > 5) {
    d.moved = true;
    releaseCameraFollow3();
  }
  if (scene3d.pointers.size === 2 && d.pinch) {
    const ps = [...scene3d.pointers.values()],
      dist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    if (Math.abs(dist - d.pinch) > 0.5) releaseCameraFollow3();
    c.distance = Math.min(
      globalThis.countryReady && country.scope !== 'jerusalem' ? 1250 : 780,
      Math.max(
        globalThis.countryReady && country.scope !== 'jerusalem' ? 8 : 28,
        (d.distance * d.pinch) / Math.max(5, dist),
      ),
    );
    panCamera3(c, d.target, (ps[0].x + ps[1].x) / 2 - d.mid.x, (ps[0].y + ps[1].y) / 2 - d.mid.y);
  } else if (d.pan) panCamera3(c, d.target, dx, dy);
  else {
    c.yaw = d.yaw - dx * 0.006;
    if (!c.bird) c.pitch = Math.max(0.15, Math.min(1.48, d.pitch + dy * 0.005));
  }
  updateCamera3UI();
}
function pointer3Up(e) {
  const d = scene3d.drag;
  scene3d.pointers.delete(e.pointerId);
  if (d && !d.moved) {
    const r = canvas.getBoundingClientRect();
    if (scene3d.focusNext) {
      focusPoint3(e.clientX - r.left, e.clientY - r.top);
      scene3d.focusNext = false;
      $('focuspoint').classList.toggle('active', false);
    } else pick3(e.clientX - r.left, e.clientY - r.top);
  }
  if (scene3d.pointers.size === 0) scene3d.drag = null;
  else if (scene3d.drag) scene3d.drag.moved = true;
  canvas.style.cursor = 'grab';
}
function cancelPointer3() {
  scene3d.pointers.clear();
  scene3d.drag = null;
}
function keyCamera3(e) {
  const c = orbit3(),
    keys = [
      'q',
      'Q',
      'e',
      'E',
      'r',
      'R',
      'f',
      'F',
      'v',
      'V',
      'p',
      'P',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      '+',
      '-',
      'Escape',
    ];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  releaseCameraFollow3();
  if (['q', 'Q'].includes(e.key)) c.yaw -= 0.15;
  if (['e', 'E'].includes(e.key)) c.yaw += 0.15;
  if (['r', 'R'].includes(e.key)) {
    c.bird = false;
    c.pitch = Math.min(1.48, c.pitch + 0.07);
  }
  if (['f', 'F'].includes(e.key)) {
    c.bird = false;
    c.pitch = Math.max(0.15, c.pitch - 0.07);
  }
  if (['v', 'V'].includes(e.key)) setView3('bird');
  if (['p', 'P'].includes(e.key)) setView3('perspective');
  if (e.key === '+') zoom3(0.88);
  if (e.key === '-') zoom3(1.13);
  if (e.key === 'Escape') closeRoom();
  const delta = {
    ArrowLeft: [-25, 0],
    ArrowRight: [25, 0],
    ArrowUp: [0, -25],
    ArrowDown: [0, 25],
  }[e.key];
  if (delta) panCamera3(c, c.target, ...delta);
  updateCamera3UI();
}
function pick3(x, y) {
  camera3Matrices();
  for (let i = scene3d.labels.length - 1; i >= 0; i--) {
    const h = scene3d.labels[i];
    if (Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= 11) {
      activateTarget3(h);
      return true;
    }
  }
  const ray = camera3Ray(x, y),
    all = [...(scene3d.mesh?.targets || []), ...(scene3d.dynamic?.targets || [])]
      .map((t) => {
        let d = rayBox3(ray, t.min, t.max);
        if (d != null && t.range) {
          d = null;
          for (let i = t.range[0] * 10; i < t.range[1] * 10; i += 30) {
            const hit = rayTriangle3(ray, scene3d.mesh.vertices, i);
            if (hit != null && (d == null || hit < d)) d = hit;
          }
        }
        return { t, d };
      })
      .filter((v) => v.d != null)
      .sort((a, b) => a.d - b.d);
  if (all.length) {
    activateTarget3(all[0].t);
    return true;
  }
  return false;
}
function activateTarget3(t) {
  if (t.kind === 'mikdash') {
    ANSICHT.mikdash?.ort(t.extra);
    return;
  }
  if (t.kind === 'para') {
    startPara(Number(t.extra) || 0);
    return;
  }
  if (t.kind === 'tribalroad') {
    showTribalRoute();
    return;
  }
  if (t.kind === 'citybuilding') {
    showCityBuilding(t.extra);
    return;
  }
  if (
    globalThis.countryReady &&
    ['city', 'town', 'region', 'geography', 'landfeature', 'cityfeature', 'species', 'bikdetail'].includes(t.kind)
  ) {
    activateCountryTarget(t);
    return;
  }
  if (t.kind === 'fixture') fixtureDetail(Number(t.extra));
  else if (t.kind === 'ritualdetail') ritualDetail(t.extra);
  else if (t.kind === 'gate') showGate(t.extra);
  else if (t.kind === 'watch') showWatch(t.extra);
  else if (t.kind === 'music') openRoom('levi');
  else openRoom(t.id);
}
function drawLabels3() {
  scene3d.labels = [];
  if (!view.labels || view.ohneSchilder) return;
  const c = orbit3(),
    overview = !roomView && (!globalThis.countryReady || country.scope === 'jerusalem') && c.distance > 240,
    landMap = globalThis.countryReady && country.scope === 'land' && !country.city,
    wideLand = landMap && c.distance > 600,
    sichtbar = (!roomView && ANSICHT[country.scope]?.sichtbar) || (() => true),
    labels = [...(scene3d.dynamic?.labels || []), ...scene3d.mesh.labels]
      .filter(sichtbar)
      .filter(
        (l) =>
          !wideLand ||
          l.kind === 'landfeature' ||
          (l.kind === 'town' && ['dan', 'jerusalem', 'elath'].includes(l.extra)) ||
          (l.kind === 'city' && l.extra.refuge),
      )
      .sort((a, b) => (landMap ? (a.kind === 'landfeature' ? 0 : 1) - (b.kind === 'landfeature' ? 0 : 1) : 0))
      .filter(
        (l) =>
          !overview ||
          (['walls', 'tribalroad'].includes(landscape.mode)
            ? ['tribalRoad', 'heichal', 'shiloach', 'city_wall', 'royalAudience', 'cedarGarden'].includes(l.id) ||
              CITY_GATES.some((g) => g.id === l.id)
            : [
                'heichal',
                'outerCouncil',
                'library',
                'shiloach',
                'solomonPools',
                'aqueduct',
                'olives',
                'kidron',
                'gehinnom',
                'westPortal',
                'eastPortal',
                'city_wall',
                'royalAudience',
                'cedarGarden',
                'paraBridge',
                'paraSite',
              ].includes(l.id)),
      )
      .sort((a, b) =>
        overview && ['walls', 'tribalroad'].includes(landscape.mode)
          ? (a.id.startsWith('city_') ? 0 : 1) - (b.id.startsWith('city_') ? 0 : 1)
          : 0,
      ),
    placed = [],
    seenOverview = new Set();
  for (const l of labels) {
    if (overview) {
      if (seenOverview.has(l.id)) continue;
      seenOverview.add(l.id);
    }
    const p = project3(l.position);
    if (!p || p.depth < -1 || p.depth > 1 || p.x < -50 || p.x > W + 50 || p.y < 44 || p.y > H - (landMap ? 20 : 60))
      continue;
    const rawName = overview
      ? l.id === 'heichal'
        ? 'HAR HABAYIT'
        : l.id === 'outerCouncil'
          ? 'Sanhedrin · Lehrhaus'
          : l.id === 'library'
            ? 'Bibliothek'
            : l.id === 'aqueduct'
              ? 'Unteres Aquädukt'
              : l.id === 'solomonPools'
                ? 'Salomonische Teiche'
                : l.name
      : l.name;
    const shortGeo = {
      hermon: 'Chermon',
      hula: 'Hula · historisch',
      uppergalil: 'Obergalil',
      golan: 'Golan · Basalt',
      kinneret: 'Kinneret',
      carmel: 'Karmel',
      jezreel: 'Jesreel-Ebene',
      coastal: 'Küstenebene',
      shomron: 'Schomron',
      jordan: 'Jordangraben',
      judea: 'Jehuda',
      judeandesert: 'Judäische Wüste',
      deadsea: 'Totes Meer',
      negev: 'Negev-Hochland',
      ramon: 'Machtesch Ramon',
      arava: 'Arava',
      eilat: 'Elat-Berge',
      gulf: 'Golf von Elat',
    }[l.extra];
    const displayed = wideLand && l.kind === 'landfeature' ? shortGeo || rawName : rawName;
    const name = l.kind === 'gate' ? rawName + ' · ' + (gateStatus(l.extra).open ? 'offen' : 'geschlossen') : displayed;
    ctx.font = `${roomView ? 11 : 10}px Segoe UI,Arial`;
    const w = ctx.measureText(name).width + 18,
      candidates = [0, -24, 24, -48, 48, -72, 72].flatMap((d) =>
        (overview && ['walls', 'tribalroad'].includes(landscape.mode) ? [0, -100, 100] : [0]).map((dx) => ({
          x: Math.max(
            w / 2 + 10,
            Math.min(
              W - w / 2 - 10,
              p.x +
                dx +
                (wideLand && l.kind === 'landfeature'
                  ? [
                      'hermon',
                      'hula',
                      'golan',
                      'kinneret',
                      'jordan',
                      'judeandesert',
                      'deadsea',
                      'arava',
                      'gulf',
                    ].includes(l.extra)
                    ? 105
                    : -115
                  : 0),
            ),
          ),
          y: Math.max(68, Math.min(H - 68, p.y + d)),
        })),
      ),
      pos = candidates.find(
        (q) => !placed.some((t) => Math.abs(t.x - q.x) < (t.w + w) / 2 + 5 && Math.abs(t.y - q.y) < 22),
      );
    if (!pos) continue;
    placed.push({ ...pos, w });
    if (Math.abs(pos.y - p.y) > 10 || Math.abs(pos.x - p.x) > 10) {
      ctx.strokeStyle = '#c9c4a488';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    ctx.fillStyle = l.kind === 'gate' ? '#243b40ec' : '#233a30eb';
    ctx.strokeStyle = '#e3cc9755';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.roundRect(pos.x - w / 2, pos.y - 10, w, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3e8cf';
    ctx.textAlign = 'center';
    ctx.fillText(name, pos.x, pos.y + 3);
    scene3d.labels.push({ ...l, ...pos, w });
  }
  if (selectedFixture != null && roomView) {
    const f = ROOM_BY_ID.get(roomView).fixtures[selectedFixture],
      p = project3([f.x, 0.4, f.y]);
    if (p) {
      ctx.strokeStyle = '#ead49b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 19, 8, 0, 0, 7);
      ctx.stroke();
    }
  }
}
function renderScene3(dt) {
  if (!scene3d.enabled) return;
  if (globalThis.countryReady && country.scope !== 'jerusalem' && !roomView) {
    renderCountry3(dt);
    return;
  }
  if (roomView === 'inner' && !holyAccess()) {
    openRoom('heichal', { auto: true });
  }
  const c = orbit3();
  if (c.orbit && !scene3d.drag && !$('modal').open) c.yaw += dt * 0.13;
  scene3d.time = roomView ? roomAnimation.clock : elapsed;
  camera3Matrices();
  const r = roomView ? ROOM_BY_ID.get(roomView) : null,
    cutQuadrant = r && view.interior ? (scene3d.eye[0] >= 28 ? 'e' : 'w') + (scene3d.eye[2] >= 21 ? 's' : 'n') : '';
  const key =
    (roomView || 'map') +
    '|' +
    cutQuadrant +
    '|' +
    view.interior +
    '|' +
    holyAccess() +
    '|' +
    templeDisplay.gateModel +
    '|' +
    landscape.vision +
    '|' +
    landscape.water +
    (r?.gate ? '|' + gateStatus(r.gate).open : '');
  if (key !== scene3d.key) {
    scene3d.mesh = r ? buildRoom3() : buildWorld3();
    scene3d.key = key;
    scene3d.upload = true;
  }
  scene3d.dynamic = r ? buildRoomMotion3() : buildWorldMotion3(dt);
  const sun = sunlight(sim.iso),
    u = Math.sin(((sim.h - sun.rise) / (sun.set - sun.rise)) * Math.PI),
    day = Math.max(0.18, Math.min(1, 0.28 + Math.max(0, u) * 0.75));
  scene3d.day = day;
  scene3d.light = V3.norm([Math.cos(((sim.h - 6) / 12) * Math.PI) * 0.65, Math.max(0.35, Math.abs(u)), 0.4]);
  scene3d.sky = day > 0.48 ? [0.69, 0.76, 0.77] : [0.13, 0.21, 0.28];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  $('world3d').hidden = scene3d.backend !== 'webgl';
  if (scene3d.backend === 'webgl') drawWebGL3();
  else drawSoftware3();
  drawLabels3();
  drawCompass3();
  ctx.font = '10px Segoe UI,Arial';
  ctx.textAlign = 'left';
  ctx.fillStyle = day > 0.48 ? '#293d32' : '#e1d7bf';
  if (view.randtexte) {
    ctx.fillText(
      roomView ? '3D-Innenansicht · Schnittwände folgen dem Blickwinkel' : 'JERUSALEM · BEGEHBARES 3D-LERNMODELL',
      18,
      52,
    );
    ctx.fillText('Geometrie, Höhen und Entfernungen schematisch', 18, H - 44);
    const yaw = ((((c.yaw * 180) / Math.PI) % 360) + 360) % 360;
    ctx.textAlign = 'right';
    ctx.fillText(`${c.bird ? 'Vogelperspektive' : 'Perspektive'} · ${Math.round(yaw)}°`, W - 18, H - 44);
  }
  if (elapsed - scene3d.lastDraw > 0.25) {
    updateCamera3UI();
    scene3d.lastDraw = elapsed;
  }
}
$('viewperspective').onclick = () => setView3('perspective');
$('viewbird').onclick = () => setView3('bird');
$('turnleft').onclick = () => {
  releaseCameraFollow3();
  orbit3().yaw -= Math.PI / 4;
  updateCamera3UI();
};
$('turnright').onclick = () => {
  releaseCameraFollow3();
  orbit3().yaw += Math.PI / 4;
  updateCamera3UI();
};
$('vieworbit').onclick = () => {
  releaseCameraFollow3();
  orbit3().orbit = !orbit3().orbit;
  updateCamera3UI();
};
$('pitch3').oninput = (e) => {
  releaseCameraFollow3();
  const c = orbit3();
  c.pitch = Math.min(Math.PI / 2 - 0.008, Math.max(0.15, (Number(e.target.value) * Math.PI) / 180));
  c.bird = Number(e.target.value) >= 89;
  updateCamera3UI();
};
canvas.addEventListener('contextmenu', (e) => {
  if (scene3d.enabled) e.preventDefault();
});
$('world3d').addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  scene3d.backend = 'software';
  $('world3d').hidden = true;
});
$('world3d').addEventListener('webglcontextrestored', () => {
  scene3d.key = '';
  initWebGL3();
});
// Mit Three.js bleibt die Zeichenfläche frei, bis das Modul geladen ist (siehe main.js).
if (DREI.aktiv) scene3d.backend = 'webgl';
else initWebGL3();
globalThis.scene3dReady = true;
landscapeCamera3(landscape.mode);
updateCamera3UI();

// Geographic compass follows the actual view matrix, including the overhead view.
function compassDirections3() {
  const v = scene3d.viewMatrix,
    d3 = orbit3().ich?.d; // zu Fuß: oben ist, wohin man schaut
  return [
    ['N', [0, 0, -1]],
    ['O', [1, 0, 0]],
    ['S', [0, 0, 1]],
    ['W', [-1, 0, 0]],
  ].map(([name, d]) => {
    const x = v[0] * d[0] + v[4] * d[1] + v[8] * d[2],
      y = d3 !== undefined ? -(Math.sin(d3) * d[0] + Math.cos(d3) * d[2]) : -(v[1] * d[0] + v[5] * d[1] + v[9] * d[2]),
      length = Math.hypot(x, y) || 1;
    return { name, x: x / length, y: y / length };
  });
}
function drawCompass3() {
  const { rechts, oben, mass } = view.kompass,
    x = 0,
    y = 0;
  ctx.save();
  ctx.translate(W - rechts, oben);
  ctx.scale(mass, mass);
  ctx.fillStyle = '#1c302be8';
  ctx.beginPath();
  ctx.roundRect(x - 47, y - 46, 94, 92, 10);
  ctx.fill();
  for (const d of compassDirections3()) {
    ctx.strokeStyle = d.name === 'N' ? '#f2d399' : '#c8ccbb';
    ctx.lineWidth = d.name === 'N' ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + d.x * 25, y + d.y * 25);
    ctx.stroke();
    ctx.fillStyle = d.name === 'N' ? '#f6dca6' : '#e2e7d6';
    ctx.font = '11px Segoe UI,Arial';
    ctx.textAlign = 'center';
    ctx.fillText(d.name, x + d.x * 35, y + d.y * 35 + 3);
  }
  ctx.fillStyle = '#d6dfd0';
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, 7);
  ctx.fill();
  ctx.restore();
}
$('visionwater').onchange = (e) => {
  landscape.vision = !!e.target.checked;
  if (landscape.vision && templeDisplay.gateModel !== 'ezekiel') {
    templeDisplay.gateModel = 'ezekiel';
    $('gatemodel').value = 'ezekiel';
  }
  scene3d.key = '';
};

export {
  CAMERA_PRESETS3,
  camera3Home,
  cancelPointer3,
  drawCompass3,
  drawLabels3,
  keyCamera3,
  landscapeCamera3,
  pointer3Down,
  pointer3Move,
  pointer3Up,
  releaseCameraFollow3,
  renderScene3,
  roomCamera3Opened,
  updateCamera3UI,
  zoom3,
};
