import {
  createAdminProduct,
  createSellerProduct,
  deleteAdminProduct,
  deleteSellerProduct,
  getAdminProduct,
  getSellerProduct,
  listAdminProducts,
  listSellerProducts,
  searchAdminSellers,
  updateAdminProduct,
  updateAdminProductStatus,
  updateSellerProduct,
  updateSellerProductStatus,
} from '@/shared/api/generated/catalog';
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

interface ManagedListParams {
  page: number;
  size: number;
  'f[status]'?: string;
  'f[categoryId]'?: string;
  'f[sellerId]'?: string;
}

function buildListParams(
  filters: ManagedProductFilters,
  page: number,
  size: number
): ManagedListParams {
  const params: ManagedListParams = { page, size };

  if (filters.status !== 'ALL') {
    params['f[status]'] = filters.status;
  }
  if (filters.categoryId) {
    params['f[categoryId]'] = filters.categoryId;
  }
  if (filters.sellerId) {
    params['f[sellerId]'] = filters.sellerId;
  }

  return params;
}

interface StatusVariables {
  id: string;
  status: Extract<ManagedProductStatus, 'ACTIVE' | 'HIDDEN'>;
}

function updateStatus(
  scope: ManagedScope,
  { id, status }: StatusVariables
): Promise<ManagedProduct> {
  return scope === 'admin'
    ? updateAdminProductStatus(id, { status })
    : updateSellerProductStatus(id, { status });
}

/**
 * Тонкая обёртка над Orval-клиентом. Нужна, чтобы:
 * - сохранить моки для локальной разработки без бэкенда;
 * - выбрать seller/admin endpoint по scope;
 * - не размазывать эту развилку по хукам и страницам.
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

    const params = buildListParams(filters, page, size);
    return scope === 'admin' ? listAdminProducts(params) : listSellerProducts(params);
  },

  get: async (scope: ManagedScope, id: string): Promise<ManagedProduct> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.getMockManagedProduct(scope, id);
    }

    return scope === 'admin' ? getAdminProduct(id) : getSellerProduct(id);
  },

  create: async (scope: ManagedScope, input: SaveManagedProductInput): Promise<ManagedProduct> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.createMockManagedProduct(scope, input);
    }

    return scope === 'admin' ? createAdminProduct(input) : createSellerProduct(input);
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

    return scope === 'admin' ? updateAdminProduct(id, input) : updateSellerProduct(id, input);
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

    return updateStatus(scope, { id, status });
  },

  remove: async (scope: ManagedScope, id: string): Promise<void> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      await mocks.deleteMockManagedProduct(scope, id);
      return;
    }

    await (scope === 'admin' ? deleteAdminProduct(id) : deleteSellerProduct(id));
  },

  /**
   * Справочник продавцов для админской формы.
   * Backend отдаёт не больше 100 записей за запрос, поэтому без поиска
   * выбираем первый максимум. Полноценный поиск появится вместе с async-select.
   */
  listSellerOptions: async (): Promise<SellerOption[]> => {
    if (ENV.USE_MOCKS) {
      const mocks = await loadMocks();
      return mocks.listMockSellerOptions();
    }

    const page = await searchAdminSellers({ q: '', page: 0, size: MAX_PAGE_SIZE });
    return page.items;
  },
};
