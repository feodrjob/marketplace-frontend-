import { useAuth } from '@/entities/user';
import {
  type ListAdminOrdersParams,
  type ListBuyerOrdersParams,
  type ListSellerOrdersParams,
  useGetAdminOrder,
  useGetBuyerOrder,
  useGetSellerOrder,
  useGetSellerOrderStats,
  useListAdminOrders,
  useListBuyerOrders,
  useListSellerOrders,
} from '@/shared/api/generated/commerce';

export function useBuyerOrdersQuery(params: ListBuyerOrdersParams) {
  const { isBuyer } = useAuth();

  return useListBuyerOrders(params, {
    query: {
      enabled: isBuyer,
      retry: false,
      throwOnError: false,
    },
  });
}

export function useBuyerOrderQuery(id: string | undefined) {
  const { isBuyer } = useAuth();

  return useGetBuyerOrder(id ?? '', {
    query: {
      enabled: isBuyer && Boolean(id),
      retry: false,
      throwOnError: false,
    },
  });
}

export function useSellerOrdersQuery(params: ListSellerOrdersParams) {
  const { isSeller } = useAuth();

  return useListSellerOrders(params, {
    query: {
      enabled: isSeller,
      retry: false,
      throwOnError: false,
    },
  });
}

export function useSellerOrderStatsQuery() {
  const { isSeller } = useAuth();

  return useGetSellerOrderStats({
    query: {
      enabled: isSeller,
      retry: false,
      throwOnError: false,
    },
  });
}

export function useSellerOrderQuery(id: string | undefined) {
  const { isSeller } = useAuth();

  return useGetSellerOrder(id ?? '', {
    query: {
      enabled: isSeller && Boolean(id),
      retry: false,
      throwOnError: false,
    },
  });
}

export function useAdminOrdersQuery(params: ListAdminOrdersParams) {
  const { isAdmin } = useAuth();

  return useListAdminOrders(params, {
    query: {
      enabled: isAdmin,
      retry: false,
      throwOnError: false,
    },
  });
}

export function useAdminOrderQuery(id: string | undefined) {
  const { isAdmin } = useAuth();

  return useGetAdminOrder(id ?? '', {
    query: {
      enabled: isAdmin && Boolean(id),
      retry: false,
      throwOnError: false,
    },
  });
}
