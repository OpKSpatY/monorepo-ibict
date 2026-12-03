import { ApiProperty } from '@nestjs/swagger';
import { Matches, MaxLength } from 'class-validator';
import { SLUG } from '../../common/validation/slug.js';

export class SlugRecursoDto {
  @ApiProperty({
    description: 'Slug do recurso, o mesmo que aparece na listagem.',
    example: 'simulacao-efeito-estufa',
    maxLength: 160,
    pattern: SLUG.source,
  })
  @MaxLength(160, { message: 'slug deve ter no máximo 160 caracteres.' })
  @Matches(SLUG, { message: 'slug deve ter só letras minúsculas sem acento, números e hífens.' })
  slug: string;
}
