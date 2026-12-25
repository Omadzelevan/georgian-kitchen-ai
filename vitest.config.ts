import { defineConfig } from 'vitest/config';
import path from 'node:path';

// Vitest runs the pure-logic unit tests in Node (no DOM needed).
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'src/lib/errors.ts',
        'src/lib/ingredientMatch.ts',
        'src/lib/locale.ts',
        'src/lib/scaling.ts',
        'src/lib/schemas.ts',
        'src/lib/shopping.ts',
        'src/lib/utils.ts',
        'src/lib/video.ts',
      ],
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 80,
        lines: 90,
      },
    },
  },
});
