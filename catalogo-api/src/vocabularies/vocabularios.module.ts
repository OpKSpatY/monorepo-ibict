import { Module } from '@nestjs/common';
import { VocabulariosController } from './vocabularios.controller.js';
import { VocabulariosService } from './vocabularios.service.js';

@Module({
  controllers: [VocabulariosController],
  providers: [VocabulariosService],
})
export class VocabulariosModule {}
