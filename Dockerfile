FROM node:22-slim AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.34.5 --activate
ENV PUPPETEER_SKIP_DOWNLOAD=true

FROM base AS deps
ENV NODE_ENV=development
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile
COPY . .

FROM deps AS build
RUN rm -rf dist && pnpm build

FROM base AS production-deps
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile --prod --ignore-scripts

FROM base AS villes
COPY scripts/telecharger-la-base-de-villes.mts ./
RUN node --experimental-strip-types telecharger-la-base-de-villes.mts /app/dbip-city-lite.mmdb

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# Chromium + dependances graphiques pour Puppeteer (generation PDF)
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-liberation \
    fonts-noto-color-emoji \
    libnss3 \
    libgbm1 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libasound2 \
    libpangocairo-1.0-0 \
    libpango-1.0-0 \
    libcairo2 \
  && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV DBIP_CITY_MMDB=/app/dbip-city-lite.mmdb

# 1) Créer user + group explicitement (évite le souci "group missing")
RUN groupadd --gid 1001 nodeuser \
 && useradd  --uid 1001 --gid 1001 --system --create-home nodeuser

# 2) Copier en assignant le owner directement (pas de chown récursif)
COPY --from=production-deps --chown=nodeuser:nodeuser /app/node_modules ./node_modules
COPY --chown=nodeuser:nodeuser package.json pnpm-lock.yaml ./
COPY --from=build --chown=nodeuser:nodeuser /app/dist ./dist
COPY --from=villes --chown=nodeuser:nodeuser /app/dbip-city-lite.mmdb ./dbip-city-lite.mmdb

USER nodeuser

EXPOSE 3000
CMD ["node", "dist/main.js"]
