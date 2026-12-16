import { useGetCatalogSeller } from '@/shared/api/generated/catalog';

export function useSellerShopQuery(sellerId: string | undefined) {
  return useGetCatalogSeller(sellerId ?? '', {
    query: {
      enabled: Boolean(sellerId),
      retry: false,
      throwOnError: false,
    },
  });
}
