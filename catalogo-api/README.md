<p align="center">
  <img src="../.github/assets/logo.svg" width="96" height="96" alt="Logo do Catálogo de Recursos: um livro aberto com uma folha">
</p>

<h1 align="center">catalogo-api</h1>

<p align="center">
  API REST do Catálogo de Recursos: recursos educacionais sobre sustentabilidade, com listagem filtrada e paginada, detalhe e busca por palavra-chave.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22-1D6B40" alt="Node.js 22">
  <img src="https://img.shields.io/badge/NestJS-12-1D6B40" alt="NestJS 12">
  <img src="https://img.shields.io/badge/TypeScript-6-1D6B40" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Prisma-7-1D6B40" alt="Prisma 7">
  <img src="https://img.shields.io/badge/PostgreSQL-18-1D6B40" alt="PostgreSQL 18">
  <img src="https://img.shields.io/badge/Vitest-testes-1D6B40" alt="Vitest">
  <img src="https://img.shields.io/badge/OpenAPI-Swagger_UI-1D6B40" alt="OpenAPI com Swagger UI">
</p>

## Stack

| Camada | Escolha |
| --- | --- |
| Runtime | Node.js 22 |
| Framework | NestJS 12 (ESM) |
| Linguagem | TypeScript |
| Banco de dados | PostgreSQL 18 com Prisma 7 (driver adapter `@prisma/adapter-pg`) |
| Validação | `class-validator` e `class-transformer`, por um `ValidationPipe` global |
| Documentação | OpenAPI com `@nestjs/swagger` |
| Testes | Vitest (unitários e e2e) e Supertest |
| Lint | oxlint |

## Como executar

A API roda de duas formas, para objetivos diferentes. Escolha uma:

| | [Produção](#rodar-a-versão-de-produção) | [Desenvolvimento](#rodar-em-desenvolvimento) |
| --- | --- | --- |
| **Para quê** | Usar a API ou testar no Swagger | Alterar o código da API |
| **Onde roda** | Em container Docker (imagem do `Dockerfile`) | Com Node na sua máquina |
| **Precisa de** | Só Docker | Docker (só para o banco), Node.js e npm |
| **Instalar dependências (`npm ci`)** | Não: a imagem já instala e faz o build | Sim, na primeira vez |
| **Banco usado** | `catalogo_producao` | `catalogo_desenvolvimento` |
| **Migrations e seed** | Automáticos a cada subida (serviço `migracao`) | Manuais, com `db:deploy` e `db:seed` |
| **Comando principal** | `docker compose up -d api` | `npm run start:dev -w catalogo-api` |
| **Endereço** | http://localhost:3000 | http://localhost:3000 |
| **Mudança no código** | Só aparece depois de `docker compose up -d --build api` | Aparece na hora (recarga automática) |

As duas usam a porta 3000, então rode uma de cada vez. Antes da primeira subida, crie o `.env` da raiz e troque as senhas: os bancos e os usuários são criados uma única vez, com as senhas daquele momento (veja [Como executar](../README.md#como-executar) no README da raiz).

## Rodar a versão de produção

Na raiz do monorepo:

```bash
cp .env.example .env         # troque as senhas antes de subir
docker compose up -d api     # sobe o banco, aplica migrations e seed no catalogo_producao e sobe a API
docker compose ps -a         # db e api como healthy; migracao como Exited (0)
```

Para subir também a página, use `docker compose up -d`. Para parar, use `docker compose down`: ele para e remove os containers que o Compose subiu (banco, API e, se estiver no ar, a página), mas os dados continuam no volume; só `docker compose down -v` apaga os dados. Para subir a imagem sem o Compose, só com a Docker CLI, veja [Sem o Compose](../README.md#sem-o-compose-só-a-docker-cli) no README da raiz.

## Rodar em desenvolvimento

Em desenvolvimento, a API lê e grava no banco `catalogo_desenvolvimento`, definido na `DATABASE_URL` do `catalogo-api/.env`; o `catalogo_producao` fica só para a versão de produção. Requisitos: Node.js e npm nas versões do README da raiz. Todos os comandos rodam na raiz do monorepo.

**1. Configure as credenciais**, antes de subir o banco pela primeira vez:

```bash
cp .env.example .env                               # troque as senhas
cp catalogo-api/.env.example catalogo-api/.env     # use em DATABASE_URL a mesma senha de DEV_DB_PASSWORD do .env
```

**2. Suba só o banco** (se a versão de produção estiver no ar, pare a API antes, porque ela ocupa a porta 3000):

```bash
docker compose stop api web   # só se a versão de produção estiver rodando
docker compose up -d db
```

**3. Instale as dependências e prepare o banco de desenvolvimento** (só na primeira vez, ou quando mudarem as dependências, as migrations ou o seed):

```bash
npm ci                              # instala as dependências e gera o cliente do Prisma
npm run db:deploy -w catalogo-api   # aplica as migrations no catalogo_desenvolvimento
npm run db:seed -w catalogo-api     # carrega o catálogo de exemplo (pode rodar de novo sem duplicar)
```

**4. Suba a API**, com recarga automática:

```bash
npm run start:dev -w catalogo-api
```

Para subir também a página com Node, siga [Rodar em desenvolvimento](../README.md#rodar-em-desenvolvimento) no README da raiz. A porta pode ser trocada pela variável `PORT` do `catalogo-api/.env`.

## Endereços

Os mesmos nas duas formas:

| Endereço | O que é |
| --- | --- |
| http://localhost:3000/api/v1 | API (prefixo de versão `v1`) |
| http://localhost:3000/docs | Documentação interativa (Swagger UI) |
| http://localhost:3000/docs/json | Documento OpenAPI em JSON |

## Testes e verificações

```bash
npm test -w catalogo-api            # testes unitários
npm run test:e2e -w catalogo-api    # testes e2e (sobem a aplicação; só rodam em catalogo_desenvolvimento)
npm run test:cov -w catalogo-api    # unitários e e2e juntos, com cobertura (relatório em coverage/)
npm run lint -w catalogo-api
npm run build -w catalogo-api
```

| Suíte | Onde | O que cobre |
| --- | --- | --- |
| Unitários | `src/**/*.spec.ts`, `prisma/seed/dados.spec.ts` | Serviço de recursos com o Prisma simulado (filtros, paginação, busca, recurso inexistente, ordem por relevância), validação da consulta (limites, slug, parâmetro repetido ou desconhecido), formato Problem Details e dados do seed |
| e2e da API | `test/app.e2e-spec.ts`, `test/recursos.e2e-spec.ts`, `test/vocabularios.e2e-spec.ts` | As rotas de verdade, com Supertest: saúde, listagem com filtros e paginação, busca ("agua" encontra "Água"), detalhe, temas e formatos, 400, 404, cabeçalhos de segurança e o documento do Swagger |
| e2e do banco | `test/banco.e2e-spec.ts`, `test/seed.e2e-spec.ts` | Busca textual, pesos, checagens, ordem dos títulos em português e idempotência do seed |

Os testes e2e usam o `catalogo_desenvolvimento` com o seed aplicado e não deixam rastro: os do banco rodam em transação desfeita, os da API só leem. Antes de rodar, o setup confere o nome do banco e para se não for o de desenvolvimento.

A cobertura mede o código da API e do seed (sem o cliente gerado pelo Prisma) e falha abaixo de 95% de linhas, instruções e funções ou de 85% de ramos. Em 03/12/2026: 99,5% das linhas, 100% das funções e 88,6% dos ramos; os ramos que faltam são, na maior parte, metadados que o TypeScript gera para os decorators.

## Banco de dados

O schema fica em `prisma/schema.prisma` e as migrations em `prisma/migrations`, seguindo o MER do projeto. A conexão vem da variável `DATABASE_URL`.

| Tabela | O que guarda |
| --- | --- |
| `recurso` | Recurso educacional: título, descrição, formato, licença, faixa etária (idade mínima e máxima), link, idioma (`pt-BR` ou `pt`) e datas |
| `tema` e `recurso_tema` | Temas do catálogo; um recurso pode ter vários temas |
| `ods` e `tema_ods` | Os 17 Objetivos de Desenvolvimento Sustentável e a ligação de cada tema aos ODS |
| `formato` | Vocabulário controlado de formatos (vídeo, jogo, texto...) |
| `licenca` | Licenças, com código estável (ex.: `CC-BY-4.0`) e link |

- **Busca textual:** a coluna `recurso.busca` é gerada pelo próprio banco a partir do título (peso maior) e da descrição, em português e sem acentos (configuração `portugues_sem_acento`, com a extensão `unaccent`). Um índice GIN atende a busca.
- **Regras no banco:** idade mínima não negativa, idade máxima maior ou igual à mínima, link só com `http://` ou `https://`, idioma em código BCP 47, e formato, licença ou tema em uso não podem ser apagados.
- **Ordenação:** a coluna `titulo` usa a collation ICU `pt-BR-x-icu`, para que acentos e maiúsculas não mandem um título para o fim da lista; o índice `(titulo, id)` atende a listagem.

| Comando | Uso |
| --- | --- |
| `npm run db:migrate -w catalogo-api` | Desenvolvimento: cria e aplica uma migration a partir do schema |
| `npm run db:deploy -w catalogo-api` | Aplica as migrations pendentes, sem criar novas (o que a produção usa) |
| `npm run db:seed -w catalogo-api` | Carrega ou atualiza o catálogo de exemplo |

### Catálogo de exemplo (seed)

Os dados ficam em `prisma/seed/dados.ts` e são gravados por `upsert` em chaves estáveis (slug, código, número do ODS): rodar o seed de novo atualiza os registros sem duplicar.

- 26 recursos reais e em português (o público é juvenil e nacional), de PhET, Wikipédia, USGS, SEEG, MapBiomas, Idec, Embrapa, UNESCO, ONU Brasil, MEC, UFSM, ANA, USP e UNICEF Brasil, com link e licença conferidos na página de cada um; 7 deles em vídeo.
- 8 temas ligados aos ODS, 7 formatos (artigo, dados, infográfico, jogo, livro, simulação e vídeo) e 9 licenças.
- Todo tema, formato e licença tem pelo menos um recurso, para que nenhum filtro fique vazio.

## Rotas

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/v1/saude` | Verifica se a API está no ar |
| GET | `/api/v1/recursos` | Lista e busca os recursos, com filtros por tema e formato e paginação |
| GET | `/api/v1/recursos/{slug}` | Mostra o detalhe de um recurso |
| GET | `/api/v1/temas` | Lista os temas, opções do filtro `tema` |
| GET | `/api/v1/formatos` | Lista os formatos, opções do filtro `formato` |

A documentação interativa, com exemplos, fica em `/docs`.

### Listagem de recursos

| Parâmetro | Padrão | Regra |
| --- | --- | --- |
| `q` | (nenhum) | Palavras-chave, até 100 caracteres; vazio é o mesmo que não buscar |
| `tema` | (nenhum) | Slug de um tema existente (ex.: `agua`, `clima`); vazio é o mesmo que não filtrar |
| `formato` | (nenhum) | Slug de um formato existente (ex.: `video`, `dados`); vazio é o mesmo que não filtrar |
| `page` | `1` | Inteiro de 1 a 10000, só dígitos |
| `limit` | `12` | Inteiro de 1 a 50, só dígitos |

Os recursos vêm ordenados por título, na ordem alfabética do português (acentos e maiúsculas não mudam a posição). Uma página além da última responde 200 com `data` vazio. Parâmetro fora da regra, repetido ou desconhecido, e tema ou formato que não existem respondem 400.

```bash
curl "http://localhost:3000/api/v1/recursos?tema=clima&formato=simulacao&limit=2"
```

```json
{
  "data": [
    {
      "id": 1,
      "slug": "simulacao-efeito-estufa",
      "titulo": "Efeito Estufa",
      "descricao": "Simulação interativa do PhET (Universidade do Colorado) em que se muda a quantidade de gases de efeito estufa e se observa a temperatura do planeta, a luz do Sol e a radiação infravermelha.",
      "idadeMinima": 11,
      "idadeMaxima": 17,
      "link": "https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect",
      "idioma": "pt-BR",
      "formato": { "slug": "simulacao", "nome": "Simulação interativa" },
      "licenca": {
        "codigo": "CC-BY-NC-4.0",
        "nome": "Creative Commons Atribuição-NãoComercial 4.0 Internacional",
        "url": "https://creativecommons.org/licenses/by-nc/4.0/deed.pt-br"
      },
      "temas": [
        { "slug": "clima", "nome": "Clima" },
        { "slug": "energia", "nome": "Energia" }
      ]
    }
  ],
  "meta": { "page": 1, "limit": 2, "total": 1, "totalPages": 1 }
}
```

### Busca por palavra-chave

O parâmetro `q` busca no título e na descrição, em português e sem diferença de acento: `agua` encontra "Água", e `reciclagem` encontra também "reciclar". Aceita frase entre aspas, `or` e `-` para excluir uma palavra. Com `q`, os resultados vêm por relevância (termo no título pesa mais que termo só na descrição) e, no empate, por título. A busca combina com `tema`, `formato` e a paginação.

```bash
curl "http://localhost:3000/api/v1/recursos?q=agua"
curl "http://localhost:3000/api/v1/recursos?q=sustentavel&formato=livro&limit=5"
```

### Detalhe de um recurso

`GET /api/v1/recursos/{slug}` devolve o recurso no mesmo formato de um item da listagem. O slug é o mesmo da listagem (ex.: `simulacao-efeito-estufa`). Slug que não existe responde 404; slug fora do formato (maiúscula, acento, sublinhado ou mais de 160 caracteres) responde 400.

```bash
curl "http://localhost:3000/api/v1/recursos/simulacao-efeito-estufa"
```

### Temas e formatos

`GET /api/v1/temas` e `GET /api/v1/formatos` devolvem as opções dos filtros da listagem, com o mesmo `slug` aceito em `tema` e `formato`, em ordem alfabética do português:

```json
{ "data": [{ "slug": "agua", "nome": "Água" }, { "slug": "clima", "nome": "Clima" }] }
```

## Erros

Toda resposta de erro segue o formato **Problem Details** ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)), com o tipo de mídia `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Requisição inválida",
  "status": 400,
  "detail": "Um ou mais parâmetros são inválidos.",
  "instance": "/api/v1/recursos?page=0",
  "erros": [{ "campo": "page", "mensagens": ["page deve ser no mínimo 1."] }]
}
```

- `erros` aparece só em erros de validação, com as mensagens de cada campo.
- Erros inesperados (500) não expõem detalhes internos: a causa fica só no log do servidor.

## Organização

```
src/
├── main.ts                  # sobe a aplicação
├── configurar-app.ts        # prefixo, validação, filtro de erros e Swagger (usado também pelos testes e2e)
├── app.module.ts            # módulo raiz
├── database/                # PrismaService e módulo global de acesso ao banco
├── generated/prisma/        # cliente gerado pelo Prisma (fora do Git)
├── common/
│   ├── pagination/          # cálculo do deslocamento e do meta da paginação
│   ├── problems/            # formato Problem Details, filtro global de exceções e exemplos de erro no Swagger
│   └── validation/          # pipe global de validação, erros por campo e regra de slug
├── resources/               # rotas de recursos: listagem, busca e detalhe (controller, serviço e DTOs)
├── vocabularies/            # rotas de temas e formatos (opções dos filtros)
└── health/                  # rota de saúde
prisma/                      # schema, migrations e seed (dados em seed/dados.ts)
Dockerfile                   # imagem: construcao, migracao e producao
test/                        # testes e2e
```

Os testes unitários ficam ao lado do código, em arquivos `*.spec.ts`.
