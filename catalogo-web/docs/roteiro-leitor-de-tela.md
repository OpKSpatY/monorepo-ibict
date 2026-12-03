# Roteiro de teste com leitor de tela

Roteiro manual para conferir, com leitor de tela, o fluxo principal da página: filtrar, ouvir a contagem, abrir o detalhe de um recurso e voltar para a lista.

## Antes de começar

- Suba o catálogo com o banco e o seed aplicados (veja o README do monorepo) e abra a página inicial.
- Os textos esperados abaixo usam os recursos do seed: 26 recursos no catálogo, 6 deles no tema Água.
- O leitor de tela pode falar o papel do elemento com outras palavras (por exemplo "caixa de combinação" ou "lista suspensa"). O que importa é ouvir o texto entre aspas, o papel certo e nada de silêncio depois de uma ação.
- Na coluna "Resultado", anote "OK" ou descreva o que foi ouvido de diferente.

Data do teste: ____________ Pessoa: ____________

## NVDA no Windows (Firefox e Chrome)

Versões usadas: NVDA ________ Firefox ________ Chrome ________

Atalhos: `Tab` e `Shift+Tab` andam entre os controles; `H` pula para o próximo título; `Insert+Ctrl+N` dá o foco ao NVDA em modo de navegação; `Enter` ativa link ou botão; `Seta para baixo` muda a opção de uma lista suspensa fechada.

| Passo | Ação | O que deve ser ouvido | Resultado no Firefox | Resultado no Chrome |
| --- | --- | --- | --- | --- |
| 1 | Abrir a página inicial | O título da aba, "Encontre recursos \| Catálogo de Recursos" | | |
| 2 | Apertar `Tab` uma vez | "Pular para o conteúdo, link" | | |
| 3 | Apertar `Enter` e depois `Tab` | O foco vai para o conteúdo; ouve-se "Buscar por palavra-chave, editar" (ou "campo de pesquisa") | | |
| 4 | Apertar `Tab` | "Tema, caixa de combinação, Todos os temas" | | |
| 5 | Apertar `Seta para baixo` até ouvir "Água" | "Água" | | |
| 6 | Apertar `Tab` duas vezes | "Formato, caixa de combinação, Todos os formatos" e depois "Aplicar filtros, botão" | | |
| 7 | Apertar `Enter` em "Aplicar filtros" | Sem mexer no foco, o leitor anuncia "Carregando recursos..." (pode não ser falado se a resposta for rápida) e em seguida "6 recursos encontrados no tema Água." | | |
| 8 | Apertar `Enter` de novo em "Aplicar filtros", sem mudar nada | O resultado é anunciado outra vez: "6 recursos encontrados no tema Água." | | |
| 9 | Apertar `Tab` | "Limpar filtros, botão" | | |
| 10 | Apertar `Tab` | "A água e as mudanças climáticas, link" (o título do primeiro card) | | |
| 11 | Apertar `Tab` até ouvir "Pegada hídrica, link" (o quinto card) | "Pegada hídrica, link" | | |
| 12 | Apertar `Enter` em "Pegada hídrica" | O título da aba muda para "Pegada hídrica \| Catálogo de Recursos" e o leitor lê o título do recurso, "Pegada hídrica, título nível 1" | | |
| 13 | Ler o detalhe com `Seta para baixo` até o fim | Temas e formato, a descrição, o título "Informações", a lista com Temas, Formato, Faixa etária e Licença, e "Acessar recurso, link" seguido de "Abre o site do recurso em outra aba." | | |
| 14 | Voltar ao título com `Shift+H` e apertar `Shift+Tab` | "Voltar para a lista, link" | | |
| 15 | Apertar `Enter` | A lista volta com o filtro Água aplicado e o foco fica em "Pegada hídrica, link" | | |
| 16 | Apertar `Shift+Tab` até "Limpar filtros" e apertar `Enter` | O foco vai para "Buscar por palavra-chave" e o leitor anuncia "26 recursos encontrados, página 1 de 3." | | |
| 17 | Digitar `vulcão` na busca e apertar `Enter` | "Nenhum recurso encontrado para “vulcão”." | | |

## TalkBack no Android (Chrome)

Versões usadas: Android ________ TalkBack ________ Chrome ________

Gestos: deslizar um dedo para a direita ou para a esquerda anda entre os elementos; tocar duas vezes ativa; no menu de leitura do TalkBack, escolha "Títulos" para pular de título em título.

| Passo | Ação | O que deve ser ouvido | Resultado |
| --- | --- | --- | --- |
| 1 | Abrir a página inicial no Chrome | "Encontre recursos \| Catálogo de Recursos" ou o primeiro texto da página | |
| 2 | Deslizar para a direita até o campo de busca | "Buscar por palavra-chave, caixa de edição" (o TalkBack pode ler também o exemplo "Ex.: reciclagem, água, energia") | |
| 3 | Deslizar até "Tema" e tocar duas vezes | "Tema, Todos os temas, lista suspensa"; abre a lista de temas | |
| 4 | Escolher "Água" com toque duplo | "Água" e a lista fecha | |
| 5 | Deslizar até "Aplicar filtros" e tocar duas vezes | "Aplicar filtros, botão" e, depois do toque, "6 recursos encontrados no tema Água." | |
| 6 | Deslizar para a direita até o primeiro card | "A água e as mudanças climáticas, link, título 3" | |
| 7 | Deslizar até "Pegada hídrica" e tocar duas vezes | A página do recurso abre e o TalkBack lê "Pegada hídrica, título 1" | |
| 8 | Deslizar até "Acessar recurso" | "Acessar recurso, link" e o aviso "Abre o site do recurso em outra aba." | |
| 9 | Deslizar para a esquerda até "Voltar para a lista" e tocar duas vezes | A lista volta com o filtro Água e o TalkBack lê "Pegada hídrica, link" | |
| 10 | Deslizar até "Limpar filtros" e tocar duas vezes | O foco vai para a busca e o TalkBack anuncia "26 recursos encontrados, página 1 de 3." | |

## Situações de erro (opcional, com a API parada)

| Passo | Ação | O que deve ser ouvido | Resultado NVDA | Resultado TalkBack |
| --- | --- | --- | --- | --- |
| 1 | Parar a API e aplicar um filtro | "Não foi possível carregar os recursos." e a orientação para tentar de novo | | |
| 2 | Ir até "Tentar de novo" e ativar com a API de volta | O foco vai para a contagem e o resultado é lido | | |
| 3 | Abrir o endereço `/recursos/recurso-que-saiu` | "Recurso não encontrado, título nível 1" | | |
| 4 | Abrir o endereço `/pagina-que-nao-existe` | "Página não encontrada, título nível 1" | | |

## Problemas encontrados

| Leitor e navegador | Passo | O que aconteceu | O que era esperado |
| --- | --- | --- | --- |
| | | | |
