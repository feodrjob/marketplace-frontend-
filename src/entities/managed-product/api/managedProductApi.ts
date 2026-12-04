import { apiClient } from '@/shared/api';
import { ENV } from '@/shared/config';
import type {
  ManagedProduct,
  ManagedProductFilters,
  ManagedProductPage,
  ManagedProductStatus,
  ManagedScope,
  SaveManagedProductInput,
  SellerOption,
} from '../model/types';

const PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

async function loadMocks() {
  return import('./managedProductMocks');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isManagedProductStatus(value: unknown): value is ManagedProductStatus {
  return value === 'ACTIVE' || value === 'HIDDEN' || value === 'ARCHIVED';
}

function isManagedProduct(value: unknown): value is ManagedProduct {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.price === 'number' &&
    typeof value.categoryId === 'string' &&
    typeof value.categoryName === 'string' &&
    typeof value.categorySlug === 'string' &&
    Array.isArray(value.images) &&
    typeof value.sellerId === 'string' &&
    (value.companyName === null || typeof value.companyName === 'string') &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    isManagedProductStatus(value.status)
  );
}

function isManagedProductPage(value: unknown): value is ManagedProductPage {
  if (!isRecord(value)) {
    return false;
  }

  return (
    Array.isArray(value.items) &&
    value.items.every(isManagedProduct) &&
    typeof value.page === 'number' &&
    typeof value.size === 'number' &&
    typeof value.total === 'number'
  );
}

function parseProduct(value: unknown): ManagedProduct {
  if (!isManagedProduct(value)) {
    throw new Error('Некорректный ответ API: ожидался товар кабинета');
  }
  return value;
}

function parsePage(value: unknown): ManagedProductPage {
  if (!isManagedProductPage(value)) {
    throw new Error('Некорректный ответ API: ожидался список товаров');
  }
  return value;
}

function buildListParams(
  filters: ManagedProductFilters,
  page: number,
  size: number
): Record<string, string | number> {
  const params: Record<string, string | number> = { page, size };

  if (filters.status !== 'ALL') {
    params.status = filters.status;
  }
  if (filters.categoryId) {
    params['f[categoryId]'] = filters.categoryId;
  }
  if (filters.sellerId) {
    params['f[sellerId]'] = filters.sellerId;
  }

  return params;
}

/**
 * Временный адаптер под US-3.2–3.4.
 *
 * OpenAPI этих ручек ещё нет, поэтому вызовы написаны руками по
 * api_specification.md. Когда бэкенд отдаст контракт, здесь появится
 * сгенерированный Orval-клиент, а этот файл можно будет удалить.
 */
export const managedProductApi = {
  list: async (
    scope: ManagedScope,
    filters: ManagedProductFilters,
    page = 0,
    size = PAGE_SIZE
  ): Promise<ManagedProductPage> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.listMockManagedProducts(scope, filters, page, size);
    }

    const response = await apiClient.get<unknown>(`/${scope}/products`, {
      params: buildListParams(filters, page, size),
    });

    return parsePage(response.data);
  },

  get: async (scope: ManagedScope, id: string): Promise<ManagedProduct> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.getMockManagedProduct(scope, id);
    }

    // Отдельного GET /{scope}/products/{id} в контракте нет, поэтому ищем
    // товар на первой странице списка. Достаточно для MVP, позже заменим.
    const response = await apiClient.get<unknown>(`/${scope}/products`, {
      params: { size: MAX_PAGE_SIZE },
    });
    const page = parsePage(response.data);
    const product = page.items.find((item) => item.id === id);

    if (!product) {
      throw new Error('Товар не найден');
    }

    return product;
  },

  create: async (scope: ManagedScope, input: SaveManagedProductInput): Promise<ManagedProduct> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.createMockManagedProduct(scope, input);
    }

    const response = await apiClient.post<unknown>(`/${scope}/products`, input);
    return parseProduct(response.data);
  },

  update: async (
    scope: ManagedScope,
    id: string,
    input: SaveManagedProductInput
  ): Promise<ManagedProduct> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.updateMockManagedProduct(scope, id, input);
    }

    const response = await apiClient.put<unknown>(`/${scope}/products/${id}`, input);
    return parseProduct(response.data);
  },

  updateStatus: async (
    scope: ManagedScope,
    id: string,
    status: Extract<ManagedProductStatus, 'ACTIVE' | 'HIDDEN'>
  ): Promise<ManagedProduct> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.setMockManagedProductStatus(scope, id, status);
    }

    // В документированном контракте PATCH статуса есть только у продавца.
    // Админский путь — временная договорённость до появления контракта.
    const path =
      scope === 'admin' ? `/admin/products/${id}/status` : `/seller/products/${id}/status`;
    const response = await apiClient.patch<unknown>(path, { status });
    return parseProduct(response.data);
  },

  remove: async (scope: ManagedScope, id: string): Promise<void> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      await mocks.deleteMockManagedProduct(scope, id);
      return;
    }

    await apiClient.delete(`/${scope}/products/${id}`);
  },

  /**
   * Временный список продавцов для админской формы.
   * В моках отдаём фиксированный справочник, в реальном режиме собираем
   * продавцов из /admin/products. Заменим, когда появится /admin/sellers.
   */
  listSellerOptions: async (): Promise<SellerOption[]> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.listMockSellerOptions();
    }

    const response = await apiClient.get<unknown>('/admin/products', {
      params: { size: MAX_PAGE_SIZE },
    });
    const page = parsePage(response.data);
    const sellers = new Map<string, SellerOption>();

    for (const product of page.items) {
      if (!sellers.has(product.sellerId)) {
        sellers.set(product.sellerId, {
          id: product.sellerId,
          companyName: product.companyName,
        });
      }
    }

    return [...sellers.values()];
  },
};
