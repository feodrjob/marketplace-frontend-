import { Button, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { OrderDetailsView, useSellerOrderQuery } from '@/entities/order';
import { OrderStatusActions } from '@/features/update-order-status';
import { getErrorMessage } from '@/shared/lib';
import { PageBackLink } from '@/shared/ui';

export function SellerOrderDetailPage() {
  const { id } = useParams();
  const orderQuery = useSellerOrderQuery(id);

  if (orderQuery.isLoading) {
    return (
      <Stack gap={20}>
        <PageBackLink to="/seller/orders">← Заказы покупателей</PageBackLink>
        <Skeleton height={180} radius="sm" />
        <Skeleton height={220} radius="sm" />
      </Stack>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <Stack gap={20}>
        <PageBackLink to="/seller/orders">← Заказы покупателей</PageBackLink>
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(orderQuery.error, 'Не удалось загрузить заказ')}
            </Text>
            <Button
              variant="default"
              h={44}
              loading={orderQuery.isFetching}
              onClick={() => void orderQuery.refetch()}
            >
              Повторить
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  const order = orderQuery.data;

  return (
    <OrderDetailsView
      order={order}
      perspective="staff"
      backTo="/seller/orders"
      backLabel="← Заказы покупателей"
      actions={<OrderStatusActions order={order} scope="seller" />}
    />
  );
}

export default SellerOrderDetailPage;
