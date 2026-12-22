// Bedienung: Para Aduma
import '../scene/para3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $ } from '../simulation/tagesablauf.js';
import { modal } from '../simulation/engine.js';
import { LANDSCAPE_PRESETS } from '../scene/landschaft.js';
import { ritual } from '../data/riten.js';
import { CAMERA_PRESETS3 } from './kamera.js';
import { PARA_LINKS, PARA_STAGES, PARA_TOTAL, paraJump, paraPhase } from '../data/para.js';

function updateParaUI() {
  const r = ritual.para,
    p = paraPhase(),
    s = PARA_STAGES[p.stage];
  for (const id of [
    'moonsettings',
    'tithesettings',
    'firstbornsettings',
    'pidyonsettings',
    'refugesettings',
    'eglahsettings',
    'titheledger',
    'firstbornledger',
    'justiceledger',
  ])
    $(id).hidden = true;
  $('parasettings').hidden = false;
  $('paraledger').hidden = false;
  $('parasteps').hidden = false;
  $('backmap').hidden = true;
  $('vieweyebrow').textContent = 'PARA ADUMA · DIE ZEHNTE NACH RAMBAM';
  $('viewtitle').textContent = s[0];
  $('countrybadge').textContent = 'פרה אדומה · משיח בן דוד · Zukunftsmodell';
  $('ritualplay').textContent = r.running
    ? 'Ⅱ Ablauf pausieren'
    : r.clock >= PARA_TOTAL
      ? '↻ Erneut abspielen'
      : '▶ Ablauf fortsetzen';
  $('ritualfollow').checked = r.follow;
  $('ritualspeed').value = r.speed;
  $('ritualtitle').textContent = p.stage + 1 + ' / ' + PARA_STAGES.length + ' · ' + s[0];
  $('ritualdescription').textContent = s[1];
  $('ritualsource').innerHTML = '<a href="' + s[3] + '" target="_blank" rel="noopener">' + esc(s[2]) + ' ↗</a>';
  $('ritualcounter').textContent =
    p.stage === 7
      ? 'Blut: ' + Math.min(7, Math.floor(p.u * 7) + 1) + ' / 7 · linker Handteller → rechter Finger'
      : p.stage === 14
        ? (p.u < 0.5 ? 'Dritter Tag' : 'Siebter Tag') + ' · Esow + Reinigungswasser'
        : p.stage === 15
          ? p.u < 0.56
            ? 'Siebter Tag · Untertauchen'
            : p.u < 0.94
              ? 'Warten bis zum Abend'
              : 'Reinigung abgeschlossen'
          : 'Kohen: ritueller Dienst · Mashiach: königliche Symbolfigur';
  $('ritualprogress').style.width = Math.min(100, (r.clock / PARA_TOTAL) * 100) + '%';
  if ($('ritualstage').dataset.options !== 'para') {
    $('ritualstage').innerHTML = PARA_STAGES.map(
      (x, i) => '<option value="' + i + '">' + (i + 1) + '. ' + esc(x[0]) + '</option>',
    ).join('');
    $('ritualstage').dataset.options = 'para';
  }
  $('ritualstage').value = p.stage;
  const ledger = [
    ['Färse', p.stage < 6 ? 'lebend' : p.stage < 8 ? 'geschlachtet' : p.stage < 10 ? 'Verbrennung' : 'Asche gewonnen'],
    [
      'Asche',
      p.stage < 10
        ? 'noch nicht gewonnen'
        : p.stage === 10
          ? 'Sammeln & sieben'
          : p.stage === 11
            ? 'drei Vorräte'
            : 'Vorrat + Entnahme',
    ],
    [
      'Reinigungswasser',
      p.stage < 12
        ? 'spätere Zubereitung'
        : p.stage === 12
          ? 'Quellwasser schöpfen'
          : p.stage === 13
            ? 'Asche auf Wasser'
            : 'Mei Chatat bereit',
    ],
    [
      'Reinigung',
      p.stage < 14
        ? 'gesonderter Lehrfall'
        : p.stage === 14
          ? p.u < 0.5
            ? 'dritter Tag'
            : 'siebter Tag'
          : p.u < 0.56
            ? 'Untertauchen'
            : p.u < 0.94
              ? 'bis zum Abend warten'
              : 'abgeschlossen',
    ],
  ];
  const lk = JSON.stringify(ledger);
  if ($('paraledger').dataset.key !== lk) {
    $('paraledger').innerHTML = ledger.map(([a, b]) => '<div><small>' + a + '</small><b>' + b + '</b></div>').join('');
    $('paraledger').dataset.key = lk;
  }
  if ($('parasteps').dataset.stage !== String(p.stage)) {
    $('parasteps').innerHTML = PARA_STAGES.map(
      (st, i) =>
        '<button data-para-step="' +
        i +
        '" class="' +
        (i === p.stage ? 'active' : i < p.stage ? 'done' : '') +
        '" aria-current="' +
        (i === p.stage ? 'step' : 'false') +
        '"><span>' +
        String(i + 1).padStart(2, '0') +
        '</span>' +
        esc(st[0].split(' · ')[0]) +
        '</button>',
    ).join('');
    $('parasteps').dataset.stage = p.stage;
  }
  $('ritualnote').textContent =
    'Die zehnte Färse ist Zukunftserwartung bei Rambam; die Szene ist keine Vorhersage ihres Aussehens oder Datums. Der Ablauf und die spätere Reinigung laufen im eigenen Lerntakt. Der Übergang bleibt sichtbar: ein routinemäßiger Abbau nach jedem Ritual ist nicht belegt.';
}
function paraSources() {
  modal(
    'Para Aduma · Quellen & Grenzen der Darstellung',
    `<p><b>Übergang:</b> <a href="${PARA_LINKS.bridge}" target="_blank" rel="noopener">Mischna Para 3:6</a> nennt Bögen über Bögen mit versetzten Stützen. Holz, geringe Tragfähigkeit, regelmäßiger Abbau oder eine generelle öffentliche Sperre stehen dort nicht. <a href="${PARA_LINKS.jerusalem}" target="_blank" rel="noopener">Jerusalemer Talmud, Schekalim 4:2</a> bespricht einen noch stehenden früheren Übergang und dessen Erneuerung. Baumaterial und Maße dieses Modells sind gestalterische Annahmen.</p><p><b>Reinheit:</b> Die Hohlräume unterbrechen die Ausbreitung möglicher Grabunreinheit. Ein direkter Kontakt mit einem Grab ist dafür nicht erforderlich. Unterhöhlte Ritualstätte und Tauchbad: <a href="${PARA_LINKS.rambam3}" target="_blank" rel="noopener">Rambam, Para Aduma 3:1</a>.</p><p><b>Ritual:</b> <a href="${PARA_LINKS.prep}" target="_blank" rel="noopener">Mischna Para 3:1</a> (Vorbereitung); <a href="${PARA_LINKS.immersion}" target="_blank" rel="noopener">3:7</a> (Älteste und Tauchbad); <a href="${PARA_LINKS.wood}" target="_blank" rel="noopener">3:8</a> (Holzaufbau); <a href="${PARA_LINKS.blood}" target="_blank" rel="noopener">3:9</a> (Schlachtung, Hände, sieben Sprengungen); <a href="${PARA_LINKS.bundle}" target="_blank" rel="noopener">3:10</a> (Zeder, Esow, scharlachrote Wolle); <a href="${PARA_LINKS.ash}" target="_blank" rel="noopener">3:11</a> (Asche). <a href="${PARA_LINKS.garments}" target="_blank" rel="noopener">Rambam 4:3–5</a> nennt weiße Dienstkleidung, Blut in der Hand und die Ausrichtung zum Heiligtum.</p><p><b>Wasser und spätere Reinigung:</b> <a href="${PARA_LINKS.water}" target="_blank" rel="noopener">Rambam 6:1</a>: geeignetes Quell-/Flusswasser in ein Gefäß, danach Asche darauf. <a href="${PARA_LINKS.sprinkle}" target="_blank" rel="noopener">Rambam 11</a>: Esow und Besprengung am dritten und siebten Tag; anschließend Untertauchen und Sonnenuntergang. Mengen, Gefäßformen und Zeitabstände sind keine praktischen Anweisungen.</p><p><b>Mashiach ben David:</b> <a href="${PARA_LINKS.rambam3}" target="_blank" rel="noopener">Rambam, Para Aduma 3:4</a> verbindet die zehnte Färse mit dem König Mashiach; <a href="${PARA_LINKS.king}" target="_blank" rel="noopener">Melachim 11:1</a> mit Davids Königsherrschaft und dem Tempelbau. Die Rolle als sichtbarer Begleiter, Kleidung und Gesicht sind ein Entwurf. Ein Königtum ersetzt nicht den vorgeschriebenen Kohen-Dienst.</p><p><b>Quellenschichten:</b> Der historische Ausgang nach Middot 1:3 und der Mischna-Übergang werden in die bestehende Zukunftslandschaft eingezeichnet. Damit wird das geschlossene äußere Osttor nach Jecheskel 44 nicht geöffnet. Standort, Höhe und Form der Ritualstätte sind schematisch.</p>`,
  );
}
function paraDetail(kind) {
  if (kind === 'bridge' || kind === 'king') {
    paraSources();
    return;
  }
  const s = PARA_STAGES[paraPhase().stage];
  modal(
    s[0],
    '<p>' +
      esc(s[1]) +
      '</p><p><a href="' +
      s[3] +
      '" target="_blank" rel="noopener">' +
      esc(s[2]) +
      ' ↗</a></p><p>Szene frei drehen und zoomen; die Schrittwahl führt direkt zu jeder Phase.</p>',
  );
}
Object.assign(LANDSCAPE_PRESETS, {
  paraBridge: {
    center: [143, 36],
    zoom: 1,
    title: 'Para Aduma · Übergang über das Kidrontal',
    caption: 'MISCHNA PARA 3:6 · BÖGEN ÜBER BÖGEN · Übergang anklicken für den vollständigen Ablauf · Zukunftsmodell',
  },
});
Object.assign(CAMERA_PRESETS3, {
  paraBridge: { target: [147, 16, 36], distance: 180 },
});
$('parareplay').onclick = () => {
  ritual.para.follow = true;
  ritual.para.running = true;
  paraJump(0);
};
$('parabridge').onclick = () => paraJump(2);
$('paraking').onchange = (e) => (ritual.para.king = e.target.checked);
$('paraloop').onchange = (e) => (ritual.para.loop = e.target.checked);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-para-step]');
  if (b) {
    ritual.para.running = false;
    paraJump(Number(b.dataset.paraStep));
  }
});

export { paraDetail, paraSources, updateParaUI };
