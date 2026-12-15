import { Button, Paper, Select, Skeleton, Stack, Text, TextInput, Title } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrderStatusFilterOptions, OrderCard, useBuyerOrdersQuery } from '@/entities/order';
import type { ListBuyerOrdersParams } from '@/shared/api/generated/commerce';
import { getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['order-1', 'order-2', 'order-3'];

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Сначала новые' },
  { value: 'createdAt,asc', label: 'Сначала старые' },
  { value: 'totalAmount,desc', label: 'Сначала дорогие' },
  { value: 'totalAmount,asc', label: 'Сначала дешёвые' },
];

export function OrdersPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState<ListBuyerOrdersParams['sort']>('createdAt,desc');
  const [q, setQ] = useState('');
  const [debouncedQ] = useDebouncedValue(q, 300);

  const statusOptions = useMemo(() => getOrderStatusFilterOptions('buyer'), []);
  const trimmedQ = debouncedQ.trim();

  const params: ListBuyerOrdersParams = {
    page,
    size: PAGE_SIZE,
    sort,
    ...(status ? { 'f[status]': status } : {}),
    ...(trimmedQ ? { q: trimmedQ } : {}),
  };

  const ordersQuery = useBuyerOrdersQuery(params);
  const orders = ordersQuery.data?.items ?? [];
  const isFiltered = Boolean(trimmedQ) || Boolean(status);

  const resetFilters = () => {
    setStatus('');
    setSort('createdAt,desc');
    setQ('');
    setPage(0);
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Мои заказы
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Заказы, оформленные в Т-Маркете.
        </Text>
      </div>

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <TextInput
            label="Поиск"
            placeholder="Номер заказа или название товара"
            value={q}
            onChange={(event) => {
              setQ(event.currentTarget.value);
              setPage(0);
            }}
          />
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
                setSort((value ?? 'createdAt,desc') as ListBuyerOrdersParams['sort']);
                setPage(0);
              }}
            />
          </Stack>
          {isFiltered || sort !== 'createdAt,desc' ? (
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
              {isFiltered
                ? 'По выбранным условиям заказов нет.'
                : 'Заказов пока нет. Оформите первый заказ из корзины.'}
            </Text>
            {isFiltered ? (
              <Button variant="default" h={44} onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            ) : (
              <Button component={Link} to="/cart" color="brandBlue" h={44}>
                Перейти в корзину
              </Button>
            )}
          </Stack>
        </Paper>
      ) : (
        <>
          <Stack gap="sm">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                to={`/orders/${order.id}`}
                perspective="buyer"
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

export default OrdersPage;
