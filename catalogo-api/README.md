# catalogo-api

API REST do Catálogo de Recursos: recursos educacionais sobre sustentabilidade, com listagem filtrada e paginada, detalhe e busca por palavra-chave.

## Stack

| Camada | Escolha |
| --- | --- |
| Runtime | Node.js 22 |
| Framework | NestJS 12 (ESM) |
| Linguagem | TypeScript |
| Validação | `class-validator` e `class-transformer`, por um `ValidationPipe` global |
| Documentação | OpenAPI com `@nestjs/swagger` |
| Testes | Vitest (unitários e e2e) e Supertest |
| Lint | oxlint |

## Como executar

Na raiz do monorepo:

```bash
npm ci                              # instala as dependências de todos os workspaces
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
npm run test:e2e -w catalogo-api    # testes e2e (sobem a aplicação)
npm run lint -w catalogo-api
npm run build -w catalogo-api
```

## Rotas

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/v1/saude` | Verifica se a API está no ar |

As rotas do catálogo (listagem, detalhe e busca) entram nas próximas entregas.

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
├── comum/
│   ├── problemas/           # formato Problem Details e filtro global de exceções
│   └── validacao/           # pipe global de validação e erros por campo
└── saude/                   # rota de saúde
test/                        # testes e2e
```

Os testes unitários ficam ao lado do código, em arquivos `*.spec.ts`.
