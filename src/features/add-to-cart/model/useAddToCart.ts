import { notifications } from '@mantine/notifications';
import {
  guestCartStore,
  useAddCartItemMutation,
  useCartQuery,
  useGuestCart,
  useUpdateCartItemQuantityMutation,
} from '@/entities/cart';
import { useAuth } from '@/entities/user';
import { getErrorMessage } from '@/shared/lib';

export interface AddToCartProduct {
  id: string;
  title: string;
  stock?: number;
}

export function useAddToCart(product: AddToCartProduct) {
  const { isAuthenticated, isBuyer, isLoading } = useAuth();
  const cartQuery = useCartQuery();
  const guestItems = useGuestCart();
  const addMutation = useAddCartItemMutation();
  const updateMutation = useUpdateCartItemQuantityMutation();
  const canBuy = !isLoading && (!isAuthenticated || isBuyer);

  const quantity = isBuyer
    ? (cartQuery.data?.items.find((item) => item.productId === product.id)?.quantity ?? 0)
    : (guestItems.find((item) => item.productId === product.id)?.quantity ?? 0);

  const maxQuantity = product.stock;
  const outOfStock = maxQuantity !== undefined && maxQuantity <= 0;
  const atLimit = maxQuantity !== undefined && quantity >= maxQuantity;

  const showError = (title: string, error: unknown) => {
    notifications.show({
      color: 'red',
      title,
      message: getErrorMessage(error, 'Попробуйте повторить позже.'),
    });
  };

  const increment = () => {
    if (!canBuy || outOfStock || atLimit) {
      return;
    }

    if (isBuyer) {
      if (quantity === 0) {
        addMutation.mutate(
          { data: { productId: product.id, quantity: 1 } },
          {
            onSuccess: () => {
              notifications.show({
                color: 'brandBlue',
                title: 'Товар в корзине',
                message: product.title,
              });
            },
            onError: (error) => showError('Не удалось добавить товар', error),
          }
        );
        return;
      }
      updateMutation.mutate(
        { productId: product.id, data: { quantity: quantity + 1 } },
        { onError: (error) => showError('Не удалось изменить количество', error) }
      );
      return;
    }

    guestCartStore.add(product.id, 1);
    if (quantity === 0) {
      notifications.show({
        color: 'brandBlue',
        title: 'Товар в корзине',
        message: product.title,
      });
    }
  };

  const decrement = () => {
    if (!canBuy || quantity <= 0) {
      return;
    }

    const nextQuantity = quantity - 1;

    if (isBuyer) {
      updateMutation.mutate(
        { productId: product.id, data: { quantity: nextQuantity } },
        { onError: (error) => showError('Не удалось изменить количество', error) }
      );
      return;
    }

    guestCartStore.setQuantity(product.id, nextQuantity);
  };

  return {
    canBuy,
    quantity,
    increment,
    decrement,
    isPending: addMutation.isPending || updateMutation.isPending,
    atLimit,
    outOfStock,
  };
}
