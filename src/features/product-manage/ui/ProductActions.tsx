import { Button, Group, Modal, Stack, Text, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import axios from 'axios';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  type ManagedProduct,
  type ManagedScope,
  useDeleteManagedProductMutation,
  useUpdateManagedProductStatusMutation,
} from '@/entities/managed-product';
import { getErrorMessage } from '@/shared/lib';

interface ProductActionsProps {
  scope: ManagedScope;
  product: ManagedProduct;
}

function isConflict(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 409;
}

export function ProductActions({ scope, product }: ProductActionsProps) {
  const [deleteOpened, setDeleteOpened] = useState(false);
  const statusMutation = useUpdateManagedProductStatusMutation(scope);
  const deleteMutation = useDeleteManagedProductMutation(scope);

  const editPath =
    scope === 'seller'
      ? `/seller/products/${product.id}/edit`
      : `/admin/products/${product.id}/edit`;

  if (product.status === 'ARCHIVED') {
    return (
      <Text fz={12} c="dimmed">
        Архивный товар нельзя изменить или удалить.
      </Text>
    );
  }

  const nextStatus = product.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE';
  const toggleLabel = product.status === 'ACTIVE' ? 'Скрыть' : 'Опубликовать';
  const publishBlocked = product.status === 'HIDDEN' && product.stock <= 0;

  const handleToggleStatus = () => {
    statusMutation.mutate(
      { id: product.id, status: nextStatus },
      {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            title: nextStatus === 'HIDDEN' ? 'Товар скрыт' : 'Товар опубликован',
            message:
              nextStatus === 'HIDDEN'
                ? 'Товар больше не виден в каталоге.'
                : 'Товар снова виден в каталоге.',
          });
        },
        onError: (error) => {
          const conflictMessage =
            nextStatus === 'ACTIVE'
              ? 'Для публикации укажите остаток на складе больше 0.'
              : 'Товар в архиве или его статус уже нельзя изменить.';

          notifications.show({
            color: isConflict(error) ? 'yellow' : 'red',
            title: 'Не удалось изменить статус',
            message: isConflict(error)
              ? conflictMessage
              : getErrorMessage(error, 'Попробуйте повторить позже'),
          });
        },
      }
    );
  };

  const handleDelete = () => {
    deleteMutation.mutate(product.id, {
      onSuccess: () => {
        setDeleteOpened(false);
        notifications.show({
          color: 'green',
          title: 'Товар удалён',
          message: `«${product.title}» больше не в каталоге.`,
        });
      },
      onError: (error) => {
        setDeleteOpened(false);
        notifications.show({
          color: isConflict(error) ? 'yellow' : 'red',
          title: isConflict(error) ? 'Товар переведён в архив' : 'Не удалось удалить товар',
          message: getErrorMessage(error, 'Попробуйте повторить позже'),
        });
      },
    });
  };

  return (
    <>
      <Group gap="sm" wrap="wrap">
        <Button component={Link} to={editPath} variant="default" size="sm" h={44} px="md">
          Редактировать
        </Button>

        {publishBlocked ? (
          <Tooltip label="Нельзя опубликовать товар без остатка на складе" withArrow>
            <span style={{ display: 'inline-flex' }}>
              <Button variant="default" size="sm" h={44} px="md" disabled>
                {toggleLabel}
              </Button>
            </span>
          </Tooltip>
        ) : (
          <Button
            variant="default"
            size="sm"
            h={44}
            px="md"
            loading={statusMutation.isPending}
            onClick={handleToggleStatus}
          >
            {toggleLabel}
          </Button>
        )}

        <Button
          variant="light"
          color="red"
          size="sm"
          h={44}
          px="md"
          onClick={() => setDeleteOpened(true)}
        >
          Удалить
        </Button>
      </Group>

      <Modal
        opened={deleteOpened}
        onClose={() => setDeleteOpened(false)}
        title="Удалить товар?"
        centered
      >
        <Stack gap="md">
          <Text fz={14}>
            Товар «{product.title}» будет удалён. Если он уже был в заказах, он перейдёт в архив и
            останется в истории.
          </Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={() => setDeleteOpened(false)}>
              Отмена
            </Button>
            <Button color="red" h={44} loading={deleteMutation.isPending} onClick={handleDelete}>
              Удалить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
