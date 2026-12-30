import { useQueryClient } from '@tanstack/react-query';
import {
  getGetCartQueryKey,
  useAddCartItem,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItemQuantity,
} from '@/shared/api/generated/commerce';
import { trackEvent } from '@/shared/lib';

export function useAddCartItemMutation() {
  const queryClient = useQueryClient();

  return useAddCartItem({
    mutation: {
      onSuccess: (cart, variables) => {
        queryClient.setQueryData(getGetCartQueryKey(), cart);
        trackEvent('cart_item_added', {
          product_id: variables.data.productId,
          qty: variables.data.quantity,
          total_amount: cart.totalAmount,
        });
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
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        trackEvent('cart_item_removed', {
          product_id: variables.productId,
        });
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
        trackEvent('cart_cleared');
      },
    },
  });
}
