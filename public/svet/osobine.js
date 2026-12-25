// Po cemu se tvrdjave razlikuju u borbi: osobina posade (jedna po tvrdjavi) i opasnost predela (po jedna za svaki
// predeo). Sve su podaci: bitka.js ih mnozi u talase, a engine (trek.js) baca opasnost na tlo uz upozorenje. CISTO.
import { seedOf } from './bojiste.js';

// count/hp/dmg/speed: mnozioci obicne vojske; boss: mnozioci bosova; gate: tvrdjina neprijateljske kapije u napadu;
// ram: koliko brze padaju nase kapije u odbrani
export const OSOBINE = {
  horda: { name: 'Horda', odbrana: 'Dolazi ih mnogo, ali su slabi. Magije po površini vrede duplo.', napad: 'Posada je brojna, ali slaba. Magije po površini vrede duplo.', count: 1.45, hp: 0.75, dmg: 0.85 },
  elita: { name: 'Prekaljena garda', odbrana: 'Malo ih je, ali su jaki. Birajte jednog po jednog.', napad: 'Posada je mala, ali jaka. Izvlačite jednog po jednog.', count: 0.6, hp: 1.5, dmg: 1.3 },
  konjica: { name: 'Brza vojska', odbrana: 'Trče pravo na kapiju. Ne udaljavajte se od nje.', napad: 'Straža je brza, od nje se ne beži. Držite vojsku uz sebe.', hp: 0.9, speed: 1.35 },
  bedemi: { name: 'Bitka za kapije', odbrana: 'Nose ovnove: kapije padaju brže. Branite ih ispred zida.', napad: 'Kapije su okovane i drže duže. Čuvajte vojsku dok ih rušite.', gate: 1.7, ram: 1.6 },
  megdan: { name: 'Megdan', odbrana: 'Vojske je manje, ali su bosovi jači.', napad: 'Posade je manje, ali su bosovi jači.', count: 0.7, boss: { hp: 1.3, dmg: 1.15 } },
};
const IDS = Object.keys(OSOBINE);
// tvrdjava iz editora moze da ima svoju osobinu (`trait`); ostale je dobijaju iz imena, uvek istu
export const traitOf = f => (Object.hasOwn(OSOBINE, f.trait ?? '') ? f.trait : IDS[(seedOf(f.id) >> 3) % IDS.length]);

const udar = (o, effects) => [{ type: 'delay', t: 1.7, ...o, effects }];
const steta = atk => ({ type: 'damage', atk });
// `cue`: kratak uzvik u borbi. `lines`: ugao svake linije prema junaku (stepeni); linija prolazi kroz mesto gde je junak stajao
export const OPASNOSTI = {
  reka: {
    id: 'topovi-sa-reke',
    name: 'Topovi sa reke',
    cue: 'Bežite iz krugova!',
    text: 'Đulad padaju oko junaka. Ne stojte u mestu.',
    effects: [{ type: 'barrage', count: 5, interval: 0.3, spread: 4.5, effects: udar({ shape: 'circle', radius: 1.8 }, [steta(1)]) }],
  },
  brdo: {
    id: 'strele-iz-sume',
    name: 'Strele iz šume',
    cue: 'Stanite između linija!',
    text: 'Strele lete u tri pravca. Stanite između linija.',
    lines: [-35, 0, 35],
    effects: udar({ at: 'self', shape: 'line', length: 14, width: 1.3 }, [steta(1)]),
  },
  mocvara: {
    id: 'otrovna-magla',
    name: 'Otrovna magla',
    cue: 'Izađite iz kruga!',
    text: 'Magla truje i usporava. Izađite iz velikog kruga.',
    effects: udar({ shape: 'circle', radius: 3.6, t: 1.9 }, [{ type: 'status', status: 'poison', dur: 4, value: 0.35 }, { type: 'status', status: 'slow', dur: 3, value: 0.35, scale: false }]),
  },
  stene: {
    id: 'odron',
    name: 'Odron',
    cue: 'Sklonite se u stranu!',
    text: 'Stene se kotrljaju kroz tvrđavu i omamljuju. Sklonite se u stranu.',
    lines: [90],
    effects: udar({ at: 'self', shape: 'line', length: 18, width: 3, t: 1.7 }, [steta(1.4), { type: 'status', status: 'stun', dur: 0.6 }]),
  },
  zgariste: {
    id: 'zar-pod-nogama',
    name: 'Žar pod nogama',
    cue: 'Sklonite se iz krugova!',
    text: 'Tlo bukne pod nogama i zapali vas. Bežite sa užarenih krugova.',
    effects: [{ type: 'barrage', count: 3, interval: 0.5, spread: 3, effects: udar({ shape: 'circle', radius: 2.6 }, [steta(0.6), { type: 'status', status: 'burning', dur: 3, value: 0.2 }]) }],
  },
};
export const hazardOf = f => OPASNOSTI[f.land] ?? OPASNOSTI.brdo;
