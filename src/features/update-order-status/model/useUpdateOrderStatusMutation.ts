import { notifications } from '@mantine/notifications';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { invalidateCommerceQueries } from '@/shared/api';
import {
  getGetAdminOrderQueryKey,
  getGetSellerOrderQueryKey,
  type OrderResponse,
  useUpdateAdminOrderStatus,
  useUpdateSellerOrderStatus,
} from '@/shared/api/generated/commerce';
import { getErrorMessage } from '@/shared/lib';

function handleStatusError(error: unknown, queryClient: ReturnType<typeof useQueryClient>) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  if (status === 409) {
    invalidateCommerceQueries(queryClient, ['/api/v1/seller/orders', '/api/v1/admin/orders']);
    notifications.show({
      color: 'yellow',
      title: 'Статус заказа уже изменился',
      message: getErrorMessage(error, 'Обновили данные заказа, проверьте его статус.'),
    });
    return;
  }
  notifications.show({
    color: 'red',
    title: 'Не удалось изменить статус',
    message: getErrorMessage(error, 'Попробуйте повторить позже.'),
  });
}

export function useSellerOrderStatusMutation() {
  const queryClient = useQueryClient();

  return useUpdateSellerOrderStatus({
    mutation: {
      onSuccess: (order: OrderResponse) => {
        queryClient.setQueryData(getGetSellerOrderQueryKey(order.id), order);
        invalidateCommerceQueries(queryClient, ['/api/v1/seller/orders', '/api/v1/orders']);
      },
      onError: (error) => handleStatusError(error, queryClient),
    },
  });
}

export function useAdminOrderStatusMutation() {
  const queryClient = useQueryClient();

  return useUpdateAdminOrderStatus({
    mutation: {
      onSuccess: (order: OrderResponse) => {
        queryClient.setQueryData(getGetAdminOrderQueryKey(order.id), order);
        invalidateCommerceQueries(queryClient, ['/api/v1/admin/orders', '/api/v1/seller/orders']);
      },
      onError: (error) => handleStatusError(error, queryClient),
    },
  });
}
