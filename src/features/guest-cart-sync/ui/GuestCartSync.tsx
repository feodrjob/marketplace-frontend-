import { notifications } from '@mantine/notifications';
import type { QueryClient } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect } from 'react';
import { guestCartStore } from '@/entities/cart';
import { useAuth } from '@/entities/user';
import {
  addCartItem,
  type CartResponse,
  getCart,
  getGetCartQueryKey,
  updateCartItemQuantity,
} from '@/shared/api/generated/commerce';

const PERMANENT_ERRORS = new Set([400, 403, 404, 422]);
let activeSync: Promise<void> | null = null;

async function syncGuestCart(queryClient: QueryClient): Promise<void> {
  const pending = guestCartStore.getSnapshot();
  if (pending.length === 0) {
    return;
  }

  let cart: CartResponse;
  try {
    cart = await getCart();
  } catch {
    return;
  }

  let skipped = 0;

  for (const item of pending) {
    try {
      const existing = cart.items.find((cartItem) => cartItem.productId === item.productId);
      cart = existing
        ? await updateCartItemQuantity(item.productId, {
            quantity: existing.quantity + item.quantity,
          })
        : await addCartItem({ productId: item.productId, quantity: item.quantity });
      guestCartStore.remove(item.productId);
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      if (status !== undefined && PERMANENT_ERRORS.has(status)) {
        guestCartStore.remove(item.productId);
        skipped += 1;
        continue;
      }
      // Network or 5xx: keep the remaining items so the next login can retry.
      break;
    }
  }

  void queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });

  if (skipped > 0) {
    notifications.show({
      color: 'yellow',
      title: 'Не все товары перенесены',
      message: 'Недоступные товары убраны из корзины.',
    });
  }
}

export function GuestCartSync() {
  const { isBuyer, isLoading } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isLoading || !isBuyer || activeSync) {
      return;
    }

    if (guestCartStore.getSnapshot().length === 0) {
      return;
    }

    activeSync = syncGuestCart(queryClient).finally(() => {
      activeSync = null;
    });
  }, [isBuyer, isLoading, queryClient]);

  return null;
}

export default GuestCartSync;
