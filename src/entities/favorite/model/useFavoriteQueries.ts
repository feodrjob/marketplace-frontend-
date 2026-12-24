import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { normalizeProductPage } from '@/entities/product/model/normalize';
import {
  getListFavoriteIdsQueryKey,
  getListFavoritesQueryKey,
  type ListFavoritesParams,
  listFavoriteIds,
  listFavorites,
  type ProductPageResponse,
} from '@/shared/api/generated/catalog';

export function useFavoriteIdsQuery(enabled = true) {
  return useQuery<string[]>({
    queryKey: getListFavoriteIdsQueryKey(),
    queryFn: async ({ signal }) => {
      const response = await listFavoriteIds(undefined, signal);
      return response.productIds;
    },
    enabled,
    staleTime: 60_000,
    retry: false,
    throwOnError: false,
  });
}

export function useFavoritesQuery(page: number, size: number, enabled = true) {
  const params: ListFavoritesParams = { page, size };

  return useQuery<ProductPageResponse>({
    queryKey: getListFavoritesQueryKey(params),
    queryFn: async ({ signal }) =>
      normalizeProductPage(await listFavorites(params, undefined, signal)),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}
