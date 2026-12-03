# catalogo-api

API REST do Catálogo de Recursos: recursos educacionais sobre sustentabilidade, com listagem filtrada e paginada, detalhe e busca por palavra-chave.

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

Antes, suba o banco pelo Docker (veja o README da raiz) e crie o `.env` da API:

```bash
cp catalogo-api/.env.example catalogo-api/.env   # use a senha de DEV_DB_PASSWORD do .env da raiz
```

Na raiz do monorepo:

```bash
npm ci                              # instala as dependências e gera o cliente do Prisma
npm run db:deploy -w catalogo-api   # aplica as migrations no banco da DATABASE_URL
npm run db:seed -w catalogo-api     # carrega o catálogo de exemplo (pode rodar de novo sem duplicar)
npm run start:dev -w catalogo-api   # sobe a API com recarga automática
```

| Endereço | O que é |
| --- | --- |
| http://localhost:3000/api/v1 | API (prefixo de versão `v1`) |
| http://localhost:3000/docs | Documentação interativa (Swagger UI) |
| http://localhost:3000/docs/json | Documento OpenAPI em JSON |

A porta pode ser trocada pela variável `PORT`.

## Testes e verificações

```bash
npm test -w catalogo-api            # testes unitários
npm run test:e2e -w catalogo-api    # testes e2e (sobem a aplicação; só rodam em catalogo_desenvolvimento)
npm run lint -w catalogo-api
npm run build -w catalogo-api
```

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

- 20 recursos reais e em português (o público é juvenil e nacional), de PhET, Wikipédia, USGS, SEEG, MapBiomas, Idec, Embrapa, UNESCO, ONU Brasil e MEC, com link e licença conferidos na página de cada um.
- 8 temas ligados aos ODS, 7 formatos (artigo, dados, infográfico, jogo, livro, simulação e vídeo) e 9 licenças.
- Todo tema, formato e licença tem pelo menos um recurso, para que nenhum filtro fique vazio.

## Rotas

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/v1/saude` | Verifica se a API está no ar |
| GET | `/api/v1/recursos` | Lista e busca os recursos, com filtros por tema e formato e paginação |
| GET | `/api/v1/recursos/{slug}` | Mostra o detalhe de um recurso |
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
      "id": 13,
      "slug": "simulacao-efeito-estufa",
      "titulo": "Efeito Estufa",
      "descricao": "Simulação interativa do PhET (Universidade do Colorado) em que se muda a quantidade de gases de efeito estufa e se observa a temperatura do planeta, a luz do Sol e a radiação infravermelha.",
      "formato": { "slug": "simulacao", "nome": "Simulação interativa" },
      "temas": [
        { "slug": "clima", "nome": "Clima" },
        { "slug": "energia", "nome": "Energia" }
      ],
      "idadeMinima": 11,
      "idadeMaxima": 17,
      "link": "https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect",
      "idioma": "pt-BR",
      "licenca": {
        "codigo": "CC-BY-NC-4.0",
        "nome": "Creative Commons Atribuição-NãoComercial 4.0 Internacional",
        "url": "https://creativecommons.org/licenses/by-nc/4.0/deed.pt-br"
      }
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

## Erros

Toda resposta de erro segue o formato **Problem Details** ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)), com o tipo de mídia `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Requisição inválida",
  "status": 400,
  "detail": "Um ou mais parâmetros são inválidos.",
  "instance": "/api/v1/recursos?page=0",
  "erros": [{ "campo": "page", "mensagens": ["page deve ser no mínimo 1"] }]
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
├── banco/                   # PrismaService e módulo global de acesso ao banco
├── generated/prisma/        # cliente gerado pelo Prisma (fora do Git)
├── comum/
│   ├── problemas/           # formato Problem Details e filtro global de exceções
│   └── validacao/           # pipe global de validação e erros por campo
└── saude/                   # rota de saúde
prisma/                      # schema, migrations e seed (dados em seed/dados.ts)
test/                        # testes e2e
```

Os testes unitários ficam ao lado do código, em arquivos `*.spec.ts`.
