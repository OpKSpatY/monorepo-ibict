import { ApiProperty } from '@nestjs/swagger';
import { MetaPaginacaoDto } from '../../common/pagination/meta-paginacao.dto.js';
import type { Pagina } from '../../common/pagination/paginacao.js';

export class TemaResumoDto {
  @ApiProperty({ example: 'clima' })
  slug: string;

  @ApiProperty({ example: 'Clima' })
  nome: string;
}

export class FormatoResumoDto {
  @ApiProperty({ example: 'simulacao' })
  slug: string;

  @ApiProperty({ example: 'Simulação interativa' })
  nome: string;
}

export class LicencaDto {
  @ApiProperty({ example: 'CC-BY-NC-4.0' })
  codigo: string;

  @ApiProperty({ example: 'Creative Commons Atribuição-NãoComercial 4.0 Internacional' })
  nome: string;

  @ApiProperty({ type: String, nullable: true, example: 'https://creativecommons.org/licenses/by-nc/4.0/deed.pt-br' })
  url: string | null;
}

export class RecursoDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'simulacao-efeito-estufa' })
  slug: string;

  @ApiProperty({ example: 'Efeito Estufa' })
  titulo: string;

  @ApiProperty({ example: 'Simulação interativa do PhET (Universidade do Colorado) em que se muda a quantidade de gases de efeito estufa e se observa a temperatura do planeta.' })
  descricao: string;

  @ApiProperty({ type: FormatoResumoDto })
  formato: FormatoResumoDto;

  @ApiProperty({ type: [TemaResumoDto] })
  temas: TemaResumoDto[];

  @ApiProperty({ description: 'Idade mínima recomendada, em anos.', example: 11 })
  idadeMinima: number;

  @ApiProperty({ type: Number, nullable: true, description: 'Idade máxima recomendada; null quando não há limite.', example: 17 })
  idadeMaxima: number | null;

  @ApiProperty({ example: 'https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect' })
  link: string;

  @ApiProperty({ description: 'Idioma do conteúdo em BCP 47.', example: 'pt-BR' })
  idioma: string;

  @ApiProperty({ type: LicencaDto })
  licenca: LicencaDto;
}

export class PaginaRecursosDto implements Pagina<RecursoDto> {
  @ApiProperty({ type: [RecursoDto] })
  data: RecursoDto[];

  @ApiProperty({ type: MetaPaginacaoDto })
  meta: MetaPaginacaoDto;
}
