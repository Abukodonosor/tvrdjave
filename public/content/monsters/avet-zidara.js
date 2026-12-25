// Avet zidara: duh kulucara koji je izginuo zidajuci Jerinin grad. Baca kamen i usporava.
export default {
  id: 'avet-zidara',
  name: 'Avet zidara',
  model: 'avet-zidara',
  role: 'strelac',
  desc: 'Duh kulučara iz Jerininih zidina. Baca kamen i usporava.',
  hp: 110,
  dmg: 14,
  armor: 0,
  speed: 2.6,
  range: 5,
  atkCd: 1.7,
  gold: 16,
  xp: 15,
  tags: ['ranged'],
  projectile: 'kost',
  onHit: { status: 'slow', dur: 1.2, value: 0.25 },
};
