import { normalizeProduct } from '@/entities/product/model/normalize';
import {
  blockProduct,
  createAdminProduct,
  createSellerProduct,
  deleteAdminProduct,
  deleteSellerProduct,
  getAdminProduct,
  getSellerProduct,
  listAdminProducts,
  listSellerProducts,
  searchAdminSellers,
  unblockProduct,
  updateAdminProduct,
  updateAdminProductStatus,
  updateAdminProductStock,
  updateSellerProduct,
  updateSellerProductStatus,
  updateSellerProductStock,
} from '@/shared/api/generated/catalog';
import type {
  ManagedProduct,
  ManagedProductFilters,
  ManagedProductPage,
  ManagedProductSort,
  ManagedProductStatus,
  ManagedScope,
  SaveManagedProductInput,
  SellerOption,
} from '../model/types';

const PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

interface ManagedListParams {
  page: number;
  size: number;
  'f[status]'?: string;
  'f[categoryId]'?: string;
  'f[sellerId]'?: string;
  sort?: ManagedProductSort;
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
  if (filters.sort) {
    params.sort = filters.sort;
  }

  return params;
}

function normalizeManagedProduct(product: ManagedProduct): ManagedProduct {
  const normalized = normalizeProduct(product);
  return {
    ...normalized,
    favoritesCount: (normalized as { favoritesCount?: number }).favoritesCount ?? 0,
  };
}

function normalizeManagedPage(page: ManagedProductPage): ManagedProductPage {
  return {
    ...page,
    items: page.items.map(normalizeManagedProduct),
  };
}

/**
 * Тонкая обёртка над Orval-клиентом: выбирает seller/admin endpoint по scope,
 * чтобы не размазывать эту развилку по хукам и страницам.
 */
export const managedProductApi = {
  list: async (
    scope: ManagedScope,
    filters: ManagedProductFilters,
    page = 0,
    size = PAGE_SIZE
  ): Promise<ManagedProductPage> => {
    const params = buildListParams(filters, page, size);
    const result = scope === 'admin' ? listAdminProducts(params) : listSellerProducts(params);
    return normalizeManagedPage(await result);
  },

  get: async (scope: ManagedScope, id: string): Promise<ManagedProduct> => {
    const product = scope === 'admin' ? getAdminProduct(id) : getSellerProduct(id);
    return normalizeManagedProduct(await product);
  },

  create: async (scope: ManagedScope, input: SaveManagedProductInput): Promise<ManagedProduct> => {
    const product = scope === 'admin' ? createAdminProduct(input) : createSellerProduct(input);
    return normalizeManagedProduct(await product);
  },

  update: async (
    scope: ManagedScope,
    id: string,
    input: SaveManagedProductInput
  ): Promise<ManagedProduct> => {
    const product =
      scope === 'admin' ? updateAdminProduct(id, input) : updateSellerProduct(id, input);
    return normalizeManagedProduct(await product);
  },

  updateStatus: async (
    scope: ManagedScope,
    id: string,
    status: Extract<ManagedProductStatus, 'ACTIVE' | 'HIDDEN'>
  ): Promise<ManagedProduct> => {
    const product =
      scope === 'admin'
        ? updateAdminProductStatus(id, { status })
        : updateSellerProductStatus(id, { status });
    return normalizeManagedProduct(await product);
  },

  updateStock: async (scope: ManagedScope, id: string, stock: number): Promise<ManagedProduct> => {
    const product =
      scope === 'admin'
        ? updateAdminProductStock(id, { stock })
        : updateSellerProductStock(id, { stock });
    return normalizeManagedProduct(await product);
  },

  remove: async (scope: ManagedScope, id: string): Promise<void> => {
    await (scope === 'admin' ? deleteAdminProduct(id) : deleteSellerProduct(id));
  },

  block: async (id: string, reason: string): Promise<ManagedProduct> => {
    return normalizeManagedProduct(await blockProduct(id, { reason }));
  },

  unblock: async (id: string): Promise<ManagedProduct> => {
    return normalizeManagedProduct(await unblockProduct(id));
  },

  /**
   * Справочник продавцов для админской формы.
   * Backend отдаёт не больше 100 записей за запрос, поэтому без поиска
   * выбираем первый максимум. Полноценный поиск появится вместе с async-select.
   */
  listSellerOptions: async (): Promise<SellerOption[]> => {
    const page = await searchAdminSellers({ q: '', page: 0, size: MAX_PAGE_SIZE });
    return page.items;
  },
};
