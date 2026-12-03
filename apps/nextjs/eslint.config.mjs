import { nextConfig } from '@sightlab/eslint-config/next';
import { defineConfig } from 'eslint/config';

export default defineConfig(nextConfig, {
  languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
});
