import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'DEV_');
  const catalogTarget = env.DEV_CATALOG_PROXY_TARGET || 'http://localhost:8083';
  const commerceTarget = env.DEV_COMMERCE_PROXY_TARGET || 'http://localhost:8084';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      open: false,
      proxy: {
        // Локальный compose поднимает сервисы на разных портах.
        '/api/v1/catalog': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/seller/products': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/products': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/sellers': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/favorites': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/reviews': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/moderation': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/seller/moderation': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/reviews': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/reports': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/reports': {
          target: catalogTarget,
          changeOrigin: true,
        },
        '/api/v1/media': {
          target: env.DEV_MEDIA_PROXY_TARGET || 'http://localhost:8082',
          changeOrigin: true,
        },
        '/api/v1/cart': {
          target: commerceTarget,
          changeOrigin: true,
        },
        '/api/v1/wallet': {
          target: commerceTarget,
          changeOrigin: true,
        },
        '/api/v1/orders': {
          target: commerceTarget,
          changeOrigin: true,
        },
        '/api/v1/seller/orders': {
          target: commerceTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/orders': {
          target: commerceTarget,
          changeOrigin: true,
        },
        '/api/v1/admin/wallets': {
          target: commerceTarget,
          changeOrigin: true,
        },
        '/api/v1': {
          target: env.DEV_API_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  };
});
