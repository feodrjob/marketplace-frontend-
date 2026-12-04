import { useQuery } from '@tanstack/react-query';
import {
  getListCatalogCategoriesQueryKey,
  listCatalogCategories,
} from '@/shared/api/generated/catalog';

/**
 * Публичные категории витрины. Нужны формам товара: там хранится categoryId,
 * а не slug, поэтому хардкод трёх категорий больше не подходит.
 */
export function useCategoriesQuery() {
  const params = { tree: false } as const;

  return useQuery({
    queryKey: getListCatalogCategoriesQueryKey(params),
    queryFn: ({ signal }) => listCatalogCategories(params, undefined, signal),
    staleTime: 5 * 60 * 1000,
  });
}
