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
  <img src="https://img.shields.io/badge/WCAG_2.2-AA-1D6B40" alt="WCAG 2.2 nível AA">
</p>

## Sobre

Catálogo de recursos educacionais sobre sustentabilidade, voltado ao público juvenil, a famílias e a educadores. Este monorepo (`monorepo-ibict`) reúne a API que serve o catálogo e a página web acessível que a consome.

Projeto desenvolvido como atividade prática para a bolsa PCI-DD (Desenvolvimento web/API) do Instituto Brasileiro de Informação em Ciência e Tecnologia (Ibict).

## Projetos

| Projeto | O que é | Stack |
| --- | --- | --- |
| `catalogo-api` | API REST do catálogo: listagem com filtros e paginação, detalhe e busca por palavra-chave | Node.js 22, TypeScript, NestJS, Prisma, PostgreSQL, Jest |
| `catalogo-web` | Página web que consome a API, seguindo a WCAG 2.2 nível AA | Angular, TypeScript, Tailwind CSS, Angular CDK (acessibilidade) |

Cada projeto tem o próprio README com os detalhes de execução, testes e organização interna.

## Estrutura

```
monorepo-ibict/
├── catalogo-api/        # backend (NestJS); veja catalogo-api/README.md
├── catalogo-web/        # frontend (em construção)
├── docker/              # scripts de inicialização do PostgreSQL
├── docker-compose.yml   # serviços (hoje: banco de dados)
├── .env.example         # variáveis do Compose, com valores fictícios
├── .github/             # templates de issue (GMUD) e logo (assets/)
├── package.json         # npm workspaces
└── README.md
```

O monorepo usa npm workspaces: toda pasta `catalogo-*` com `package.json` é um workspace.

## Como executar

Requisitos: Node.js 22 (veja `.nvmrc`) e npm 11 (versão fixada em `packageManager` no `package.json`). Para atualizar o npm: `npm install -g npm@11.21.3`.

```bash
npm ci               # instala exatamente as versões do package-lock.json, em todos os workspaces
npm run build        # build de todos os projetos
npm run lint         # lint de todos os projetos
npm test             # testes de todos os projetos
```

Use `npm ci` para rodar o projeto: ele instala exatamente o que está no `package-lock.json`. Scripts de instalação de terceiros só rodam se estiverem liberados em `allowScripts` no `package.json`; o script de telemetria do `@scarf/scarf` (dependência do Swagger UI) está bloqueado.

### Banco de dados (Docker)

Requisito: Docker com Docker Compose.

```bash
cp .env.example .env          # depois troque as senhas do .env
docker compose up -d db       # sobe o PostgreSQL 18 e cria os bancos na primeira execução
docker compose ps             # o serviço db deve aparecer como healthy
```

| Banco | Ambiente | Usuário (`.env`) |
| --- | --- | --- |
| `catalogo_desenvolvimento` | desenvolvimento (`develop`) | `DEV_DB_USER` |
| `catalogo_producao` | produção (`main`) | `PROD_DB_USER` |

- Cada usuário só conecta no próprio banco; o superusuário (`POSTGRES_USER`) serve apenas para a criação inicial.
- A porta fica restrita a `127.0.0.1` (`DB_PORT`, padrão 5432).
- Os bancos são criados só quando o volume está vazio. Para recriar do zero: `docker compose down -v` (apaga os dados).

A execução completa (banco, API e página com um comando) será documentada aqui quando a API e a página tiverem imagem Docker.

## Como o projeto é organizado

- **Metodologia:** RAD, com iterações curtas que entregam algo executável e são incrementadas aos poucos.
- **Ambientes:** `develop` é o ambiente de desenvolvimento e `main` o de produção. O trabalho sai de `develop` em branches `tipo/escopo`, volta por pull request e só chega a `main` por uma GMUD (gestão de mudança), registrada como issue.
- **Gestão:** o trabalho é acompanhado num GitHub Project, em épico, issues por área, agrupadores e tarefas.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) em português, com o motivo, o efeito e como verificar.

## Histórico de mudanças

| Alteração | Descrição | Data |
| --- | --- | --- |
| Banco de dados | Schema Prisma do catálogo conforme o MER (recursos, temas ligados aos ODS, formatos e licenças), com busca textual em português sem acento e regras de integridade no próprio banco | 02/12/2026 |
| Execução com Docker | PostgreSQL 18 no Docker Compose, com os bancos de desenvolvimento e de produção isolados por usuário e a porta restrita à máquina local | 02/12/2026 |
| API do catálogo | Base da `catalogo-api` em NestJS: prefixo `/api/v1`, validação global, erros no formato Problem Details (RFC 9457), documentação Swagger em `/docs` e testes unitários e e2e | 02/12/2026 |
| Infraestrutura do monorepo | Monorepo com npm workspaces e README geral; ambientes de desenvolvimento (`develop`) e produção (`main`), com template de issue GMUD para registrar cada subida | 02/12/2026 |
