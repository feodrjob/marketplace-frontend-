import { Button, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { OrderDetailsView, useBuyerOrderQuery } from '@/entities/order';
import { CancelOrderButton } from '@/features/cancel-order';
import { getErrorMessage } from '@/shared/lib';
import { PageBackLink } from '@/shared/ui';

export function OrderDetailPage() {
  const { id } = useParams();
  const orderQuery = useBuyerOrderQuery(id);

  if (orderQuery.isLoading) {
    return (
      <Stack gap={20}>
        <PageBackLink to="/orders">← Мои заказы</PageBackLink>
        <Skeleton height={180} radius="sm" />
        <Skeleton height={220} radius="sm" />
      </Stack>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <Stack gap={20}>
        <PageBackLink to="/orders">← Мои заказы</PageBackLink>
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
      perspective="buyer"
      backTo="/orders"
      backLabel="← Мои заказы"
      actions={<CancelOrderButton order={order} />}
    />
  );
}

export default OrderDetailPage;
