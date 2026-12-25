import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  security: { checkOrigin: false },
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  server: { port: 4321, host: '127.0.0.1' },
  vite: { server: { host: true } }
});
