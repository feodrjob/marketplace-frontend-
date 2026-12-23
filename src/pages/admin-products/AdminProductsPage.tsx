import { Button, Stack } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useManagedProductsQuery, useSellerOptionsQuery } from '@/entities/managed-product';
import {
  getCategoryIdFilterGroups,
  resolveCategoryIdToLeafIds,
  useCategoriesQuery,
} from '@/entities/product';
import {
  ManagedPageHeader,
  ManagedProductsList,
  ManagedProductsPagination,
  ProductFilters,
  useManagedListQuery,
} from '@/features/product-manage';

export function AdminProductsPage() {
  const { state, applyFilters, reset: resetFilters, setPage } = useManagedListQuery(true);

  const categoriesQuery = useCategoriesQuery(true);
  const sellersQuery = useSellerOptionsQuery(true);
  const categoryIdFilter =
    state.categoryId && categoriesQuery.data
      ? resolveCategoryIdToLeafIds(categoriesQuery.data, state.categoryId).join(',')
      : state.categoryId;
  const productsQuery = useManagedProductsQuery(
    'admin',
    {
      status: state.status,
      categoryId: categoryIdFilter,
      sellerId: state.sellerId,
      sort: state.sort,
    },
    state.page
  );

  const categoryOptions = categoriesQuery.data
    ? getCategoryIdFilterGroups(categoriesQuery.data)
    : [];
  const sellers = sellersQuery.data ?? [];
  const isFiltered =
    state.status !== 'ALL' ||
    Boolean(state.categoryId) ||
    Boolean(state.sellerId) ||
    Boolean(state.sort);

  return (
    <Stack gap={20}>
      <ManagedPageHeader
        backTo="/profile"
        backLabel="← Профиль"
        title="Модерация товаров"
        subtitle="Товары всех продавцов"
        action={
          <Button component={Link} to="/admin/products/new" color="brandBlue" h={44}>
            Добавить товар
          </Button>
        }
      />

      <ProductFilters
        status={state.status}
        categoryId={state.categoryId}
        sellerId={state.sellerId}
        sort={state.sort}
        categories={categoryOptions}
        sellers={sellers}
        showSeller
        categoriesLoading={categoriesQuery.isLoading}
        sellersLoading={sellersQuery.isLoading}
        onChange={applyFilters}
        onReset={resetFilters}
      />

      <ManagedProductsList
        scope="admin"
        products={productsQuery.data?.items ?? []}
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        error={productsQuery.error}
        onRetry={() => void productsQuery.refetch()}
        createPath="/admin/products/new"
        emptyTitle="Товаров пока нет"
        emptyDescription="Здесь появятся товары всех продавцов."
        isFiltered={isFiltered}
        onResetFilters={resetFilters}
      />

      <ManagedProductsPagination
        page={state.page}
        size={productsQuery.data?.size ?? 20}
        total={productsQuery.data?.total ?? 0}
        onPageChange={setPage}
      />
    </Stack>
  );
}

export default AdminProductsPage;
