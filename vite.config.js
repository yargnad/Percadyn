import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/native-api': {
        target: 'http://127.0.0.1:47820',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/native-api/, '/api')
      }
    },
    fs: {
      allow: ['..', '.']
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
});
