import { defineConfig } from 'prisma/config';
import { carregarEnv } from './src/carregar-env.js';

carregarEnv();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
