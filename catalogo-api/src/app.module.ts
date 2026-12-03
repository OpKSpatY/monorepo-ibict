import { Module } from '@nestjs/common';
import { BancoModule } from './database/banco.module.js';
import { RecursosModule } from './resources/recursos.module.js';
import { SaudeController } from './health/saude.controller.js';
import { VocabulariosModule } from './vocabularies/vocabularios.module.js';

@Module({
  imports: [BancoModule, RecursosModule, VocabulariosModule],
  controllers: [SaudeController],
})
export class AppModule {}
