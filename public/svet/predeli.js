// Predeli i seme po imenu: mali deo bojista koji treba i mapi sveta.
export const PREDELI = {
  reka: { name: 'Uz reku', theme: 'reka', out: '~', yard: '=', court: 'c', trees: ['bor-mali'] },
  brdo: { name: 'Šumsko brdo', theme: 'suma', out: 'T', yard: '.', court: '=', round: true, trees: ['hrast', 'bor', 'jela'] },
  mocvara: { name: 'Močvara', theme: 'mocvara', out: '~', yard: '.', court: ',', round: true, trees: ['suvo-drvo', 'jela'] },
  stene: { name: 'Stene', theme: 'rusevine', out: '#', yard: ',', court: '=', trees: ['suvo-drvo'] },
  zgariste: { name: 'Zgarište', theme: 'zgariste', out: 'T', yard: ',', court: 'c', trees: ['suvo-drvo'] },
};

export const seedOf = t => [...String(t)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7) & 0xffff;
