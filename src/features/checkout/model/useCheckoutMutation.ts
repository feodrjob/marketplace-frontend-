import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCommerceQueries } from '@/shared/api';
import { type CheckoutResponse, checkoutOrders } from '@/shared/api/generated/commerce';

export interface CheckoutVariables {
  expectedTotalAmount: number;
  idempotencyKey: string;
}

export function useCheckoutMutation() {
  const queryClient = useQueryClient();

  return useMutation<CheckoutResponse, unknown, CheckoutVariables>({
    mutationFn: ({ expectedTotalAmount, idempotencyKey }) =>
      checkoutOrders(
        { expectedTotalAmount },
        {
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
        }
      ),
    onSuccess: () => {
      invalidateCommerceQueries(queryClient, [
        '/api/v1/cart',
        '/api/v1/wallet',
        '/api/v1/orders',
        '/api/v1/seller/orders',
        '/api/v1/admin/orders',
        '/api/v1/catalog',
      ]);
    },
  });
}
