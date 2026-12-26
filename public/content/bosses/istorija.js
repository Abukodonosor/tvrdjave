// Bosovi iz istorije i pesama vezani za odredjene tvrdjave. Svaki ima potez koji drugi nemaju: lanac koji vuce, topove
// pred kojima se trazi zaklon, plotune u redovima, skok iz vode, vino koje sapinje. Mehanike su izmisljene za igru.
const zamah = (type, o) => ({ type: 'delay', hold: true, t: 1.1, ...o, ...(type ? { shape: type } : {}) });
const D = (atk, o = {}) => ({ type: 'damage', atk, ...o }),
  S = (status, dur, value) => ({ type: 'status', status, dur, ...(value ? { value } : {}) }),
  mag = (id, cd, range, effects, o = {}) => ({ id, cd, target: 'enemy', range, ...o, effects }),
  zove = (id, cd, monster, count, o = {}) => ({ id, cd, target: 'self', range: 22, ...o, effects: [{ type: 'summon', monster, count }] }),
  boss = o => ({ boss: true, tags: ['boss'], radius: 1, model: o.id, ...o });

// Huni su 441-447. razorili Nais, Viminacijum i Sirmijum.
export const atila = boss({
  id: 'atila',
  name: 'Atila',
  title: 'Bič božji',
  desc: 'Razorio je Sirmijum, Viminacijum i Nais, a gde mu konj stane, kažu, trava više ne raste.',
  hint: 'Atila: jaše u tri naleta zaredom, uvek kroz vas. Izmaknite se u stranu, ne unazad.',
  hp: 26000, dmg: 88, armor: 5, speed: 3.6, range: 2, atkCd: 1.3, gold: 320, xp: 900,
  abilities: [
    // tri naleta zaredom; svaki pod-udar krece odakle je prethodni stao
    mag('atila-naleti', 9, 12, [0, 1.3, 2.6].map(w => zamah('line', { at: 'self', length: 10, width: 2.4, t: 1 + w, effects: [{ type: 'dash', dist: 9, width: 2.4, effects: [D(0.9), { type: 'knock', dist: 1.5 }] }] }))),
    // strele unazad: lepeza dok odjezdi
    mag('atila-strele', 7, 11, [{ type: 'missile', speed: 13, range: 13, width: 0.9, pierce: 2, effects: [D(0.8), S('slow', 1.5, 0.3)] }, { type: 'zone', radius: 2.6, dur: 5, tick: 1, effects: [D(0.18)] }]),
    zove('atila-horda', 18, 'todorac', 3, { from: 1 }),
    mag('atila-zemlja', 16, 40, [{ type: 'stack', radius: 3, t: 3, pct: 0.55, hint: 'Horda gazi jednog: stanite svi uz označenog, pa se šteta deli!' }], { target: 'self', from: 2 }),
  ],
  phases: [
    { below: 0.65, name: 'Horda', title: 'Zove konjanike', cast: 2 },
    { below: 0.3, name: 'Trava više ne raste', title: 'Juriša bez predaha', mult: { atkCd: 0.8, speed: 1.12 }, cast: 3 },
  ],
});

// Narodni car Dukljan (secanje na Dioklecijana): okovan je na dnu reke i glodje svoj lanac.
export const dukljan = boss({
  id: 'car-dukljan',
  name: 'Car Dukljan',
  title: 'Okovani car',
  desc: 'U predanju je zao car okovan u vodi. Glođe svoj lanac cele godine, a pred Božić ga skoro pregrize.',
  hint: 'Dukljan: baca lanac i vuče vas k sebi, pa udara oko sebe. Čim vas povuče, bežite!',
  hp: 30000, dmg: 92, armor: 9, speed: 2.3, range: 2.1, atkCd: 1.6, gold: 340, xp: 950, radius: 1.1,
  abilities: [
    mag('dukljan-lanac', 7, 12, [{ type: 'missile', speed: 15, range: 13, width: 1.4, effects: [D(0.5), { type: 'pull', dist: 9 }, S('slow', 1, 0.4)] }]),
    mag('dukljan-karike', 8, 5, [zamah(null, { at: 'self', radius: 4.4, t: 1.2, effects: [D(1.5), { type: 'knock', dist: 3 }] })]),
    // ograda od lanca preseca bojiste
    mag('dukljan-ograda', 14, 11, [{ type: 'wall', length: 9, width: 0.9, dur: 6, tick: 0.5, effects: [D(0.25)] }], { from: 1 }),
    mag('dukljan-kljuc', 20, 40, [{ type: 'orbs', color: 'blue', t: 5, count: { perPlayer: 1, min: 1 }, share: 2.5, pct: 0.7, hint: 'Ključevi okova: uzmi plavu kuglu ili stani uz onog ko je ima!' }], { target: 'self', from: 2 }),
  ],
  phases: [
    { below: 0.66, name: 'Lanac popušta', title: 'Pregradio je dvorište', cast: 2 },
    { below: 0.3, name: 'Pred Božić', title: 'Okovi su skoro pukli', mult: { atkCd: 0.75, speed: 1.35 }, cast: 3 },
  ],
});

// Pesma „Marko Kraljevic i Arapin": naplacuje svadbarinu i na megdanu preskace konjem.
export const arapin = boss({
  id: 'crni-arapin',
  name: 'Crni Arapin',
  title: 'Naplaćuje svadbarinu',
  desc: 'U pesmi je na Kosovu udario danak na svadbe, dok ga Marko nije našao pod šatorom.',
  hint: 'Arapin: skače na najdaljeg i pije mu snagu. Kad naplaćuje danak, donesite mu kuglu.',
  hp: 27000, dmg: 90, armor: 6, speed: 3, range: 2, atkCd: 1.35, gold: 420, xp: 850, radius: 1.1,
  abilities: [
    mag('arapin-preskok', 8, 12, [zamah('circle', { radius: 3, t: 1.2, effects: [D(1.4), S('stun', 0.6)] }), { type: 'leap', dist: 11, radius: 3, air: 0.6, effects: [D(0.4)] }], { target: 'point' }),
    // pije zivot: steta oko sebe, a sebe leci
    mag('arapin-danak', 11, 5, [zamah('cone', { at: 'self', radius: 4.6, angle: 120, t: 1.2, effects: [D(1.2)] }), { type: 'heal', at: 'self', shape: 'self', pct: 0.02 }]),
    mag('arapin-svadbarina', 18, 40, [{ type: 'orbs', color: 'red', t: 5, count: { perPlayer: 1, min: 1 }, share: 2.2, pct: 0.65, hint: 'Svadbarina: ko ne pokupi crvenu kuglu (ili ne stoji uz platišu), plaća glavom!' }], { target: 'self', from: 1 }),
    zove('arapin-pratnja', 19, 'strelac', 3, { from: 2 }),
  ],
  phases: [
    { below: 0.7, name: 'Plati svadbarinu!', title: 'Traži danak', cast: 2 },
    { below: 0.3, name: 'Bedevija', title: 'Skače bez prestanka', mult: { speed: 1.2, atkCd: 0.8 }, cast: [0, 3] },
  ],
});

// Junak bosanskih pesama: u nadmetanju baca topuz pod oblake.
export const djerzelez = boss({
  id: 'djerzelez-alija',
  name: 'Đerzelez Alija',
  title: 'Baca topuz pod oblake',
  desc: 'Junak krajiških pesama. Topuz mu leti pod oblak, a on ga dočekuje na dlan.',
  hint: 'Đerzelez: topuz pada tri puta, svaki krug je veći. Dok nosi štit, sačekajte da mine.',
  hp: 25000, dmg: 90, armor: 6, speed: 3.1, range: 1.9, atkCd: 1.3, gold: 320, xp: 850,
  abilities: [
    mag('djerzelez-topuz', 10, 12, [[1.2, 2], [2.3, 3.1], [3.4, 4.3]].map(([t, radius]) => ({ type: 'delay', shape: 'circle', radius, t, effects: [D(1.1), S('stun', 0.4)] })), { target: 'point' }),
    mag('djerzelez-stit', 15, 14, [{ type: 'shield', shape: 'self', atk: 14, dur: 5 }, { type: 'buff', shape: 'self', stat: 'speed', value: 0.35, dur: 5 }], { from: 1 }),
    mag('djerzelez-sablja', 6, 4, [zamah('cone', { at: 'self', radius: 4, angle: 80, t: 0.8, effects: [D(0.9)] }), zamah('cone', { at: 'self', radius: 4.6, angle: 160, t: 1.7, effects: [D(1.1)] })]),
    zove('djerzelez-krajisnici', 18, 'strazar', 4, { from: 2 }),
  ],
  phases: [
    { below: 0.6, name: 'Megdan', title: 'Diže štit i juriša', cast: 1 },
    { below: 0.3, name: 'Krajišnici', title: 'Zove družinu', mult: { atkCd: 0.8 }, cast: [3, 0] },
  ],
});

// Mehmed II je topovima osvojio Novo Brdo 1455. i Smederevo 1459, a Beograd 1456. nije uspeo.
export const mehmed = boss({
  id: 'mehmed-osvajac',
  name: 'Mehmed Osvajač',
  title: 'Sultan sa topovima',
  desc: 'Njegovi topovi su oborili Novo Brdo, a Beograd ga je 1456. odbio.',
  hint: 'Mehmed: pred veliki top trčite u svetli zaklon. Gvozdeni ovnovi idu pravo na kapiju!',
  hp: 38000, dmg: 96, armor: 7, speed: 2.4, range: 6.5, atkCd: 1.6, gold: 480, xp: 1500, projectile: 'kugla',
  abilities: [
    mag('mehmed-bombarda', 9, 14, [{ type: 'delay', shape: 'circle', radius: 4, t: 1.9, effects: [D(1.7), { type: 'knock', dist: 3 }, S('burning', 3, 20)] }], { target: 'point' }),
    mag('mehmed-baterija', 11, 15, [{ type: 'barrage', count: 8, interval: 0.28, spread: 7, effects: [{ type: 'delay', shape: 'circle', radius: 1.7, t: 1.1, effects: [D(0.7)] }] }], { target: 'point' }),
    mag('mehmed-veliki-top', 20, 40, [{ type: 'safe', radius: 2.8, t: 4.2, count: { base: 1, perPlayer: 0.5 }, pct: 0.75, hint: 'Veliki top puca! Trčite u svetli zaklon.' }], { target: 'self', from: 1 }),
    zove('mehmed-ovnovi', 22, 'ovan', 2, { from: 1 }),
    zove('mehmed-janjicari', 19, 'strazar', 5, { from: 2 }),
  ],
  phases: [
    { below: 0.7, name: 'Topovi su stigli', title: 'Tražite zaklon', cast: [2, 3] },
    { below: 0.35, name: 'Opšti juriš', title: 'Janjičari na zidine', mult: { atkCd: 0.8 }, cast: [4, 1] },
  ],
});

// Mehmed-kapetan Kulenovic poginuo je na Misaru kod Sapca 1806; pesma ga pamti kao Kulin-kapetana.
export const kulin = boss({
  id: 'kulin-kapetan',
  name: 'Kulin-kapetan',
  title: 'Krenuo je na Mišar',
  desc: 'Pesma „Boj na Mišaru” pamti kako je Kulinova kada uzalud čekala vesti.',
  hint: 'Kulin: njegova zastava ubrzava vojsku. Razbijte prvo pratnju, pa njega.',
  hp: 25000, dmg: 86, armor: 7, speed: 3.2, range: 1.9, atkCd: 1.3, gold: 320, xp: 850,
  abilities: [
    mag('kulin-juris', 8, 12, [zamah('line', { at: 'self', length: 12, width: 3.4, t: 1.3, effects: [{ type: 'dash', dist: 11, width: 3.4, effects: [D(1.3), S('stun', 0.5)] }] })]),
    // zastava: vojska oko njega je brza i jaca dok stoji u krugu
    mag('kulin-zastava', 14, 16, [{ type: 'aura', radius: 6, dur: 7, tick: 0.5, effects: [{ type: 'buff', shape: 'allies', stat: 'speed', value: 0.35, dur: 1 }, { type: 'buff', shape: 'allies', stat: 'dmg', value: 0.3, dur: 1 }] }], { target: 'self' }),
    zove('kulin-konjanici', 15, 'psoglav', 3),
    // unakrsni udar: krst od dve linije
    mag('kulin-unakrst', 10, 10, [{ type: 'delay', shape: 'line', length: 13, width: 2.6, t: 1.2, at: 'self', hold: true, effects: [D(1)] }, { type: 'delay', shape: 'circle', radius: 3, t: 2.1, effects: [D(1.2)] }], { from: 1 }),
  ],
  phases: [
    { below: 0.6, name: 'Na Mišar!', title: 'Diže zastavu', cast: [1, 2] },
    { below: 0.25, name: 'Poslednji juriš', title: 'Ne staje', mult: { speed: 1.25, atkCd: 0.8 } },
  ],
});

// Bukavac: cudoviste iz sremskih bara sa sest nogu i kvrgavim rogovima; nocu izlazi i buci.
export const bukavac = boss({
  id: 'bukavac',
  name: 'Bukavac',
  title: 'Šestonogi iz bare',
  desc: 'U Sremu kažu da noću izlazi iz bare, strašno buči, pa skače na ljude i životinje.',
  hint: 'Bukavac: skače iz daljine, a buka odbacuje. Kad zaćuti, sledi skok na najdaljeg.',
  hp: 24000, dmg: 90, armor: 6, speed: 3.3, range: 2, atkCd: 1.2, gold: 300, xp: 800, radius: 1.2,
  abilities: [
    mag('bukavac-skok', 7, 13, [{ type: 'delay', shape: 'circle', radius: 2.8, t: 1, effects: [D(1.3), S('wet', 3)] }, { type: 'leap', dist: 12, radius: 2.8, air: 0.5, effects: [D(0.3)] }], { target: 'point' }),
    // buka u talasima: tri kruga koja se sire
    mag('bukavac-buka', 11, 7, [[0.9, 2.8], [1.7, 4.6], [2.5, 6.6]].map(([t, radius]) => ({ type: 'delay', at: 'self', shape: 'circle', radius, t, hold: true, effects: [D(0.55), { type: 'knock', dist: 2 }] }))),
    mag('bukavac-jezik', 9, 11, [{ type: 'missile', speed: 20, range: 12, width: 1, effects: [D(0.6), { type: 'pull', dist: 10 }, S('root', 0.6)] }], { from: 1 }),
    mag('bukavac-mulj', 12, 12, [{ type: 'zone', radius: 3.6, dur: 6, tick: 0.5, effects: [D(0.14), S('slow', 0.8, 0.45)] }], { target: 'point', from: 1 }),
  ],
  phases: [
    { below: 0.6, name: 'Bara se diže', title: 'Jezikom vuče u mulj', cast: 3 },
    { below: 0.3, name: 'Buka u noći', title: 'Buči sve jače', mult: { atkCd: 0.75, speed: 1.15 }, cast: 1 },
  ],
});

// Pesma „Marko Kraljevic i Ljutica Bogdan": cuva svoj vinograd kraj mora i Marko mu se jedini sklonio.
export const bogdan = boss({
  id: 'ljutica-bogdan',
  name: 'Ljutica Bogdan',
  title: 'Čuva svoj vinograd',
  desc: 'U pesmi se i Marko Kraljević sklonio Bogdanu kad su mu pregazili vinograd.',
  hint: 'Bogdan: vinova loza sapinje noge. Ne gazite zeleno, i razdvojite se kad zamahne.',
  hp: 26000, dmg: 92, armor: 7, speed: 2.9, range: 2, atkCd: 1.35, gold: 340, xp: 900,
  abilities: [
    mag('bogdan-loza', 9, 12, [{ type: 'delay', shape: 'circle', radius: 2.6, t: 1.1, effects: [D(0.5), S('root', 1.6)] }, { type: 'zone', radius: 2.6, dur: 6, tick: 0.5, effects: [D(0.1), S('slow', 0.8, 0.3)] }], { target: 'point' }),
    mag('bogdan-topuz', 8, 9, [zamah('line', { at: 'self', length: 9, width: 2, t: 0.9, effects: [D(1.1)] }), zamah('circle', { radius: 3.2, t: 1.7, effects: [D(1.3), { type: 'knock', dist: 2.5 }] })]),
    // red cokota deli bojiste
    mag('bogdan-cokoti', 15, 11, [{ type: 'wall', length: 8, width: 1, dur: 7, tick: 0.6, orient: 'along', effects: [D(0.2), S('slow', 0.8, 0.4)] }], { from: 1 }),
    mag('bogdan-gnev', 17, 40, [{ type: 'spread', radius: 3.4, t: 3, pct: 0.38, hint: 'Bogdan se naljutio: raširite se! Ko stoji uz druge, prima i njihov udarac.' }], { target: 'self', from: 2 }),
  ],
  phases: [
    { below: 0.65, name: 'Ko mi gazi vinograd?', title: 'Diže čokote', cast: 2 },
    { below: 0.3, name: 'Ljutica', title: 'Bes bez kraja', mult: { dmg: 1.12, atkCd: 0.8 }, cast: 3 },
  ],
});

// Princ Evgenije Savojski: Petrovaradin 1716, Temisvar i Beograd 1717.
export const evgenije = boss({
  id: 'evgenije-savojski',
  name: 'Evgenije Savojski',
  title: 'Princ sa linijom pušaka',
  desc: 'Pobedio je kod Petrovaradina 1716, a Beograd uzeo 1717. po magli.',
  hint: 'Evgenije: plotuni idu red po red. Stanite u red koji je upravo opalio.',
  hp: 33000, dmg: 88, armor: 6, speed: 2.7, range: 7, atkCd: 1.4, gold: 420, xp: 1300, projectile: 'kugla',
  abilities: [
    // plotun: uska, pa siroka, pa opet uska linija
    mag('evgenije-plotun', 8, 13, [[0.9, 1.6], [1.8, 4.6], [2.7, 1.6]].map(([t, width]) => ({ type: 'delay', at: 'self', shape: 'line', length: 14, width, t, hold: true, effects: [D(0.75)] }))),
    mag('evgenije-magla', 15, 12, [{ type: 'blink', dist: 8 }, { type: 'zone', at: 'self', radius: 4, dur: 5, tick: 0.5, effects: [S('slow', 0.8, 0.35), D(0.08)] }], { from: 1 }),
    zove('evgenije-grenadiri', 17, 'strelac', 4),
    mag('evgenije-mine', 13, 15, [{ type: 'barrage', count: 6, interval: 0.15, spread: 6, effects: [{ type: 'delay', shape: 'circle', radius: 2.1, t: 2.2, effects: [D(1.1), { type: 'knock', dist: 2.5 }] }] }], { target: 'point', from: 2 }),
  ],
  phases: [
    { below: 0.65, name: 'Jutarnja magla', title: 'Nestaje u magli', cast: 1 },
    { below: 0.3, name: 'Podzemne mine', title: 'Zemlja se diže', mult: { atkCd: 0.8 }, cast: [3, 2] },
  ],
});
