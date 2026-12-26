# Tvrđave

Samostalna igra na engine-u Bunar Sage. Na mapi Srbije branite svoje i osvajate tuđe tvrđave u 3D bitkama.

- `npm i && npm start`: pakuje igru u `dist/` i pokreće server na http://localhost:8846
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

## Server (telefoni kao kontroleri)

QR kod i telefoni traže `server.cjs`: on služi `dist/`, drži sobe (`/ws`) i crta QR (`/qr`). Na čisto statičkom serveru
(samo nginx nad `dist/`) igra i dalje radi, ali bez QR koda. Komande iz korena repoa:

```bash
podman build --format docker -t localhost/tvrdjave .
podman rm -f tvrdjave 2>/dev/null
podman run -d --name tvrdjave --restart=always -p 8846:8846 --read-only --cap-drop=all localhost/tvrdjave
curl http://localhost:8846/health   # {"ok":true,"rooms":0}
```

Ako je na 8846 sada nginx sa statičkim fajlovima, prvo ga ugasite. Ako nginx stoji ispred (domen, HTTPS), dodajte
kontejneru `-e TRUST_PROXY=1`, a nginxu prosleđivanje sa WebSocket zaglavljima:

```nginx
location / {
  proxy_pass http://127.0.0.1:8846;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_read_timeout 1h;
}
```

Sobe su samo u memoriji: restart prekida bitke u toku. Igru otvarajte preko adrese koju i telefoni vide (domen ili IP
računara), jer ta adresa ulazi u QR.
