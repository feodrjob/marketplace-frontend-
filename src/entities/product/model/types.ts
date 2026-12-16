import type {
  CategoryResponse,
  ProductImageResponse,
  ProductPageResponse,
  ProductResponse,
} from '@/shared/api/generated/catalog';

export type Category = CategoryResponse;

export type Product = ProductResponse;

export type ProductImageData = ProductImageResponse;

export type ProductListResponse = ProductPageResponse;

export interface ProductFilters {
  q: string;
  category: string;
  priceMin: string;
  priceMax: string;
  sort: string;
  sellerId?: string;
}
