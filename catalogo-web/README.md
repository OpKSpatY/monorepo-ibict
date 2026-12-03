# catalogo-web

Página web acessível do catálogo de recursos educacionais sobre sustentabilidade. Consome a `catalogo-api` e segue a WCAG 2.2 nível AA.

## Stack

Angular 22, TypeScript, Tailwind CSS e Angular CDK (acessibilidade). Testes com Vitest; lint com angular-eslint.

## Como rodar

Requisitos: Node.js 22.22.3 ou mais recente (veja o `.nvmrc` da raiz) e npm 11.

1. Na raiz do monorepo, suba a API com `docker compose up -d` e instale as dependências com `npm ci`.
2. Dentro de `catalogo-web`, rode `npm start` e abra `http://localhost:4200`.

Em desenvolvimento, as chamadas a `/api` são encaminhadas para a API em `http://localhost:3000` (`proxy.conf.json`).

Para ver a página como em produção, sem Node na máquina, rode `docker compose up -d` na raiz e abra `http://localhost:8080`.

## Scripts

| Script | O que faz |
| --- | --- |
| `npm start` | Servidor de desenvolvimento em `http://localhost:4200` |
| `npm run build` | Build de produção em `dist/catalogo-web` |
| `npm test` | Testes unitários |
| `npm run lint` | Lint dos arquivos `.ts` e `.html` |
| `npm run test:a11y` | Testes de acessibilidade (axe-core e teclado) no Chromium, com a API simulada; na primeira vez, rode `npx playwright install chromium` |

O roteiro manual com leitor de tela (NVDA e TalkBack) está em [`docs/roteiro-leitor-de-tela.md`](docs/roteiro-leitor-de-tela.md).

## Páginas

| Endereço | Página |
| --- | --- |
| `/` | Lista de recursos |
| `/recursos/{slug}` | Detalhe de um recurso |
| qualquer outro | Página não encontrada |

## Organização

```
src/
├── styles.css      tokens do protótipo (cores, fonte, foco)
├── environments/   endereço da API
└── app/
    ├── core/       client da API, navegação e título das páginas
    ├── shared/     aviso de erro e formatação de textos
    └── pages/      uma pasta por página
e2e/                testes de acessibilidade (axe-core e teclado) e dados simulados da API
docs/               roteiro manual com leitor de tela
nginx/              configuração do servidor da imagem Docker
Dockerfile          imagem de produção: build do Angular servido por nginx
```
