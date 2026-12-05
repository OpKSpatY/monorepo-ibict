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

## Como executar

A página roda de duas formas, para objetivos diferentes. Escolha uma:

| | [Produção](#rodar-a-versão-de-produção) | [Desenvolvimento](#rodar-em-desenvolvimento) |
| --- | --- | --- |
| **Para quê** | Usar ou avaliar a página | Alterar o código da página |
| **Onde roda** | Em container Docker, servida pelo nginx | Com Node na sua máquina (`ng serve`) |
| **Precisa de** | Só Docker | Docker (só para o banco), Node.js e npm |
| **Instalar dependências (`npm ci`)** | Não: a imagem já instala e faz o build | Sim, na primeira vez |
| **Banco usado** | `catalogo_producao`, pela API do Docker | `catalogo_desenvolvimento`, pela API de desenvolvimento (Node) |
| **Comando principal** | `docker compose up -d` | `npm start -w catalogo-web` |
| **Endereço** | http://localhost:8080 | http://localhost:4200 |
| **Mudança no código** | Só aparece depois de `docker compose up -d --build web` | Aparece na hora (recarga automática) |

Antes da primeira subida, crie o `.env` da raiz e troque as senhas: os bancos e os usuários são criados uma única vez, com as senhas daquele momento (veja [Como executar](../README.md#como-executar) no README da raiz).

## Rodar a versão de produção

Na raiz do monorepo:

```bash
cp .env.example .env    # troque as senhas antes de subir
docker compose up -d    # sobe o banco, a API e a página
```

Abra http://localhost:8080. A página chama a API pelo próprio nginx, em `/api`. Para parar: `docker compose down`.

## Rodar em desenvolvimento

Requisitos: Node.js 22.22.3 ou mais recente (veja o `.nvmrc` da raiz) e npm 11. Todos os comandos rodam na raiz do monorepo.

A página em desenvolvimento mostra os dados do banco `catalogo_desenvolvimento`: ela chama a API de desenvolvimento, que roda com Node e lê esse banco pelo `catalogo-api/.env`.

**1. Suba o banco e a API de desenvolvimento**, seguindo os passos 1 a 4 de [Rodar em desenvolvimento](../README.md#rodar-em-desenvolvimento) no README da raiz (credenciais, só o banco no Docker, `npm ci` com migrations e seed no `catalogo_desenvolvimento` e `npm run start:dev -w catalogo-api`).

> [!NOTE]
> Se a API do Docker estiver no ar (`docker compose up -d` ou `docker compose up -d api`), a página em `:4200` também funciona, mas mostra os dados do `catalogo_producao`, porque é essa a API que responde na porta 3000.

**2. Instale as dependências** (se ainda não rodou o `npm ci` no passo anterior):

```bash
npm ci
```

**3. Suba a página**, com recarga automática:

```bash
npm start -w catalogo-web
```

Abra http://localhost:4200. As chamadas a `/api` são encaminhadas para a API em `http://localhost:3000` (`proxy.conf.json`).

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
