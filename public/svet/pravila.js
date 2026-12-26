// Pravilo osvajanja (docs/PLAN.md, „Odbrana ili napad"): igrac na svakoj tvrdjavi sam bira vrstu bitke, a sta je na
// kocki zavisi samo od toga cija je tvrdjava. CISTO, bez DOM-a.
//   osvajanje  tudja na dohvatu: pobeda u bilo kojoj vrsti je osvaja. Napad: rusimo kapije. Odbrana: predstraza je grad
//              zauzela na prepad, pa treba izdrzati dok neprijatelj pokusava da ga vrati
//   spas       nasa i ugrozena: pobeda je spasava, poraz je gubi. Napad je ispad: udaramo na opsadnika u njegovom taboru
//   vezba      nasa i mirna: cetvrtina nagrade, bez gubitka i bez uticaja na mapu
//   proba      tudja i predaleko: ne menja nista
export const VRSTE = ['odbrana', 'napad'];
export const stake = ({ own, threat, near }) => (own ? (threat ? 'spas' : 'vezba') : near ? 'osvajanje' : 'proba');

const TEKST = {
  osvajanje: { odbrana: 'Predstraža je zauzela grad na prepad. Održite ga do kraja i vaš je.', napad: 'Srušite kapije redom i pobedite gospodara. Tvrđava je onda vaša.' },
  spas: { odbrana: 'Neprijatelj kreće na zidine. Ako padnu, tvrđava je izgubljena.', napad: 'Ispad: udarite prvi na opsadnika. Ako ne uspete, tvrđava je izgubljena.' },
  vezba: { odbrana: 'Vežba: ne može da se izgubi, a nagrada je mala.', napad: 'Vežba: ne može da se izgubi, a nagrada je mala.' },
  proba: { odbrana: 'Probna bitka: ne menja mapu i ne donosi dukate.', napad: 'Probna bitka: ne menja mapu i ne donosi dukate.' },
};
export const stakeText = (st, kind) => TEKST[st][kind];

// Mapa posle bitke: { own, threat, change: 'osvojena' | 'spasena' | 'pala' | null }. Poslednja nasa tvrdjava nikad ne pada.
export function settle({ own, threat }, id, st, won) {
  if (st === 'osvajanje' && won) return { own: own.includes(id) ? own : [...own, id], threat, change: 'osvojena' };
  if (st !== 'spas') return { own, threat, change: null };
  if (won) return { own, threat: null, change: 'spasena' };
  return own.length > 1 ? { own: own.filter(i => i !== id), threat: null, change: 'pala' } : { own, threat: null, change: null };
}
