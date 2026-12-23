import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getAdminReport,
  getGetAdminReportQueryKey,
  getListAdminReportsQueryKey,
  type ListAdminReportsParams,
  listAdminReports,
  type ReportPageResponse,
  type ReportResponse,
} from '@/shared/api/generated/catalog';

export function useAdminReportsQuery(params: ListAdminReportsParams, enabled = true) {
  return useQuery<ReportPageResponse>({
    queryKey: getListAdminReportsQueryKey(params),
    queryFn: ({ signal }) => listAdminReports(params, undefined, signal),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}

export function useAdminReportQuery(reportId: string | undefined, enabled = true) {
  return useQuery<ReportResponse>({
    queryKey: getGetAdminReportQueryKey(reportId ?? ''),
    queryFn: ({ signal }) => getAdminReport(reportId as string, undefined, signal),
    enabled: Boolean(reportId) && enabled,
    retry: false,
    throwOnError: false,
  });
}
