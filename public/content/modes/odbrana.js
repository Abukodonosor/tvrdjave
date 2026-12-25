// Odbrana tvrdjava: tvrdjava je baza (engine/sim/trek-hold.js). Dve kapije i izvor u dvoristu; vojska se sama stvara kod
// izvora, a talasi i na kraju gospodar iz predanja napadaju sa juga. Pravila, vojska i ekonomija su iz moda `pohod`.
import pohod from './pohod.js';

const [phase] = pohod.phases;
const base = Object.fromEntries(phase.chapters.map(c => [c.id, c]));
const chapter = (id, o) => {
  const { arena, name, power, reward, boss } = base[id];
  return { id, arena, name, power, reward, boss, ...o };
};

export default {
  ...pohod,
  id: 'odbrana',
  name: 'Odbrana tvrđava',
  objective: 'obj.hold',
  desc: 'Tvrđava je vaša baza: čuvajte kapije i izvor od talasa i napadača iz predanja.',
  phases: [
    {
      ...phase,
      id: 'odbrana',
      objective: 'obj.hold',
      hold: {
        every: 26,
        repair: 0.1,
        growth: 0.45,
        loss: 0.25,
        retry: 15,
        core: { model: 'well', hp: 6000, armor: 4, r: 1.5 },
        gate: { model: 'kapija', hp: 2600, armor: 5, r: 1.4 },
      },
      chapters: [
        chapter('golubac', {
          story: 'Golubana se sklonila iza zidina, a paša dolazi po nju sa vojskom. Ne dajte mu kapiju!',
          win: 'Paša je odbijen. Golubana je slobodna, a stena u Dunavu nosi ime Baba-kaj.',
          waves: [
            [['strazar', 6]],
            [
              ['strazar', 7],
              ['drekavac', 4],
            ],
            [
              ['strazar', 9],
              ['psoglav', 2],
            ],
            [
              ['strazar', 10],
              ['psoglav', 3],
            ],
          ],
        }),
        chapter('zrnov', {
          story: 'Porča od Avale vodi razbojnike na Žrnov. Držite zidine dok mu ne slomite juriš.',
          win: 'Porča je pao pod zidinama. Putevi ispod Avale su slobodni.',
          waves: [
            [
              ['strazar', 8],
              ['psoglav', 2],
            ],
            [
              ['vukodlak', 5],
              ['strazar', 6],
            ],
            [
              ['strazar', 10],
              ['psoglav', 3],
            ],
            [
              ['vukodlak', 5],
              ['strazar', 9],
              ['psoglav', 2],
            ],
          ],
        }),
        chapter('cer', {
          story:
            'Vila je pobegla caru Trojanu i skrila se u staroj tvrđavi na Ceru. On dolazi po nju. Izdržite do zore!',
          win: 'Svanulo je i sunce je istopilo cara Trojana. Vila je slobodna.',
          waves: [
            [
              ['drekavac', 12],
              ['vukodlak', 3],
            ],
            [
              ['vukodlak', 6],
              ['ala', 3],
            ],
            [
              ['drekavac', 14],
              ['bauk', 2],
            ],
            [
              ['vukodlak', 6],
              ['bauk', 2],
              ['ala', 3],
            ],
          ],
        }),
        chapter('stalac', {
          boss: 'carski-vojskovodja',
          story:
            'Careva vojska traži sablju, konja i ženu vojvode Prijezde. Vojvoda ne daje ništa. Branite njegovu kulu!',
          win: 'Kula je ostala vojvodina. Ovog puta Stalać nije pao.',
          waves: [
            [
              ['strazar', 11],
              ['psoglav', 2],
            ],
            [
              ['todorac', 4],
              ['strazar', 8],
            ],
            [
              ['strazar', 12],
              ['psoglav', 4],
            ],
            [
              ['todorac', 5],
              ['strazar', 11],
              ['oklopni-div', 1],
            ],
          ],
        }),
        chapter('smederevo', {
          story:
            'Prokleta Jerina se vraća po svoj grad i vodi aveti zidara koje je oterala na kuluk. Odbranite Smederevo!',
          win: 'Kletva je skinuta, a aveti su mirne. Smederevo je odbranjeno!',
          waves: [
            [
              ['strazar', 9],
              ['avet-zidara', 5],
            ],
            [
              ['avet-zidara', 9],
              ['bauk', 2],
            ],
            [
              ['strazar', 12],
              ['avet-zidara', 6],
            ],
            [
              ['strazar', 10],
              ['avet-zidara', 6],
              ['oklopni-div', 1],
            ],
            [
              ['avet-zidara', 10],
              ['bauk', 3],
              ['oklopni-div', 1],
            ],
          ],
        }),
      ],
    },
  ],
};
