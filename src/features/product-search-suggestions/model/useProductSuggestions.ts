import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getSuggestCatalogProductsQueryKey,
  type ProductSuggestResponse,
  type SuggestCatalogProductsParams,
  suggestCatalogProducts,
} from '@/shared/api/generated/catalog';

const SUGGESTIONS_SIZE = 5;

export function useProductSuggestions(query: string, enabled = true) {
  const q = query.trim();
  const params: SuggestCatalogProductsParams = { q, size: SUGGESTIONS_SIZE };

  return useQuery<ProductSuggestResponse>({
    queryKey: getSuggestCatalogProductsQueryKey(params),
    queryFn: ({ signal }) => suggestCatalogProducts(params, undefined, signal),
    enabled: enabled && q.length > 0,
    staleTime: 15_000,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}
