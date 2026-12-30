import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  addFavorite,
  getListFavoriteIdsQueryKey,
  removeFavorite,
} from '@/shared/api/generated/catalog';
import { trackEvent } from '@/shared/lib';

function invalidateFavoriteViews(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({
    predicate: (query) => {
      const key = query.queryKey[0];
      return (
        typeof key === 'string' &&
        (key.startsWith('/api/v1/favorites') ||
          key.startsWith('/api/v1/catalog/products') ||
          key.startsWith('/api/v1/seller/products') ||
          key.startsWith('/api/v1/admin/products'))
      );
    },
    refetchType: 'all',
  });
}

function useFavoriteMutation(
  mutateFavorite: (productId: string) => Promise<unknown>,
  add: boolean
) {
  const queryClient = useQueryClient();
  const idsKey = getListFavoriteIdsQueryKey();

  return useMutation({
    mutationFn: mutateFavorite,
    onMutate: async (productId: string) => {
      await queryClient.cancelQueries({ queryKey: idsKey });
      const previous = queryClient.getQueryData<string[]>(idsKey);

      queryClient.setQueryData<string[]>(idsKey, (current = []) => {
        const exists = current.includes(productId);
        if (add) {
          return exists ? current : [...current, productId];
        }
        return current.filter((id) => id !== productId);
      });

      return { previous };
    },
    onError: (_error, _productId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(idsKey, context.previous);
      }
    },
    onSuccess: (_data, productId) => {
      trackEvent('favorite_toggled', {
        product_id: productId,
        is_favorite: add,
      });
    },
    onSettled: () => invalidateFavoriteViews(queryClient),
  });
}

export function useAddFavoriteMutation() {
  return useFavoriteMutation((productId) => addFavorite(productId), true);
}

export function useRemoveFavoriteMutation() {
  return useFavoriteMutation((productId) => removeFavorite(productId), false);
}
