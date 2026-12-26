# Tvrdjave: spakovana igra (dist/) + server soba za telefone (/ws, /qr). Pravi se iz korena repoa:
#   podman build --format docker -t localhost/tvrdjave .
#   podman run -d --name tvrdjave --restart=always -p 8846:8846 --read-only --cap-drop=all localhost/tvrdjave
# --format docker cuva HEALTHCHECK. Uputstvo za server i proxy: README.md

# --- pakovanje igre
FROM docker.io/library/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tools/build.mjs ./tools/
COPY src ./src
COPY public ./public
RUN npm run build && npm prune --omit=dev

# --- slika za rad: samo server, dve zavisnosti i dist/
FROM docker.io/library/node:22-alpine
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
           /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
ENV NODE_ENV=production PORT=8846
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json server.cjs rooms.cjs ./
# ista pravila za nadimke kao u igri
COPY public/logic/names.js ./public/logic/names.js
USER node
EXPOSE 8846
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null "http://127.0.0.1:${PORT}/health" || exit 1
CMD ["node", "server.cjs"]
