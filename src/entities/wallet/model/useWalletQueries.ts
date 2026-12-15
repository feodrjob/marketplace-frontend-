import { useAuth } from '@/entities/user';
import {
  type ListWalletTransactionsParams,
  useGetWallet,
  useListWalletTransactions,
} from '@/shared/api/generated/commerce';

export function useWalletQuery(enabled = true) {
  const { isBuyer } = useAuth();

  return useGetWallet({
    query: {
      enabled: isBuyer && enabled,
      retry: false,
      throwOnError: false,
    },
  });
}

export function useWalletTransactionsQuery(params: ListWalletTransactionsParams, enabled = true) {
  const { isBuyer } = useAuth();

  return useListWalletTransactions(params, {
    query: {
      enabled: isBuyer && enabled,
      retry: false,
      throwOnError: false,
    },
  });
}
