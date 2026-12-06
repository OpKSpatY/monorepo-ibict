<p align="center">
  <img src=".github/assets/logo.svg" width="96" height="96" alt="Logo do Catálogo de Recursos: um livro aberto com uma folha">
</p>

<h1 align="center">Catálogo de Recursos</h1>

<p align="center">
  Recursos educacionais sobre sustentabilidade para jovens, famílias e educadores.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22-1D6B40" alt="Node.js 22">
  <img src="https://img.shields.io/badge/NestJS-API-1D6B40" alt="NestJS">
  <img src="https://img.shields.io/badge/PostgreSQL-banco-1D6B40" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Angular-p%C3%A1gina-1D6B40" alt="Angular">
  <img src="https://img.shields.io/badge/WCAG_2.2-AA-1D6B40" alt="WCAG 2.2 nível AA">
  <a href="https://github.com/OpKSpatY/monorepo-ibict/actions/workflows/ci.yml"><img src="https://github.com/OpKSpatY/monorepo-ibict/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI: lint, build e testes"></a>
  <a href="https://github.com/OpKSpatY/monorepo-ibict/actions/workflows/acessibilidade.yml"><img src="https://github.com/OpKSpatY/monorepo-ibict/actions/workflows/acessibilidade.yml/badge.svg?branch=main" alt="Testes de acessibilidade"></a>
</p>

## Sobre

Catálogo de recursos educacionais sobre sustentabilidade, voltado ao público juvenil, a famílias e a educadores. Este monorepo (`monorepo-ibict`) reúne a API que serve o catálogo e a página web acessível que a consome.

Projeto desenvolvido como atividade prática para a bolsa PCI-DD (Desenvolvimento web/API) do Instituto Brasileiro de Informação em Ciência e Tecnologia (Ibict).

## Projetos

| Projeto | O que é | Stack |
| --- | --- | --- |
| `catalogo-api` | API REST do catálogo: listagem com filtros e paginação, detalhe e busca por palavra-chave | Node.js 22, TypeScript, NestJS, Prisma, PostgreSQL, Vitest |
| `catalogo-web` | Página web que consome a API, seguindo a WCAG 2.2 nível AA | Angular, TypeScript, Tailwind CSS, Angular CDK (acessibilidade) |

Cada projeto tem o próprio README com os detalhes de execução, testes e organização interna.

## Estrutura

```
monorepo-ibict/
├── catalogo-api/        # backend (NestJS); veja catalogo-api/README.md
├── catalogo-web/        # frontend (Angular); veja catalogo-web/README.md
├── docker/              # scripts de inicialização do PostgreSQL
├── docs/design/         # telas do protótipo, testes de responsividade e MER; veja docs/design/README.md
├── docker-compose.yml   # serviços: banco, migração, API e página
├── .env.example         # variáveis do Compose, com valores fictícios
├── .github/             # workflows de CI e de acessibilidade, template de issue (GMUD) e logo
├── package.json         # npm workspaces
└── README.md
```

O monorepo usa npm workspaces: toda pasta `catalogo-*` com `package.json` é um workspace.

## Design

Antes do código, a página foi desenhada num protótipo de média fidelidade, mobile-first, auditado contra a WCAG 2.2 nível AA: telas do celular e do desktop com todos os estados (vazio, erro, carregando e recurso inexistente), testes em cinco aparelhos de 320 a 440 px e nas larguras de desktop, texto em 200%, espaçamento de texto, a área administrativa planejada para o futuro e o modelo de dados.

<p align="center">
  <a href="docs/design/README.md"><img src="docs/design/mobile/01-lista-inicial-primeira-tela.png" height="380" alt="Protótipo da tela inicial no celular, com busca, filtros e o primeiro card de recurso"></a>
  &nbsp;
  <a href="docs/design/README.md"><img src="docs/design/desktop/d1-lista-inicial.png" height="380" alt="Protótipo da tela inicial no desktop, com a coluna de filtros e a grade de cards"></a>
</p>

Todas as telas, os testes e o resultado da auditoria estão em [`docs/design`](docs/design/README.md).

## Requisitos

| Ferramenta | Versão | Instalação | Repositório oficial |
| --- | --- | --- | --- |
| Git | qualquer recente | [git-scm.com/downloads](https://git-scm.com/downloads) | [git/git](https://github.com/git/git) |
| Node.js | 22.22.3 ou mais recente na linha 22, ou 24.15+ (exigência do Angular 22; o `.nvmrc` fixa a 22.23.5, a mesma da imagem Docker) | [nodejs.org/en/download](https://nodejs.org/en/download) | [nodejs/node](https://github.com/nodejs/node) |
| npm | 11 (fixada em `packageManager`) | `npm install -g npm@11.21.3` | [npm/cli](https://github.com/npm/cli) |
| Docker (Engine e CLI) | 28 ou superior | [docs.docker.com/get-started/get-docker](https://docs.docker.com/get-started/get-docker/) | [moby/moby](https://github.com/moby/moby) e [docker/cli](https://github.com/docker/cli) |
| Docker Compose | v2 (opcional, veja abaixo) | [docs.docker.com/compose/install](https://docs.docker.com/compose/install/) | [docker/compose](https://github.com/docker/compose) |

O PostgreSQL não precisa ser instalado: ele roda no Docker, a partir da imagem oficial [`postgres`](https://hub.docker.com/_/postgres) ([docker-library/postgres](https://github.com/docker-library/postgres)). O Docker Desktop já traz o Engine, a CLI e o Compose.

## Como executar

O projeto roda de duas formas, para objetivos diferentes. Escolha uma:

| | [Produção](#rodar-a-versão-de-produção) | [Desenvolvimento](#rodar-em-desenvolvimento) |
| --- | --- | --- |
| **Para quê** | Usar ou avaliar a aplicação | Alterar o código |
| **Onde rodam a API e a página** | Em containers Docker | Com Node na sua máquina |
| **Precisa de** | Só Docker | Docker (só para o banco), Node.js e npm |
| **Instalar dependências (`npm ci`)** | Não: as imagens já instalam e fazem o build | Sim, na primeira vez |
| **Banco usado** | `catalogo_producao` | `catalogo_desenvolvimento` |
| **Comando principal** | `docker compose up -d` | `npm run start:dev -w catalogo-api` e `npm start -w catalogo-web` |
| **Página** | http://localhost:8080 | http://localhost:4200 |
| **API e Swagger** | http://localhost:3000 (`/docs`) | http://localhost:3000 (`/docs`) |
| **Mudança no código** | Só aparece depois de `docker compose up -d --build` | Aparece na hora (recarga automática) |
| **Branch correspondente** | `main` | `develop` |

As duas usam a porta 3000 para a API, então rode uma de cada vez.

> [!IMPORTANT]
> Nas duas formas, troque as credenciais do banco no `.env` **antes** do primeiro `docker compose up`. Na primeira subida, o PostgreSQL cria os bancos e os usuários com as senhas que estão no `.env` naquele momento; trocar o `.env` depois não muda essas senhas, e a API deixa de conectar. Se isso acontecer, rode `docker compose down -v` (apaga os dados) e suba de novo.

## Rodar a versão de produção

Só precisa do Docker. Na raiz do monorepo:

```bash
cp .env.example .env    # troque as senhas antes de subir (sem @ : / ? # nas senhas, porque elas entram na URL do banco)
docker compose up -d    # sobe o banco, aplica migrations e seed no catalogo_producao e sobe a API e a página
docker compose ps -a    # db, api e web como healthy; migracao como Exited (0)
```

| Endereço | O que é |
| --- | --- |
| http://localhost:8080 | Página do catálogo (porta em `WEB_PORT`, padrão 8080) |
| http://localhost:3000/api/v1/recursos | API (porta em `API_PORT`, padrão 3000) |
| http://localhost:3000/docs | Documentação interativa (Swagger UI) |

A cada subida, o serviço `migracao` aplica as migrations pendentes e roda o seed (que atualiza sem duplicar); a API só sobe depois que ele termina sem erro. Para parar: `docker compose down`; para apagar também os dados: `docker compose down -v`. Depois de atualizar o código, use `docker compose up -d --build`.

### Um serviço de cada vez

Cada parte também sobe sozinha:

```bash
docker compose up -d db                              # só o banco
docker compose run --rm migracao npm run db:deploy   # só as migrations
docker compose run --rm migracao npm run db:seed     # só o seed
docker compose up -d --no-deps api                   # só a API, sem rodar migrations nem seed
docker compose up -d --no-deps web                   # só a página, com a API já no ar
```

O `--no-deps` sobe a API sem esperar o banco nem rodar o serviço `migracao`, então use-o quando o banco já estiver no ar com as migrations aplicadas (por exemplo, para reiniciar só a API depois de um `--build`). A API sobe mesmo com o banco fora do ar: `/api/v1/saude` responde, mas as rotas de recursos respondem 500 até o banco voltar.

### Sem o Compose (só a Docker CLI)

O banco, na raiz do monorepo e com o `.env` já criado:

```bash
docker volume create catalogo_pgdata
docker run -d --name catalogo-db --restart unless-stopped \
  --env-file .env -e POSTGRES_DB=postgres \
  -p 127.0.0.1:5432:5432 \
  -v catalogo_pgdata:/var/lib/postgresql \
  -v "$(pwd)/docker/postgres/init:/docker-entrypoint-initdb.d:ro" \
  postgres:18.7-alpine
docker exec catalogo-db pg_isready -U postgres -d postgres   # deve responder "accepting connections"
```

No PowerShell, troque `$(pwd)` por `${PWD}` e as barras invertidas do fim de linha por crases (`` ` ``). Para parar: `docker stop catalogo-db`; para apagar os dados: `docker rm -f catalogo-db` e `docker volume rm catalogo_pgdata`.

As migrations, o seed e a API, com o banco `catalogo-db` acima no ar (troque `<senha>` pelo `PROD_DB_PASSWORD` do `.env`):

```bash
docker network create catalogo
docker network connect catalogo catalogo-db
docker build -f catalogo-api/Dockerfile --target migracao -t catalogo-migracao .
docker build -f catalogo-api/Dockerfile --target producao -t catalogo-api .
docker run --rm --network catalogo \
  -e DATABASE_URL="postgresql://catalogo_prod:<senha>@catalogo-db:5432/catalogo_producao" \
  catalogo-migracao
docker run -d --name catalogo-api --restart unless-stopped --network catalogo \
  -e DATABASE_URL="postgresql://catalogo_prod:<senha>@catalogo-db:5432/catalogo_producao" \
  -p 127.0.0.1:3000:3000 catalogo-api
```

Para usar a imagem da API com outro PostgreSQL, passe a `DATABASE_URL` dele. Um PostgreSQL da própria máquina é acessível dentro do container por `host.docker.internal` (no Linux, acrescente `--add-host=host.docker.internal:host-gateway` ao `docker run`).

## Rodar em desenvolvimento

A API e a página rodam com Node na sua máquina, e o Docker sobe só o banco. Cada mudança no código aparece na hora, sem rebuild de imagem. Os dados ficam no banco `catalogo_desenvolvimento`. Requisitos: Node.js e npm nas versões da seção [Requisitos](#requisitos). Todos os comandos rodam na raiz do monorepo.

**1. Configure as credenciais**, antes de subir o banco pela primeira vez:

```bash
cp .env.example .env                               # troque as senhas
cp catalogo-api/.env.example catalogo-api/.env     # use em DATABASE_URL a mesma senha de DEV_DB_PASSWORD do .env
```

**2. Suba só o banco** (se a versão de produção estiver no ar, pare a API e a página antes, porque elas ocupam a porta 3000):

```bash
docker compose stop api web   # só se a versão de produção estiver rodando
docker compose up -d db
```

**3. Instale as dependências e prepare o banco de desenvolvimento** (só na primeira vez, ou quando mudarem as dependências, as migrations ou o seed):

```bash
npm ci                              # instala as dependências na máquina, em todos os projetos
npm run db:deploy -w catalogo-api   # cria as tabelas no catalogo_desenvolvimento
npm run db:seed -w catalogo-api     # carrega o catálogo de exemplo
```

**4. Suba a API e a página**, cada uma em um terminal:

```bash
npm run start:dev -w catalogo-api   # terminal 1: API em http://localhost:3000 (Swagger em /docs)
npm start -w catalogo-web           # terminal 2: página em http://localhost:4200
```

A página em `:4200` encaminha as chamadas a `/api` para a API em `:3000`. Para parar, use Ctrl+C em cada terminal e `docker compose stop db`.

**Verificações**, também na raiz:

```bash
npm run build        # build de todos os projetos
npm run lint         # lint de todos os projetos
npm test             # testes unitários de todos os projetos
```

Os testes e2e da API e os de acessibilidade da página têm scripts próprios, descritos no README de cada projeto.

Use `npm ci`, e não `npm install`: ele instala exatamente o que está no `package-lock.json`. Scripts de instalação de terceiros só rodam se estiverem liberados em `allowScripts` no `package.json`; o script de telemetria do `@scarf/scarf` (dependência do Swagger UI) está bloqueado.

## Banco de dados

Um único PostgreSQL 18, no Docker, guarda dois bancos, um para cada forma de rodar:

| Banco | Usado por | Ambiente | Usuário (`.env`) |
| --- | --- | --- | --- |
| `catalogo_producao` | Versão de produção (`docker compose up -d`): página, API e Swagger do Compose; o serviço `migracao` aplica nele as migrations e o seed a cada subida | produção (`main`) | `PROD_DB_USER` |
| `catalogo_desenvolvimento` | Desenvolvimento: a API com Node (configurada pelo `catalogo-api/.env`) e os testes e2e, que se recusam a rodar em outro banco. Pode ser apagado e recriado à vontade | desenvolvimento (`develop`) | `DEV_DB_USER` |

- Cada usuário só conecta no próprio banco; o superusuário (`POSTGRES_USER`) serve apenas para a criação inicial.
- A porta fica restrita a `127.0.0.1` (`DB_PORT`, padrão 5432).
- Os bancos e os usuários são criados só quando o volume está vazio, com as senhas do `.env` daquele momento. Para recriar do zero: `docker compose down -v` (apaga os dados), ou os comandos de remoção da seção [Sem o Compose](#sem-o-compose-só-a-docker-cli), se usou a Docker CLI.

## Como o projeto é organizado

- **Metodologia:** RAD, com iterações curtas que entregam algo executável e são incrementadas aos poucos.
- **Ambientes:** `develop` é o ambiente de desenvolvimento e `main` o de produção. O trabalho sai de `develop` em branches `tipo/escopo`, volta por pull request e só chega a `main` por uma GMUD (gestão de mudança), registrada como issue.
- **Gestão:** o trabalho é acompanhado num GitHub Project, em épico, issues por área, agrupadores e tarefas.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) em português, com o motivo, o efeito e como verificar.

## Licença

O código está sob a licença [MIT](LICENSE). Os recursos educacionais listados no catálogo pertencem aos seus autores e seguem a licença indicada em cada um.

## Histórico de mudanças

| Alteração | Descrição | Data |
| --- | --- | --- |
| Design | Telas do protótipo (celular, desktop e área administrativa futura), testes de responsividade, auditoria WCAG 2.2 AA do protótipo e MER publicados em `docs/design` | 05/12/2026 |
| Como executar | Produção e desenvolvimento em seções separadas, com tabela comparativa, na raiz, na API e na página; uso de cada banco, alerta para trocar as credenciais antes da primeira subida, logo e selos da stack nos READMEs dos projetos | 05/12/2026 |
| Licença | Código aberto sob a licença MIT, com a ressalva de que os recursos catalogados seguem a licença de cada autor | 03/12/2026 |
| Auditoria de acessibilidade | Auditoria WCAG 2.2 AA da página no navegador (Lighthouse, axe, teclado, reflow e espaçamento de texto); o chip de formato passa a se distinguir do de tema pela forma, não só pela cor | 03/12/2026 |
| Ajustes da página e do catálogo | Link de voltar maior, com seta de 24 px; link do vídeo "A viagem de Kemi" corrigido e seis vídeos novos no catálogo, que passa a ter 26 recursos | 03/12/2026 |
| Integração contínua | Lint, build e testes da API (com PostgreSQL) e da página a cada push e pull request para `develop` e `main`, além dos testes de acessibilidade | 03/12/2026 |
| Página do catálogo | Base da `catalogo-web` em Angular 22 com Tailwind CSS e Angular CDK: tokens do protótipo, casca acessível (pular para o conteúdo, cabeçalho, rodapé, áreas seguras), título por rota e client único da API pela mesma origem (proxy). Lista com busca, filtros e paginação pelo endereço, detalhe do recurso, página não encontrada e estados de carregando, vazio e erro, com foco e anúncios para leitor de tela | 03/12/2026 |
| Banco de dados | Schema Prisma do catálogo conforme o MER (recursos, temas ligados aos ODS, formatos e licenças), com busca textual em português sem acento, regras de integridade no próprio banco e seed idempotente com 20 recursos reais | 02/12/2026 |
| Execução com Docker | PostgreSQL 18 pelo Docker Compose ou só pela Docker CLI, com os bancos de desenvolvimento e de produção isolados por usuário e a porta restrita à máquina local. Imagem da API em três etapas e imagem da página servida por nginx sem privilégio: `docker compose up -d` sobe o banco, aplica migrations e seed e sobe a API com o Swagger e a página | 03/12/2026 |
| API do catálogo | Base da `catalogo-api` em NestJS: prefixo `/api/v1`, validação global, erros no formato Problem Details (RFC 9457), documentação Swagger em `/docs` e testes unitários e e2e. Listagem `GET /api/v1/recursos` com filtros por tema e formato, paginação e títulos em ordem alfabética do português; detalhe `GET /api/v1/recursos/{slug}` com 404 padrão; busca por palavra-chave (`q`) em português, sem acento e por relevância; temas e formatos (`GET /api/v1/temas` e `/formatos`) para os filtros da página | 03/12/2026 |
| Infraestrutura do monorepo | Monorepo com npm workspaces e README geral; ambientes de desenvolvimento (`develop`) e produção (`main`), com template de issue GMUD para registrar cada subida | 02/12/2026 |
