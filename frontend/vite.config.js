import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    // Cobertura sempre ligada: `npm test` falha se ficar abaixo de 99%.
    coverage: {
      enabled: true,
      provider: 'v8',
      reporter: [['text', { skipFull: false }]],
      include: ['src/**/*.{js,jsx}'],
      thresholds: {
        statements: 99,
        branches: 99,
        functions: 99,
        lines: 99,
      },
    },
  },
});
