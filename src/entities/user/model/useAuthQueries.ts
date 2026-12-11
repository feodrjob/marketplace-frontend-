import axios from 'axios';
import { useEffect, useState } from 'react';
import { getAccessToken, hasSessionMarker, refreshAccessToken } from '@/shared/api';
import { useGetCurrentUser } from '@/shared/api/generated/auth';
import type { User } from './types';

export function useCurrentUserQuery() {
  // Если токена и маркера сессии нет — bootstrap не нужен вообще:
  // анонимный пользователь не должен ходить ни в /users/me, ни в /auth/refresh.
  const [bootstrapped, setBootstrapped] = useState(
    () => Boolean(getAccessToken()) || !hasSessionMarker()
  );

  useEffect(() => {
    if (bootstrapped) {
      return;
    }

    let active = true;

    // Токена нет, но сессия когда-то открывалась: пробуем один refresh.
    void refreshAccessToken().finally(() => {
      if (active) {
        setBootstrapped(true);
      }
    });

    return () => {
      active = false;
    };
  }, [bootstrapped]);

  const query = useGetCurrentUser({
    query: {
      staleTime: 1000 * 60 * 5,
      retry: false,
      enabled: bootstrapped && Boolean(getAccessToken()),
    },
  });

  const status = axios.isAxiosError(query.error) ? query.error.response?.status : undefined;
  const data = status === 401 || status === 403 ? null : ((query.data ?? null) as User | null);

  return {
    ...query,
    data,
    // У disabled-запроса isLoading === false, поэтому bootstrap считаем отдельно.
    isLoading: !bootstrapped || query.isLoading,
  };
}
