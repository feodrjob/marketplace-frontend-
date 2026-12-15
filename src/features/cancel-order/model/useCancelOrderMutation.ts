import { notifications } from '@mantine/notifications';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { invalidateCommerceQueries } from '@/shared/api';
import {
  getGetBuyerOrderQueryKey,
  type OrderResponse,
  useCancelBuyerOrder,
} from '@/shared/api/generated/commerce';
import { getErrorMessage } from '@/shared/lib';

export function useCancelOrderMutation() {
  const queryClient = useQueryClient();

  return useCancelBuyerOrder({
    mutation: {
      onSuccess: (order: OrderResponse) => {
        queryClient.setQueryData(getGetBuyerOrderQueryKey(order.id), order);
        invalidateCommerceQueries(queryClient, ['/api/v1/orders', '/api/v1/wallet']);
      },
      onError: (error) => {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        if (status === 409) {
          invalidateCommerceQueries(queryClient, ['/api/v1/orders', '/api/v1/wallet']);
          notifications.show({
            color: 'yellow',
            title: 'Заказ уже изменился',
            message: getErrorMessage(error, 'Обновили данные заказа, проверьте его статус.'),
          });
          return;
        }
        notifications.show({
          color: 'red',
          title: 'Не удалось отменить заказ',
          message: getErrorMessage(error, 'Попробуйте повторить позже.'),
        });
      },
    },
  });
}
