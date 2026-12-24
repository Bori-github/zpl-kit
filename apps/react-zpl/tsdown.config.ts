import { defineConfig } from 'tsdown';

export default defineConfig({
  format: ['esm', 'cjs'],
  fixedExtension: false,
  exports: true,
  attw: { profile: 'strict', level: 'error' },
});
