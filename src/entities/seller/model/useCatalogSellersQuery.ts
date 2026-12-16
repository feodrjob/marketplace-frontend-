import { useListCatalogSellers } from '@/shared/api/generated/catalog';

export function useCatalogSellersQuery(enabled = true) {
  return useListCatalogSellers(
    { page: 0, size: 100 },
    {
      query: {
        enabled,
        retry: false,
        throwOnError: false,
      },
    }
  );
}
