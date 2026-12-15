import { Anchor, Divider, Group, Paper, Stack, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { OrderResponse } from '@/shared/api/generated/commerce';
import { Formatter } from '@/shared/lib';
import type { OrderPerspective } from '../model/labels';
import classes from './OrderDetailsView.module.css';
import { OrderItems } from './OrderItems';
import { OrderStatusBadge } from './OrderStatusBadge';

interface OrderDetailsViewProps {
  order: OrderResponse;
  perspective: OrderPerspective;
  backTo: string;
  backLabel: string;
  actions?: ReactNode;
}

export function OrderDetailsView({
  order,
  perspective,
  backTo,
  backLabel,
  actions,
}: OrderDetailsViewProps) {
  return (
    <Stack gap={20}>
      <Anchor component={Link} to={backTo} className={classes.backLink}>
        {backLabel}
      </Anchor>

      <Paper p="lg" radius="sm" withBorder>
        <div className={classes.heading}>
          <div>
            <Title order={1} fz={22} fw={600}>
              Заказ {order.orderNumber}
            </Title>
            <Text fz={13} c="dimmed" mt={4}>
              Оформлен {Formatter.dateTime(order.createdAt)}
            </Text>
          </div>
          <OrderStatusBadge status={order.status} perspective={perspective} />
        </div>

        <Divider my="md" />

        <div className={classes.metaGrid}>
          <div className={classes.metaRow}>
            <span className={classes.metaLabel}>Продавец</span>
            <span className={classes.metaValue}>{order.sellerNameSnapshot ?? 'Магазин'}</span>
          </div>
          <div className={classes.metaRow}>
            <span className={classes.metaLabel}>Сумма заказа</span>
            <span className={`${classes.metaValue} ${classes.total}`}>
              {Formatter.bonuses(order.totalAmount)}
            </span>
          </div>
          {perspective === 'staff' ? (
            <div className={classes.metaRow}>
              <span className={classes.metaLabel}>Покупатель</span>
              <span className={classes.metaValue}>{order.buyerId}</span>
            </div>
          ) : null}
        </div>

        <Divider my="md" />

        <Title order={2} fz={16} fw={600} mb="sm">
          Состав заказа
        </Title>
        <OrderItems items={order.items} />
      </Paper>

      {actions ? (
        <Group gap="sm" wrap="wrap">
          {actions}
        </Group>
      ) : null}
    </Stack>
  );
}
