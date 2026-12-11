import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3000,
    open: false,
    proxy: {
      // Локальный compose поднимает сервисы на разных портах.
      '/api/v1/catalog': {
        target: process.env.VITE_CATALOG_URL || 'http://localhost:8083',
        changeOrigin: true
      },
      '/api/v1/seller': {
        target: process.env.VITE_CATALOG_URL || 'http://localhost:8083',
        changeOrigin: true
      },
      '/api/v1/admin': {
        target: process.env.VITE_CATALOG_URL || 'http://localhost:8083',
        changeOrigin: true
      },
      '/api/v1/media': {
        target: process.env.VITE_MEDIA_URL || 'http://localhost:8082',
        changeOrigin: true
      },
      '/api/v1': {
        target: process.env.VITE_BACKEND_URL || 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
});
