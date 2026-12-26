// Gospodari pet tvrdjava (mod `pohod`). Likovi su iz predanja i pesama, mehanike su izmisljene. Veliki udarci idu kroz
// `delay` sa upozorenjem, a cake su iz biblioteke boss-mech.js (docs/BOSOVI.md).
const udar = (id, cd, shape, atk, o = {}) => ({
  id,
  cd,
  target: 'enemy',
  range: o.reach ?? 9,
  ...(o.from !== undefined ? { from: o.from } : {}),
  effects: [
    {
      type: 'delay',
      t: o.t ?? 1.1,
      hold: true,
      ...shape,
      effects: [{ type: 'damage', atk }, ...(o.also ?? [])],
    },
  ],
});
const kupa = (radius, angle = 110) => ({ at: 'self', shape: 'cone', radius, angle });
const krug = radius => ({ radius });
const kisa = (id, cd, o = {}) => ({
  id,
  cd,
  target: 'point',
  range: 14,
  ...(o.from !== undefined ? { from: o.from } : {}),
  effects: [
    {
      type: 'barrage',
      count: o.count ?? 5,
      interval: 0.35,
      spread: o.spread ?? 5,
      effects: [
        {
          type: 'delay',
          shape: 'circle',
          radius: o.r ?? 1.9,
          t: 1.2,
          effects: [{ type: 'damage', atk: o.atk ?? 0.9 }, ...(o.also ?? [])],
        },
      ],
    },
  ],
});
const juris = (id, cd, o = {}) => ({
  id,
  cd,
  target: 'enemy',
  range: 11,
  ...(o.from !== undefined ? { from: o.from } : {}),
  effects: [
    {
      type: 'delay',
      at: 'self',
      shape: 'line',
      length: 9,
      width: 2.2,
      t: 1.1,
      hold: true,
      effects: [
        {
          type: 'dash',
          dist: 8,
          width: 2.2,
          effects: [
            { type: 'damage', atk: 1.2 },
            { type: 'status', status: 'stun', dur: 0.5 },
          ],
        },
      ],
    },
  ],
});
const zovi = (id, monster, count, cd, from) => ({
  id,
  cd,
  target: 'self',
  range: 20,
  ...(from ? { from } : {}),
  effects: [{ type: 'summon', monster, count }],
});
const boss = o => ({ boss: true, tags: ['boss'], radius: 1, model: o.id, ...o });

export const golubackiPasa = boss({
  id: 'golubacki-pasa',
  name: 'Golubački paša',
  title: 'Tamničar lepe Golubane',
  desc: 'Okovao je Golubanu za stenu Baba-kaj.',
  hint: 'Paša: skloni se iz crvenih krugova. Kad pozove stražu, prvo nju!',
  hp: 9000,
  dmg: 75,
  armor: 4,
  speed: 2.6,
  range: 1.8,
  atkCd: 1.5,
  gold: 200,
  xp: 400,
  abilities: [
    udar('pasa-sablja', 6, kupa(3.8), 1.5, { reach: 3.5 }),
    kisa('pasa-topovi', 10, { count: 4 }),
    zovi('pasa-straza', 'strazar', 3, 18, 1),
    kisa('pasa-paljba', 11, { from: 2, count: 7, spread: 6 }),
  ],
  phases: [
    { below: 0.65, name: 'Kaj se, Golubana!', title: 'Zove stražu', cast: 2 },
    { below: 0.3, name: 'Topovi sa Dunava', title: 'Đulad padaju svuda', mult: { atkCd: 0.8 } },
  ],
});

export const porca = boss({
  id: 'porca',
  name: 'Porča od Avale',
  title: 'Silnik sa Žrnova',
  desc: 'Turski zapovednik i razbojnik sa Avale.',
  hint: 'Porča: kad zatrči pravo, izmakni se u stranu.',
  hp: 15000,
  dmg: 85,
  armor: 6,
  speed: 3,
  range: 1.9,
  atkCd: 1.3,
  gold: 260,
  xp: 600,
  abilities: [
    udar('porca-topuz', 7, krug(2.6), 1.6, { reach: 8, also: [{ type: 'status', status: 'stun', dur: 0.5 }] }),
    juris('porca-juris', 10),
    udar('porca-vihor', 8, { at: 'self', radius: 4 }, 1.4, { from: 1, reach: 4, also: [{ type: 'knock', dist: 2.5 }] }),
    zovi('porca-psi', 'vukodlak', 3, 20, 2),
  ],
  phases: [
    { below: 0.65, name: 'Vino i mejdan', title: 'Vrti topuz oko sebe' },
    { below: 0.3, name: 'Gnev Avale', title: 'Pušta vukove', mult: { dmg: 1.15, speed: 1.15 } },
  ],
});

export const trojan = boss({
  id: 'car-trojan',
  name: 'Car Trojan',
  title: 'Troglavi car sa kozjim ušima',
  desc: 'Gospodar Cera koji se plaši sunca.',
  hint: 'Car Trojan: noću je jak. U zoru stani u svetli krug, sunce prži sve oko njega!',
  hp: 23000,
  dmg: 90,
  armor: 6,
  speed: 2.6,
  range: 2,
  atkCd: 1.4,
  gold: 320,
  xp: 900,
  radius: 1.1,
  abilities: [
    udar('trojan-tri-glave', 7, kupa(4.6, 140), 1.5, { reach: 4 }),
    kisa('trojan-senke', 10, { count: 5, also: [{ type: 'status', status: 'slow', dur: 1.5, value: 0.35 }] }),
    zovi('trojan-uhode', 'drekavac', 6, 17, 1),
    {
      id: 'trojan-zora',
      cd: 15,
      target: 'self',
      range: 40,
      from: 2,
      effects: [
        {
          type: 'safe',
          radius: 3,
          t: 4,
          count: { base: 1, perPlayer: 0.5 },
          pct: 0.7,
          hint: 'Sviće! Stani u svetli krug dok sunce prži.',
        },
      ],
    },
  ],
  phases: [
    { below: 0.65, name: 'U cara Trojana kozje uši!', title: 'Tajna se čuje, zove uhode', cast: 2 },
    { below: 0.35, name: 'Sviće!', title: 'Sunce topi cara', mult: { speed: 0.8, atkCd: 0.8 }, armor: -4, cast: 3 },
  ],
});

export const prijezda = boss({
  id: 'prijezda',
  name: 'Vojvoda Prijezda',
  title: 'Duh stalaćke kule',
  desc: 'Nije dao caru ni sablju, ni konja, ni ženu.',
  hint: 'Prijezda: tri zaveta, tri faze. Sablja seče u kupi, konj gazi pravo.',
  hp: 31000,
  dmg: 95,
  armor: 8,
  speed: 3,
  range: 1.9,
  atkCd: 1.25,
  gold: 380,
  xp: 1200,
  abilities: [
    udar('prijezda-sablja', 6, kupa(4.4, 120), 1.6, { reach: 4 }),
    juris('prijezda-zdral', 8, { from: 1 }),
    kisa('prijezda-morava', 9, { from: 2, count: 6, r: 2.2, also: [{ type: 'status', status: 'wet', dur: 3 }] }),
    {
      id: 'prijezda-zavet',
      cd: 18,
      target: 'self',
      range: 40,
      from: 2,
      effects: [
        {
          type: 'spread',
          radius: 3.5,
          t: 3,
          pct: 0.35,
          hint: 'Zavet: raširite se! Ko stoji uz druge, prima i njihov udarac.',
        },
      ],
    },
  ],
  phases: [
    { below: 0.66, name: 'Ždral', title: 'Konj koji ne ide sultanu' },
    { below: 0.33, name: 'Morava', title: 'Reka se diže', mult: { atkCd: 0.85 } },
  ],
});

export const jerina = boss({
  id: 'jerina',
  name: 'Prokleta Jerina',
  title: 'Gospodarica Smedereva',
  desc: 'U predanju je terala narod na kuluk i skrivala blago u lagumima.',
  hint: 'Jerina: dok je čuvaju zidari, neranjiva je. Oslobodi ih!',
  hp: 40000,
  dmg: 95,
  armor: 8,
  speed: 2.6,
  range: 5,
  atkCd: 1.4,
  gold: 500,
  xp: 1600,
  projectile: 'kletva',
  abilities: [
    udar('jerina-trava', 7, krug(2.8), 1.4, {
      reach: 10,
      also: [{ type: 'status', status: 'burning', dur: 3, value: 25 }],
    }),
    kisa('jerina-kamen', 10, { count: 6 }),
    zovi('jerina-straza', 'strazar', 3, 18, 1),
    {
      id: 'jerina-blago',
      cd: 20,
      target: 'self',
      range: 40,
      from: 2,
      effects: [
        {
          type: 'orbs',
          color: 'red',
          t: 4.5,
          count: { perPlayer: 1, min: 1 },
          share: 2.5,
          pct: 0.8,
          hint: 'Prokleto blago: uzmi crvenu kuglu, ili stani uz onog ko je ima!',
        },
      ],
    },
  ],
  phases: [
    {
      below: 0.7,
      name: 'Kuluk',
      title: 'Oslobodi zidare!',
      spawn: [{ unit: 'avet-zidara', count: { base: 2, perPlayer: 1 }, r: 6 }],
      immuneWhile: 'avet-zidara',
      hint: 'Zidari je štite: pobedi aveti da bi mogao da je raniš.',
    },
    { below: 0.4, name: 'Blago iz laguma', title: 'Ne diraj zlato', cast: 3 },
    { below: 0.15, name: 'Poslednja kletva', title: 'Trava gori pod njom', mult: { atkCd: 0.7 }, cast: [0, 1] },
  ],
});

// napadac Stalaca u modu odbrane: careva vojska trazi sablju, konja i zenu vojvode Prijezde
export const vojskovodja = boss({
  id: 'carski-vojskovodja',
  name: 'Carski vojskovođa',
  title: 'Traži Prijezdinu sablju',
  desc: 'Došao je po sablju, konja i ženu vojvode Prijezde.',
  hint: 'Vojskovođa: juriša pravo i zove janjičare. Ne daj mu do izvora!',
  hp: 31000,
  dmg: 95,
  armor: 8,
  speed: 2.8,
  range: 1.9,
  atkCd: 1.3,
  gold: 380,
  xp: 1200,
  abilities: [
    udar('vojskovodja-sablja', 6, kupa(4.4, 120), 1.5, { reach: 4 }),
    juris('vojskovodja-juris', 9),
    zovi('vojskovodja-straza', 'strazar', 4, 18, 1),
    kisa('vojskovodja-topovi', 10, { from: 2, count: 6 }),
  ],
  phases: [
    { below: 0.65, name: 'Juriš na kulu', title: 'Zove pojačanje', cast: 2 },
    { below: 0.3, name: 'Topovi', title: 'Gađa zidine', mult: { atkCd: 0.85 } },
  ],
});

// Bosovi koji vode pojedinacne napade i straze (public/svet/price.js)
export const aga = boss({
  id: 'janjicarski-aga',
  name: 'Janjičarski aga',
  title: 'Prvi na zidu',
  desc: 'Vodi prvi juriš i ne čeka topove.',
  hint: 'Aga: juriša pravo i seče u kupi. Izmakni se u stranu.',
  hp: 20000,
  dmg: 80,
  armor: 5,
  speed: 3.1,
  range: 1.8,
  atkCd: 1.2,
  gold: 220,
  xp: 500,
  abilities: [
    juris('aga-juris', 8),
    udar('aga-jatagan', 6, kupa(3.8, 100), 1.4, { reach: 3.5 }),
    zovi('aga-ceta', 'strazar', 3, 16, 1),
  ],
  phases: [{ below: 0.5, name: 'Buljuk, napred!', title: 'Zove četu', mult: { speed: 1.1 }, cast: 2 }],
});

export const sava = boss({
  id: 'sava-savanovic',
  name: 'Sava Savanović',
  title: 'Vampir iz vodenice',
  desc: 'Najpoznatiji vampir iz naših priča.',
  hint: 'Sava: magla usporava. Kad vrti maglu oko sebe, beži od njega.',
  hp: 20000,
  dmg: 78,
  armor: 4,
  speed: 3.2,
  range: 1.7,
  atkCd: 1.1,
  gold: 240,
  xp: 550,
  abilities: [
    udar('sava-magla', 8, { at: 'self', radius: 4 }, 1.3, { reach: 4, also: [{ type: 'status', status: 'slow', dur: 2, value: 0.4 }] }),
    juris('sava-skok', 10),
    zovi('sava-poverenici', 'vampir', 2, 18, 1),
    kisa('sava-slepi-misevi', 9, { from: 1, count: 5, r: 1.6, atk: 0.8 }),
  ],
  phases: [{ below: 0.55, name: 'Vodenica melje', title: 'Zove druge vampire', cast: 2 }],
});

export const vestica = boss({
  id: 'vestica',
  name: 'Veštica',
  title: 'Gospodarica raskršća',
  desc: 'Baca kletve izdaleka i priziva noćne zveri.',
  hint: 'Veštica: gađa izdaleka. Priđi joj i izlazi iz otrovnih krugova.',
  hp: 18000,
  dmg: 72,
  armor: 2,
  speed: 2.8,
  range: 6,
  atkCd: 1.5,
  gold: 220,
  xp: 500,
  projectile: 'kletva',
  abilities: [
    kisa('vestica-kotlic', 8, { count: 5, also: [{ type: 'status', status: 'burning', dur: 3, value: 18 }] }),
    udar('vestica-metla', 9, { at: 'self', radius: 3.4 }, 1.1, { reach: 4, also: [{ type: 'knock', dist: 3 }] }),
    zovi('vestica-zverinje', 'drekavac', 5, 16, 1),
  ],
  phases: [{ below: 0.5, name: 'Ni o trn, ni o grm!', title: 'Priziva zverinje', mult: { atkCd: 0.8 }, cast: 2 }],
});

export const protomajstor = boss({
  id: 'protomajstor',
  name: 'Avet protomajstora',
  title: 'Zida i posle smrti',
  desc: 'Duh majstora koji i dalje čuva svoje zidine.',
  hint: 'Protomajstor: spor je, ali udara jako. Prati krugove na zemlji.',
  hp: 26000,
  dmg: 88,
  armor: 8,
  speed: 2.3,
  range: 1.9,
  atkCd: 1.7,
  gold: 260,
  xp: 600,
  abilities: [
    udar('majstor-malj', 7, krug(3), 1.7, { reach: 8, t: 1.3, also: [{ type: 'status', status: 'stun', dur: 0.6 }] }),
    kisa('majstor-kamenje', 9, { count: 6 }),
    zovi('majstor-zidari', 'avet-zidara', 3, 18, 1),
  ],
  phases: [{ below: 0.5, name: 'Još jedan red kamena', title: 'Zove zidare', mult: { dmg: 1.1 }, cast: 2 }],
});

// Iz pesme „Zenidba Dusanova": Balacko ima tri glave, iz jedne bije plamen, a iz druge hladan vetar.
export const balacko = boss({
  id: 'balacko',
  name: 'Balačko vojvoda',
  title: 'Troglavi zatočnik',
  desc: 'Iz jedne glave bije plamen, a iz druge ledeni vetar.',
  hint: 'Balačko: plamen je kratka kupa, vetar duga linija. Kad udare zajedno, stanite mu iza leđa.',
  hp: 28000,
  dmg: 90,
  armor: 7,
  speed: 2.7,
  range: 2,
  atkCd: 1.4,
  gold: 320,
  xp: 900,
  radius: 1.1,
  abilities: [
    udar('balacko-plamen', 7, kupa(5.2, 90), 1.3, { reach: 5, also: [{ type: 'status', status: 'burning', dur: 3, value: 22 }] }),
    udar('balacko-vetar', 9, { at: 'self', shape: 'line', length: 13, width: 3 }, 1, {
      reach: 12,
      t: 1.3,
      also: [{ type: 'status', status: 'chill', dur: 3 }, { type: 'knock', dist: 2.5 }],
    }),
    juris('balacko-megdan', 11, { from: 1 }),
    kisa('balacko-iskre', 9, { from: 2, count: 7, spread: 6, also: [{ type: 'status', status: 'burning', dur: 2, value: 18 }] }),
  ],
  phases: [
    { below: 0.65, name: 'Druga glava se budi', title: 'Juriša na megdan', cast: 1 },
    { below: 0.3, name: 'Tri glave, jedan bes', title: 'Plamen i vetar bez predaha', mult: { atkCd: 0.8, speed: 1.1 }, cast: [0, 3] },
  ],
});

// Banatski Todorci: konjanici koji jure u noci Todorove subote, a vodi ih hromi Veliki Todor.
export const velikiTodor = boss({
  id: 'veliki-todor',
  name: 'Veliki Todor',
  title: 'Predvodnik Todoraca',
  desc: 'Hromi jahač koji u Todorovoj noći vodi svoju konjicu.',
  hint: 'Todor: stalno zatrčava. Posle svakog trka zastane, tada udarajte.',
  hp: 24000,
  dmg: 84,
  armor: 5,
  speed: 3.5,
  range: 1.9,
  atkCd: 1.3,
  gold: 300,
  xp: 800,
  abilities: [
    juris('todor-trk', 5.5),
    udar('todor-kopita', 8, { at: 'self', radius: 3.8 }, 1.4, { reach: 4, also: [{ type: 'status', status: 'stun', dur: 0.6 }] }),
    zovi('todor-konjica', 'todorac', 3, 17, 1),
    udar('todor-potkovice', 9, { at: 'self', shape: 'line', length: 15, width: 4 }, 1.3, { from: 2, reach: 13, t: 1.4, also: [{ type: 'knock', dist: 3 }] }),
  ],
  phases: [
    { below: 0.65, name: 'Todorova noć', title: 'Zove konjicu', cast: 2 },
    { below: 0.3, name: 'Hromi trk', title: 'Gazi sve pred sobom', mult: { speed: 1.2, atkCd: 0.85 } },
  ],
});

// Pesma „Zenidba kralja Vukasina": Vidosava je izdala vojvodu Momcila, spalila krila njegovom konju i otvorila grad.
export const vidosava = boss({
  id: 'vidosava',
  name: 'Nevera Vidosava',
  title: 'Izdala je Momčilov grad',
  desc: 'U pesmi je konju Jabučilu spalila krila, a sablju zatopila slanom krvlju.',
  hint: 'Vidosava: gađa iz daljine i pali tlo. Kad pozove izdajnike, prvo njih.',
  hp: 22000,
  dmg: 80,
  armor: 3,
  speed: 2.9,
  range: 6,
  atkCd: 1.4,
  gold: 280,
  xp: 700,
  projectile: 'baklja',
  abilities: [
    udar('vidosava-krila', 7, krug(2.6), 1.3, { reach: 10, also: [{ type: 'status', status: 'burning', dur: 3, value: 22 }] }),
    kisa('vidosava-zar', 10, { count: 5, spread: 6, also: [{ type: 'status', status: 'burning', dur: 2, value: 16 }] }),
    zovi('vidosava-izdajnici', 'strazar', 4, 17, 1),
    udar('vidosava-kapija', 9, { at: 'self', radius: 4.2 }, 1.2, { from: 2, reach: 5, also: [{ type: 'knock', dist: 3.5 }] }),
  ],
  phases: [
    { below: 0.65, name: 'Otvorila je kapiju', title: 'Zove izdajnike', cast: 2 },
    { below: 0.3, name: 'Sve gori', title: 'Pali sve oko sebe', mult: { atkCd: 0.8 }, cast: [0, 1] },
  ],
});

// Vila brodarica cuva brod (gaz) na reci i naplacuje prelaz.
export const brodarica = boss({
  id: 'brodarica',
  name: 'Vila brodarica',
  title: 'Čuva gaz na reci',
  desc: 'Ko pređe njenu vodu bez dozvole, plaća junačkom rukom.',
  hint: 'Brodarica: talas ide pravo i nosi. Iz vira izađite dok se ne zatvori.',
  hp: 21000,
  dmg: 78,
  armor: 3,
  speed: 3.3,
  range: 5.5,
  atkCd: 1.3,
  gold: 260,
  xp: 650,
  projectile: 'kap',
  abilities: [
    udar('brodarica-talas', 7, { at: 'self', shape: 'line', length: 14, width: 3.2 }, 1.2, { reach: 12, t: 1.3, also: [{ type: 'status', status: 'wet', dur: 4 }, { type: 'knock', dist: 3 }] }),
    udar('brodarica-vir', 9, krug(3), 1, { reach: 9, t: 1.5, also: [{ type: 'pull', dist: 2.5 }, { type: 'status', status: 'slow', dur: 2, value: 0.35 }] }),
    zovi('brodarica-sestre', 'rusalka', 2, 18, 1),
    kisa('brodarica-kisa', 9, { from: 2, count: 7, spread: 6, r: 1.7, also: [{ type: 'status', status: 'wet', dur: 3 }] }),
  ],
  phases: [
    { below: 0.6, name: 'Zove sestre', title: 'Rusalke je leče', cast: 2 },
    { below: 0.3, name: 'Reka se diže', title: 'Voda pada svuda', mult: { atkCd: 0.8, speed: 1.1 } },
  ],
});

// Cuma: bolest kao starica u belom, koja ide od kuce do kuce.
export const cuma = boss({
  id: 'cuma',
  name: 'Čuma',
  title: 'Starica u belom',
  desc: 'Ide od kuće do kuće, a psi zaćute pre nego što pokuca.',
  hint: 'Čuma: njen dah truje. Ne stojte u zelenom, i ne stojte zajedno.',
  hp: 23000,
  dmg: 74,
  armor: 2,
  speed: 2.6,
  range: 2,
  atkCd: 1.5,
  gold: 280,
  xp: 700,
  abilities: [
    udar('cuma-dah', 7, kupa(5, 100), 1, { reach: 5, also: [{ type: 'status', status: 'poison', dur: 4, value: 24 }] }),
    kisa('cuma-kuge', 9, { count: 5, spread: 6, r: 2, atk: 0.6, also: [{ type: 'status', status: 'poison', dur: 3, value: 18 }] }),
    zovi('cuma-pokojnici', 'drekavac', 6, 16, 1),
    { id: 'cuma-zaraza', cd: 17, target: 'self', range: 40, from: 2, effects: [{ type: 'spread', radius: 3, t: 3, pct: 0.3, hint: 'Zaraza: raširite se! Ko stoji uz druge, prenosi im bolest.' }] },
  ],
  phases: [
    { below: 0.6, name: 'Kuca na vrata', title: 'Diže pokojnike', cast: 2 },
    { below: 0.3, name: 'Zaraza', title: 'Ne stojte zajedno', mult: { atkCd: 0.85 } },
  ],
});
