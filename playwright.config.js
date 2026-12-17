import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173', locale: 'es-ES' },
  webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: true },
});
