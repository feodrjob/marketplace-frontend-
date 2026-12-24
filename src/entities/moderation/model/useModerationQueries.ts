import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getAdminModerationCase,
  getGetAdminModerationCaseQueryKey,
  getGetSellerModerationCaseQueryKey,
  getListModerationCasesQueryKey,
  getSellerModerationCase,
  type ListModerationCasesParams,
  listModerationCases,
  type ModerationCaseDetailResponse,
  type ModerationCasePageResponse,
} from '@/shared/api/generated/catalog';

export function useModerationCasesQuery(params: ListModerationCasesParams, enabled = true) {
  return useQuery<ModerationCasePageResponse>({
    queryKey: getListModerationCasesQueryKey(params),
    queryFn: ({ signal }) => listModerationCases(params, undefined, signal),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}

export function useModerationCaseQuery(
  caseId: string | undefined,
  scope: 'admin' | 'seller',
  enabled = true
) {
  return useQuery<ModerationCaseDetailResponse>({
    queryKey:
      scope === 'admin'
        ? getGetAdminModerationCaseQueryKey(caseId ?? '')
        : getGetSellerModerationCaseQueryKey(caseId ?? ''),
    queryFn: ({ signal }) =>
      scope === 'admin'
        ? getAdminModerationCase(caseId as string, undefined, signal)
        : getSellerModerationCase(caseId as string, undefined, signal),
    enabled: Boolean(caseId) && enabled,
    retry: false,
    throwOnError: false,
  });
}
