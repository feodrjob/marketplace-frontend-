import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  type AdminReviewPageResponse,
  getListAdminReviewsQueryKey,
  getListProductReviewsQueryKey,
  type ListAdminReviewsParams,
  type ListProductReviewsParams,
  listAdminReviews,
  listProductReviews,
  type ReviewPageResponse,
} from '@/shared/api/generated/catalog';

interface ProductReviewsParams {
  page: number;
  size: number;
  sort?: string;
}

export function useProductReviewsQuery(
  productId: string | undefined,
  params: ProductReviewsParams,
  enabled = true
) {
  const requestParams = {
    page: params.page,
    size: params.size,
    ...(params.sort ? { sort: params.sort } : {}),
  } as ListProductReviewsParams;

  return useQuery<ReviewPageResponse>({
    queryKey: getListProductReviewsQueryKey(productId ?? '', requestParams),
    queryFn: ({ signal }) =>
      listProductReviews(productId as string, requestParams, undefined, signal),
    enabled: Boolean(productId) && enabled,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}

export function useAdminReviewsQuery(params: ListAdminReviewsParams, enabled = true) {
  return useQuery<AdminReviewPageResponse>({
    queryKey: getListAdminReviewsQueryKey(params),
    queryFn: ({ signal }) => listAdminReviews(params, undefined, signal),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}
