import type { AxiosRequestConfig } from 'axios';
import type { CategoryResponse } from '@/shared/api/generated/catalog';
import type { Product, ProductFilters, ProductListResponse } from '../model/types';
import { cloneMockProduct, MOCK_CATEGORIES, type MockCategory, mockProducts } from './productStore';

const PAGE_SIZE = 20;

function parseBound(value: string): number | null {
  const number = Number(value.trim());
  return Number.isFinite(number) && number > 0 ? number : null;
}

function queryWords(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

function matchesQuery(product: Product, words: string[]): boolean {
  if (words.length === 0) {
    return true;
  }

  const haystack = `${product.title} ${product.description ?? ''}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

function relevanceScore(product: Product, words: string[]): number {
  const title = product.title.toLowerCase();
  const description = (product.description ?? '').toLowerCase();

  return words.reduce((score, word) => {
    return score + (title.includes(word) ? 3 : 0) + (description.includes(word) ? 1 : 0);
  }, 0);
}

export async function getMockProducts(
  filters: ProductFilters,
  page = 0,
  size = PAGE_SIZE
): Promise<ProductListResponse> {
  const minPrice = parseBound(filters.priceMin);
  const maxPrice = parseBound(filters.priceMax);
  const words = queryWords(filters.q);

  const filtered = mockProducts.filter((item) => {
    // Публичная витрина показывает только активные товары.
    if (item.status !== 'ACTIVE') {
      return false;
    }
    if (filters.category !== 'all' && item.categorySlug !== filters.category) {
      return false;
    }
    if (minPrice !== null && item.price < minPrice) {
      return false;
    }
    if (maxPrice !== null && item.price > maxPrice) {
      return false;
    }
    return matchesQuery(item, words);
  });

  const sorted = [...filtered].sort((a, b) => {
    if (filters.sort === 'price,asc') {
      return a.price - b.price;
    }
    if (filters.sort === 'price,desc') {
      return b.price - a.price;
    }
    if (filters.sort === 'createdAt,asc') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (filters.sort === 'createdAt,desc') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }

    if (words.length > 0) {
      const scoreDiff = relevanceScore(b, words) - relevanceScore(a, words);
      if (scoreDiff !== 0) {
        return scoreDiff;
      }
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const safePage = Math.max(0, page);
  const safeSize = Math.max(1, size);
  const start = safePage * safeSize;
  const items = sorted.slice(start, start + safeSize).map(cloneMockProduct);

  return {
    items,
    page: safePage,
    size: safeSize,
    total: sorted.length,
  };
}

export async function getMockProduct(id: string): Promise<Product> {
  const product = mockProducts.find((item) => item.id === id && item.status === 'ACTIVE');
  if (!product) {
    throw new Error('Товар не найден');
  }
  return cloneMockProduct(product);
}

function parseMockFilters(params: Record<string, unknown>): ProductFilters {
  const rawPrice = String(params['f[price]'] ?? '');
  const [rawMin = '', rawMax = ''] = rawPrice.split(',');

  return {
    q: String(params.q ?? ''),
    category: String(params['f[category]'] ?? 'all'),
    priceMin: rawMin && rawMin !== '0' ? rawMin : '',
    priceMax: rawMax && rawMax !== '999999999' ? rawMax : '',
    sort: String(params.sort ?? ''),
  };
}

function buildCategoryTree(): CategoryResponse[] {
  const byParent = new Map<string | null, MockCategory[]>();

  for (const category of MOCK_CATEGORIES) {
    const siblings = byParent.get(category.parentId) ?? [];
    siblings.push(category);
    byParent.set(category.parentId, siblings);
  }

  const toResponse = (category: MockCategory): CategoryResponse => ({
    id: category.id,
    parentId: category.parentId,
    name: category.name,
    slug: category.slug,
    sortOrder: category.sortOrder,
    children: (byParent.get(category.id) ?? [])
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .map(toResponse),
  });

  return (byParent.get(null) ?? [])
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(toResponse);
}

/**
 * Отвечает на запросы сгенерированных Orval-хуков каталога, пока включены моки.
 * Живёт только в dev: модуль подгружается динамически из main.tsx.
 */
export async function respondToProductMock(config: AxiosRequestConfig): Promise<unknown> {
  const url = config.url ?? '';
  const method = (config.method ?? 'get').toUpperCase();

  if (method === 'GET' && url === '/api/v1/catalog/categories') {
    return buildCategoryTree();
  }

  if (method === 'GET' && url === '/api/v1/catalog/products') {
    const params = (config.params ?? {}) as Record<string, unknown>;
    const page = Number(params.page ?? 0);
    const size = Number(params.size ?? PAGE_SIZE);
    return getMockProducts(parseMockFilters(params), page, size);
  }

  if (method === 'GET' && url.startsWith('/api/v1/catalog/products/')) {
    const id = decodeURIComponent(url.split('/').pop() ?? '');
    return getMockProduct(id);
  }

  throw new Error(`Нет мока для ${method} ${url}`);
}
