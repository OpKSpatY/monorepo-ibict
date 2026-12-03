# catalogo-web

Página web acessível do catálogo de recursos educacionais sobre sustentabilidade. Consome a `catalogo-api` e segue a WCAG 2.2 nível AA.

## Stack

- Angular 22 (componentes standalone, sem `zone.js`), TypeScript 6
- Tailwind CSS 4, com as cores, a fonte, os raios e o anel de foco do protótipo como tokens em `src/styles.css` (`@theme`)
- Angular CDK, só o módulo `a11y`, sem os componentes do Angular Material
- Fonte Nunito Sans servida pelo próprio projeto (`@fontsource-variable/nunito-sans`), sem CDN
- Testes com Vitest e jsdom (`ng test`); lint com angular-eslint, incluindo as regras de acessibilidade de template

## Como rodar

Requisitos: Node.js 22.22.3 ou mais recente na linha 22 (ou 24.15+), exigido pelo Angular 22, e npm 11.

1. Suba a API (na raiz do monorepo): `docker compose up -d`. Ela responde em `http://localhost:3000`.
2. Instale as dependências na raiz do monorepo: `npm ci`.
3. Dentro de `catalogo-web`: `npm start` e abra `http://localhost:4200`.

## Scripts

| Script | O que faz |
| --- | --- |
| `npm start` | Servidor de desenvolvimento em `http://localhost:4200`, com o proxy para a API |
| `npm run build` | Build de produção em `dist/catalogo-web` |
| `npm test` | Testes unitários, uma execução (sem modo watch) |
| `npm run lint` | angular-eslint nos arquivos `.ts` e `.html` |

Na raiz do monorepo, `npm run build`, `npm run lint` e `npm test` rodam a API e a página.

## Proxy e URL da API

A página chama a API pela mesma origem, em `/api/v1` (`src/environments/environment.ts`), sem host fixo no código e sem CORS. Em desenvolvimento, o `proxy.conf.json` encaminha `/api` para `http://localhost:3000`. Em produção, o servidor estático que entrega a página faz o mesmo encaminhamento.

## Organização

```
src/
├── index.html               idioma pt-BR, viewport com viewport-fit=cover
├── styles.css               Tailwind, tokens do tema, foco visível, áreas seguras, movimento reduzido
├── environments/            URL base da API
└── app/
    ├── app.ts, app.html     casca: link "Pular para o conteúdo", cabeçalho, main e rodapé
    ├── app.routes.ts        rotas, cada uma com o próprio título
    ├── core/api/            client único da API (CatalogoApi), tipos do contrato e Problem Details
    ├── core/navigation/     RetornoALista: URL da lista com filtros e foco de volta ao card
    ├── core/titles/         título da página no formato "... | Catálogo de Recursos"
    ├── shared/formatting/   textos derivados dos dados (faixa etária)
    ├── pages/home/          página inicial
    ├── pages/resource-detail/  detalhe de um recurso
    └── pages/not-found/     página não encontrada (rota coringa e recurso inexistente)
```

Pastas em inglês; arquivos, classes, funções e textos em português.

## Erros da API

`CatalogoApi` converte toda falha num `FalhaDaApi`:

- `problema`: a API respondeu em Problem Details (RFC 9457), com `title`, `status`, `detail` e, em erro de validação, `erros` por campo;
- `rede`: a API não respondeu (sem conexão ou servidor fora do ar);
- `inesperada`: resposta de erro em outro formato, com o status HTTP.

## Rotas

| Rota | Página | Título |
| --- | --- | --- |
| `/` | Lista de recursos | "Encontre recursos \| Catálogo de Recursos" |
| `/recursos/:slug` | Detalhe do recurso | o título do recurso, definido depois de carregar; "Recurso não encontrado" ou "Erro ao carregar o recurso" nas falhas |
| qualquer outra | Página não encontrada | "Página não encontrada \| Catálogo de Recursos" |

Todas as páginas são carregadas sob demanda (`loadComponent`).

## Detalhe do recurso

- Ao abrir, o foco vai para o `h1` com o título do recurso; as informações ficam numa `dl` dentro de um `aside`.
- Enquanto carrega, mostra "Carregando recurso..." num contêiner com `aria-busy`.
- Se a API responde 404 (ou 400, slug fora do formato), mostra a mesma tela da página não encontrada, com o texto de recurso e o `h1` focado.
- Sem conexão ou com resposta inesperada, mostra a mensagem com `role="alert"` e o botão "Tentar de novo", que refaz a chamada.
- O link "Acessar recurso" abre em outra aba (`target="_blank" rel="noopener noreferrer"`) e é descrito pelo aviso visível "Abre o site do recurso em outra aba." (`aria-describedby`); o ícone é `aria-hidden`.

## Voltar à lista com o foco no card

`RetornoALista` (`core/navigation/retorno-a-lista.ts`) guarda a URL da lista, com os filtros, e o slug do último recurso aberto. O detalhe registra o slug ao carregar e o link "Voltar para a lista" usa `retorno.destino()`. A lista deve:

1. A cada mudança de filtros, busca ou página, chamar `retorno.lembrarLista(router.url)` (só aceita caminhos internos, começando por `/`).
2. Marcar o link de cada card com o atributo `data-recurso-slug` (constante `ATRIBUTO_DO_CARD`) igual ao slug do recurso.
3. Depois que os cards forem renderizados com os dados da API (por exemplo, num `afterNextRender` disparado ao receber a página), chamar `retorno.devolverFoco(elementoDaLista)`. O método foca o link do card do recurso aberto e esquece o slug; devolve `false` e não mexe no foco quando nenhum recurso foi aberto ou o card não está na página atual.
