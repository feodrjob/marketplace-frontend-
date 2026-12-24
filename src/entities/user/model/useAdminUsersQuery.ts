import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  type AdminUserPageResponse,
  type ApplyRestrictionRequest,
  applyUserRestriction,
  getAdminUser,
  getGetAdminUserQueryKey,
  getListAdminUsersQueryKey,
  type ListAdminUsersParams,
  listAdminUsers,
  removeUserRestriction,
  type UserProfile,
  type UserRestrictionType,
} from '@/shared/api/generated/auth';

export function useAdminUsersQuery(params: ListAdminUsersParams, enabled = true) {
  return useQuery<AdminUserPageResponse>({
    queryKey: getListAdminUsersQueryKey(params),
    queryFn: ({ signal }) => listAdminUsers(params, undefined, signal),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
  });
}

export function useAdminUserQuery(userId: string | undefined, enabled = true) {
  return useQuery<UserProfile>({
    queryKey: getGetAdminUserQueryKey(userId ?? ''),
    queryFn: ({ signal }) => getAdminUser(userId as string, undefined, signal),
    enabled: Boolean(userId) && enabled,
    retry: false,
    throwOnError: false,
  });
}

function invalidateAdminUsers(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
}

interface ApplyRestrictionVariables {
  userId: string;
  data: ApplyRestrictionRequest;
}

interface RemoveRestrictionVariables {
  userId: string;
  type: UserRestrictionType;
}

export function useApplyUserRestrictionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: ApplyRestrictionVariables) => applyUserRestriction(userId, data),
    onSuccess: () => invalidateAdminUsers(queryClient),
  });
}

export function useRemoveUserRestrictionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, type }: RemoveRestrictionVariables) =>
      removeUserRestriction(userId, type),
    onSuccess: () => invalidateAdminUsers(queryClient),
  });
}
