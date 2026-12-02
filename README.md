# monorepo-ibict

Catálogo de recursos educacionais sobre sustentabilidade, voltado ao público juvenil, a famílias e a educadores. O repositório reúne a API que serve o catálogo e a página web acessível que a consome.

Projeto desenvolvido como atividade prática para a bolsa PCI-DD (Desenvolvimento web/API) do Instituto Brasileiro de Informação em Ciência e Tecnologia (Ibict).

## Projetos

| Projeto | O que é | Stack |
| --- | --- | --- |
| `catalogo-api` | API REST do catálogo: listagem com filtros e paginação, detalhe e busca por palavra-chave | Node.js 22, TypeScript, NestJS, Prisma, PostgreSQL, Jest |
| `catalogo-web` | Página web que consome a API, seguindo a WCAG 2.2 nível AA | A definir (proposta: React, Vite e TypeScript) |

Cada projeto tem o próprio README com os detalhes de execução, testes e organização interna.

## Estrutura

```
monorepo-ibict/
├── catalogo-api/        # backend (em construção)
├── catalogo-web/        # frontend (em construção)
├── .github/             # templates de issue (GMUD)
├── package.json         # npm workspaces
└── README.md
```

O monorepo usa npm workspaces: toda pasta `catalogo-*` com `package.json` é um workspace.

## Como executar

Requisitos: Node.js 22 (veja `.nvmrc`) e npm 10.

```bash
npm install          # instala as dependências de todos os workspaces
npm run build        # build de todos os projetos
npm run lint         # lint de todos os projetos
npm test             # testes de todos os projetos
```

A execução completa com Docker (banco, API e página com um comando) será documentada aqui quando estiver disponível.

## Como o projeto é organizado

- **Metodologia:** RAD, com iterações curtas que entregam algo executável e são incrementadas aos poucos.
- **Ambientes:** `develop` é o ambiente de desenvolvimento e `main` o de produção. O trabalho sai de `develop` em branches `tipo/escopo`, volta por pull request e só chega a `main` por uma GMUD (gestão de mudança), registrada como issue.
- **Gestão:** o trabalho é acompanhado num GitHub Project, em épico, issues por área, agrupadores e tarefas.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) em português, com o motivo, o efeito e como verificar.

## Histórico de mudanças

| Alteração | Descrição | Data |
| --- | --- | --- |
| Infraestrutura do monorepo | Monorepo com npm workspaces e README geral; ambientes de desenvolvimento (`develop`) e produção (`main`), com template de issue GMUD para registrar cada subida | 02/12/2026 |
