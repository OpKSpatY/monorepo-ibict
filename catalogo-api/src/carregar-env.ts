import { existsSync } from 'node:fs';

export function carregarEnv(arquivo = '.env'): void {
  if (existsSync(arquivo)) {
    process.loadEnvFile(arquivo);
  }
}
