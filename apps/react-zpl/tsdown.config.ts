import { defineConfig } from 'tsdown';

export default defineConfig({
  format: ['esm', 'cjs'],
  fixedExtension: false,
  attw: { profile: 'strict', level: 'error' },
});
