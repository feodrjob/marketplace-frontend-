import type { QueryClient } from '@tanstack/react-query';

/**
 * Orval stores the full request path as the first query key element,
 * so detail keys like `/api/v1/orders/<id>` do not match a plain prefix array.
 */
export function invalidateCommerceQueries(queryClient: QueryClient, prefixes: string[]): void {
  void queryClient.invalidateQueries({
    predicate: (query) => {
      const first = query.queryKey[0];
      return typeof first === 'string' && prefixes.some((prefix) => first.startsWith(prefix));
    },
  });
}
