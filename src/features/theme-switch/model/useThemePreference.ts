import { useMantineColorScheme } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useAuth } from '@/entities/user';
import {
  getGetCurrentUserQueryKey,
  type ThemePreference,
  useUpdateCurrentUser,
} from '@/shared/api/generated/auth';
import { getErrorMessage } from '@/shared/lib';

type MantineColorScheme = 'light' | 'dark' | 'auto';

export const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; icon: string }> = [
  { value: 'LIGHT', label: 'Светлая', icon: '☀' },
  { value: 'DARK', label: 'Тёмная', icon: '☾' },
  { value: 'SYSTEM', label: 'Как в системе', icon: '◐' },
];

export function themePreferenceToScheme(preference: ThemePreference): MantineColorScheme {
  if (preference === 'LIGHT') {
    return 'light';
  }
  if (preference === 'DARK') {
    return 'dark';
  }
  return 'auto';
}

export function schemeToThemePreference(scheme: MantineColorScheme): ThemePreference {
  if (scheme === 'light') {
    return 'LIGHT';
  }
  if (scheme === 'dark') {
    return 'DARK';
  }
  return 'SYSTEM';
}

export function useThemePreference() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const updateMutation = useUpdateCurrentUser({
    mutation: {
      onSuccess: (updatedUser) => {
        queryClient.setQueryData(getGetCurrentUserQueryKey(), updatedUser);
      },
      onError: (error) => {
        notifications.show({
          color: 'red',
          title: 'Не удалось сохранить тему в профиле',
          message: getErrorMessage(error, 'Настройка сохранена только в этом браузере'),
        });
      },
    },
  });

  const preference = schemeToThemePreference(colorScheme);

  const setPreference = (next: ThemePreference) => {
    setColorScheme(themePreferenceToScheme(next));

    if (isAuthenticated && user) {
      queryClient.setQueryData(getGetCurrentUserQueryKey(), { ...user, theme: next });
      updateMutation.mutate({ data: { theme: next } });
    }
  };

  return {
    preference,
    setPreference,
    isPending: updateMutation.isPending,
  };
}

/**
 * Применяет сохранённую в профиле тему после входа и синхронизирует
 * переключение между устройствами (MAR-99, план максимум).
 */
export function ThemeSync() {
  const { user } = useAuth();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const previousUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      previousUserIdRef.current = null;
      return;
    }

    const userChanged = previousUserIdRef.current !== user.id;
    previousUserIdRef.current = user.id;

    const serverPreference = user.theme ?? 'SYSTEM';
    const targetScheme = themePreferenceToScheme(serverPreference);

    if (userChanged || schemeToThemePreference(colorScheme) !== serverPreference) {
      setColorScheme(targetScheme);
    }
  }, [user, colorScheme, setColorScheme]);

  return null;
}
