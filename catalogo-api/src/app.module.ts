import { Module } from '@nestjs/common';
import { BancoModule } from './banco/banco.module.js';
import { RecursosModule } from './recursos/recursos.module.js';
import { SaudeController } from './saude/saude.controller.js';

@Module({
  imports: [BancoModule, RecursosModule],
  controllers: [SaudeController],
})
export class AppModule {}
