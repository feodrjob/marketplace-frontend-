import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { managedProductApi } from '../api/managedProductApi';
import type { ManagedProductFilters, ManagedProductPage, ManagedScope } from './types';

const PAGE_SIZE = 20;

export const MANAGED_PRODUCT_QUERY_KEYS = {
  all: ['managed-products'] as const,
  list: (scope: ManagedScope, filters: ManagedProductFilters, page: number) =>
    ['managed-products', scope, filters, page] as const,
  detail: (scope: ManagedScope, id: string) => ['managed-products', scope, 'detail', id] as const,
  sellers: ['managed-products', 'sellers'] as const,
} as const;

export function useManagedProductsQuery(
  scope: ManagedScope,
  filters: ManagedProductFilters,
  page: number,
  size = PAGE_SIZE
) {
  return useQuery<ManagedProductPage>({
    queryKey: MANAGED_PRODUCT_QUERY_KEYS.list(scope, filters, page),
    queryFn: () => managedProductApi.list(scope, filters, page, size),
    placeholderData: keepPreviousData,
  });
}
