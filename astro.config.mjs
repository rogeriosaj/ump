// @ts-check
import { defineConfig } from 'astro/config';

// No GitHub Actions, SITE e BASE_PATH vêm do workflow (usuario.github.io/nome-do-repo).
// Localmente o site roda na raiz.
export default defineConfig({
  site: process.env.SITE ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
});
