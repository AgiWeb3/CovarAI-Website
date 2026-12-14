import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type UserConfig} from 'vite';

export default defineConfig(() => {
  return {
    build: {
      rollupOptions: { input: { website: path.resolve(__dirname, 'index.html'), console: path.resolve(__dirname, 'console/index.html') } },
    },
    plugins: [
      react(), tailwindcss(),
      {
        name: 'console-development-routes',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url) {
              const url = new URL(req.url, 'http://localhost');
              if (/^\/console(?:\/(?:leads(?:\/[^/]+)?|sales|analytics|crm))?\/?$/.test(url.pathname)) {
                req.url = `/console/index.html${url.search}`;
              } else if (url.pathname.startsWith('/console/') && url.pathname !== '/console/index.html') {
                res.statusCode = 404; res.end('Not found.'); return;
              }
            }
            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/api/admin': {
          target: 'http://127.0.0.1:3002',
          changeOrigin: false,
        },
        '/admin': {
          target: 'http://127.0.0.1:3002',
          changeOrigin: false,
        },
        '/api': {
          target: 'http://127.0.0.1:3002',
          changeOrigin: true,
        },
      },
    },
  } satisfies UserConfig;
});
