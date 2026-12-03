import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    fileParallelism: false,
    projects: [
      { extends: true, test: { name: 'unitarios', include: ['**/*.spec.ts'] } },
      {
        extends: true,
        test: { name: 'e2e', include: ['**/*.e2e-spec.ts'], setupFiles: ['./test/carregar-env.ts'] },
      },
    ],
    coverage: {
      include: ['src/**/*.ts', 'prisma/seed/**/*.ts'],
      exclude: ['src/generated/**', 'src/main.ts', '**/*.spec.ts'],
      reporter: ['text', 'html'],
      thresholds: { lines: 95, branches: 85, functions: 95, statements: 95 },
    },
  },
});
