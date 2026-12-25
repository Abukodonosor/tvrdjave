# Tvrđave

Samostalna igra na engine-u Bunar Sage. Na mapi Srbije branite svoje i osvajate tuđe tvrđave u 3D bitkama.

- `npm i && npm start`: pakuje igru u `dist/` i otvara je na http://localhost:8080
- `npm test`: provera svih tvrđava i bitaka

Gde je šta:

- `public/svet/tvrdjave.js`: spisak tvrđava, priče i protivnici
- `public/svet/price.js`: priča i bosovi svake tvrđave
- `public/svet/bojiste.js`: od mreže 46x62 pravi bojište
- `public/svet/ljuska.js`: mapa, osvajanje i oba editora
- `public/content/modes/bitka.js`: talasi, straža, težina i vojska
- `public/engine/sim/trek.js`, `trek-hold.js`: pravila napada i odbrane
