import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  addModerationComment,
  approveModerationCase,
  rejectModerationCase,
  resubmitProductForModeration,
} from '@/shared/api/generated/catalog';

export function invalidateModerationViews(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({
    predicate: (query) => {
      const key = query.queryKey[0];
      return (
        typeof key === 'string' &&
        (key.startsWith('/api/v1/admin/moderation') ||
          key.startsWith('/api/v1/seller/moderation') ||
          key.startsWith('/api/v1/seller/products') ||
          key.startsWith('/api/v1/admin/products') ||
          key.startsWith('/api/v1/catalog/products') ||
          key.startsWith('/api/v1/admin/reviews'))
      );
    },
    refetchType: 'all',
  });
}

interface CaseCommentVariables {
  caseId: string;
  comment?: string;
}

interface RejectVariables {
  caseId: string;
  comment: string;
}

interface ResubmitVariables {
  productId: string;
  comment?: string;
}

export function useAddModerationCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, comment }: CaseCommentVariables) =>
      addModerationComment(caseId, { comment: comment?.trim() ?? '' }),
    onSuccess: () => invalidateModerationViews(queryClient),
  });
}

export function useApproveModerationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, comment }: CaseCommentVariables) =>
      approveModerationCase(caseId, comment?.trim() ? { comment: comment.trim() } : undefined),
    onSuccess: () => invalidateModerationViews(queryClient),
  });
}

export function useRejectModerationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, comment }: RejectVariables) =>
      rejectModerationCase(caseId, { comment: comment.trim() }),
    onSuccess: () => invalidateModerationViews(queryClient),
  });
}

export function useResubmitProductModerationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, comment }: ResubmitVariables) =>
      resubmitProductForModeration(
        productId,
        comment?.trim() ? { comment: comment.trim() } : undefined
      ),
    onSuccess: () => invalidateModerationViews(queryClient),
  });
}
