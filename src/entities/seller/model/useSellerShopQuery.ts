import { useGetSellerShop } from '@/shared/api/generated/auth';

export function useSellerShopQuery(sellerId: string | undefined) {
  return useGetSellerShop(sellerId ?? '', {
    query: {
      enabled: Boolean(sellerId),
      retry: false,
      throwOnError: false,
    },
  });
}
