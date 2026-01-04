import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['apps/ng-editor/src/app/**/*.spec.ts', 'libs/src/**/*.spec.ts'],
    exclude: [
      'apps/ng-editor/src/app/e2e/**',
      'apps/ng-editor/src/app/app.spec.ts',
    ],
    coverage: {
      reporter: ['text', 'lcov'],
      exclude: ['**/e2e/**', 'apps/ng-editor/src/app/app.spec.ts'],
    },
  },
});
