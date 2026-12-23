import { useQuery } from '@tanstack/react-query';
import {
  getListCatalogProductsQueryKey,
  type ListCatalogProductsParams,
  listCatalogProducts,
} from '@/shared/api/generated/catalog';
import { normalizeProductPage } from './normalize';
import type { ProductListResponse } from './types';

export function useCategoryProductsQuery(leafSlugs: string[], size: number) {
  const params: ListCatalogProductsParams = {
    size,
    'f[category]': leafSlugs.join(','),
  };

  return useQuery<ProductListResponse>({
    queryKey: getListCatalogProductsQueryKey(params),
    queryFn: async ({ signal }) =>
      normalizeProductPage(await listCatalogProducts(params, undefined, signal)),
    enabled: leafSlugs.length > 0,
  });
}
