import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createProductReview,
  deleteReview,
  type SaveReviewRequest,
  type UpdateReviewStatusRequest,
  updateReview,
  updateReviewStatus,
} from '@/shared/api/generated/catalog';

export function invalidateReviewViews(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({
    predicate: (query) => {
      const key = query.queryKey[0];
      return (
        typeof key === 'string' &&
        (key.startsWith('/api/v1/catalog/products') ||
          key.startsWith('/api/v1/admin/reviews') ||
          key.startsWith('/api/v1/admin/moderation') ||
          key.startsWith('/api/v1/seller/products') ||
          key.startsWith('/api/v1/admin/products'))
      );
    },
    refetchType: 'all',
  });
}

interface CreateReviewVariables {
  productId: string;
  data: SaveReviewRequest;
}

interface UpdateReviewVariables {
  reviewId: string;
  data: SaveReviewRequest;
}

interface UpdateReviewStatusVariables {
  reviewId: string;
  data: UpdateReviewStatusRequest;
}

export function useCreateReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, data }: CreateReviewVariables) =>
      createProductReview(productId, data),
    onSuccess: () => invalidateReviewViews(queryClient),
  });
}

export function useUpdateReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, data }: UpdateReviewVariables) => updateReview(reviewId, data),
    onSuccess: () => invalidateReviewViews(queryClient),
  });
}

export function useDeleteReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: string) => deleteReview(reviewId),
    onSuccess: () => invalidateReviewViews(queryClient),
  });
}

export function useUpdateReviewStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, data }: UpdateReviewStatusVariables) =>
      updateReviewStatus(reviewId, data),
    onSuccess: () => invalidateReviewViews(queryClient),
  });
}
