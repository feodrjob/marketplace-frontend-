import { Button, Stack } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useManagedProductsQuery, useSellerOptionsQuery } from '@/entities/managed-product';
import { getCategoryOptions, useCategoriesQuery } from '@/entities/product';
import {
  ManagedPageHeader,
  ManagedProductsList,
  ManagedProductsPagination,
  ProductFilters,
  useManagedListQuery,
} from '@/features/product-manage';

export function AdminProductsPage() {
  const { state, applyFilters, reset: resetFilters, setPage } = useManagedListQuery(true);

  const categoriesQuery = useCategoriesQuery();
  const sellersQuery = useSellerOptionsQuery(true);
  const productsQuery = useManagedProductsQuery(
    'admin',
    {
      status: state.status,
      categoryId: state.categoryId,
      sellerId: state.sellerId,
    },
    state.page
  );

  const categoryOptions = categoriesQuery.data ? getCategoryOptions(categoriesQuery.data) : [];
  const sellers = sellersQuery.data ?? [];
  const isFiltered = state.status !== 'ALL' || Boolean(state.categoryId) || Boolean(state.sellerId);

  return (
    <Stack gap={20}>
      <ManagedPageHeader
        backTo="/profile"
        backLabel="← Профиль"
        title="Модерация товаров"
        subtitle="Все товары продавцов маркетплейса"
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
