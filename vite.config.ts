import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'DEV_');
  return {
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
          target: env.DEV_CATALOG_PROXY_TARGET || 'http://localhost:8083',
          changeOrigin: true
        },
        '/api/v1/seller': {
          target: env.DEV_CATALOG_PROXY_TARGET || 'http://localhost:8083',
          changeOrigin: true
        },
        '/api/v1/admin': {
          target: env.DEV_CATALOG_PROXY_TARGET || 'http://localhost:8083',
          changeOrigin: true
        },
        '/api/v1/media': {
          target: env.DEV_MEDIA_PROXY_TARGET || 'http://localhost:8082',
          changeOrigin: true
        },
        '/api/v1': {
          target: env.DEV_API_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true
        }
      }
    }
  };
});
