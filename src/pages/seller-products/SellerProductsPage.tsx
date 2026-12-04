import { Button, Stack } from '@mantine/core';
import { Link, useSearchParams } from 'react-router-dom';
import { useManagedProductsQuery } from '@/entities/managed-product';
import { getCategoryOptions, useCategoriesQuery } from '@/entities/product';
import {
  buildManagedListSearchParams,
  type ManagedListState,
  ManagedPageHeader,
  ManagedProductsList,
  ManagedProductsPagination,
  ProductFilters,
  parseManagedListState,
} from '@/features/product-manage';

export function SellerProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = parseManagedListState(searchParams, false);

  const categoriesQuery = useCategoriesQuery();
  const productsQuery = useManagedProductsQuery(
    'seller',
    { status: state.status, categoryId: state.categoryId, sellerId: '' },
    state.page
  );

  const categoryOptions = categoriesQuery.data ? getCategoryOptions(categoriesQuery.data) : [];
  const isFiltered = state.status !== 'ALL' || Boolean(state.categoryId);

  const applyFilters = (patch: Partial<ManagedListState>) => {
    const next = { ...state, ...patch, page: 0 };
    setSearchParams(buildManagedListSearchParams(next, false), { replace: true });
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const setPage = (page: number) => {
    setSearchParams(buildManagedListSearchParams({ ...state, page }, false), {
      replace: true,
    });
  };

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
