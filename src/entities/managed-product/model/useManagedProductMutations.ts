import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getListCatalogProductsQueryKey } from '@/shared/api/generated/catalog';
import { managedProductApi } from '../api/managedProductApi';
import type {
  ManagedProduct,
  ManagedProductStatus,
  ManagedScope,
  SaveManagedProductInput,
} from './types';
import { MANAGED_PRODUCT_QUERY_KEYS } from './useManagedProductsQuery';

interface UpdateProductVariables {
  id: string;
  data: SaveManagedProductInput;
}

interface UpdateStatusVariables {
  id: string;
  status: Extract<ManagedProductStatus, 'ACTIVE' | 'HIDDEN'>;
}

interface UpdateStockVariables {
  id: string;
  stock: number;
}

interface BlockProductVariables {
  id: string;
  reason: string;
}

function useInvalidateManagedProducts() {
  const queryClient = useQueryClient();

  return async () => {
    // Orval хранит список и детальную под разными URL-ключами:
    // '/api/v1/catalog/products' и '/api/v1/catalog/products/{id}'.
    const catalogProductsKey = getListCatalogProductsQueryKey()[0];
    const catalogProductDetailPrefix = `${catalogProductsKey}/`;

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: MANAGED_PRODUCT_QUERY_KEYS.all,
        refetchType: 'all',
      }),
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return (
            typeof key === 'string' &&
            (key === catalogProductsKey || key.startsWith(catalogProductDetailPrefix))
          );
        },
        refetchType: 'all',
      }),
    ]);
  };
}

export function useCreateManagedProductMutation(scope: ManagedScope) {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<ManagedProduct, unknown, SaveManagedProductInput>({
    mutationFn: (data) => managedProductApi.create(scope, data),
    onSuccess: invalidate,
  });
}

export function useUpdateManagedProductMutation(scope: ManagedScope) {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<ManagedProduct, unknown, UpdateProductVariables>({
    mutationFn: ({ id, data }) => managedProductApi.update(scope, id, data),
    onSuccess: invalidate,
  });
}

export function useUpdateManagedProductStatusMutation(scope: ManagedScope) {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<ManagedProduct, unknown, UpdateStatusVariables>({
    mutationFn: ({ id, status }) => managedProductApi.updateStatus(scope, id, status),
    // 409 означает, что сервер уже перевёл товар в архив: список тоже надо обновить.
    onSettled: invalidate,
  });
}

export function useUpdateManagedProductStockMutation(scope: ManagedScope) {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<ManagedProduct, unknown, UpdateStockVariables>({
    mutationFn: ({ id, stock }) => managedProductApi.updateStock(scope, id, stock),
    onSuccess: invalidate,
    onError: invalidate,
  });
}

export function useDeleteManagedProductMutation(scope: ManagedScope) {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => managedProductApi.remove(scope, id),
    // При 409 товар архивируется на сервере, поэтому обновляем и в ошибке.
    onSettled: invalidate,
  });
}

export function useBlockManagedProductMutation() {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<ManagedProduct, unknown, BlockProductVariables>({
    mutationFn: ({ id, reason }) => managedProductApi.block(id, reason),
    onSuccess: invalidate,
  });
}

export function useUnblockManagedProductMutation() {
  const invalidate = useInvalidateManagedProducts();

  return useMutation<ManagedProduct, unknown, string>({
    mutationFn: (id) => managedProductApi.unblock(id),
    onSuccess: invalidate,
  });
}
