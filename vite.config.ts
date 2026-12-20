import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Forms in dev: run `npm run dev:forms` (Cloudflare Pages Functions) next to `npm run dev`.
      // changeOrigin stays off so the function sees the same host as the browser's Origin.
      '/api': { target: 'http://localhost:8788', changeOrigin: false },
    },
  },
});
