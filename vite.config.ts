import { Agent } from 'node:https';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const apiProxy = {
  '/api': {
    target: 'https://gof.zzb.cx',
    changeOrigin: true,
    secure: true,
    // The catalog connection resets with TLS 1.3 on some networks.
    agent: new Agent({ minVersion: 'TLSv1.2', maxVersion: 'TLSv1.2' }),
  },
};

export default defineConfig(({ mode }) => {
  const api = loadEnv(mode, '.', 'VITE_').VITE_API_URL ?? (mode === 'production' ? '../../api' : '/api');
  return {
    base: './',
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(api),
    },
    plugins: [react(), {
      name: 'preload-catalog',
      transformIndexHtml() {
        return ['products', 'categories', 'stock', 'offers', 'shop', 'home'].map(file => ({
          tag: 'link',
          injectTo: 'head',
          attrs: { rel: 'preload', as: 'fetch', crossorigin: '', href: api.replace(/\/+$/, '') + '/' + file + '.json' },
        }));
      },
    }],
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
  };
});
