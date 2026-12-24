import { ActionIcon, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useAddFavoriteMutation,
  useFavoriteIdsQuery,
  useRemoveFavoriteMutation,
} from '@/entities/favorite';
import { useAuth } from '@/entities/user';
import { getErrorMessage } from '@/shared/lib';

interface FavoriteButtonProps {
  productId: string;
  initialFavorite?: boolean;
  size?: number | 'sm' | 'md' | 'lg';
}

export function FavoriteButton({ productId, initialFavorite, size = 34 }: FavoriteButtonProps) {
  const { isAuthenticated, isBuyer, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const idsQuery = useFavoriteIdsQuery(isAuthenticated && isBuyer);
  const addMutation = useAddFavoriteMutation();
  const removeMutation = useRemoveFavoriteMutation();

  // Избранное доступно только покупателям и гостям (гостю предложим войти).
  if (isLoading || (isAuthenticated && !isBuyer)) {
    return null;
  }

  const isFavorite =
    isAuthenticated && isBuyer && idsQuery.data
      ? idsQuery.data.includes(productId)
      : Boolean(isAuthenticated && isBuyer && initialFavorite);
  const isPending = addMutation.isPending || removeMutation.isPending;

  const handleClick = () => {
    if (!isAuthenticated) {
      notifications.show({
        color: 'blue',
        title: 'Войдите в аккаунт',
        message: 'Чтобы добавлять товары в избранное, войдите в профиль.',
      });
      navigate('/login', { state: { from: { pathname: location.pathname } } });
      return;
    }

    if (isFavorite) {
      removeMutation.mutate(productId, {
        onSuccess: () => {
          notifications.show({
            color: 'gray',
            title: 'Товар удалён из избранного',
            message: 'Его больше нет в списке избранных товаров.',
          });
        },
        onError: (error) => {
          notifications.show({
            color: 'red',
            title: 'Не удалось обновить избранное',
            message: getErrorMessage(error, 'Попробуйте повторить позже'),
          });
        },
      });
      return;
    }

    addMutation.mutate(productId, {
      onSuccess: () => {
        notifications.show({
          color: 'red',
          title: 'Товар добавлен в избранное',
          message: 'Вы найдёте его в разделе «Избранное».',
        });
      },
      onError: (error) => {
        notifications.show({
          color: 'red',
          title: 'Не удалось обновить избранное',
          message: getErrorMessage(error, 'Попробуйте повторить позже'),
        });
      },
    });
  };

  return (
    <Tooltip label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'} withArrow>
      <ActionIcon
        type="button"
        variant={isFavorite ? 'filled' : 'light'}
        color="red"
        size={size}
        radius="xl"
        aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
        aria-pressed={isFavorite}
        loading={isPending}
        onClick={handleClick}
      >
        <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
      </ActionIcon>
    </Tooltip>
  );
}
