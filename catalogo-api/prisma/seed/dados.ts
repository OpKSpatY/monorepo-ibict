export interface DadosOds {
  numero: number;
  nome: string;
}

export interface DadosTema {
  slug: string;
  nome: string;
  descricao: string;
  ods: number[];
}

export interface DadosFormato {
  slug: string;
  nome: string;
}

export interface DadosLicenca {
  codigo: string;
  nome: string;
  url: string | null;
}

export interface DadosRecurso {
  slug: string;
  titulo: string;
  descricao: string;
  formato: string;
  licenca: string;
  temas: string[];
  idadeMinima: number;
  idadeMaxima: number | null;
  link: string;
  idioma: string;
}

export const ODS: DadosOds[] = [
  { numero: 1, nome: 'Erradicação da pobreza' },
  { numero: 2, nome: 'Fome zero e agricultura sustentável' },
  { numero: 3, nome: 'Saúde e Bem-Estar' },
  { numero: 4, nome: 'Educação de qualidade' },
  { numero: 5, nome: 'Igualdade de gênero' },
  { numero: 6, nome: 'Água potável e saneamento' },
  { numero: 7, nome: 'Energia limpa e acessível' },
  { numero: 8, nome: 'Trabalho decente e crescimento econômico' },
  { numero: 9, nome: 'Indústria, inovação e infraestrutura' },
  { numero: 10, nome: 'Redução das desigualdades' },
  { numero: 11, nome: 'Cidades e comunidades sustentáveis' },
  { numero: 12, nome: 'Consumo e produção responsáveis' },
  { numero: 13, nome: 'Ação contra a mudança global do clima' },
  { numero: 14, nome: 'Vida na água' },
  { numero: 15, nome: 'Vida terrestre' },
  { numero: 16, nome: 'Paz, Justiça e Instituições Eficazes' },
  { numero: 17, nome: 'Parcerias e meios de implementação' },
];

export const TEMAS: DadosTema[] = [
  {
    slug: 'agua',
    nome: 'Água',
    descricao: 'Ciclo da água, acesso à água potável, saneamento e uso consciente.',
    ods: [6, 14],
  },
  {
    slug: 'clima',
    nome: 'Clima',
    descricao: 'Efeito estufa, mudança do clima e o que fazer para reduzir as emissões.',
    ods: [13],
  },
  {
    slug: 'energia',
    nome: 'Energia',
    descricao: 'Formas de energia, transformações e fontes limpas.',
    ods: [7],
  },
  {
    slug: 'consumo-e-residuos',
    nome: 'Consumo e resíduos',
    descricao: 'Consumo consciente, reciclagem e destino correto do lixo.',
    ods: [12],
  },
  {
    slug: 'biodiversidade',
    nome: 'Biodiversidade',
    descricao: 'Variedade da vida na terra e na água e como protegê-la.',
    ods: [14, 15],
  },
  {
    slug: 'alimentacao',
    nome: 'Alimentação',
    descricao: 'De onde vem a comida, solo, nutrição e segurança dos alimentos.',
    ods: [2, 12],
  },
  {
    slug: 'cidades',
    nome: 'Cidades sustentáveis',
    descricao: 'Cidades que cuidam das pessoas e do ambiente: resíduos, água e espaços verdes.',
    ods: [11],
  },
  {
    slug: 'agenda-2030',
    nome: 'Agenda 2030 e ODS',
    descricao: 'Os 17 Objetivos de Desenvolvimento Sustentável e como eles se ligam.',
    ods: [4, 17],
  },
];

export const FORMATOS: DadosFormato[] = [
  { slug: 'artigo', nome: 'Artigo' },
  { slug: 'dados', nome: 'Dados e gráficos' },
  { slug: 'infografico', nome: 'Infográfico' },
  { slug: 'jogo', nome: 'Jogo' },
  { slug: 'livro', nome: 'Livro ou cartilha' },
  { slug: 'simulacao', nome: 'Simulação interativa' },
  { slug: 'video', nome: 'Vídeo' },
];

export const LICENCAS: DadosLicenca[] = [
  {
    codigo: 'CC-BY-4.0',
    nome: 'Creative Commons Atribuição 4.0 Internacional',
    url: 'https://creativecommons.org/licenses/by/4.0/deed.pt-br',
  },
  {
    codigo: 'CC-BY-NC-4.0',
    nome: 'Creative Commons Atribuição-NãoComercial 4.0 Internacional',
    url: 'https://creativecommons.org/licenses/by-nc/4.0/deed.pt-br',
  },
  {
    codigo: 'CC-BY-SA-4.0',
    nome: 'Creative Commons Atribuição-CompartilhaIgual 4.0 Internacional',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br',
  },
  {
    codigo: 'CC-BY-SA-3.0-IGO',
    nome: 'Creative Commons Atribuição-CompartilhaIgual 3.0 IGO',
    url: 'https://creativecommons.org/licenses/by-sa/3.0/igo/deed.pt',
  },
  {
    codigo: 'CC-BY-NC-3.0-BR',
    nome: 'Creative Commons Atribuição-NãoComercial 3.0 Brasil',
    url: 'https://creativecommons.org/licenses/by-nc/3.0/br/',
  },
  {
    codigo: 'CC-BY-NC-ND-4.0',
    nome: 'Creative Commons Atribuição-NãoComercial-SemDerivações 4.0 Internacional',
    url: 'https://creativecommons.org/licenses/by-nc-nd/4.0/deed.pt-br',
  },
  {
    codigo: 'DOMINIO-PUBLICO',
    nome: 'Domínio público',
    url: null,
  },
  {
    codigo: 'CESSAO-MEC-NC',
    nome: 'Cessão ao MEC para uso educacional não comercial',
    url: null,
  },
  {
    codigo: 'TODOS-DIREITOS-RESERVADOS',
    nome: 'Todos os direitos reservados (acesso gratuito)',
    url: null,
  },
];

export const RECURSOS: DadosRecurso[] = [
  {
    slug: 'simulacao-efeito-estufa',
    titulo: 'Efeito Estufa',
    descricao:
      'Simulação interativa do PhET (Universidade do Colorado) em que se muda a quantidade de gases de efeito estufa e se observa a temperatura do planeta, a luz do Sol e a radiação infravermelha.',
    formato: 'simulacao',
    licenca: 'CC-BY-NC-4.0',
    temas: ['clima', 'energia'],
    idadeMinima: 11,
    idadeMaxima: 17,
    link: 'https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect',
    idioma: 'pt-BR',
  },
  {
    slug: 'simulacao-formas-de-energia',
    titulo: 'Formas de Energia e Transformações',
    descricao:
      'Simulação do PhET para montar sistemas com fontes, conversores e usuários de energia e acompanhar como a energia se transforma e se conserva.',
    formato: 'simulacao',
    licenca: 'CC-BY-NC-4.0',
    temas: ['energia'],
    idadeMinima: 10,
    idadeMaxima: 17,
    link: 'https://phet.colorado.edu/pt_BR/simulations/energy-forms-and-changes',
    idioma: 'pt-BR',
  },
  {
    slug: 'simulacao-selecao-natural',
    titulo: 'Seleção Natural',
    descricao:
      'Simulação do PhET sobre como mutações e mudanças no ambiente alteram uma população de coelhos ao longo das gerações.',
    formato: 'simulacao',
    licenca: 'CC-BY-NC-4.0',
    temas: ['biodiversidade'],
    idadeMinima: 12,
    idadeMaxima: 17,
    link: 'https://phet.colorado.edu/pt_BR/simulations/natural-selection',
    idioma: 'pt-BR',
  },
  {
    slug: 'artigo-objetivos-de-desenvolvimento-sustentavel',
    titulo: 'Objetivos de Desenvolvimento Sustentável',
    descricao:
      'Artigo da Wikipédia sobre os 17 ODS da Agenda 2030: origem, lista dos objetivos e metas, e a situação no Brasil.',
    formato: 'artigo',
    licenca: 'CC-BY-SA-4.0',
    temas: ['agenda-2030'],
    idadeMinima: 12,
    idadeMaxima: null,
    link: 'https://pt.wikipedia.org/wiki/Objetivos_de_Desenvolvimento_Sustent%C3%A1vel',
    idioma: 'pt',
  },
  {
    slug: 'artigo-reciclagem',
    titulo: 'Reciclagem',
    descricao:
      'Artigo da Wikipédia sobre a transformação de resíduos em novos materiais, os benefícios da reciclagem e as cores dos coletores da coleta seletiva.',
    formato: 'artigo',
    licenca: 'CC-BY-SA-4.0',
    temas: ['consumo-e-residuos'],
    idadeMinima: 10,
    idadeMaxima: null,
    link: 'https://pt.wikipedia.org/wiki/Reciclagem',
    idioma: 'pt',
  },
  {
    slug: 'artigo-pegada-ecologica',
    titulo: 'Pegada ecológica',
    descricao:
      'Artigo da Wikipédia sobre a pegada ecológica, medida de quanto a humanidade exige da natureza para produzir o que consome e absorver o que descarta.',
    formato: 'artigo',
    licenca: 'CC-BY-SA-4.0',
    temas: ['consumo-e-residuos', 'clima'],
    idadeMinima: 12,
    idadeMaxima: null,
    link: 'https://pt.wikipedia.org/wiki/Pegada_ecol%C3%B3gica',
    idioma: 'pt',
  },
  {
    slug: 'artigo-cidade-sustentavel',
    titulo: 'Cidade sustentável',
    descricao:
      'Artigo da Wikipédia sobre cidades planejadas para reduzir impactos ambientais e sociais, com exemplos de políticas em vários países.',
    formato: 'artigo',
    licenca: 'CC-BY-SA-4.0',
    temas: ['cidades'],
    idadeMinima: 13,
    idadeMaxima: null,
    link: 'https://pt.wikipedia.org/wiki/Cidade_sustent%C3%A1vel',
    idioma: 'pt',
  },
  {
    slug: 'artigo-biodiversidade',
    titulo: 'Biodiversidade',
    descricao:
      'Artigo da Wikipédia sobre a variedade de seres vivos, quantas espécies existem, por que a biodiversidade está diminuindo e os serviços que os ecossistemas prestam.',
    formato: 'artigo',
    licenca: 'CC-BY-SA-4.0',
    temas: ['biodiversidade'],
    idadeMinima: 12,
    idadeMaxima: null,
    link: 'https://pt.wikipedia.org/wiki/Biodiversidade',
    idioma: 'pt',
  },
  {
    slug: 'artigo-pegada-hidrica',
    titulo: 'Pegada hídrica',
    descricao:
      'Artigo da Wikipédia sobre a quantidade de água usada para produzir alimentos e mercadorias, com as pegadas verde, azul e cinza.',
    formato: 'artigo',
    licenca: 'CC-BY-SA-4.0',
    temas: ['agua', 'alimentacao'],
    idadeMinima: 12,
    idadeMaxima: null,
    link: 'https://pt.wikipedia.org/wiki/Pegada_h%C3%ADdrica',
    idioma: 'pt',
  },
  {
    slug: 'infografico-ciclo-da-agua',
    titulo: 'O Ciclo d’água',
    descricao:
      'Diagrama e explicação do Serviço Geológico dos Estados Unidos (USGS), em português, sobre evaporação, precipitação, águas subterrâneas e onde está a água do planeta.',
    formato: 'infografico',
    licenca: 'DOMINIO-PUBLICO',
    temas: ['agua', 'clima'],
    idadeMinima: 8,
    idadeMaxima: 14,
    link: 'https://www.usgs.gov/water-science-school/science/o-ciclo-dagua-water-cycle-portuguese',
    idioma: 'pt',
  },
  {
    slug: 'dados-seeg-emissoes-do-brasil',
    titulo: 'SEEG: emissões de gases de efeito estufa no Brasil',
    descricao:
      'Plataforma do Observatório do Clima com gráficos e planilhas das emissões brasileiras desde 1970, por setor (energia, agropecuária, uso da terra, indústria e resíduos), por gás, por estado e por município.',
    formato: 'dados',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['clima', 'energia'],
    idadeMinima: 14,
    idadeMaxima: null,
    link: 'https://plataforma.seeg.eco.br/',
    idioma: 'pt-BR',
  },
  {
    slug: 'dados-mapbiomas-cobertura-da-terra',
    titulo: 'MapBiomas: cobertura e uso da terra no Brasil',
    descricao:
      'Mapas e dados anuais desde 1985 sobre florestas, agricultura, pastagem, água, áreas urbanas, desmatamento e fogo em todos os biomas, estados e municípios do Brasil.',
    formato: 'dados',
    licenca: 'CC-BY-4.0',
    temas: ['biodiversidade', 'clima'],
    idadeMinima: 14,
    idadeMaxima: null,
    link: 'https://plataforma.brasil.mapbiomas.org/',
    idioma: 'pt-BR',
  },
  {
    slug: 'livro-manual-consumo-sustentavel',
    titulo: 'Manual de Educação para o Consumo Sustentável',
    descricao:
      'Manual do Idec com o Ministério do Meio Ambiente, o Ministério da Educação e a Consumers International (2ª edição, 2005), para difundir hábitos de consumo sustentável no Brasil.',
    formato: 'livro',
    licenca: 'CC-BY-NC-3.0-BR',
    temas: ['consumo-e-residuos', 'alimentacao'],
    idadeMinima: 12,
    idadeMaxima: null,
    link: 'https://idec.org.br/publicacao/manual-de-educacao-para-o-consumo-sustentavel-2a-ed-2005',
    idioma: 'pt-BR',
  },
  {
    slug: 'livro-piquenique-dia-mundial-do-solo',
    titulo: 'Um piquenique especial no Dia Mundial do Solo',
    descricao:
      'Livro infantil da Embrapa Solos (2023) que mostra, de forma lúdica, o solo como produtor dos alimentos. Terceiro lugar em concurso de livros infantis de ciência da FAO.',
    formato: 'livro',
    licenca: 'CC-BY-NC-ND-4.0',
    temas: ['alimentacao', 'biodiversidade'],
    idadeMinima: 6,
    idadeMaxima: 10,
    link: 'https://www.infoteca.cnptia.embrapa.br/infoteca/handle/doc/1160081',
    idioma: 'pt-BR',
  },
  {
    slug: 'jogo-ema-qualidade-de-vida',
    titulo: 'Qualidade de vida: nutrição, higiene e segurança dos alimentos',
    descricao:
      'Cartilha da série de jogos ambientais da Ema, da Embrapa (2004), com atividades e jogos sobre nutrição, higiene e cuidados com os alimentos.',
    formato: 'jogo',
    licenca: 'CC-BY-NC-ND-4.0',
    temas: ['alimentacao'],
    idadeMinima: 7,
    idadeMaxima: 12,
    link: 'https://www.infoteca.cnptia.embrapa.br/infoteca/handle/doc/113809',
    idioma: 'pt-BR',
  },
  {
    slug: 'livro-escola-ambiental',
    titulo: 'Escola ambiental: segurança alimentar e agricultura urbana nas escolas',
    descricao:
      'Cartilha da Embrapa Amazônia Oriental (2010) sobre segurança alimentar, agricultura urbana e implantação da coleta seletiva na escola.',
    formato: 'livro',
    licenca: 'CC-BY-NC-ND-4.0',
    temas: ['alimentacao', 'consumo-e-residuos', 'cidades'],
    idadeMinima: 8,
    idadeMaxima: 14,
    link: 'https://www.infoteca.cnptia.embrapa.br/infoteca/handle/doc/883933',
    idioma: 'pt-BR',
  },
  {
    slug: 'artigo-ods-nacoes-unidas-no-brasil',
    titulo: 'Objetivos de Desenvolvimento Sustentável: as Nações Unidas no Brasil',
    descricao:
      'Página oficial da ONU no Brasil que apresenta os 17 ODS e o trabalho das Nações Unidas pela Agenda 2030 no país.',
    formato: 'artigo',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['agenda-2030'],
    idadeMinima: 10,
    idadeMaxima: null,
    link: 'https://brasil.un.org/pt-br/sdgs',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-viagem-de-kemi-lixo-urbano',
    titulo: 'A viagem de Kemi: lixo urbano, descarte e reciclagem de materiais',
    descricao:
      'Episódio "Coisa boa no lugar errado" da série A viagem de Kemi, produzida pela UFSM no projeto Condigital do MEC e do MCT, para introduzir em sala o tema do lixo urbano, do descarte e da reciclagem.',
    formato: 'video',
    licenca: 'CESSAO-MEC-NC',
    temas: ['consumo-e-residuos', 'cidades'],
    idadeMinima: 15,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=T5z4y6vGG74',
    idioma: 'pt-BR',
  },
  {
    slug: 'livro-unesco-ods-11-cidades',
    titulo: 'Educação para o desenvolvimento sustentável na escola: ODS 11, cidades e comunidades sustentáveis',
    descricao:
      'Caderno da UNESCO no Brasil (2020) da série de educação para o desenvolvimento sustentável na escola, dedicado às cidades e comunidades sustentáveis.',
    formato: 'livro',
    licenca: 'CC-BY-SA-3.0-IGO',
    temas: ['cidades', 'agenda-2030'],
    idadeMinima: 10,
    idadeMaxima: null,
    link: 'https://unesdoc.unesco.org/ark:/48223/pf0000375081',
    idioma: 'pt-BR',
  },
  {
    slug: 'livro-unesco-ods-12-consumo',
    titulo: 'Educação para o desenvolvimento sustentável na escola: ODS 12, consumo e produção responsáveis',
    descricao:
      'Caderno da UNESCO no Brasil (2020) da mesma série, dedicado ao consumo e à produção responsáveis.',
    formato: 'livro',
    licenca: 'CC-BY-SA-3.0-IGO',
    temas: ['consumo-e-residuos', 'agenda-2030'],
    idadeMinima: 10,
    idadeMaxima: null,
    link: 'https://unesdoc.unesco.org/ark:/48223/pf0000375082',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-ana-uso-racional-da-agua',
    titulo: 'O uso racional da água',
    descricao:
      'Vídeo da Agência Nacional de Águas e Saneamento Básico (ANA) com atitudes do dia a dia para evitar o desperdício de água em casa e na escola, ligando hábitos pessoais à água disponível para todos.',
    formato: 'video',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['agua', 'consumo-e-residuos'],
    idadeMinima: 10,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=JtshF-n-mis',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-ana-agua-e-mudancas-climaticas',
    titulo: 'A água e as mudanças climáticas',
    descricao:
      'Animação curta da ANA que mostra como a mudança do clima altera chuvas, secas e cheias e por que isso muda o planejamento do uso da água no país.',
    formato: 'video',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['clima', 'agua'],
    idadeMinima: 12,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=vEOBmZBBLbw',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-embrapa-geracao-de-energia',
    titulo: 'A geração de energia (Caminho das Águas)',
    descricao:
      'Trecho do documentário Caminho das Águas, da Embrapa, sobre como o Brasil gera eletricidade com seus rios e o que a energia e a irrigação mudaram na vida de comunidades.',
    formato: 'video',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['energia', 'agua'],
    idadeMinima: 13,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=p9hp9-Xz_7w',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-usp-oceanos-ameacados',
    titulo: 'Por que os oceanos estão ameaçados?',
    descricao:
      'Um oceanógrafo do Instituto Oceanográfico da USP explica, em poucos minutos, as principais ameaças ao mar e por que proteger a vida marinha importa para o Brasil.',
    formato: 'video',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['agua', 'biodiversidade', 'clima'],
    idadeMinima: 12,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=4nMwjGggikI',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-embrapa-biodiversidade-agricultura',
    titulo: 'Biodiversidade inspira o desenvolvimento da tecnologia agrícola',
    descricao:
      'Animação da Embrapa e da Unicamp que apresenta plantas, animais e microrganismos como fonte de soluções para cultivos mais resistentes ao clima.',
    formato: 'video',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['biodiversidade', 'alimentacao'],
    idadeMinima: 12,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=XdmQiwdasE8',
    idioma: 'pt-BR',
  },
  {
    slug: 'video-unicef-mobilidade-urbana',
    titulo: 'Mobilidade urbana',
    descricao:
      'Três adolescentes da Cidade Tiradentes, em São Paulo, contam como é se deslocar pela cidade e como os jovens se organizam para pedir transporte mais seguro e acessível. Produção do UNICEF Brasil.',
    formato: 'video',
    licenca: 'TODOS-DIREITOS-RESERVADOS',
    temas: ['cidades', 'agenda-2030'],
    idadeMinima: 10,
    idadeMaxima: 17,
    link: 'https://www.youtube.com/watch?v=Jl5q7kIuh2s',
    idioma: 'pt-BR',
  },
];
