import { defineConfig } from 'orval';

/**
 * Бэкенд отдаёт общие operationId вроде get/update/all, поэтому без явных имён
 * Orval сгенерировал бы useGet, useGet1 и useUpdate. Соответствие держим здесь,
 * чтобы сгенерированный клиент оставался читаемым.
 */
const MANAGED_OPERATION_NAMES: Record<string, string> = {
  'GET /api/v1/admin/products': 'listAdminProducts',
  'POST /api/v1/admin/products': 'createAdminProduct',
  'GET /api/v1/admin/products/{id}': 'getAdminProduct',
  'PUT /api/v1/admin/products/{id}': 'updateAdminProduct',
  'DELETE /api/v1/admin/products/{id}': 'deleteAdminProduct',
  'PATCH /api/v1/admin/products/{id}/status': 'updateAdminProductStatus',
  'GET /api/v1/seller/products': 'listSellerProducts',
  'POST /api/v1/seller/products': 'createSellerProduct',
  'GET /api/v1/seller/products/{id}': 'getSellerProduct',
  'PUT /api/v1/seller/products/{id}': 'updateSellerProduct',
  'DELETE /api/v1/seller/products/{id}': 'deleteSellerProduct',
  'PATCH /api/v1/seller/products/{id}/status': 'updateSellerProductStatus',
  'PATCH /api/v1/seller/products/{id}/stock': 'updateSellerProductStock',
  'PATCH /api/v1/admin/products/{id}/stock': 'updateAdminProductStock',
  'GET /api/v1/admin/sellers': 'searchAdminSellers',
};

const MANAGED_OPERATION_IDS: Record<string, string> = {
  all: 'listAdminProducts',
  create: 'createAdminProduct',
  get: 'getAdminProduct',
  update: 'updateAdminProduct',
  delete: 'deleteAdminProduct',
  status: 'updateSellerProductStatus',
  own: 'listSellerProducts',
  create_1: 'createSellerProduct',
  get_1: 'getSellerProduct',
  update_1: 'updateSellerProduct',
  delete_1: 'deleteSellerProduct',
  status_1: 'updateAdminProductStatus',
  stock: 'updateSellerProductStock',
  stock_1: 'updateAdminProductStock',
  search: 'searchAdminSellers',
};

function operationName(
  operation: { operationId?: string },
  route: string,
  verb: string
): string {
  const byRoute = MANAGED_OPERATION_NAMES[`${verb.toUpperCase()} ${route}`];
  if (byRoute) {
    return byRoute;
  }

  const operationId = operation.operationId ?? 'operation';
  return MANAGED_OPERATION_IDS[operationId] ?? operationId;
}

export default defineConfig({
  auth: {
    input: {
      target: './openapi/auth.yaml',
    },
    output: {
      target: './src/shared/api/generated/auth.ts',
      client: 'react-query',
      httpClient: 'axios',
      mode: 'single',
      override: {
        mutator: {
          path: './src/shared/api/orvalClient.ts',
          name: 'orvalClient',
        },
      },
    },
  },
  catalog: {
    input: {
      target: './openapi/catalog.yaml',
    },
    output: {
      target: './src/shared/api/generated/catalog.ts',
      client: 'react-query',
      httpClient: 'axios',
      mode: 'single',
      override: {
        operationName,
        mutator: {
          path: './src/shared/api/orvalClient.ts',
          name: 'orvalClient',
        },
      },
    },
  },
  media: {
    input: {
      target: './openapi/media.yaml',
    },
    output: {
      target: './src/shared/api/generated/media.ts',
      client: 'react-query',
      httpClient: 'axios',
      mode: 'single',
      override: {
        mutator: {
          path: './src/shared/api/orvalClient.ts',
          name: 'orvalClient',
        },
      },
    },
  },
  commerce: {
    input: {
      target: './openapi/commerce.yaml',
    },
    output: {
      target: './src/shared/api/generated/commerce.ts',
      client: 'react-query',
      httpClient: 'axios',
      mode: 'single',
      override: {
        mutator: {
          path: './src/shared/api/orvalClient.ts',
          name: 'orvalClient',
        },
      },
    },
  },
});
