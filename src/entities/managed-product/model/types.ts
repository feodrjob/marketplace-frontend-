import type { Product } from '@/entities/product/model/types';

export type ManagedProductStatus = 'ACTIVE' | 'HIDDEN' | 'ARCHIVED';

export type ManagedScope = 'seller' | 'admin';

/**
 * Товар глазами кабинета: публичный ProductResponse плюс статус,
 * которого нет в витринном контракте.
 */
export interface ManagedProduct extends Product {
  status: ManagedProductStatus;
}

export interface ManagedProductPage {
  items: ManagedProduct[];
  page: number;
  size: number;
  total: number;
}

export interface ManagedProductFilters {
  status: ManagedProductStatus | 'ALL';
  categoryId: string;
  sellerId: string;
}

export interface SaveManagedProductInput {
  title: string;
  categoryId: string;
  price: number;
  description?: string;
  imageIds?: string[];
  /** Только для создания админом: продавец, за которого публикуется товар. */
  sellerId?: string;
}

export interface SellerOption {
  id: string;
  companyName: string | null;
}
