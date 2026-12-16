import { useQueryClient } from '@tanstack/react-query';
import {
  getGetCartQueryKey,
  useAddCartItem,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItemQuantity,
} from '@/shared/api/generated/commerce';

export function useAddCartItemMutation() {
  const queryClient = useQueryClient();

  return useAddCartItem({
    mutation: {
      onSuccess: (cart) => {
        queryClient.setQueryData(getGetCartQueryKey(), cart);
      },
    },
  });
}

export function useUpdateCartItemQuantityMutation() {
  const queryClient = useQueryClient();

  return useUpdateCartItemQuantity({
    mutation: {
      onSuccess: (cart) => {
        queryClient.setQueryData(getGetCartQueryKey(), cart);
      },
    },
  });
}

export function useRemoveCartItemMutation() {
  const queryClient = useQueryClient();

  return useRemoveCartItem({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    },
  });
}

export function useClearCartMutation() {
  const queryClient = useQueryClient();

  return useClearCart({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
    },
  });
}
