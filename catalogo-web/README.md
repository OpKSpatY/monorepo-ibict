<p align="center">
  <img src="../.github/assets/logo.svg" width="96" height="96" alt="Logo do Catálogo de Recursos: um livro aberto com uma folha">
</p>

<h1 align="center">catalogo-web</h1>

<p align="center">
  Página web acessível do catálogo de recursos educacionais sobre sustentabilidade. Consome a <code>catalogo-api</code> e segue a WCAG 2.2 nível AA.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Angular-22-1D6B40" alt="Angular 22">
  <img src="https://img.shields.io/badge/TypeScript-6-1D6B40" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-1D6B40" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Angular_CDK-a11y-1D6B40" alt="Angular CDK, módulo de acessibilidade">
  <img src="https://img.shields.io/badge/Vitest-testes-1D6B40" alt="Vitest">
  <img src="https://img.shields.io/badge/WCAG_2.2-AA-1D6B40" alt="WCAG 2.2 nível AA">
</p>

## Stack

Angular 22, TypeScript, Tailwind CSS e Angular CDK (acessibilidade). Testes com Vitest; lint com angular-eslint.

## Como rodar

**Para usar a página**, só com o Docker: rode `docker compose up -d` na raiz do monorepo e abra `http://localhost:8080` (veja [Rodar a versão de produção](../README.md#rodar-a-versão-de-produção)). A imagem já instala as dependências e faz o build; não precisa de Node nem de `npm ci`.

**Para alterar o código da página**, com recarga automática a cada mudança. Requisitos: Node.js 22.22.3 ou mais recente (veja o `.nvmrc` da raiz) e npm 11.

1. Na raiz do monorepo, suba só o banco e a API com `docker compose up -d api` e instale as dependências na máquina com `npm ci` (o servidor de desenvolvimento roda fora do Docker e precisa delas).
2. Dentro de `catalogo-web`, rode `npm start` e abra `http://localhost:4200`.

Para rodar também a API com Node, siga [Rodar em desenvolvimento](../README.md#rodar-em-desenvolvimento) no README da raiz.

Em desenvolvimento, as chamadas a `/api` são encaminhadas para a API em `http://localhost:3000` (`proxy.conf.json`).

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
