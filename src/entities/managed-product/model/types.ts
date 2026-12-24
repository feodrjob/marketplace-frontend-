import type {
  ListSellerProductsParams,
  ManagedProductPageResponse,
  ManagedProductResponse,
  SaveProductRequest,
  SellerOptionResponse,
} from '@/shared/api/generated/catalog';

export type ManagedProductStatus = ManagedProductResponse['status'];

export type ManagedProductSort = NonNullable<ListSellerProductsParams['sort']>;

export type ManagedScope = 'seller' | 'admin';

/** Товар глазами кабинета: публичные поля плюс статус модерации. */
export type ManagedProduct = ManagedProductResponse;

export type ManagedProductPage = ManagedProductPageResponse;

export interface ManagedProductFilters {
  status: ManagedProductStatus | 'ALL';
  categoryId: string;
  sellerId: string;
  sort?: ManagedProductSort | '';
}

export type SaveManagedProductInput = SaveProductRequest;

export type SellerOption = SellerOptionResponse;

export interface SellerSelectOption {
  value: string;
  label: string;
}
