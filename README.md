# Tvrđave

Samostalna igra na engine-u Bunar Sage. Na mapi Srbije branite svoje i osvajate tuđe tvrđave u 3D bitkama.

- `npm i && npm start`: pakuje igru u `dist/` i otvara je na http://localhost:8080
- `npm test`: provera svih tvrđava i bitaka
- `npm run lint`: provera koda
- `npm run balans`: bot igra bitke i meri težinu (opcije su na vrhu `tools/balans.mjs`)
- `npm run prolaz`: cela igra u pravom Chrome-u, na tastaturi i na telefonu (traži instaliran Chrome)

Gde je šta:

- `public/svet/tvrdjave.js`: spisak tvrđava, priče i protivnici
- `public/svet/price.js`: priča i bosovi svake tvrđave
- `public/svet/osobine.js`: osobine posade i opasnosti predela
- `public/svet/napredak.js`: dukati i trajna pojačanja
- `public/svet/oblasti.js`: oblasti i relikvije
- `public/nacrti/`: stvarni nacrti tvrđava, pravi ih `node tools/nacrti/napravi.mjs` (izvori: `docs/TVRDJAVE.md`)
- `public/svet/bojiste.js`: od mreže 46x62 pravi bojište
- `public/svet/ljuska.js`: mapa, osvajanje i oba editora
- `public/content/modes/bitka.js`: talasi, straža, težina i vojska
- `public/engine/sim/trek.js`, `trek-hold.js`: pravila napada i odbrane
