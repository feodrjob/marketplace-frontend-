import { AxiosError, type AxiosResponse } from 'axios';
import {
  cloneMockProduct,
  ensureMockSeller,
  findMockCategory,
  findMockSeller,
  MOCK_SELLERS,
  type MockProduct,
  mockProducts,
  persistMockProducts,
} from '@/entities/product/api/productStore';
import { getMockCurrentUser } from '@/entities/user/api/authMocks';
import type {
  ManagedProduct,
  ManagedProductFilters,
  ManagedProductPage,
  ManagedProductStatus,
  ManagedScope,
  SaveManagedProductInput,
  SellerOption,
} from '../model/types';

function httpError(status: number, detail: string, details?: Record<string, string>): AxiosError {
  const response = {
    data: {
      type: 'about:blank',
      title: detail,
      detail,
      status,
      ...(details ? { details } : {}),
    },
    status,
    statusText: '',
    headers: {},
    config: {},
  } as AxiosResponse;

  return new AxiosError(detail, String(status), undefined, undefined, response);
}

function requireUser(scope: ManagedScope) {
  const user = getMockCurrentUser();

  if (!user) {
    throw httpError(401, 'Требуется вход в аккаунт');
  }
  if (scope === 'seller' && user.role !== 'SELLER') {
    throw httpError(403, 'Раздел доступен только продавцам');
  }
  if (scope === 'admin' && user.role !== 'ADMIN') {
    throw httpError(403, 'Раздел доступен только администраторам');
  }

  return user;
}

function findOwnedProduct(id: string, scope: ManagedScope, userId: string): MockProduct {
  const product = mockProducts.find((item) => item.id === id);

  if (!product) {
    throw httpError(404, 'Товар не найден');
  }
  if (scope === 'seller' && product.sellerId !== userId) {
    throw httpError(403, 'Нельзя изменить чужой товар');
  }

  return product;
}

function validateInput(input: SaveManagedProductInput) {
  const title = input.title?.trim() ?? '';

  if (!title) {
    throw httpError(422, 'Проверьте поля товара', { title: 'Укажите название' });
  }
  if (!Number.isInteger(input.price) || input.price <= 0) {
    throw httpError(422, 'Проверьте поля товара', {
      price: 'Цена должна быть целым числом больше 0',
    });
  }

  const category = findMockCategory(input.categoryId ?? '');
  if (!category) {
    throw httpError(422, 'Проверьте поля товара', {
      categoryId: 'Категория не найдена',
    });
  }

  return { title, category };
}

export async function listMockManagedProducts(
  scope: ManagedScope,
  filters: ManagedProductFilters,
  page = 0,
  size = 20
): Promise<ManagedProductPage> {
  const user = requireUser(scope);

  let items = mockProducts.filter((product) => scope === 'admin' || product.sellerId === user.id);

  if (filters.status !== 'ALL') {
    items = items.filter((product) => product.status === filters.status);
  }
  if (filters.categoryId) {
    items = items.filter((product) => product.categoryId === filters.categoryId);
  }
  if (filters.sellerId) {
    items = items.filter((product) => product.sellerId === filters.sellerId);
  }

  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const safePage = Math.max(0, page);
  const safeSize = Math.min(100, Math.max(1, size));
  const start = safePage * safeSize;

  return {
    items: sorted.slice(start, start + safeSize).map(cloneMockProduct),
    page: safePage,
    size: safeSize,
    total: sorted.length,
  };
}

export async function getMockManagedProduct(
  scope: ManagedScope,
  id: string
): Promise<ManagedProduct> {
  const user = requireUser(scope);
  return cloneMockProduct(findOwnedProduct(id, scope, user.id));
}

export async function createMockManagedProduct(
  scope: ManagedScope,
  input: SaveManagedProductInput
): Promise<ManagedProduct> {
  const user = requireUser(scope);
  const { title, category } = validateInput(input);

  let sellerId = user.id;
  let companyName = user.companyName ?? findMockSeller(user.id)?.companyName;

  if (scope === 'admin') {
    const requestedSellerId = input.sellerId?.trim();

    if (!requestedSellerId) {
      throw httpError(422, 'Проверьте поля товара', {
        sellerId: 'Выберите продавца',
      });
    }

    const seller = findMockSeller(requestedSellerId);
    if (!seller) {
      throw httpError(422, 'Проверьте поля товара', {
        sellerId: 'Продавец не найден',
      });
    }

    sellerId = seller.id;
    companyName = seller.companyName;
  }

  companyName = companyName ?? 'Мой магазин';
  ensureMockSeller({ id: sellerId, companyName });

  const now = new Date().toISOString();
  const product: MockProduct = {
    id: `product-${Date.now()}`,
    title,
    description: input.description?.trim() || null,
    price: input.price,
    categoryId: category.id,
    categoryName: category.name,
    categorySlug: category.slug,
    images: (input.imageIds ?? []).map((mediaId, index) => ({
      mediaId,
      sortOrder: index,
    })),
    sellerId,
    companyName,
    sellerDescription: null,
    createdAt: now,
    updatedAt: now,
    status: 'ACTIVE',
    hasOrders: false,
  };

  mockProducts.unshift(product);
  persistMockProducts();
  return cloneMockProduct(product);
}

export async function updateMockManagedProduct(
  scope: ManagedScope,
  id: string,
  input: SaveManagedProductInput
): Promise<ManagedProduct> {
  const user = requireUser(scope);
  const product = findOwnedProduct(id, scope, user.id);
  const { title, category } = validateInput(input);

  product.title = title;
  product.description = input.description?.trim() || null;
  product.price = input.price;
  product.categoryId = category.id;
  product.categoryName = category.name;
  product.categorySlug = category.slug;

  if (input.imageIds) {
    product.images = input.imageIds.map((mediaId, index) => ({
      mediaId,
      sortOrder: index,
    }));
  }

  product.updatedAt = new Date().toISOString();
  persistMockProducts();
  return cloneMockProduct(product);
}

export async function setMockManagedProductStatus(
  scope: ManagedScope,
  id: string,
  status: Extract<ManagedProductStatus, 'ACTIVE' | 'HIDDEN'>
): Promise<ManagedProduct> {
  const user = requireUser(scope);
  const product = findOwnedProduct(id, scope, user.id);

  if (product.status === 'ARCHIVED') {
    throw httpError(409, 'Архивированный товар нельзя опубликовать или скрыть');
  }

  product.status = status;
  product.updatedAt = new Date().toISOString();
  persistMockProducts();
  return cloneMockProduct(product);
}

export async function deleteMockManagedProduct(scope: ManagedScope, id: string): Promise<void> {
  const user = requireUser(scope);
  const product = findOwnedProduct(id, scope, user.id);

  if (product.hasOrders) {
    product.status = 'ARCHIVED';
    product.updatedAt = new Date().toISOString();
    persistMockProducts();
    throw httpError(409, 'Товар есть в заказах и переведён в архив');
  }

  const index = mockProducts.findIndex((item) => item.id === id);
  mockProducts.splice(index, 1);
  persistMockProducts();
}

export async function listMockSellerOptions(): Promise<SellerOption[]> {
  const sellers = new Map<string, SellerOption>();

  for (const seller of MOCK_SELLERS) {
    sellers.set(seller.id, {
      sellerId: seller.id,
      companyName: seller.companyName,
      email: null,
    });
  }
  // Продавец мог появиться после создания товара и не попасть в справочник.
  for (const product of mockProducts) {
    if (!sellers.has(product.sellerId)) {
      sellers.set(product.sellerId, {
        sellerId: product.sellerId,
        companyName: product.companyName ?? product.sellerId,
        email: null,
      });
    }
  }

  return [...sellers.values()].sort((a, b) => a.companyName.localeCompare(b.companyName, 'ru'));
}
