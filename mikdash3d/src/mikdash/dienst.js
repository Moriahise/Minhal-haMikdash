// Der Tagesdienst als bewegte Szene im maßstäblichen Modell. Grundlage der Abläufe:
// Mischna Tamid 1–7, Joma 1–7, Sukka 4–5, Arachin 2, Middot 1–2. Schechita und Blut werden nicht gezeigt.
import { Mesh3D } from '../scene/mesh3d.js';
import { human3 } from '../scene/figuren3d.js';
import { animal3 } from '../scene/stadt3d.js';
import { sunlight } from '../simulation/tagesablauf.js';
import { gewandJomKippur, tier3 } from '../scene/agenten.js';
import { plan, sim } from '../simulation/engine.js';
import { ALTAR, ASARA, HOEHE, standhoehe } from './masse.js';
import { aufWeg, laenge } from './handlung.js';
import { baueTageslauf } from './tageslauf.js';

const K = 1.13; // Mensch von 3½ Ellen bei 3,1 Einheiten je Größe 1
const M = ASARA.mitte;
const OST = Math.PI / 2,
  WEST = -Math.PI / 2,
  NORD = Math.PI,
  SUED = 0;

let m, t, kammern;
/** Figur stehend. o: {role, clip, prop, dreh, z, frau, gewand, instrument, weiss, phase} */
function steh(id, x, y, o = {}) {
  const { role = 'priest', z = standhoehe(x, y), k = K, bewegt = false, ...rest } = o;
  human3(
    m,
    { id, role, barfuss: true, ...rest },
    x,
    y,
    z,
    { moving: bewegt, working: !!o.clip && o.clip !== 'Idle' },
    k,
    t,
    o.clip === 'Sit',
  );
}
/** Figur auf einem Weg; tempo in Ellen je Sekunde. einmal: am Ziel stehen bleiben. */
function geh(id, weg, versatz, o = {}) {
  const { tempo = 3, einmal = false, zurueck = false, ...rest } = o,
    p = zurueck ? [...weg, ...weg.slice(0, -1).reverse()] : weg,
    l = laenge(p),
    s = einmal ? Math.min(l, Math.max(0, t * tempo + versatz)) : (((t * tempo + versatz) % l) + l) % l,
    [x, y, d] = aufWeg(p, s);
  steh(id, x, y, {
    dreh: d,
    bewegt: true,
    clip: rest.prop ? 'Carry' : 'Walk',
    ...rest,
  });
  return [x, y, s / l];
}
function reihe(id, n, f) {
  for (let i = 0; i < n; i++) f(id + i, i);
}

// ---------- Dauerhafte Belegung ----------
const PILGERWEG = [
  [190, 392],
  [190, 352],
  [366, 340],
  [366, 180],
  [366, -78],
  [150, -78],
  [-62, -78],
  [-62, 150],
  [-62, 340],
  [110, 352],
  [110, 392],
];
function pilger(n) {
  // Eintritt rechts, Rundgang, Austritt links (Middot 2:2)
  reihe(2000, n, (id, i) => {
    const w = PILGERWEG.map(([x, y]) => [
      x + (((i * 5) % 9) - 4) * 0.9 * (Math.abs(y) > 380 ? 0.5 : 1.6),
      y + (((i * 7) % 11) - 5) * (Math.abs(y - 392) < 2 ? 0 : 1.1),
    ]);
    geh(id, w, (i / n) * laenge(w) + ((i * 13) % 7), {
      role: 'visitor',
      tempo: 2.6 + ((i * 3) % 5) * 0.12,
      frau: i % 3 === 1,
    });
  });
  // Trauernde und Ausgeschlossene gehen andersherum
  reihe(2300, 3, (id, i) =>
    geh(id, [...PILGERWEG].reverse(), 200 + i * 420, {
      role: 'visitor',
      tempo: 1.9,
      gewand: '#6d645a',
      frau: false,
    }),
  );
}
function volk(feier) {
  // Anschei Maamad und Jisrael im Hof Jisraels, Blick nach Westen
  const n = feier ? 44 : 18;
  reihe(2400, n, (id, i) => {
    const y = 8 + (((i * 41) % 119) + (i % 3) * 0.7),
      x = 178.5 + (i % 3) * 3;
    if (y > 38 && y < 49 && x > 180) return;
    if (y > 86 && y < 97 && x > 180) return;
    steh(id, x, y, {
      role: 'visitor',
      frau: false,
      clip: niederwerfen ? 'Prostrate' : i % 3 ? 'Pray' : 'Idle',
      phase: niederwerfen || undefined,
      takt: niederwerfen ? 0 : undefined,
      dreh: WEST,
    });
  });
  reihe(2500, feier ? 46 : 20, (id, i) => {
    const x = 214 + ((i * 37) % 100),
      y = 46 + ((i * 23) % 43);
    if (Math.hypot(x - 192, y - M) < 20) return;
    i % 4
      ? steh(id, x, y, {
          role: 'visitor',
          frau: i % 2 === 0,
          clip: i % 3 ? 'Idle' : 'Pray',
          dreh: WEST,
        })
      : geh(
          id,
          [
            [x, y],
            [x + 22, y + 4],
          ],
          i * 9,
          { role: 'visitor', frau: i % 2 === 0, zurueck: true, tempo: 2 },
        );
  });
}
let niederwerfen = 0;
const LEVI_INSTRUMENTE = [
  'kinor',
  'kinor',
  'nevel',
  'kinor',
  'kinor',
  'kinor',
  'zelazal',
  'kinor',
  'kinor',
  'nevel',
  'kinor',
  'kinor',
];
function leviim(spielt, chalil) {
  // Zwölf Sänger, davor neun Kinorot, zwei Nevalim, ein Zelazal (Arachin 2:3–6)
  reihe(3000, 12, (id, i) =>
    steh(id, 174.4, M - 14.3 + i * 2.6, {
      role: 'singer',
      clip: spielt ? 'Sing' : 'Idle',
      dreh: WEST,
    }),
  );
  reihe(3020, 12, (id, i) => {
    const y = M - 13 + i * 2.6;
    spielt
      ? steh(id, 172.8, y, {
          role: 'musician',
          instrument: LEVI_INSTRUMENTE[i],
          dreh: WEST,
        })
      : steh(id, 172.8, y, { role: 'levi', clip: 'CarryIdle', prop: LEVI_INSTRUMENTE[i], dreh: WEST });
  });
  // Chalil nur an zwölf Tagen im Jahr vor dem Altar (Arachin 2:3)
  if (spielt && chalil)
    for (const i of [0, 1])
      steh(3040 + i, 171, M - 2 + i * 4, {
        role: 'musician',
        instrument: 'chalil',
        dreh: WEST,
      });
}
const oben = HOEHE.kohanim + ALTAR.maaracha;
function altarfeuer(gross = 1) {
  m.fuege('flammen', {
    x: 157.5,
    y: 74.5,
    z: oben + 2.6,
    breite: 7.5 * gross,
    hoehe: 8.5 * gross,
    licht: 5,
  });
  m.fuege('flammen', {
    x: 155,
    y: 72.5,
    z: oben + 2.4,
    breite: 4.4,
    hoehe: 5.8,
    licht: 0,
  });
  m.fuege('flammen', {
    x: 160,
    y: 77,
    z: oben + 2.2,
    breite: 4.4,
    hoehe: 5,
    licht: 0,
  });
  m.fuege('flammen', {
    x: 141.5,
    y: 86,
    z: oben + 1.8,
    breite: 3,
    hoehe: 3.4,
    licht: 2,
  });
  m.fuege('flammen', {
    x: 142.5,
    y: 66,
    z: oben + 1.1,
    breite: 2.4,
    hoehe: 2.8,
    licht: 1.4,
  });
  m.fuege('rauch', { x: 157.5, y: 74.5, z: oben + 7, breite: 30, hoehe: 150 });
}
// Aufstieg rechts, Umgang, Abstieg links (Sewachim 6:3)
const RAMPE = [
  [153, 126],
  [153, 96],
  [153, 90],
  [162, 89],
  [162.6, 64],
  [136, 63],
  [135.6, 89],
  [145, 90],
  [145, 96],
  [145, 126],
];
function altardienst(n = 5, prop) {
  steh(3100, 150.6, 71, { clip: 'Stoke', prop: 'magrefa', dreh: OST });
  steh(3101, 157, 82.5, { clip: 'Stoke', prop: 'magrefa', dreh: NORD });
  reihe(3110, n, (id, i) =>
    geh(id, RAMPE, (i * laenge(RAMPE)) / n, {
      tempo: 2.4,
      prop: i % 2 ? prop : undefined,
      clip: 'Carry',
    }),
  );
}
function kohanimImHof(n) {
  const W = [
    [
      [126, 118],
      [134, 128],
      [168, 128],
      [168, 100],
    ],
    [
      [128, 56],
      [168, 56],
      [168, 18],
      [128, 18],
    ],
    [
      [112, 128],
      [60, 129],
      [20, 128],
    ],
    [
      [20, 8],
      [60, 9],
      [112, 8],
      [128, 20],
    ],
  ];
  reihe(3200, n, (id, i) => {
    const w = W[i % 4].map(([x, y]) => [x + (i % 3) * 1.4, y + (i % 2) * 1.6]);
    i % 5 === 4
      ? steh(id, 116 + i * 2.6, 126 + (i % 3), { dreh: NORD })
      : geh(id, w, i * 17, {
          zurueck: true,
          tempo: 2.1 + (i % 4) * 0.2,
          prop: ['gefaess', undefined, 'holz', undefined][i % 4],
        });
  });
}
/** 24 Nachtposten: drei der Kohanim, 21 der Levi’im (Middot 1:1; Tamid 1:1) */
const POSTEN = [
  [122, 138, 45.6, NORD, 1], // Awtinas, oben
  [122, -6, 45.6, SUED, 1], // Nizoz, oben
  [35, 3, null, SUED, 1], // Beit HaMoked
  [110, 380, null, NORD],
  [190, 380, null, NORD],
  [-92, M, null, OST],
  [150, -108, null, SUED],
  [394, M, null, WEST], // fünf Tore des Berges
  [-92, -107, null, OST],
  [392, -107, null, WEST],
  [-92, 377, null, OST],
  [392, 377, null, WEST], // vier Ecken innen
  [40, 149, null, SUED],
  [80, 149, null, SUED],
  [122, 149.5, null, SUED],
  [80, -14, null, NORD],
  [344, M, null, OST], // fünf Tore der Asara, außen
  [-11, -11, null, NORD],
  [340, -11, null, NORD],
  [-11, 146, null, SUED],
  [340, 146, null, SUED], // vier Ecken außen
  [66, -9, null, NORD], // Kammer des Korban
  [70, 146, null, SUED], // Kammer der Parochet
  [-10, M, null, WEST], // hinter dem Kapporet
];
function nachtwache() {
  POSTEN.forEach(([x, y, z, d, k], i) =>
    steh(3300 + i, x, y, {
      role: k ? 'priest' : 'leviguard',
      dreh: d,
      ...(z ? { z } : {}),
    }),
  );
  // Der Aufseher des Tempelbergs geht mit Fackeln von Posten zu Posten (Middot 1:2)
  const W = [
    [180, 372],
    [385, 372],
    [385, -100],
    [-85, -100],
    [-85, 372],
    [180, 372],
  ];
  geh(3340, W, 0, { role: 'leviguard', tempo: 3.4, prop: 'fackel' });
  geh(3341, W, -3.2, { role: 'levi', tempo: 3.4 });
  geh(3342, W, 3.2, { role: 'levi', tempo: 3.4, prop: 'fackel' });
  const [x, y] = aufWeg(W, (t * 3.4) % laenge(W));
  m.fuege('flammen', {
    x,
    y,
    z: standhoehe(x, y) + 2.7,
    breite: 0.6,
    hoehe: 1,
    licht: 0.9,
  });
}
function kreis(id, n, x, y, r, o) {
  reihe(id, n, (i2, i) => {
    const a = (i / n) * 2 * Math.PI;
    steh(i2, x + Math.cos(a) * r, y + Math.sin(a) * r, {
      dreh: Math.atan2(-Math.cos(a), -Math.sin(a)),
      ...o(i),
    });
  });
}
function tier(art, id, x, y, dreh, geht = false, z = standhoehe(x, y)) {
  const [modell, gewand] = { cattle: ['rind', '#9a7650'], goat: ['ziege', '#7d6a52'], sheep: ['schaf', '#efe6d2'] }[
    art
  ];
  if (!tier3(m, modell, x, y, z, 1, { gewand, id: 200 + id, dreh, clip: geht ? 'Walk' : 'Idle' }))
    animal3(m, art, x, y, z, t, 1.05);
}
function lamm(id, weg, versatz, o = {}) {
  const l = laenge(weg),
    s = o.einmal ? Math.min(l, t * 2.2 + versatz) : (((t * 2.2 + versatz) % l) + l) % l,
    [x, y, d] = aufWeg(weg, s);
  tier(o.art || 'sheep', id, x, y, d, s < l);
  return [x, y];
}

// ---------- Szenen ----------
const im = (x, y, id, o) => steh(id, x, y, { z: HOEHE.heichal, ...o });
const SZENEN = [
  [
    /Payis 1|Tevila, Payis/,
    () => {
      payis('Payis · Los der Dienste');
      // Zwei Gruppen prüfen mit Fackeln den Hof und treffen sich (Tamid 1:3)
      const a = [
          [35, 5],
          [165, 5],
          [170, 44],
        ],
        b = [
          [35, 5],
          [5, 5],
          [5, 130],
          [168, 130],
          [170, 48],
        ];
      for (const [w, id] of [
        [a, 3420],
        [b, 3430],
      ])
        reihe(id, 5, (i2, i) => {
          const [x, y] = geh(i2, w, -i * 2.4 + 10, {
            einmal: false,
            tempo: 5,
            prop: i % 2 ? undefined : 'fackel',
          });
          if (!i)
            m.fuege('flammen', {
              x,
              y,
              z: standhoehe(x, y) + 2.6,
              breite: 0.6,
              hoehe: 1,
              licht: 1,
            });
        });
    },
  ],
  [
    /Terumat HaDeshen/,
    () => {
      // Er geht allein, im Licht der Maaracha, mit silberner Pfanne (Tamid 1:4)
      geh(
        3400,
        [
          [121, 108.5],
          [130, 118],
          [144, 126],
          [147, 96],
          [147, 84],
          [150, 88],
          [153, 96],
          [153, 126],
          [160, 123.5],
          [160, 124],
        ],
        0,
        { tempo: 2.8, prop: 'machta' },
      );
      reihe(3401, 11, (id, i) => steh(id, 26 + i * 2.1, 6 + (i % 2) * 2.2, { dreh: OST }));
    },
  ],
  [
    /Sidur Ma.aracha|Kiyum/,
    () => {
      reihe(3400, 9, (id, i) => geh(id, RAMPE, i * 12, { tempo: 3, prop: 'holz' }));
      steh(3412, 150.6, 72, { clip: 'Stoke', prop: 'magrefa', dreh: OST });
      steh(3413, 144, 74, { clip: 'Stoke', prop: 'magrefa', dreh: OST });
      steh(3414, 143, 89.4, { clip: 'Work', dreh: NORD });
    },
  ],
  [/Payis [2-4]/, () => payis('Payis')],
  [
    /Bringen des Tamid|Lishkat HaTla/,
    () => {
      const p = lamm(
        1,
        [
          [22, 9],
          [90, 10],
          [128, 38],
          [141, 38],
        ],
        20,
      );
      steh(3400, p[0] - 2.2, p[1] + 1, { clip: 'Walk', bewegt: true });
      steh(3401, p[0] + 2.4, p[1] - 0.6, {
        clip: 'Carry',
        prop: 'gefaess',
        bewegt: true,
      });
      reihe(3402, 11, (id, i) => steh(id, 130 + i * 2.6, 27, { dreh: SUED }));
    },
  ],
  [
    /Barkai/,
    () => {
      // Ausschau nach dem ersten Licht im Osten (Joma 3:1; Tamid 3:2)
      steh(3400, 80, -2.5, { z: 46, clip: 'Point', dreh: OST });
      steh(3401, 82.4, -2.5, { z: 46, dreh: OST });
      reihe(3402, 14, (id, i) =>
        steh(id, 74 + (i % 7) * 2.3, 9 + Math.floor(i / 7) * 2.6, {
          dreh: NORD,
        }),
      );
      lamm(
        1,
        [
          [141, 38],
          [141.1, 38],
        ],
        0,
      );
    },
  ],
  [
    /Dishun Mizbe.ach HaPnimi|Hatavat (5|2) Nerot|Menora · Abend/,
    (ev) => {
      im(78, M - 2, 3400, { clip: 'Work', dreh: SUED });
      im(77.3, 75, 3401, { clip: 'Work', dreh: -2.0, z: HOEHE.heichal + 0.9 });
      if (/Nitu/.test(ev.desc)) {
        reihe(3410, 8, (id, i) => steh(id, 130.4 + i * 5.2, 25.6, { clip: 'Work', dreh: NORD }));
      }
      if (/Ketoret/.test(ev.title)) ketoret();
    },
  ],
  [
    /Shechitat HaTamid|Tamid · Nachmittag/,
    () => {
      // Nur das Auffangen und Tragen im goldenen Gefäß: Nordost- und Südwestecke, »zwei, die vier sind«
      geh(
        3400,
        [
          [141, 50],
          [152, 57],
          [167.5, 57],
          [167.5, 58.5],
          [152, 56.5],
          [130, 57],
          [129.5, 80],
          [130, 95],
          [131, 96],
        ],
        0,
        { tempo: 3, prop: 'gefaess' },
      );
      reihe(3402, 12, (id, i) => steh(id, 134 + i * 2.7, 27, { dreh: SUED }));
      altardienst(2);
    },
  ],
  [
    /Kriat Shma/,
    () => {
      reihe(3400, 26, (id, i) =>
        steh(id, 113 + (i % 9) * 2.6, 124 + Math.floor(i / 9) * 3, {
          clip: 'Pray',
          dreh: WEST,
        }),
      );
    },
  ],
  [/^Haktarat Ketoret/, () => ketoret()],
  [
    /Birkat Kohanim/,
    () => {
      // Auf den Stufen des Ulam, Hände über dem Haupt, ein Segen statt drei (Tamid 7:2); die Fünf mit Geräten im Süden
      reihe(3400, 24, (id, i) =>
        steh(id, 113.2 + Math.floor(i / 12) * 2.6 - (i >= 12 ? 0 : 0), M - 21 + (i % 12) * 2.9, {
          clip: 'Bless',
          dreh: OST,
        }),
      );
      ['korb', 'gefaess', 'machta', 'kaf', 'kaf'].forEach((p, i) =>
        steh(3430 + i, 113.2, M + 17 + i * 2.5, {
          clip: 'CarryIdle',
          prop: p,
          dreh: OST,
        }),
      );
    },
  ],
  [
    /Evarim|Darbringung|Musaf|Nesachim|Shtei HaLechem|Omer/,
    () => {
      altardienst(9, 'gefaess');
      // Nissuch: links hinauf, zum südwestlichen Horn und auf demselben Weg zurück (Sewachim 6:3)
      geh(
        3420,
        [
          [143, 126],
          [143, 96],
          [139, 90.4],
          [136.4, 90.2],
        ],
        0,
        { zurueck: true, tempo: 2.4, prop: 'gefaess' },
      );
      leviim(false);
    },
  ],
  [/Shir shel Yom|Hallel|Korban Pesach/, (ev) => gesang(ev)],
  [
    /Nisuch HaMayim/,
    () => {
      // Einzug durch das Wassertor mit Tekia, Terua, Tekia (Sukka 4:9)
      geh(
        3400,
        [
          [122, 142],
          [122, 128],
          [143, 126],
          [143, 96],
          [139, 90.4],
          [136.4, 90.2],
        ],
        0,
        { einmal: false, tempo: 2.2, prop: 'gefaess' },
      );
      for (const i of [0, 1, 2])
        steh(3410 + i, 114 + i * 2, 127, {
          clip: 'Trumpet',
          prop: 'chazozra',
          dreh: OST,
        });
      leviim(true, true);
      altardienst(3, 'gefaess');
    },
  ],
  [
    /Arava/,
    () => {
      const W = [
        [130, 57],
        [168, 57],
        [168, 97],
        [160, 124],
        [138, 124],
        [130, 97],
        [130, 57],
      ];
      reihe(3400, 34, (id, i) =>
        geh(id, W, (i * laenge(W)) / 34, {
          tempo: 2.4,
          prop: i % 2 ? 'arawa' : undefined,
          clip: i % 2 ? 'Carry' : 'Walk',
        }),
      );
      for (const i of [0, 1, 2])
        steh(3440 + i, 135.4 + i * 1.7, 110, {
          z: HOEHE.kohanim + (i < 2 ? 2 : 0),
          clip: 'Trumpet',
          prop: 'chazozra',
          dreh: OST,
        });
      leviim(true, true);
    },
  ],
  [
    /Lechem HaPanim/,
    () => {
      // Die Hereinbringenden im Norden, Blick nach Süden; die Hinaustragenden im Süden, Blick nach Norden (Menachot 11:7)
      ['brot', 'brot', 'kaf', 'kaf'].forEach((p, i) => {
        im(72 + i * 2.6, 58.6, 3400 + i, {
          clip: 'CarryIdle',
          prop: p,
          dreh: SUED,
        });
        im(72 + i * 2.6, 63.4, 3410 + i, {
          clip: i < 2 ? 'Work' : 'CarryIdle',
          prop: i < 2 ? undefined : 'kaf',
          dreh: NORD,
        });
      });
      altardienst(4);
    },
  ],
  [
    /Mishmar-Wechsel/,
    () => {
      // Die Eintretenden teilen im Norden, die Hinausgehenden im Süden (Sukka 56b)
      reihe(3400, 18, (id, i) =>
        geh(
          id,
          [
            [80, -20],
            [80, 6],
            [124, 8],
            [126, 54],
          ],
          i * 3,
          { tempo: 2.6 },
        ),
      );
      reihe(3420, 18, (id, i) =>
        geh(
          id,
          [
            [126, 100],
            [122, 118],
            [122, 134],
            [122, 160],
          ],
          i * 3,
          { tempo: 2.6 },
        ),
      );
      altardienst(3);
    },
  ],
  [
    /Korbanot Yachid/,
    () => {
      altardienst(6, 'gefaess');
      kohanimImHof(10);
      // Besitzer bringen Olot und Schelamim durch das Nordtor
      for (const i of [0, 1, 2]) {
        const w = [
            [80, -22],
            [80, 8],
            [124, 14],
            [133, 40],
          ],
          [x, y] = lamm(10 + i, w, i * 26, {
            art: ['sheep', 'cattle', 'goat'][i],
          });
        steh(3450 + i, x - 2.8, y + 1.4, {
          role: 'visitor',
          frau: false,
          clip: 'Walk',
          bewegt: true,
        });
      }
    },
  ],
  [/Simchat Beit/, () => simcha()],
  [
    /Nachtwache/,
    () => {
      steh(3400, 150.6, 72, { clip: 'Stoke', prop: 'magrefa', dreh: OST });
      steh(3401, 156, 83, { dreh: NORD });
    },
  ],
  [
    /Lishkot|Kelim|Kalkpflege|Holz|Sammlung|HaLishka/,
    () => {
      altardienst(3);
      kohanimImHof(8);
      reihe(3400, 8, (id, i) =>
        geh(
          id,
          [
            [300, 60],
            [250, 74],
            [215, 80],
          ],
          i * 12,
          {
            role: 'worker',
            prop: i % 2 ? 'holz' : 'korb',
            zurueck: true,
            tempo: 2.2,
          },
        ),
      );
    },
  ],
];
function payis(titel) {
  // Aufstellung im Kreis, jeder streckt einen Finger; der Memune zählt (Joma 2:1; 22b; 25a). Ort: Lischkat HaGasit; hier offen gezeigt.
  kreis(3440, 22, 118, 122, 6.4, () => ({ clip: 'Point' }));
  steh(3470, 118, 122, { dreh: t * 0.5, clip: 'Idle' });
  m.label('payis', titel, 118, 122, HOEHE.kohanim + 7, 'mikdash', 'gasit');
}
function ketoret() {
  // Während des Ketoret verlassen alle den Raum zwischen Ulam und Altar (Kelim 1:9; Tamid 6:3)
  im(80, M, 3480, { clip: 'CarryIdle', prop: 'kaf', dreh: WEST });
  m.fuege('rauch', {
    x: 78,
    y: M,
    z: HOEHE.heichal + 1.9,
    breite: 3,
    hoehe: 30,
  });
  reihe(3490, 26, (id, i) =>
    steh(id, 167.4 + (i % 2) * 2, 34 + Math.floor(i / 2) * 5.2, {
      clip: 'Pray',
      dreh: WEST,
    }),
  );
}
function gesang(ev) {
  // Ablauf Tamid 7:3 in einer Schleife: Tekia, Gesang, Tekia mit Niederwerfung
  const s = t % 36,
    singt = s > 6 && s < 24;
  niederwerfen = s >= 24 ? Math.min(0.999, (s - 24) / 12) || 0.001 : 0;
  const hallel = /Pesach|Hallel/.test(ev.title);
  leviim(singt, chalilTag());
  // Zwei Kohanim mit silbernen Trompeten auf dem Marmortisch
  for (const i of [0, 1])
    steh(3400 + i, 136.4 + i * 2.2, 109, {
      z: HOEHE.kohanim + 2,
      clip: singt ? 'Idle' : 'Trumpet',
      prop: 'chazozra',
      dreh: OST,
    });
  // Der Segan auf dem Horn schwenkt das Tuch, der Kohen am südwestlichen Horn gießt
  steh(3404, 141, 90.2, {
    clip: s > 5 && s < 9 ? 'Wave' : 'Idle',
    prop: 'sudar',
    dreh: OST,
  });
  steh(3405, 137, 90.2, { clip: 'CarryIdle', prop: 'gefaess', dreh: WEST });
  altardienst(2);
  if (hallel) {
    // Reihen der Kohanim mit goldenen und silbernen Gefäßen (Pessachim 5:5–6)
    for (const r of [0, 1, 2])
      reihe(3500 + r * 20, 12, (id, i) =>
        steh(id, 134 + r * 7, 20 + i * 3.1, {
          clip: 'CarryIdle',
          prop: 'gefaess',
          dreh: i % 2 ? SUED : NORD,
        }),
      );
    reihe(3600, 54, (id, i) => {
      const x = 14 + (i % 18) * 5.4,
        y = i < 27 ? 5 + Math.floor(i / 9) * 4 : 118 + Math.floor((i - 27) / 9) * 4;
      steh(id, x, y, {
        role: 'visitor',
        frau: false,
        clip: i % 3 ? 'Idle' : 'Pray',
        dreh: OST,
      });
      if (i % 4 === 0) tier('sheep', 100 + i, x + 2, y + 1.4, OST);
    });
  }
}
function chalilTag() {
  const c = plan.fest.code;
  return (
    ['erevpesach', 'pesachsheni', 'shavuot', 'sukkot'].some((x) => c.includes(x)) ||
    (plan.heb.month === 'Nisan' && plan.heb.day === 15)
  );
}
function simcha() {
  const z = HOEHE.nashim;
  // Levi’im mit Instrumenten auf den fünfzehn Stufen (Sukka 5:4)
  reihe(3700, 40, (id, i) => {
    const r = 10.4 + (i % 5) * 1.5,
      a = -1.25 + ((i * 0.618) % 1) * 2.5,
      x = 192 + Math.cos(a) * r,
      y = M + Math.sin(a) * r;
    const ins = ['kinor', 'nevel', 'chalil', 'kinor', 'zelazal', null, null, 'chalil'][i % 8];
    ins
      ? steh(id, x, y, { role: 'musician', instrument: ins, dreh: OST })
      : steh(id, x, y, { role: 'singer', clip: 'Sing', dreh: OST });
  });
  // Zwei Kohanim mit Trompeten im oberen Tor
  for (const s of [-2, 2])
    steh(3750 + s, 188.5, M + s, {
      clip: 'Trumpet',
      prop: 'chazozra',
      dreh: OST,
    });
  // Fromme und Männer der Tat tanzen mit Fackeln in den Händen
  for (const [cx, r, n, v] of [
    [258, 9, 14, 1],
    [258, 15, 22, -1],
  ])
    reihe(3760 + r * 10, n, (id, i) => {
      const a = (i / n) * 2 * Math.PI + (v * t * 2.6) / r,
        x = cx + Math.cos(a) * r,
        y = M + Math.sin(a) * r;
      steh(id, x, y, {
        role: i % 2 ? 'visitor' : 'scholar',
        frau: false,
        prop: i % 2 ? undefined : 'fackel',
        clip: i % 2 ? 'Walk' : 'Carry',
        bewegt: true,
        z,
      });
      if (i % 7 === 0)
        m.fuege('flammen', {
          x,
          y,
          z: z + 2.6,
          breite: 0.5,
          hoehe: 0.9,
          licht: 0.6,
        });
    });
  reihe(4100, 60, (id, i) => {
    const s = i % 2,
      x = 234 + ((i * 11) % 82),
      y = s ? 86 + (i % 4) * 2.4 : 40 + (i % 4) * 2.4;
    steh(id, x, y, {
      role: 'visitor',
      frau: false,
      clip: i % 3 ? 'Idle' : 'Sing',
      dreh: s ? NORD : SUED,
      z,
    });
  });
  // Frauen oben auf der Empore, Männer unten (Sukka 51b)
  reihe(4200, 44, (id, i) => {
    const s = i % 2,
      x = 234 + Math.floor(i / 2) * 2.4;
    steh(id, x, s ? 128.4 : 6.6, {
      role: 'visitor',
      frau: true,
      z: z + 13.3,
      dreh: s ? NORD : SUED,
    });
  });
}

// ---------- Jom Kippur (Joma 1–7) ----------
function jomKippur(ev, liste) {
  const w = gewandJomKippur(liste, ev),
    kg = (x, y, o = {}) => steh(3900, x, y, { role: 'gadol', weiss: w, ...o }),
    d = ev.desc;
  if (/Wachbleiben/.test(d)) {
    // Die Ältesten lesen und lernen mit ihm; er steht auf dem Pflaster (Joma 1:6–7)
    steh(3901, 121, 121, { role: 'scholar', dreh: OST });
    kreis(3910, 7, 121, 121, 4.4, (i) => ({
      role: i % 2 ? 'scholar' : 'priest',
      prop: i % 4 === 1 ? 'rolle' : undefined,
      clip: i % 4 === 1 ? 'CarryIdle' : 'Idle',
    }));
  } else if (/^Tevila/.test(ev.title) && !/Kaf/.test(d)) {
    // Dach der Parwa, beim ersten Mal über dem Wassertor (Joma 3:3; 19a). Ein Leinentuch zwischen ihm und dem Volk (3:4, 3:6)
    const erste = /^Tevila 1$/.test(ev.title),
      z = erste ? 57.4 : HOEHE.kohanim + 16,
      dx = erste ? 22 : 0,
      sued = erste || kammern === 'rambam',
      y = (v) => (sued ? 135 - v : v);
    for (let i = 0; i < 9; i++) {
      const falte = 0.12 + (i % 2) * 0.08;
      m.box(dx + 94.6 + i * 1.2, y(-5.7), z, 1.2, falte, 5, '#fbf9f3', 10);
      if (i < 6)
        for (const x of [94.4, 105.4])
          m.box(dx + x, Math.min(y(-5.7 - i * 1.4), y(-7.1 - i * 1.4)), z, falte, 1.4, 5, '#fbf9f3', 10);
    }
    for (const x of [94.4, 105.4])
      for (const v of [-5.7, -14.1]) m.cylinder(dx + x, y(v), z, 0.14, 5.5, '#a8693f', 8, 0.14, 9);
    for (const i of [0, 1]) steh(3902 + i, dx + 93.4 + i * 13.2, y(-9), { z, dreh: i ? WEST : OST });
    m.label(
      'tewila',
      'Tewila & Kiddusch Jadajim weRaglajim',
      dx + 100,
      y(-9),
      z + 8,
      'mikdash',
      erste ? 'awtinas' : 'parwa',
    );
  } else if (/Goral/.test(d)) {
    // Im Osten des Hofs, nördlich des Altars: Segan rechts, Haupt des Beit Aw links (Joma 3:9)
    kg(166, 48, { clip: 'Work', dreh: WEST });
    m.box(164.2, 47.4, HOEHE.kohanim, 1, 1.2, 1.9, '#d9a531', 5);
    for (const s of [-1, 1]) {
      tier('goat', 3 + s, 161, 48 + s * 2.4, OST);
      steh(3903 + s, 166.4, 48 + s * 2.6, { dreh: WEST });
    }
  } else if (/Vidui [12]/.test(d) || (/Tevila 2/.test(d) && w)) {
    // Der Stier steht zwischen Ulam und Altar, Haupt nach Süden; der Kohen Gadol im Osten, Blick nach Westen (Joma 3:8)
    tier('cattle', 1, 129.4, 56.6, SUED);
    kg(131.4, 58.2, { clip: 'Work', dreh: WEST });
    niederwerfen = (t % 16) / 16 || 0.001;
  } else if (ev.site === 'inner') {
    // Niemand sonst ist im Heichal oder zwischen Ulam und Altar (Wajikra 16:17; Kelim 1:9); das Innerste bleibt verhüllt.
    reihe(3930, 24, (id, i) =>
      steh(id, 167.4 + (i % 2) * 2, 34 + Math.floor(i / 2) * 5.2, {
        clip: 'Pray',
        dreh: WEST,
      }),
    );
  } else if (/Haza.ot auf die Parochet/.test(d)) kg(54, M, { clip: 'CarryIdle', prop: 'gefaess', dreh: WEST });
  else if (/Vidui 3/.test(d)) {
    tier('goat', 1, 168, 52, WEST);
    m.ellipsoid(169, 52, HOEHE.kohanim + 2.35, 0.3, 0.3, 0.1, '#c0262b', 8, 4); // Zunge aus karmesinroter Wolle
    kg(166, 52, { clip: 'Work', dreh: OST });
    steh(3907, 170.6, 53.6, { role: 'visitor', frau: false, dreh: WEST });
    niederwerfen = (t % 16) / 16 || 0.001; // Joma 6:2: Sie knien, werfen sich nieder und fallen auf ihr Angesicht
  } else if (/Kriat HaTorah/.test(d)) {
    kg(236, M, { clip: 'CarryIdle', prop: 'rolle', dreh: OST });
    reihe(3930, 5, (id, i) =>
      steh(id, 233 - (i % 2) * 2, M - 6 + i * 3, {
        role: i % 2 ? 'scholar' : 'priest',
        dreh: OST,
      }),
    );
    reihe(3940, 48, (id, i) =>
      steh(id, 246 + Math.floor(i / 12) * 4, M - 20 + (i % 12) * 3.6, {
        role: 'visitor',
        frau: false,
        dreh: WEST,
        clip: 'Idle',
      }),
    );
  } else {
    kg(149, 88, { clip: 'Carry', prop: 'gefaess', dreh: NORD });
    altardienst(3);
  }
  reihe(3960, 14, (id, i) =>
    steh(id, 112 + i * 2.4 + 16, 128, {
      dreh: NORD,
      clip: niederwerfen ? 'Prostrate' : 'Idle',
      phase: niederwerfen || undefined,
      takt: niederwerfen ? 0 : undefined,
    }),
  );
}

/** Ab dieser Stufe (Sekunden je Tag) läuft der Dienst in wirklicher Zeit: Echtzeit und Ruhig. */
export const WIRKLICH = 8640;
/**
 * Baut die bewegte Schicht. zeit: Sekunden der Darstellung; ev: aktueller Dienst; liste: Dienste des Tages.
 * uhr: { iso, h, speed }. In den schnellen Stufen zeigt sie den Dienst gerafft in Bildzeit (die Szenen oben), in Echtzeit
 * und Ruhig geschieht alles einmal zu seiner Uhrzeit (tageslauf.js).
 */
export function baueDienst(zeit, ev, liste, lage = 'mischna', uhr = sim) {
  kammern = lage;
  m = new Mesh3D();
  t = zeit;
  niederwerfen = 0;
  const wirklich = uhr.speed >= WIRKLICH,
    sonne = sunlight(sim.iso),
    h = wirklich ? uhr.h : ev.h + 0.01,
    tag = h > sonne.rise - 0.2 && h < sonne.set - 0.1,
    feier =
      plan.fest.shabbat ||
      plan.fest.yomTov ||
      plan.fest.code.some?.((c) => /sukkot|pesach|yk|rh/.test(c)) ||
      /sukkot|pesach|yk|rh/.test(String(plan.fest.code)),
    jk = plan.fest.code.includes('yk') && ev.type === 'gadol';
  altarfeuer(tag ? 1 : 0.85);
  if (wirklich) {
    baueTageslauf(
      { m, steh, tier, instrumente: LEVI_INSTRUMENTE, chalil: chalilTag(), kammern, feier },
      { iso: sim.iso, h, speed: uhr.speed },
      liste,
    );
    return m.finish();
  }
  if (jk) jomKippur(ev, liste);
  else (SZENEN.find(([r]) => r.test(ev.title)) || SZENEN.find(([r]) => r.test('Korbanot Yachid')))[1](ev);
  if (tag) {
    pilger(feier ? 120 : 64);
    if (!/Simchat/.test(ev.title)) volk(feier);
    if (
      !jk &&
      !/Shir|Pesach|Mayim|Arava|Evarim|Darbringung|Musaf|Nesachim|Omer|Lechem HaPanim ·/.test(ev.title) &&
      h > sonne.rise + 1.2
    )
      leviim(false);
  } else if (!/Simchat/.test(ev.title)) nachtwache();
  return m.finish();
}
export { PILGERWEG, laenge, aufWeg };
