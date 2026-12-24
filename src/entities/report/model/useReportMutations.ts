import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type CreateReportRequest,
  createReport,
  type ResolveReportRequest,
  resolveReport,
} from '@/shared/api/generated/catalog';

export function invalidateReportViews(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({
    predicate: (query) => {
      const key = query.queryKey[0];
      return (
        typeof key === 'string' &&
        (key.startsWith('/api/v1/admin/reports') ||
          key.startsWith('/api/v1/admin/moderation') ||
          key.startsWith('/api/v1/catalog/products') ||
          key.startsWith('/api/v1/admin/reviews') ||
          key.startsWith('/api/v1/seller/products') ||
          key.startsWith('/api/v1/admin/products'))
      );
    },
    refetchType: 'all',
  });
}

export function useCreateReportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReportRequest) => createReport(data),
    onSuccess: () => invalidateReportViews(queryClient),
  });
}

interface ResolveReportVariables {
  reportId: string;
  data: ResolveReportRequest;
}

export function useResolveReportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reportId, data }: ResolveReportVariables) => resolveReport(reportId, data),
    onSuccess: () => invalidateReportViews(queryClient),
  });
}
