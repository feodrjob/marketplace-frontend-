import { Button, Paper, Select, Skeleton, Stack, Text, TextInput, Title } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useMemo, useState } from 'react';
import { getOrderStatusFilterOptions, OrderCard, useAdminOrdersQuery } from '@/entities/order';
import type { ListAdminOrdersParams } from '@/shared/api/generated/commerce';
import { getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['admin-order-1', 'admin-order-2', 'admin-order-3'];

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Сначала новые' },
  { value: 'createdAt,asc', label: 'Сначала старые' },
  { value: 'totalAmount,desc', label: 'Сначала дорогие' },
  { value: 'totalAmount,asc', label: 'Сначала дешёвые' },
];

export function AdminOrdersPage() {
  const [page, setPage] = useState(0);
  const [sellerId, setSellerId] = useState('');
  const [buyerId, setBuyerId] = useState('');
  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sort, setSort] = useState<ListAdminOrdersParams['sort']>('createdAt,desc');

  const [debouncedSellerId] = useDebouncedValue(sellerId, 400);
  const [debouncedBuyerId] = useDebouncedValue(buyerId, 400);
  const statusOptions = useMemo(() => getOrderStatusFilterOptions('staff'), []);

  const trimmedSeller = debouncedSellerId.trim();
  const trimmedBuyer = debouncedBuyerId.trim();
  const dateFrom = fromDate ? `${fromDate}T00:00:00Z` : '';
  const dateTo = toDate ? `${toDate}T23:59:59Z` : '';
  const dateRange = fromDate || toDate ? `${dateFrom},${dateTo}` : undefined;

  const params: ListAdminOrdersParams = {
    page,
    size: PAGE_SIZE,
    sort,
    ...(status ? { 'f[status]': status } : {}),
    ...(trimmedSeller ? { 'f[sellerId]': trimmedSeller } : {}),
    ...(trimmedBuyer ? { 'f[buyerId]': trimmedBuyer } : {}),
    ...(dateRange ? { 'f[createdAt]': dateRange } : {}),
  };

  const ordersQuery = useAdminOrdersQuery(params);
  const orders = ordersQuery.data?.items ?? [];
  const isFiltered = Boolean(
    trimmedSeller || trimmedBuyer || status || fromDate || toDate || sort !== 'createdAt,desc'
  );

  const resetFilters = () => {
    setSellerId('');
    setBuyerId('');
    setStatus('');
    setFromDate('');
    setToDate('');
    setSort('createdAt,desc');
    setPage(0);
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Заказы маркетплейса
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Все заказы продавцов и покупателей.
        </Text>
      </div>

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <Stack
            gap="sm"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}
          >
            <TextInput
              label="UUID продавца"
              placeholder="00000000-0000-0000-0000-000000000000"
              value={sellerId}
              onChange={(event) => {
                setSellerId(event.currentTarget.value);
                setPage(0);
              }}
              styles={{ input: { fontSize: 13 } }}
            />
            <TextInput
              label="UUID покупателя"
              placeholder="00000000-0000-0000-0000-000000000000"
              value={buyerId}
              onChange={(event) => {
                setBuyerId(event.currentTarget.value);
                setPage(0);
              }}
              styles={{ input: { fontSize: 13 } }}
            />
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
            <TextInput
              label="Дата с"
              type="date"
              value={fromDate}
              onChange={(event) => {
                setFromDate(event.currentTarget.value);
                setPage(0);
              }}
            />
            <TextInput
              label="Дата по"
              type="date"
              value={toDate}
              onChange={(event) => {
                setToDate(event.currentTarget.value);
                setPage(0);
              }}
            />
            <Select
              label="Сортировка"
              data={SORT_OPTIONS}
              value={sort}
              allowDeselect={false}
              onChange={(value) => {
                setSort((value ?? 'createdAt,desc') as ListAdminOrdersParams['sort']);
                setPage(0);
              }}
            />
          </Stack>
          {isFiltered ? (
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
            <Skeleton key={key} height={170} radius="sm" />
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
                : 'Заказов на маркетплейсе пока нет.'}
            </Text>
            {isFiltered ? (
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
                to={`/admin/orders/${order.id}`}
                perspective="staff"
                showBuyer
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

export default AdminOrdersPage;
