FROM node:22.23.5-alpine3.24 AS construcao
RUN npm install -g npm@11.21.3 && npm cache clean --force
WORKDIR /app
COPY package.json package-lock.json ./
COPY catalogo-web/package.json catalogo-web/
RUN npm ci -w catalogo-web
COPY catalogo-web catalogo-web
RUN npm run build -w catalogo-web

FROM nginxinc/nginx-unprivileged:1.30.6-alpine3.24 AS producao
ENV API_UPSTREAM=http://api:3000
COPY catalogo-web/nginx/cabecalhos-de-seguranca.conf /etc/nginx/cabecalhos-de-seguranca.conf
COPY catalogo-web/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=construcao /app/catalogo-web/dist/catalogo-web/browser /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=5 \
  CMD ["wget", "-q", "--spider", "http://127.0.0.1:8080/"]
