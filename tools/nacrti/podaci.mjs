// Stvarne tvrdjave: sredina (WGS84), sta se uzima iz OpenStreetMap linija i sta je dopunjeno rukom. Metri: x = istok,
// y = jug, nula je `at`. note: { izvor, verno, pretpostavka } ide u docs/TVRDJAVE.md. Pokretanje: node tools/nacrti/napravi.mjs <id>
export const NACRT = {
  smederevo: {
    at: [44.66983, 20.92711],
    scale: 6,
    pad: { n: 4, s: 15, e: 3, w: 3 },
    // spoljni niski bedem uz Dunav i ispred kopna (5522, 3418, 3419, 2751) je tanji od jednog polja uz glavni zid; ostatak
    // su rusevine crkve i hamama u dvoristu i danasnja ograda
    skip: [536615522, 176113418, 176113419, 537832751, 1136495245, 537153596, 241186461, 536615768, 536615769, 536615770, 536616012, 536616014, 536616015, 536616017, 1351520877, 536617156, 536617157, 536615526, 1220647502],
    seal: [[[-56, -16], [-46, -26]], [[108, -166], [113, -161]], [[168, -132], [190, -128]]],
    water: [
      [[-420, 175], [-262, 148], [-222, 92], [-95, -8], [60, -132], [150, -198], [212, -226], [260, -420], [-420, -420]],
      [[205, -226], [218, -222], [226, -120], [262, 60], [285, 230], [460, 235], [460, -420], [205, -420]],
    ],
    yard: [[[-245, 160], [-215, 95], [65, -120], [105, -168], [168, -130], [190, -128], [245, 190], [0, 175]]],
    court: [[[108, -166], [150, -186], [186, -180], [190, -128], [168, -132]]],
    moat: [
      { line: [[-310, 200], [-60, 208], [60, 216], [300, 232]], width: 14 },
      { line: [[92, -152], [120, -138], [165, -118], [192, -112]], width: 10 },
    ],
    towers: [
      { m: [113, -168], size: 16, keep: true },
      { m: [-47, 169], size: 11 },
    ],
    gates: [
      { m: [-17, 173], dir: 'S', name: 'glavna kapija prema varoši' },
      { m: [143, -143], dir: 'S', name: 'kapija Malog grada' },
    ],
    core: [160, -158],
    entry: [-17, 262],
    path: [[[-17, 262], [-17, 180]], [[-17, 165], [60, 20], [138, -108]]],
    trees: 0.02,
    note: {
      izvor: 'OpenStreetMap (zidine, kule, reka); sr.wikipedia: Smederevska tvrđava; galaxytravel.rs (šanac oko 14 m); vukovisadunava.com (donžon i izlaz na reku)',
      verno: 'Trougao na ušću, Dunav i Jezava, šanac s kopna, Mali grad u severnom temenu iza vodenog rova, položaj svih kula, donžon uz Dunav, glavna kapija na kopnenom zidu',
      pretpostavka: 'Kapija Malog grada je na jugozapadnom zidu, ali tačno mesto nije potvrđeno; druge kapije Velikog grada (izvori navode i pet) nisu ucrtane; niski spoljni bedem je izostavljen',
    },
  },
};

// Zasto tvrdjava jos nema stvarni nacrt
export const BEZ = {};
