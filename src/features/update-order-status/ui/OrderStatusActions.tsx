import { Button, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type {
  OrderResponse,
  UpdateOrderStatusRequestStatus,
} from '@/shared/api/generated/commerce';
import {
  useAdminOrderStatusMutation,
  useSellerOrderStatusMutation,
} from '../model/useUpdateOrderStatusMutation';

interface OrderStatusActionsProps {
  order: OrderResponse;
  scope: 'seller' | 'admin';
}

export function OrderStatusActions({ order, scope }: OrderStatusActionsProps) {
  const sellerMutation = useSellerOrderStatusMutation();
  const adminMutation = useAdminOrderStatusMutation();
  const mutation = scope === 'seller' ? sellerMutation : adminMutation;

  if (order.status !== 'PAID' && order.status !== 'IN_PROGRESS') {
    return null;
  }

  const nextStatus: UpdateOrderStatusRequestStatus =
    order.status === 'PAID' ? 'IN_PROGRESS' : 'COMPLETED';
  const label =
    order.status === 'PAID'
      ? 'Подтвердить заказ'
      : scope === 'seller'
        ? 'Отметить отправленным'
        : 'Завершить заказ';

  const handleClick = () => {
    mutation.mutate(
      { id: order.id, data: { status: nextStatus } },
      {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            title: 'Статус заказа обновлён',
            message: `Заказ ${order.orderNumber} переведён в новый статус.`,
          });
        },
      }
    );
  };

  return (
    <Group gap="sm" wrap="wrap">
      <Button
        color="brandBlue"
        h={44}
        radius="sm"
        loading={mutation.isPending}
        onClick={handleClick}
      >
        {label}
      </Button>
    </Group>
  );
}
