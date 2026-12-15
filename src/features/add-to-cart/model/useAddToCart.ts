import { notifications } from '@mantine/notifications';
import { guestCartStore, useAddCartItemMutation } from '@/entities/cart';
import { useAuth } from '@/entities/user';
import { getErrorMessage } from '@/shared/lib';

export interface AddToCartProduct {
  id: string;
  title: string;
}

export function useAddToCart() {
  const { isAuthenticated, isBuyer, isLoading } = useAuth();
  const addMutation = useAddCartItemMutation();
  const canBuy = !isLoading && (!isAuthenticated || isBuyer);

  const addToCart = (product: AddToCartProduct) => {
    if (isBuyer) {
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
          onError: (error) => {
            notifications.show({
              color: 'red',
              title: 'Не удалось добавить товар',
              message: getErrorMessage(error, 'Попробуйте повторить позже.'),
            });
          },
        }
      );
      return;
    }

    guestCartStore.add(product.id, 1);
    notifications.show({
      color: 'brandBlue',
      title: 'Товар в корзине',
      message: product.title,
    });
  };

  return {
    canBuy,
    addToCart,
    isPending: addMutation.isPending,
  };
}
