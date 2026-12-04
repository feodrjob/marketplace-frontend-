import { useQuery } from '@tanstack/react-query';
import { managedProductApi } from '../api/managedProductApi';
import type { SellerOption } from './types';
import { MANAGED_PRODUCT_QUERY_KEYS } from './useManagedProductsQuery';

export function useSellerOptionsQuery(enabled = true) {
  return useQuery<SellerOption[]>({
    queryKey: MANAGED_PRODUCT_QUERY_KEYS.sellers,
    queryFn: () => managedProductApi.listSellerOptions(),
    enabled,
    staleTime: 60 * 1000,
    retry: false,
  });
}
