import { Button, Stack } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useManagedProductsQuery } from '@/entities/managed-product';
import { getCategoryOptions, useCategoriesQuery } from '@/entities/product';
import {
  ManagedPageHeader,
  ManagedProductsList,
  ManagedProductsPagination,
  ProductFilters,
  useManagedListQuery,
} from '@/features/product-manage';

export function SellerProductsPage() {
  const { state, applyFilters, reset: resetFilters, setPage } = useManagedListQuery(false);

  const categoriesQuery = useCategoriesQuery();
  const productsQuery = useManagedProductsQuery(
    'seller',
    { status: state.status, categoryId: state.categoryId, sellerId: '' },
    state.page
  );

  const categoryOptions = categoriesQuery.data ? getCategoryOptions(categoriesQuery.data) : [];
  const isFiltered = state.status !== 'ALL' || Boolean(state.categoryId);

  return (
    <Stack gap={20}>
      <ManagedPageHeader
        backTo="/profile"
        backLabel="← Профиль"
        title="Мои товары"
        subtitle="Управляйте ассортиментом своего магазина"
        action={
          <Button component={Link} to="/seller/products/new" color="brandBlue" h={44}>
            Добавить товар
          </Button>
        }
      />

      <ProductFilters
        status={state.status}
        categoryId={state.categoryId}
        sellerId=""
        categories={categoryOptions}
        sellers={[]}
        showSeller={false}
        categoriesLoading={categoriesQuery.isLoading}
        onChange={applyFilters}
        onReset={resetFilters}
      />

      <ManagedProductsList
        scope="seller"
        products={productsQuery.data?.items ?? []}
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        error={productsQuery.error}
        onRetry={() => void productsQuery.refetch()}
        createPath="/seller/products/new"
        emptyTitle="У вас пока нет товаров"
        emptyDescription="Создайте первый товар — он сразу появится в каталоге."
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

export default SellerProductsPage;
