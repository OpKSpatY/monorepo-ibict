import { Module } from '@nestjs/common';
import { BancoModule } from './database/banco.module.js';
import { RecursosModule } from './resources/recursos.module.js';
import { SaudeController } from './health/saude.controller.js';

@Module({
  imports: [BancoModule, RecursosModule],
  controllers: [SaudeController],
})
export class AppModule {}
