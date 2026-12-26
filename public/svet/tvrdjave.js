import { PRICE } from './price.js';
// Tvrdjave na mapi sveta. Koordinate su priblizne. lord = boss, pool = vojska, diff = tezina 1..5.
// Price: predanja su skracena za igru; gde predanje nije upisano, prica je prazna i dodaje se u editoru.
const F = (id, name, place, lat, lon, land, diff, lord, pool, story = '') => ({ id, name, place, lat, lon, land, diff, lord, pool, story });
const pasa = 'golubacki-pasa',
  voj = 'carski-vojskovodja';

export const GOSPODARI = {
  [pasa]: 'Golubački paša',
  porca: 'Porča od Avale',
  'car-trojan': 'Car Trojan',
  prijezda: 'Duh vojvode Prijezde',
  [voj]: 'Carski vojskovođa',
  jerina: 'Prokleta Jerina',
  musa: 'Musa',
  zmaj: 'Zmaj',
  babaroga: 'Baba Roga',
  'ala-oluja': 'Ala',
};
Object.assign(GOSPODARI, {
  'janjicarski-aga': 'Janjičarski aga',
  'sava-savanovic': 'Sava Savanović',
  vestica: 'Veštica',
  protomajstor: 'Avet protomajstora',
  balacko: 'Balačko vojvoda',
  vidosava: 'Nevera Vidosava',
  brodarica: 'Vila brodarica',
  cuma: 'Čuma',
  'veliki-todor': 'Veliki Todor',
  morana: 'Morana',
  atila: 'Atila',
  'car-dukljan': 'Car Dukljan',
  'crni-arapin': 'Crni Arapin',
  'djerzelez-alija': 'Đerzelez Alija',
  'mehmed-osvajac': 'Mehmed Osvajač',
  'kulin-kapetan': 'Kulin-kapetan',
  bukavac: 'Bukavac',
  'ljutica-bogdan': 'Ljutica Bogdan',
  'evgenije-savojski': 'Evgenije Savojski',
  bascelik: 'Baš Čelik',
});
export const VOJSKE = { vojska: 'Vojnici', suma: 'Šumske zveri', aveti: 'Aveti' };

export const FORTS = [
  F('krusevac', 'Kruševac', 'Kruševac', 43.584, 21.322, 'brdo', 1, 'zmaj', 'vojska', 'Zmaj od Jastrepca dolazi po caricu Milicu. Čuvajte Lazarev grad!'),
  F('golubac', 'Golubac', 'Golubac', 44.661, 21.678, 'reka', 3, pasa, 'vojska', 'Paša je lepu Golubanu okovao za stenu nasred Dunava jer ga je odbila.'),
  F('zrnov', 'Žrnov', 'Avala, Beograd', 44.69, 20.516, 'brdo', 3, 'porca', 'vojska', 'Porča od Avale robi puteve ka Beogradu. U pesmi ga je ubio Zmaj Ognjeni Vuk.'),
  F('trojanov-grad', 'Trojanov grad', 'Cer', 44.6, 19.5, 'brdo', 4, 'car-trojan', 'suma', 'Car Trojan ima tri glave i kozje uši, a kreće se samo noću. Sunce ga topi.'),
  F('stalac', 'Stalać', 'Stalać', 43.676, 21.41, 'reka', 2, voj, 'vojska', 'Car traži sablju, konja i ženu vojvode Prijezde. Vojvoda ne daje ništa.'),
  F('smederevo', 'Smederevo', 'Smederevo', 44.669, 20.928, 'reka', 5, 'jerina', 'aveti', 'Prokleta Jerina je oterala narod na kuluk, a aveti zidara su ostale u zidinama.'),
  F('maglic', 'Maglič', 'Kraljevo', 43.617, 20.548, 'stene', 3, 'jerina', 'aveti', 'U predanju je Jerina ljubavnike bacala u bunar usred grada.'),
  F('koznik', 'Koznik', 'Aleksandrovac', 43.44, 20.93, 'stene', 2, 'jerina', 'aveti', 'I Koznik narod pripisuje Jerini, a njegov gospodar bio je Radič Postupović.'),
  F('ram', 'Ram', 'Veliko Gradište', 44.813, 21.329, 'reka', 3, pasa, 'vojska', 'Sultan Bajazit je ovde zaspao na ćilimu i probudio se kao preporođen.'),
  F('markovo-kale', 'Markovo kale', 'Vranje', 42.59, 21.9, 'stene', 4, 'musa', 'vojska', 'Kraljević Marko je na Šarcu preskočio dolinu i pobegao Turcima.'),
  F('prokuplje', 'Hisar', 'Prokuplje', 43.235, 21.585, 'brdo', 2, voj, 'vojska', 'Narod ovaj grad vezuje za Jug Bogdana i devet Jugovića.'),
  F('kurvingrad', 'Koprijan', 'Doljevac', 43.215, 21.86, 'brdo', 2, 'babaroga', 'aveti'),
  F('beograd', 'Beogradska tvrđava', 'Beograd', 44.823, 20.45, 'reka', 5, voj, 'vojska'),
  F('zemun', 'Zemunska tvrđava', 'Zemun', 44.848, 20.409, 'reka', 4, 'porca', 'vojska'),
  F('bac', 'Bač', 'Bač', 45.39, 19.231, 'mocvara', 4, 'babaroga', 'vojska'),
  F('petrovaradin', 'Petrovaradin', 'Novi Sad', 45.252, 19.863, 'reka', 5, voj, 'vojska'),
  F('vrdnik', 'Vrdnička kula', 'Vrdnik', 45.128, 19.78, 'brdo', 3, 'babaroga', 'suma'),
  F('vrsac', 'Vršačka kula', 'Vršac', 45.123, 21.32, 'stene', 4, 'zmaj', 'suma'),
  F('pancevo', 'Pančevo', 'Pančevo', 44.87, 20.65, 'mocvara', 3, pasa, 'vojska'),
  F('kovin', 'Kovin', 'Kovin', 44.735, 20.975, 'mocvara', 4, 'ala-oluja', 'suma'),
  F('kulic', 'Kulič', 'Smederevo', 44.71, 21.03, 'reka', 3, pasa, 'vojska'),
  F('kupinik', 'Kupinik', 'Kupinovo', 44.705, 20.05, 'mocvara', 3, 'zmaj', 'vojska'),
  F('fetislam', 'Fetislam', 'Kladovo', 44.617, 22.602, 'reka', 5, pasa, 'vojska'),
  F('dijana', 'Dijana', 'Kladovo', 44.655, 22.54, 'reka', 4, 'ala-oluja', 'aveti'),
  F('gamzigrad', 'Gamzigrad', 'Zaječar', 43.899, 22.186, 'zgariste', 4, 'musa', 'aveti'),
  F('soko-banja', 'Soko Grad', 'Sokobanja', 43.625, 21.897, 'stene', 2, 'ala-oluja', 'suma'),
  F('sabac', 'Šabac', 'Šabac', 44.763, 19.7, 'reka', 4, 'brodarica', 'vojska'),
  F('vidin-grad', 'Vidin grad', 'Lešnica', 44.655, 19.31, 'brdo', 4, 'car-trojan', 'suma', 'U predanju je grad dobio ime po Vidi, kćeri cara Trojana.'),
  F('soko-ljubovija', 'Soko Grad', 'Ljubovija', 44.29, 19.42, 'stene', 5, 'zmaj', 'vojska'),
  F('jerinin-brangovic', 'Jerinin grad', 'Brangović', 44.22, 19.88, 'brdo', 4, 'jerina', 'aveti'),
  F('kula-nenadovica', 'Kula Nenadovića', 'Valjevo', 44.277, 19.898, 'brdo', 3, 'porca', 'vojska'),
  F('aniste', 'Anište', 'Ljig', 44.2, 20.27, 'brdo', 3, 'babaroga', 'suma'),
  F('uzice', 'Užički grad', 'Užice', 43.857, 19.833, 'stene', 4, voj, 'vojska'),
  F('kovin-prijepolje', 'Kovin', 'Prijepolje', 43.35, 19.66, 'stene', 5, 'car-trojan', 'suma'),
  F('milesevac', 'Mileševac', 'Prijepolje', 43.375, 19.725, 'stene', 5, 'zmaj', 'vojska'),
  F('borac', 'Borač', 'Knić', 43.96, 20.6, 'stene', 2, voj, 'vojska'),
  F('ostrvica', 'Ostrvica', 'Rudnik', 44.13, 20.46, 'stene', 3, 'jerina', 'aveti'),
  F('jerinin-trstenik', 'Jerinin grad', 'Trstenik', 43.6, 21.03, 'brdo', 1, 'jerina', 'aveti'),
  F('stari-ras', 'Stari Ras', 'Novi Pazar', 43.125, 20.42, 'stene', 4, 'porca', 'vojska'),
  F('jelec', 'Jeleč', 'Novi Pazar', 43.06, 20.57, 'stene', 4, 'babaroga', 'suma'),
  F('novi-pazar', 'Novopazarska tvrđava', 'Novi Pazar', 43.14, 20.515, 'zgariste', 4, pasa, 'vojska'),
  F('brvenik', 'Brvenik', 'Raška', 43.37, 20.61, 'stene', 3, 'porca', 'vojska'),
  F('manasija', 'Manasija', 'Despotovac', 44.1, 21.47, 'brdo', 3, 'zmaj', 'vojska'),
  F('ravanica', 'Ravanica', 'Ćuprija', 43.97, 21.5, 'brdo', 2, voj, 'vojska'),
  F('petrus', 'Petrus', 'Paraćin', 43.84, 21.6, 'stene', 2, 'babaroga', 'suma'),
  F('nis', 'Niška tvrđava', 'Niš', 43.326, 21.896, 'reka', 3, pasa, 'vojska'),
  F('bolvan', 'Bolvan', 'Aleksinac', 43.63, 21.71, 'brdo', 2, 'ala-oluja', 'suma'),
  F('pirot', 'Pirotski grad', 'Pirot', 43.16, 22.58, 'reka', 4, 'vidosava', 'vojska', 'Momčilov grad. U pesmi ga je izdala Vidosava: konju je spalila krila, a neprijatelju otvorila kapiju.'),
  F('atanas', 'Atanas', 'Krupac', 43.11, 22.69, 'brdo', 4, 'zmaj', 'aveti'),
  F('bela-palanka', 'Belopalanačka tvrđava', 'Bela Palanka', 43.22, 22.31, 'zgariste', 3, pasa, 'vojska'),
  F('zelen-grad', 'Zelen-grad', 'Vučje', 42.86, 21.91, 'brdo', 3, 'babaroga', 'suma'),
  F('novo-brdo', 'Novo Brdo', 'Novo Brdo', 42.615, 21.435, 'stene', 5, voj, 'vojska'),
  F('prilepac', 'Prilepac', 'Novo Brdo', 42.56, 21.47, 'brdo', 4, 'porca', 'vojska'),
  F('prizrenac', 'Prizrenac', 'Novo Brdo', 42.6, 21.37, 'brdo', 4, 'babaroga', 'suma'),
  F('prizren', 'Kaljaja', 'Prizren', 42.209, 20.745, 'stene', 5, 'musa', 'vojska'),
  F('zvecan', 'Zvečan', 'Zvečan', 42.905, 20.846, 'stene', 4, 'babaroga', 'aveti'),
  F('vojinovica-kula', 'Kula Vojinovića', 'Vučitrn', 42.823, 20.967, 'zgariste', 4, 'musa', 'vojska'),
  F('duboc', 'Duboc', 'Vučitrn', 42.86, 21.03, 'brdo', 4, 'zmaj', 'suma'),
  F('zatric', 'Zatrić', 'Orahovac', 42.45, 20.58, 'stene', 4, 'ala-oluja', 'suma'),
  F('ariljaca', 'Ariljača', 'Kosovo Polje', 42.6, 21.0, 'zgariste', 4, 'cuma', 'aveti'),
  F('dardana', 'Dardana', 'Kosovska Kamenica', 42.578, 21.58, 'zgariste', 4, 'ala-oluja', 'aveti'),
  F('viminacijum', 'Viminacijum', 'Stari Kostolac', 44.735, 21.215, 'mocvara', 3, 'protomajstor', 'aveti'),
  F('sirmijum', 'Sirmijum', 'Sremska Mitrovica', 44.97, 19.61, 'zgariste', 4, 'morana', 'aveti'),
  F('becej', 'Bečejski grad', 'Novi Bečej', 45.59, 20.13, 'mocvara', 4, 'veliki-todor', 'aveti'),
  F('caricin-grad', 'Caričin grad', 'Lebane', 42.955, 21.673, 'brdo', 3, 'protomajstor', 'aveti'),
  F('leskovac-hisar', 'Hisar', 'Leskovac', 43.0, 21.95, 'brdo', 2, 'veliki-todor', 'suma'),
  F('svrljig', 'Svrljiški grad', 'Svrljig', 43.43, 22.1, 'stene', 3, 'balacko', 'vojska'),
  F('gurgusovac', 'Gurgusovačka kula', 'Knjaževac', 43.567, 22.257, 'reka', 4, 'sava-savanovic', 'vojska'),
  F('kablar', 'Grad na Kablaru', 'Čačak', 43.915, 20.2, 'stene', 4, 'morana', 'aveti'),
  F('gradiste', 'Gradište', 'Podgrađe', 42.42, 21.5, 'brdo', 5, 'zmaj', 'suma'),
];
// prica i bosovi iz price.js; `predanje` razdvaja narodna predanja od prica izmisljenih za igru
// Poslednja tvrdjava: na mapu dolazi tek kad su sve ostale nase (ljuska.js)
export const FINAL = F('celicna-tvrdjava', 'Čelična tvrđava', 'Rtanj', 43.776, 21.893, 'stene', 5, 'bascelik', 'aveti');
for (const f of [...FORTS, FINAL]) {
  const [story, lords] = PRICE[f.id];
  f.predanje = !story;
  if (story) f.story = story;
  f.lords = lords;
  delete f.lord;
}
export const START = ['krusevac', 'stalac'];

// bosovi tvrdjave redom (1 do 3 poznata); rucno pravljene ili stare tvrdjave imaju samo `lord`
export const lordsOf = f => {
  const l = (Array.isArray(f.lords) ? f.lords : []).filter(id => GOSPODARI[id]).slice(0, 3);
  return l.length ? l : ['janjicarski-aga', GOSPODARI[f.lord] ? f.lord : 'golubacki-pasa'];
};
