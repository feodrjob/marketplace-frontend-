import { Badge } from '@mantine/core';
import type { OrderStatus } from '@/shared/api/generated/commerce';
import { getOrderStatusColor, getOrderStatusLabel, type OrderPerspective } from '../model/labels';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  perspective: OrderPerspective;
}

export function OrderStatusBadge({ status, perspective }: OrderStatusBadgeProps) {
  return (
    <Badge color={getOrderStatusColor(status)} variant="light" size="sm">
      {getOrderStatusLabel(status, perspective)}
    </Badge>
  );
}
