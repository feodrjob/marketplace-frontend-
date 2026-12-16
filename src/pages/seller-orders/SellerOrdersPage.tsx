import { Button, Paper, Select, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useMemo, useState } from 'react';
import {
  getOrderStatusFilterOptions,
  OrderCard,
  useSellerOrderStatsQuery,
  useSellerOrdersQuery,
} from '@/entities/order';
import type { ListSellerOrdersParams } from '@/shared/api/generated/commerce';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['seller-order-1', 'seller-order-2', 'seller-order-3'];

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Сначала новые' },
  { value: 'createdAt,asc', label: 'Сначала старые' },
];

export function SellerOrdersPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState<ListSellerOrdersParams['sort']>('createdAt,desc');

  const statusOptions = useMemo(() => getOrderStatusFilterOptions('staff'), []);

  const ordersQuery = useSellerOrdersQuery({
    page,
    size: PAGE_SIZE,
    sort,
    ...(status ? { 'f[status]': status } : {}),
  });
  const statsQuery = useSellerOrderStatsQuery();
  const orders = ordersQuery.data?.items ?? [];
  const stats = statsQuery.data;

  const resetFilters = () => {
    setStatus('');
    setSort('createdAt,desc');
    setPage(0);
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Заказы покупателей
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Заказы вашего магазина.
        </Text>
      </div>

      {statsQuery.isLoading ? (
        <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm">
          <Skeleton height={96} radius="sm" />
          <Skeleton height={96} radius="sm" />
          <Skeleton height={96} radius="sm" />
        </SimpleGrid>
      ) : statsQuery.isError ? (
        <Paper p="md" radius="sm" withBorder>
          <Stack align="center" gap="sm">
            <Text fz={13} c="dimmed">
              {getErrorMessage(statsQuery.error, 'Не удалось загрузить сводку')}
            </Text>
            <Button
              variant="default"
              h={44}
              loading={statsQuery.isFetching}
              onClick={() => void statsQuery.refetch()}
            >
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : stats ? (
        <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm">
          <Paper p="md" radius="sm" withBorder>
            <Text fz={13} c="dimmed">
              Завершено заказов
            </Text>
            <Text fz={24} fw={700} mt={4}>
              {Formatter.number(stats.completedOrders)}
            </Text>
          </Paper>
          <Paper p="md" radius="sm" withBorder>
            <Text fz={13} c="dimmed">
              Заработано
            </Text>
            <Text fz={24} fw={700} mt={4}>
              {Formatter.bonuses(stats.earnedAmount)}
            </Text>
          </Paper>
          <Paper p="md" radius="sm" withBorder>
            <Text fz={13} c="dimmed">
              Активные заказы
            </Text>
            <Text fz={24} fw={700} mt={4}>
              {Formatter.number(stats.activeOrders)}
            </Text>
          </Paper>
        </SimpleGrid>
      ) : null}

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <Stack
            gap="sm"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}
          >
            <Select
              label="Статус"
              data={[{ value: '', label: 'Все заказы' }, ...statusOptions]}
              value={status}
              allowDeselect={false}
              onChange={(value) => {
                setStatus(value ?? '');
                setPage(0);
              }}
            />
            <Select
              label="Сортировка"
              data={SORT_OPTIONS}
              value={sort}
              allowDeselect={false}
              onChange={(value) => {
                setSort((value ?? 'createdAt,desc') as ListSellerOrdersParams['sort']);
                setPage(0);
              }}
            />
          </Stack>
          {status || sort !== 'createdAt,desc' ? (
            <Button
              variant="subtle"
              color="brandBlue"
              h={44}
              w="fit-content"
              px={8}
              onClick={resetFilters}
            >
              Сбросить фильтры
            </Button>
          ) : null}
        </Stack>
      </Paper>

      {ordersQuery.isLoading ? (
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={150} radius="sm" />
          ))}
        </Stack>
      ) : ordersQuery.isError ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(ordersQuery.error, 'Не удалось загрузить заказы')}
            </Text>
            <Button
              variant="default"
              h={44}
              loading={ordersQuery.isFetching}
              onClick={() => void ordersQuery.refetch()}
            >
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : orders.length === 0 ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {status ? 'Заказов с выбранным статусом нет.' : 'Заказов вашего магазина пока нет.'}
            </Text>
            {status ? (
              <Button variant="default" h={44} onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            ) : null}
          </Stack>
        </Paper>
      ) : (
        <>
          <Stack gap="sm">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                to={`/seller/orders/${order.id}`}
                perspective="staff"
              />
            ))}
          </Stack>
          <ListPagination
            page={ordersQuery.data?.page ?? page}
            size={ordersQuery.data?.size ?? PAGE_SIZE}
            total={ordersQuery.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}
    </Stack>
  );
}

export default SellerOrdersPage;
