import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    setupFiles: ['./src/utils/__tests__/setup.js'],
    include: ['src/**/__tests__/**/*.test.js'],
  },
});
