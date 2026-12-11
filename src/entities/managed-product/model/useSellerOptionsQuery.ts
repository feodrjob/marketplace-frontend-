import { useQuery } from '@tanstack/react-query';
import { managedProductApi } from '../api/managedProductApi';
import type { SellerOption, SellerSelectOption } from './types';
import { MANAGED_PRODUCT_QUERY_KEYS } from './useManagedProductsQuery';

export function useSellerOptionsQuery(enabled = true) {
  return useQuery<SellerOption[], Error, SellerSelectOption[]>({
    queryKey: MANAGED_PRODUCT_QUERY_KEYS.sellers,
    queryFn: () => managedProductApi.listSellerOptions(),
    select: (sellers) =>
      sellers.map((seller) => ({
        value: seller.sellerId,
        label: seller.companyName || seller.sellerId,
      })),
    enabled,
    staleTime: 60 * 1000,
    retry: false,
  });
}
