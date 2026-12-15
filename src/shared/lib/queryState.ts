import { useSearchParams } from 'react-router-dom';

/**
 * Двусторонняя связь состояния с query-string.
 * Позволяет описать parse/build один раз и не повторять useSearchParams в каждой форме.
 */
export function useQueryState<T>(
  parse: (params: URLSearchParams) => T,
  build: (state: T) => URLSearchParams
) {
  const [searchParams, setSearchParams] = useSearchParams();

  return {
    state: parse(searchParams),
    setState: (next: T) => setSearchParams(build(next), { replace: true }),
    reset: () => setSearchParams(new URLSearchParams(), { replace: true }),
  };
}
