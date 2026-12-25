// Pohod na tvrdjave: napad umesto odbrane (engine/sim/trek.js). Pet tvrdjava iz srpskih predanja; svaka ima dve kapije,
// strazu i gospodara. Vojska se sama stvara i jaca sa ubistvima, a izmedju tvrdjava je predah za kupovinu.
// Predanja su osnova, a duhovi, vojske i mehanike borbe su izmisljeni za igru.
import opsada from './opsada.js';

const vojnik = (model, hp, dmg, extra = {}) => ({
  model,
  hp: { base: hp, perLevel: hp * 0.12 },
  dmg: { base: dmg, perLevel: dmg * 0.12 },
  armor: 2,
  speed: 4.4,
  range: 1.2,
  atkCd: 1,
  dur: 120,
  ...extra,
});

export default {
  id: 'pohod',
  name: 'Pohod na tvrđave',
  map: 'tvrdjave',
  objective: 'obj.trek',
  desc: 'Povedite vojsku na pet tvrđava iz predanja: srušite kapije i pobedite njihove gospodare.',
  statuses: opsada.statuses,
  combos: opsada.combos,
  well: { ...opsada.well },
  lanes: { min: 2, max: 2, perPlayer: 1 },
  economy: { ...opsada.economy, startGold: 500 },
  shop: opsada.shop,
  kombo: opsada.kombo,
  recall: opsada.recall,
  talents: { first: 12 },
  upgrades: opsada.upgrades,
  playerScale: { bossHp: 0.8, structureHp: 0.05, laneShare: 0 },
  bossGrowth: 0.8,
  arenaWipe: { wellDamage: 0.2, retry: 15 },
  phases: [
    {
      id: 'pohod',
      kind: 'trek',
      text: 'phase.trek',
      objective: 'obj.trek',
      first: 20,
      pause: 35,
      perPlayer: 0.7,
      growth: { hp: 0.08, dmg: 0.05, gold: 0.04, xp: 0.06 },
      gate: 'kapija-grada',
      army: {
        every: 3.5,
        cap: 6,
        tiers: [
          { kills: 0, name: 'Seljačka vojska', unit: vojnik('vojnik-1', 120, 9) },
          { kills: 70, name: 'Oklopnici', unit: vojnik('vojnik-2', 260, 20, { armor: 5 }) },
          { kills: 160, name: 'Vitezovi zmajevog reda', unit: vojnik('vojnik-3', 480, 38, { armor: 8, speed: 4.8 }) },
        ],
      },
      chapters: [
        {
          id: 'golubac',
          arena: 'golubac',
          name: 'Golubac',
          story: 'Paša je lepu Golubanu okovao za stenu nasred Dunava jer ga je odbila. Probijte se do nje!',
          win: 'Okovi su pukli. Golubana je slobodna, a stena i danas nosi ime Baba-kaj.',
          power: 0,
          stages: [
            [['strazar', 6]],
            [
              ['strazar', 7],
              ['psoglav', 2],
            ],
            [
              ['strazar', 6],
              ['drekavac', 6],
            ],
          ],
          boss: 'golubacki-pasa',
          reward: { gold: 300, xp: 300 },
        },
        {
          id: 'zrnov',
          arena: 'zrnov',
          name: 'Žrnov na Avali',
          story: 'Porča od Avale robi puteve ka Beogradu. U pesmi ga je ubio Zmaj Ognjeni Vuk. Sada je red na vas.',
          win: 'Porča je pao. Putevi ispod Avale su opet slobodni.',
          power: 8,
          stages: [
            [
              ['strazar', 7],
              ['psoglav', 2],
            ],
            [
              ['strazar', 6],
              ['vukodlak', 3],
            ],
            [
              ['strazar', 8],
              ['psoglav', 3],
            ],
          ],
          boss: 'porca',
          reward: { gold: 400, xp: 500 },
        },
        {
          id: 'cer',
          arena: 'cer',
          name: 'Trojanov grad na Ceru',
          story: 'Car Trojan ima tri glave i kozje uši, a kreće se samo noću. Izdržite do zore: sunce ga topi.',
          win: 'Svanulo je. Cara Trojana je istopilo sunce, a vila je opet slobodna.',
          power: 16,
          stages: [
            [
              ['drekavac', 8],
              ['vukodlak', 3],
            ],
            [
              ['vukodlak', 4],
              ['rusalka', 1],
              ['ala', 2],
            ],
            [
              ['bauk', 2],
              ['vukodlak', 4],
              ['ala', 2],
            ],
          ],
          boss: 'car-trojan',
          reward: { gold: 500, xp: 800 },
        },
        {
          id: 'stalac',
          arena: 'stalac',
          name: 'Stalać',
          story:
            'Vojvoda Prijezda nije dao caru ni sablju, ni konja, ni ženu. Njegov duh još čuva kulu i ne poznaje prijatelje.',
          win: 'Vojvoda je spustio sablju. Njegov duh je našao mir iznad Morave.',
          power: 24,
          stages: [
            [
              ['strazar', 8],
              ['psoglav', 3],
            ],
            [
              ['strazar', 7],
              ['vampir', 2],
            ],
            [
              ['strazar', 7],
              ['todorac', 3],
            ],
          ],
          boss: 'prijezda',
          reward: { gold: 600, xp: 1100 },
        },
        {
          id: 'smederevo',
          arena: 'smederevo',
          name: 'Smederevo',
          story:
            'Prokleta Jerina je oterala narod na kuluk, a zidari su ostali u zidinama. Oslobodite ih i siđite po njeno blago.',
          win: 'Kletva je skinuta. Zidine ćute, a Smederevo je slobodno!',
          power: 32,
          stages: [
            [
              ['strazar', 7],
              ['avet-zidara', 4],
            ],
            [
              ['avet-zidara', 7],
              ['bauk', 2],
            ],
            [
              ['strazar', 7],
              ['avet-zidara', 4],
              ['oklopni-div', 1],
            ],
          ],
          boss: 'jerina',
          reward: { gold: 0, xp: 0 },
        },
      ],
    },
  ],
  events: [],
  wishes: { ...opsada.wishes, first: 60, every: 150 },
  surge: opsada.surge,
  modifiers: opsada.modifiers.filter(m => m.id !== 'dupli-bosovi'),
};
