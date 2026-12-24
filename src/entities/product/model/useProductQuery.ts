import { useQuery } from '@tanstack/react-query';
import { getCatalogProduct, getGetCatalogProductQueryKey } from '@/shared/api/generated/catalog';
import { normalizeProduct } from './normalize';
import type { Product } from './types';

export function useProductQuery(id: string | undefined) {
  return useQuery<Product>({
    queryKey: getGetCatalogProductQueryKey(id ?? ''),
    queryFn: async ({ signal }) =>
      normalizeProduct(await getCatalogProduct(id as string, undefined, signal)),
    enabled: Boolean(id),
    retry: false,
    // Страница товара показывает ошибку сама (404, нет сети, 5xx),
    // чтобы не подменять весь экран общим ErrorBoundary.
    throwOnError: false,
  });
}
