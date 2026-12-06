# Design do Catálogo de Recursos

Antes do código, a página foi desenhada num protótipo de média fidelidade, mobile-first, e auditado contra a WCAG 2.2 nível AA. Esta pasta reúne as telas exportadas desse protótipo, os testes de responsividade, a auditoria de acessibilidade, a área administrativa planejada para o futuro e o modelo de dados.

Os recursos e números que aparecem nas telas (por exemplo, "18 recursos encontrados") são ilustrativos. A página implementada usa o catálogo real, carregado pelo seed.

Clique em qualquer imagem para vê-la em tamanho real.

## Sumário

- [Como o protótipo foi feito](#como-o-protótipo-foi-feito)
- [Catálogo público: celular (360 px)](#catálogo-público-celular-360-px)
- [Catálogo público: desktop (1440 px)](#catálogo-público-desktop-1440-px)
- [Testes de responsividade](#testes-de-responsividade)
- [Auditoria WCAG 2.2 AA do protótipo](#auditoria-wcag-22-aa-do-protótipo)
- [Área administrativa (iteração futura)](#área-administrativa-iteração-futura)
- [Modelo de dados](#modelo-de-dados)
- [Do protótipo à página](#do-protótipo-à-página)

## Como o protótipo foi feito

- **Ferramenta:** FigCraft, um editor de interfaces. As telas são geradas por um script, que também roda a auditoria de acessibilidade a cada mudança. Assim, protótipo e auditoria nunca ficam fora de sincronia.
- **Mobile-first:** o desenho começa em 360 px e cresce para telas maiores.
- **Telas cobertas:** a lista, a lista com filtro aplicado e o detalhe de um recurso, mais os quatro estados que costumam ser esquecidos: nenhum resultado, erro da API, carregando e recurso inexistente (404).
- **Quebras de layout:** abaixo de 1024 px, coluna única; de 1024 a 1279 px, grade de 2 colunas; a partir de 1280 px, 3 colunas. O conteúdo fica limitado a 1200 px e centralizado.
- **Decisões de acessibilidade já no desenho:**
  - foco visível: anel azul `#0B4FD6` de 3 px, com contraste de 6,8:1 sobre branco;
  - alvos de toque com 48 px de altura (a WCAG pede no mínimo 24 px);
  - texto base de 16 px, com contraste mínimo de 6,5:1;
  - cor nunca é a única pista: links sublinhados, erros com ícone e texto, e o chip de formato tem borda, diferente do chip de tema, que é preenchido e mais arredondado;
  - todo campo com rótulo visível e selects nativos;
  - contagem de resultados anunciada ao leitor de tela.

## Catálogo público: celular (360 px)

<table>
  <tr>
    <td align="center" valign="top" width="25%"><a href="mobile/01-lista-inicial.png"><img src="mobile/01-lista-inicial.png" width="180" alt="Tela inicial no celular: cabeçalho verde com o logo, campo de busca, selects de tema e formato, botão Aplicar filtros e a lista de cards de recursos com paginação"></a><br><b>01 Lista inicial</b><br>Busca, filtros e cards com tema, formato, faixa etária e licença.</td>
    <td align="center" valign="top" width="25%"><a href="mobile/02-lista-filtro-e-foco.png"><img src="mobile/02-lista-filtro-e-foco.png" width="180" alt="Lista com o tema Água aplicado: link Pular para o conteúdo visível no topo, contagem de 2 recursos encontrados e o anel azul de foco no título do primeiro card"></a><br><b>02 Filtro aplicado e foco</b><br>Link para pular ao conteúdo, contagem anunciada ao leitor de tela e foco visível.</td>
    <td align="center" valign="top" width="25%"><a href="mobile/03-detalhe-do-recurso.png"><img src="mobile/03-detalhe-do-recurso.png" width="180" alt="Detalhe de um recurso: link Voltar para a lista, título, chips de tema e formato, descrição, bloco Informações com tema, formato, faixa etária e licença, e botão Acessar recurso"></a><br><b>03 Detalhe do recurso</b><br>Informações em lista de definições e aviso de que o link abre outra aba.</td>
    <td align="center" valign="top" width="25%"><a href="mobile/04-nenhum-resultado.png"><img src="mobile/04-nenhum-resultado.png" width="180" alt="Busca por energia eólica no tema Água e formato Jogo sem resultados, com mensagem explicando o que foi buscado e botão Limpar busca e filtros"></a><br><b>04 Nenhum resultado</b><br>Diz o que foi buscado e oferece um caminho para sair.</td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="mobile/05-erro-da-api.png"><img src="mobile/05-erro-da-api.png" width="180" alt="Caixa de erro com ícone e borda vermelha: Não foi possível carregar os recursos, com orientação e botão Tentar de novo"></a><br><b>05 Erro da API</b><br>Ícone, texto e borda, não só cor; os filtros são mantidos.</td>
    <td align="center" valign="top"><a href="mobile/06-carregando.png"><img src="mobile/06-carregando.png" width="180" alt="Estado de carregamento: texto Carregando recursos e cards cinza em forma de esqueleto"></a><br><b>06 Carregando</b><br>Texto visível e esqueletos ocultos do leitor de tela.</td>
    <td align="center" valign="top"><a href="mobile/07-recurso-nao-encontrado.png"><img src="mobile/07-recurso-nao-encontrado.png" width="180" alt="Página de recurso não encontrado, com título, explicação e caminho de volta ao catálogo"></a><br><b>07 Recurso não encontrado</b><br>Título focado e caminho de volta ao catálogo.</td>
    <td align="center" valign="top"><a href="mobile/notas-de-acessibilidade.png"><img src="mobile/notas-de-acessibilidade.png" width="170" alt="Cartão com as 13 notas de acessibilidade do protótipo, de link para pular ao conteúdo até o padrão de mensagens de erro"></a><br><b>Notas de acessibilidade</b><br>As 13 regras WCAG 2.2 AA seguidas nas telas.</td>
  </tr>
</table>

## Catálogo público: desktop (1440 px)

<table>
  <tr>
    <td align="center" valign="top" width="50%"><a href="desktop/d1-lista-inicial.png"><img src="desktop/d1-lista-inicial.png" width="400" alt="Tela inicial no desktop: coluna de filtros à esquerda e grade de cards de recursos à direita"></a><br><b>D1 Lista inicial</b><br>Filtros numa coluna lateral, que vem antes dos resultados também na ordem de foco.</td>
    <td align="center" valign="top" width="50%"><a href="desktop/d2-lista-filtro-e-foco.png"><img src="desktop/d2-lista-filtro-e-foco.png" width="400" alt="Lista no desktop com o tema Água aplicado, o link Pular para o conteúdo visível e o anel de foco no primeiro card"></a><br><b>D2 Filtro aplicado e foco</b><br>Link "Pular para o conteúdo" visível ao receber foco.</td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="desktop/d3-detalhe-do-recurso.png"><img src="desktop/d3-detalhe-do-recurso.png" width="400" alt="Detalhe de um recurso no desktop, com a descrição à esquerda e o bloco de informações ao lado"></a><br><b>D3 Detalhe do recurso</b><br>Informações numa coluna lateral; o título recebe o foco ao abrir.</td>
    <td align="center" valign="top"><a href="desktop/d4-nenhum-resultado.png"><img src="desktop/d4-nenhum-resultado.png" width="400" alt="Busca sem resultados no desktop, com a mensagem e o botão Limpar busca e filtros ao lado dos filtros"></a><br><b>D4 Nenhum resultado</b></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="desktop/d5-erro-da-api.png"><img src="desktop/d5-erro-da-api.png" width="400" alt="Erro ao carregar os recursos no desktop, com ícone, mensagem e botão Tentar de novo"></a><br><b>D5 Erro da API</b></td>
    <td align="center" valign="top"><a href="desktop/d6-carregando.png"><img src="desktop/d6-carregando.png" width="400" alt="Carregamento no desktop com cards em forma de esqueleto"></a><br><b>D6 Carregando</b></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="desktop/d7-recurso-nao-encontrado.png"><img src="desktop/d7-recurso-nao-encontrado.png" width="400" alt="Recurso não encontrado no desktop, com título e botão de volta ao catálogo"></a><br><b>D7 Recurso não encontrado</b></td>
    <td align="center" valign="top"><a href="desktop/notas-desktop.png"><img src="desktop/notas-desktop.png" width="200" alt="Cartão com as 9 notas do layout desktop: quebras de layout, zoom, largura do conteúdo, ordem de foco e anúncios"></a><br><b>Notas do desktop</b><br>Quebras de layout, zoom e ordem de foco.</td>
  </tr>
</table>

## Testes de responsividade

### Cinco aparelhos, de 320 a 440 px

Cada tela foi refeita na largura de cinco aparelhos reais, com a área da câmera e a barra de gestos de cada um. A auditoria confere que nada fica escondido sob elas e que nada vaza para os lados. Abaixo, a tela inicial em cada aparelho; o protótipo tem todas as telas, inclusive as da área administrativa.

<table>
  <tr>
    <td align="center" valign="top"><a href="testes/aparelho-iphone-se-320.png"><img src="testes/aparelho-iphone-se-320.png" width="140" alt="Tela inicial no iPhone SE, com 320 px de largura"></a><br><b>iPhone SE</b><br>320 px</td>
    <td align="center" valign="top"><a href="testes/aparelho-iphone-16-393.png"><img src="testes/aparelho-iphone-16-393.png" width="140" alt="Tela inicial no iPhone 16, com 393 px de largura e a ilha da câmera no topo"></a><br><b>iPhone 16</b><br>393 px</td>
    <td align="center" valign="top"><a href="testes/aparelho-iphone-17-402.png"><img src="testes/aparelho-iphone-17-402.png" width="140" alt="Tela inicial no iPhone 17, com 402 px de largura e a ilha da câmera no topo"></a><br><b>iPhone 17</b><br>402 px</td>
    <td align="center" valign="top"><a href="testes/aparelho-android-compact-412.png"><img src="testes/aparelho-android-compact-412.png" width="140" alt="Tela inicial num Android compacto, com 412 px de largura e a câmera no topo"></a><br><b>Android compacto</b><br>412 px</td>
    <td align="center" valign="top"><a href="testes/aparelho-iphone-17-pro-max-440.png"><img src="testes/aparelho-iphone-17-pro-max-440.png" width="140" alt="Tela inicial no iPhone 17 Pro Max, com 440 px de largura e a ilha da câmera no topo"></a><br><b>iPhone 17 Pro Max</b><br>440 px</td>
  </tr>
</table>

### Larguras de desktop

A tela inicial nas três larguras em que o layout muda: grade de 2 colunas a partir de 1024 px e de 3 colunas a partir de 1280 px.

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="testes/largura-1024-tablet.png"><img src="testes/largura-1024-tablet.png" width="260" alt="Tela inicial com 1024 px de largura, com filtros ao lado e cards em 2 colunas"></a><br><b>1024 px</b><br>Tablet na horizontal: 2 colunas</td>
    <td align="center" valign="top" width="33%"><a href="testes/largura-1280-notebook.png"><img src="testes/largura-1280-notebook.png" width="260" alt="Tela inicial com 1280 px de largura, com filtros ao lado e cards em 3 colunas"></a><br><b>1280 px</b><br>Notebook: 3 colunas</td>
    <td align="center" valign="top" width="33%"><a href="desktop/d1-lista-inicial.png"><img src="desktop/d1-lista-inicial.png" width="260" alt="Tela inicial com 1440 px de largura, com o conteúdo centralizado em até 1200 px"></a><br><b>1440 px</b><br>Desktop: conteúdo centralizado</td>
  </tr>
</table>

### Texto em 200% e espaçamento de texto

Pessoas com baixa visão aumentam o texto ou o espaçamento entre linhas e letras. O protótipo tem duas páginas de teste que aplicam isso a todas as telas e conferem que nada se sobrepõe nem vaza.

<table>
  <tr>
    <td align="center" valign="top" width="25%"><a href="testes/texto-200-mobile.png"><img src="testes/texto-200-mobile-inicio.png" width="150" alt="Início da tela inicial no celular com o texto em 200%: título e rótulos quebram em mais linhas, sem sobreposição"></a><br><b>Texto em 200%</b><br>Celular (1.4.4): clique para ver a tela inteira</td>
    <td align="center" valign="top" width="25%"><a href="testes/texto-200-desktop.png"><img src="testes/texto-200-desktop.png" width="200" alt="Tela inicial no desktop com o texto em 200%"></a><br><b>Texto em 200%</b><br>Desktop (1.4.4)</td>
    <td align="center" valign="top" width="25%"><a href="testes/espacamento-mobile.png"><img src="testes/espacamento-mobile.png" width="120" alt="Tela inicial no celular com entrelinha, espaço entre parágrafos e entre letras aumentados"></a><br><b>Espaçamento de texto</b><br>Celular (1.4.12)</td>
    <td align="center" valign="top" width="25%"><a href="testes/espacamento-desktop.png"><img src="testes/espacamento-desktop.png" width="200" alt="Tela inicial no desktop com entrelinha, espaço entre parágrafos e entre letras aumentados"></a><br><b>Espaçamento de texto</b><br>Desktop (1.4.12)</td>
  </tr>
</table>

No teste de espaçamento, a entrelinha passa a 1,5 vez o tamanho da fonte, o espaço entre parágrafos a 2 vezes e o espaço entre letras a 0,12 vez, como pede o critério 1.4.12.

## Auditoria WCAG 2.2 AA do protótipo

O script que gera o protótipo confere automaticamente cada tela, em todas as larguras, e falha se algum critério não for atendido. Resultado da última execução, em 05/12/2026:

| Critério | O que é conferido | Verificações | Resultado |
| --- | --- | --- | --- |
| 1.4.3 | Contraste de texto: 4,5:1, ou 3:1 em texto grande | 25 | Sem falhas |
| 1.4.11 | Contraste de campos, botões e foco: 3:1 | 25 | Sem falhas |
| 1.4.1 | Uso de cor: links sublinhados, não só pela cor | 25 | Sem falhas |
| 1.3.1 | Estrutura de títulos: um título principal por tela, sem pular nível | 25 | Sem falhas |
| 3.3.2 | Todo campo tem rótulo visível | 25 | Sem falhas |
| 3.3.1 | Campo com erro tem mensagem em texto e ícone, não só a borda vermelha | 25 | Sem falhas |
| 2.5.8 | Alvo de toque: a WCAG pede 24 px; o projeto exige 44 px | 25 | Sem falhas |
| 1.4.10 | Reflow: nada vaza para os lados, de 320 a 1440 px | 111 | Sem falhas |
| 1.4.4 | Texto em 200% sem vazar | 25 | Sem falhas |
| 1.4.12 | Espaçamento de texto sem vazar | 25 | Sem falhas |
| Áreas seguras | Nada sob a câmera ou a barra de gestos | 111 | Sem falhas |
| Margem | Elementos com borda a 16 px ou mais das laterais | 111 | Sem falhas |

A auditoria automática não substitui olhar as telas: cada mudança no protótipo também foi conferida visualmente.

## Área administrativa (iteração futura)

O enunciado não pede rotas de escrita, e o catálogo vem do seed. Mesmo assim, a área administrativa foi desenhada para mostrar como o projeto cresceria, já com autenticação acessível (critério 3.3.8). Ela está registrada como iteração futura no GitHub.

<table>
  <tr>
    <td align="center" valign="top" width="25%"><a href="admin/a1-entrar.png"><img src="admin/a1-entrar.png" width="150" alt="Tela de entrada da equipe, com e-mail, senha, botão Mostrar senha e link Esqueci minha senha"></a><br><b>A1 Entrar</b></td>
    <td align="center" valign="top" width="25%"><a href="admin/a1b-entrar-dados-incorretos.png"><img src="admin/a1b-entrar-dados-incorretos.png" width="150" alt="Tela de entrada com mensagem de erro genérica, que não revela se o e-mail existe"></a><br><b>A1b Dados incorretos</b></td>
    <td align="center" valign="top" width="25%"><a href="admin/a2-cadastrar-usuario.png"><img src="admin/a2-cadastrar-usuario.png" width="150" alt="Cadastro de usuário pelo administrador, com nome, e-mail, papel e requisitos da senha listados"></a><br><b>A2 Cadastrar usuário</b></td>
    <td align="center" valign="top" width="25%"><a href="admin/a2b-cadastrar-usuario-erros.png"><img src="admin/a2b-cadastrar-usuario-erros.png" width="150" alt="Cadastro de usuário com resumo de erros no topo e mensagem com ícone abaixo de cada campo inválido"></a><br><b>A2b Erros de campo</b></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="admin/a3-esqueci-minha-senha.png"><img src="admin/a3-esqueci-minha-senha.png" width="150" alt="Tela Esqueci minha senha, com campo de e-mail para receber um código"></a><br><b>A3 Esqueci minha senha</b></td>
    <td align="center" valign="top"><a href="admin/a4-digitar-codigo.png"><img src="admin/a4-digitar-codigo.png" width="150" alt="Tela para digitar o código recebido, num campo único, com contagem de tempo e opção de reenviar"></a><br><b>A4 Digitar código</b></td>
    <td align="center" valign="top"><a href="admin/a4b-codigo-incorreto.png"><img src="admin/a4b-codigo-incorreto.png" width="150" alt="Código incorreto, com o número de tentativas restantes"></a><br><b>A4b Código incorreto</b></td>
    <td align="center" valign="top"><a href="admin/a4c-codigo-expirado.png"><img src="admin/a4c-codigo-expirado.png" width="150" alt="Código expirado, com Reenviar código como ação principal"></a><br><b>A4c Código expirado</b></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="admin/a5-criar-nova-senha.png"><img src="admin/a5-criar-nova-senha.png" width="150" alt="Criação de nova senha, com os requisitos marcados por símbolo e texto conforme são atendidos"></a><br><b>A5 Criar nova senha</b></td>
    <td align="center" valign="top"><a href="admin/a6-temas.png"><img src="admin/a6-temas.png" width="150" alt="Lista de temas do catálogo com os ODS ligados a cada um"></a><br><b>A6 Temas</b></td>
    <td align="center" valign="top"><a href="admin/a7-cadastrar-tema.png"><img src="admin/a7-cadastrar-tema.png" width="150" alt="Cadastro de tema com os 17 ODS como caixas de seleção agrupadas"></a><br><b>A7 Cadastrar tema</b></td>
    <td align="center" valign="top"><a href="admin/notas-area-administrativa.png"><img src="admin/notas-area-administrativa.png" width="140" alt="Cartão com as 13 notas da área administrativa: papéis, autenticação acessível, código de verificação, erros de campo e temas"></a><br><b>Notas da área administrativa</b></td>
  </tr>
</table>

## Modelo de dados

O modelo do banco foi desenhado antes do schema do Prisma. Os temas seguem os 17 Objetivos de Desenvolvimento Sustentável (ODS), e um recurso pode ter vários temas.

<a href="banco/mer.png"><img src="banco/mer.png" width="820" alt="Diagrama entidade-relacionamento com as tabelas recurso, tema, recurso_tema, ods, tema_ods, formato e licenca e as cardinalidades entre elas"></a>

## Do protótipo à página

A página implementada segue o protótipo e foi auditada de novo no navegador, sobre a imagem Docker. O Lighthouse deu 100 em acessibilidade nas 12 execuções: 6 telas, cada uma no celular e no desktop.

<a href="pagina/lighthouse-acessibilidade.png"><img src="pagina/lighthouse-acessibilidade.png" width="560" alt="Doze resultados do Lighthouse, todos com nota 100 em acessibilidade: lista, filtro, lista vazia, detalhe, recurso inexistente e página não encontrada, no celular e no desktop"></a>

A cada pull request, testes automáticos com axe-core e teclado repetem essa conferência. O roteiro de teste com leitor de tela (NVDA e TalkBack) está em [`catalogo-web/docs/roteiro-leitor-de-tela.md`](../../catalogo-web/docs/roteiro-leitor-de-tela.md).
