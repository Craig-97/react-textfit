import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2020',
  external: ['react'],
  // The styles are added to the page when the package is imported, so there's no stylesheet to load.
  injectStyle: true,
});
