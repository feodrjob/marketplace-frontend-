import { useAuth } from '@/entities/user';
import { useGetCart } from '@/shared/api/generated/commerce';
import { getGuestCartCount, useGuestCart } from './guestCart';

export function useCartQuery(options?: { enabled?: boolean }) {
  const { isBuyer } = useAuth();

  return useGetCart({
    query: {
      enabled: isBuyer && (options?.enabled ?? true),
      retry: false,
      throwOnError: false,
    },
  });
}

export function useCartCount(): number {
  const { isBuyer, isAdmin, isSeller } = useAuth();
  const guestItems = useGuestCart();
  const cartQuery = useGetCart({
    query: {
      enabled: isBuyer,
      retry: false,
      throwOnError: false,
    },
  });

  if (isBuyer) {
    return (cartQuery.data?.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
  }

  if (isAdmin || isSeller) {
    return 0;
  }

  return getGuestCartCount(guestItems);
}

export function getCartItemsCount(items: Array<{ quantity: number }>): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
