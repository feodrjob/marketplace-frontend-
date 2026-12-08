import { useQuery } from '@tanstack/react-query';
import {
  getListCatalogCategoriesQueryKey,
  listCatalogCategories,
} from '@/shared/api/generated/catalog';

/**
 * Публичные категории витрины.
 * tree=true — дерево для фильтра каталога, tree=false — плоский список.
 */
export function useCategoriesQuery(tree = false) {
  const params = { tree } as const;

  return useQuery({
    queryKey: getListCatalogCategoriesQueryKey(params),
    queryFn: ({ signal }) => listCatalogCategories(params, undefined, signal),
    staleTime: 5 * 60 * 1000,
  });
}
