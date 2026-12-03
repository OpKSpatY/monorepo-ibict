import { ApiProperty } from '@nestjs/swagger';
import { FormatoResumoDto, TemaResumoDto } from '../../resources/dto/recurso.dto.js';

export class ListaTemasDto {
  @ApiProperty({ type: [TemaResumoDto] })
  data: TemaResumoDto[];
}

export class ListaFormatosDto {
  @ApiProperty({ type: [FormatoResumoDto] })
  data: FormatoResumoDto[];
}
