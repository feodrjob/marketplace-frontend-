import { useQuery } from '@tanstack/react-query';
import { managedProductApi } from '../api/managedProductApi';
import type { ManagedProduct, ManagedScope } from './types';
import { MANAGED_PRODUCT_QUERY_KEYS } from './useManagedProductsQuery';

export function useManagedProductQuery(scope: ManagedScope, id: string | undefined) {
  return useQuery<ManagedProduct>({
    queryKey: MANAGED_PRODUCT_QUERY_KEYS.detail(scope, id ?? ''),
    queryFn: () => managedProductApi.get(scope, id as string),
    enabled: Boolean(id),
    retry: false,
    throwOnError: false,
  });
}
