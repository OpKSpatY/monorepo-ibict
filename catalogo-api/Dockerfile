FROM node:22.23.5-alpine3.24 AS base
RUN npm install -g npm@11.21.3 && npm cache clean --force
WORKDIR /app

FROM base AS construcao
COPY package.json package-lock.json ./
COPY catalogo-api/package.json catalogo-api/prisma.config.ts catalogo-api/
COPY catalogo-api/prisma catalogo-api/prisma
COPY catalogo-api/src/carregar-env.ts catalogo-api/src/
RUN npm ci -w catalogo-api
COPY catalogo-api catalogo-api
RUN npm run build -w catalogo-api

FROM construcao AS migracao
ENV CHECKPOINT_DISABLE=1
WORKDIR /app/catalogo-api
USER node
CMD ["sh", "-c", "npm run db:deploy && npm run db:seed"]

FROM base AS producao
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY catalogo-api/package.json catalogo-api/
RUN npm ci -w catalogo-api --omit=dev --omit=optional --ignore-scripts && npm cache clean --force
COPY --from=construcao /app/catalogo-api/dist catalogo-api/dist
WORKDIR /app/catalogo-api
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/v1/saude').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
