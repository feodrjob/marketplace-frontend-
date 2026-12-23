import { Button, Stack } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useManagedProductsQuery } from '@/entities/managed-product';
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

export function SellerProductsPage() {
  const { state, applyFilters, reset: resetFilters, setPage } = useManagedListQuery(false);

  const categoriesQuery = useCategoriesQuery(true);
  const categoryIdFilter =
    state.categoryId && categoriesQuery.data
      ? resolveCategoryIdToLeafIds(categoriesQuery.data, state.categoryId).join(',')
      : state.categoryId;
  const productsQuery = useManagedProductsQuery(
    'seller',
    {
      status: state.status,
      categoryId: categoryIdFilter,
      sellerId: '',
      sort: state.sort,
    },
    state.page
  );

  const categoryOptions = categoriesQuery.data
    ? getCategoryIdFilterGroups(categoriesQuery.data)
    : [];
  const isFiltered = state.status !== 'ALL' || Boolean(state.categoryId) || Boolean(state.sort);

  return (
    <Stack gap={20}>
      <ManagedPageHeader
        backTo="/profile"
        backLabel="← Профиль"
        title="Мои товары"
        subtitle="Товары вашего магазина"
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
        sort={state.sort}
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
        emptyDescription="Добавьте первый товар — он сразу появится в каталоге."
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
