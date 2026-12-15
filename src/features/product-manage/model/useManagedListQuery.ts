import { useQueryState } from '@/shared/lib';
import {
  buildManagedListSearchParams,
  type ManagedListState,
  parseManagedListState,
} from './listState';

/**
 * Состояние списка товаров живёт в query-string.
 * Хук убирает одинаковую склейку useSearchParams + parse/build из страниц.
 */
export function useManagedListQuery(includeSeller: boolean) {
  const { state, setState, reset } = useQueryState(
    (params) => parseManagedListState(params, includeSeller),
    (next) => buildManagedListSearchParams(next, includeSeller)
  );

  return {
    state,
    applyFilters: (patch: Partial<ManagedListState>) => setState({ ...state, ...patch, page: 0 }),
    setPage: (page: number) => setState({ ...state, page }),
    reset,
  };
}
