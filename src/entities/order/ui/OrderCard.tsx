import { Button, Group, Paper, Stack, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import type { OrderResponse } from '@/shared/api/generated/commerce';
import { Formatter } from '@/shared/lib';
import classes from './OrderCard.module.css';
import { OrderStatusBadge } from './OrderStatusBadge';

interface OrderCardProps {
  order: OrderResponse;
  to: string;
  perspective: 'buyer' | 'staff';
  showBuyer?: boolean;
}

export function OrderCard({ order, to, perspective, showBuyer }: OrderCardProps) {
  const positionsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Paper p="md" radius="sm" withBorder>
      <Stack gap="xs">
        <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
          <div className={classes.heading}>
            <Link to={to} className={classes.number}>
              Заказ {order.orderNumber}
            </Link>
            <Text fz={12} c="dimmed">
              от {Formatter.dateTime(order.createdAt)}
            </Text>
          </div>
          <OrderStatusBadge status={order.status} perspective={perspective} />
        </Group>

        <Text fz={13} className={classes.meta}>
          Продавец: {order.sellerNameSnapshot ?? 'Магазин'}
        </Text>
        {showBuyer ? (
          <Text fz={12} c="dimmed" className={classes.meta}>
            Покупатель: {order.buyerId}
          </Text>
        ) : null}

        <Group justify="space-between" align="center" gap="sm" wrap="wrap">
          <div>
            <Text fz={12} c="dimmed">
              Позиций: {positionsCount}
            </Text>
            <Text fz={15} fw={600} className={classes.total}>
              {Formatter.bonuses(order.totalAmount)}
            </Text>
          </div>
          <Button component={Link} to={to} variant="default" h={44} radius="sm">
            Открыть заказ
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
