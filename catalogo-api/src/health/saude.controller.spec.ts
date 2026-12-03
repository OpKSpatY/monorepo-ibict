import { Test } from '@nestjs/testing';
import { SaudeController } from './saude.controller.js';

describe('SaudeController', () => {
  it('responde que a API está no ar', async () => {
    const modulo = await Test.createTestingModule({ controllers: [SaudeController] }).compile();

    expect(modulo.get(SaudeController).verificar()).toEqual({ status: 'ok' });
  });
});
