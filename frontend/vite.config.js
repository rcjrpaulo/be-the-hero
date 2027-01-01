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
    // Coverage is always on: `npm test` fails if it drops below 99%.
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
