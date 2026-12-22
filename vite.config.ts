import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// In development, /kiwix/* is forwarded to a running kiwix-serve.
const target = process.env.KIWIX_URL ?? 'http://127.0.0.1:8095';

export default defineConfig({
  plugins: [svelte()],
  server: {
    host: true,
    proxy: {
      '/kiwix': {
        target,
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/kiwix/, ''),
        configure: (proxy) => {
          proxy.on('proxyRes', (res) => {
            const loc = res.headers.location;
            if (loc && loc.startsWith('/')) res.headers.location = '/kiwix' + loc;
          });
        },
      },
    },
  },
  test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
});
