import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { SLUG } from '../../common/validation/slug.js';

export const LIMITE_PADRAO = 12;
export const LIMITE_MAXIMO = 50;
export const PAGINA_MAXIMA = 10_000;
export const BUSCA_MAXIMA = 100;

const vazioComoAusente = ({ value }: { value: unknown }) => (value === '' ? undefined : value);
const textoAparado = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;
const inteiroDaQuery = ({ value }: { value: unknown }) =>
  typeof value === 'string' && /^\d{1,6}$/.test(value) ? Number(value) : value;

export class ConsultaRecursosDto {
  @ApiPropertyOptional({
    type: String,
    description:
      'Palavras-chave buscadas no título e na descrição, em português e sem diferença de acento. ' +
      'Aceita frase entre aspas, "or" e "-" para excluir. Palavras vazias ("de", "a") são ignoradas; ' +
      'uma busca só com elas não retorna nada. Com busca, os mais relevantes vêm primeiro.',
    example: 'agua',
    maxLength: BUSCA_MAXIMA,
  })
  @Transform(textoAparado)
  @IsOptional()
  @Matches(/^\P{Cc}*$/u, { message: 'q não pode ter caracteres de controle.' })
  @MaxLength(BUSCA_MAXIMA, { message: `q deve ter no máximo ${BUSCA_MAXIMA} caracteres.` })
  @IsString({ message: 'q deve ser informado uma única vez.' })
  q?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Slug do tema (ex.: agua, clima, energia). Vazio equivale a não filtrar.',
    example: 'agua',
    maxLength: 60,
    pattern: SLUG.source,
  })
  @Transform(vazioComoAusente)
  @IsOptional()
  @MaxLength(60, { message: 'tema deve ter no máximo 60 caracteres.' })
  @Matches(SLUG, { message: 'tema deve ser um slug: letras minúsculas sem acento, números e hífens.' })
  @IsString({ message: 'tema deve ser informado uma única vez.' })
  tema?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Slug do formato (ex.: video, jogo, livro). Vazio equivale a não filtrar.',
    example: 'video',
    maxLength: 40,
    pattern: SLUG.source,
  })
  @Transform(vazioComoAusente)
  @IsOptional()
  @MaxLength(40, { message: 'formato deve ter no máximo 40 caracteres.' })
  @Matches(SLUG, { message: 'formato deve ser um slug: letras minúsculas sem acento, números e hífens.' })
  @IsString({ message: 'formato deve ser informado uma única vez.' })
  formato?: string;

  @ApiPropertyOptional({ type: Number, description: 'Página, a partir de 1.', default: 1, minimum: 1, maximum: PAGINA_MAXIMA })
  @Transform(inteiroDaQuery)
  @IsOptional()
  @Min(1, { message: 'page deve ser no mínimo 1.' })
  @Max(PAGINA_MAXIMA, { message: `page deve ser no máximo ${PAGINA_MAXIMA}.` })
  @IsInt({ message: 'page deve ser um único número inteiro, só com dígitos.' })
  page: number = 1;

  @ApiPropertyOptional({
    type: Number,
    description: 'Itens por página.',
    default: LIMITE_PADRAO,
    minimum: 1,
    maximum: LIMITE_MAXIMO,
  })
  @Transform(inteiroDaQuery)
  @IsOptional()
  @Min(1, { message: 'limit deve ser no mínimo 1.' })
  @Max(LIMITE_MAXIMO, { message: `limit deve ser no máximo ${LIMITE_MAXIMO}.` })
  @IsInt({ message: 'limit deve ser um único número inteiro, só com dígitos.' })
  limit: number = LIMITE_PADRAO;
}
