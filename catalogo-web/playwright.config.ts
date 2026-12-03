import { defineConfig, devices } from '@playwright/test';

const PORTA = 4310;
const ENDERECO = `http://localhost:${PORTA}`;
const EM_CI = Boolean(process.env['CI']);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: EM_CI,
  retries: EM_CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: ENDERECO,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'celular-360',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 } },
    },
    {
      name: 'desktop-1440',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `npx ng serve --port ${PORTA} --no-live-reload`,
    url: ENDERECO,
    reuseExistingServer: !EM_CI,
    timeout: 180_000,
  },
});
