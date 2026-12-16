import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCommerceQueries } from '@/shared/api';
import {
  getGetWalletQueryKey,
  topUpOwnWallet,
  type WalletTopUpResponse,
} from '@/shared/api/generated/commerce';

export interface TopUpVariables {
  amount: number;
  idempotencyKey: string;
}

export function useTopUpWalletMutation() {
  const queryClient = useQueryClient();

  return useMutation<WalletTopUpResponse, unknown, TopUpVariables>({
    mutationFn: ({ amount, idempotencyKey }) =>
      topUpOwnWallet(
        { amount, method: 'FAKE_SBP' },
        {
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
        }
      ),
    onSuccess: (data) => {
      queryClient.setQueryData(getGetWalletQueryKey(), data.wallet);
      invalidateCommerceQueries(queryClient, ['/api/v1/wallet/transactions']);
    },
  });
}
