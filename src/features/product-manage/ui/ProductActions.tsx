import { Button, Group, Modal, Stack, Text, Textarea, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import axios from 'axios';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  type ManagedProduct,
  type ManagedScope,
  useBlockManagedProductMutation,
  useDeleteManagedProductMutation,
  useUnblockManagedProductMutation,
  useUpdateManagedProductStatusMutation,
} from '@/entities/managed-product';
import { useResubmitProductModerationMutation } from '@/entities/moderation';
import { getErrorMessage } from '@/shared/lib';

interface ProductActionsProps {
  scope: ManagedScope;
  product: ManagedProduct;
  editReturnTo?: string;
  showOpenCard?: boolean;
  redirectOnHide?: boolean;
}

function isConflict(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 409;
}

export function ProductActions({
  scope,
  product,
  editReturnTo,
  showOpenCard = true,
  redirectOnHide = false,
}: ProductActionsProps) {
  const navigate = useNavigate();
  const [deleteOpened, setDeleteOpened] = useState(false);
  const [blockOpened, setBlockOpened] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [blockError, setBlockError] = useState<string | null>(null);
  const statusMutation = useUpdateManagedProductStatusMutation(scope);
  const deleteMutation = useDeleteManagedProductMutation(scope);
  const resubmitMutation = useResubmitProductModerationMutation();
  const blockMutation = useBlockManagedProductMutation();
  const unblockMutation = useUnblockManagedProductMutation();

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

  const canToggleStatus = product.status === 'ACTIVE' || product.status === 'HIDDEN';
  const nextStatus = product.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE';
  const toggleLabel = product.status === 'ACTIVE' ? 'Скрыть' : 'Опубликовать';
  const publishBlocked = product.status === 'HIDDEN' && product.stock <= 0;
  const canEdit = !(scope === 'seller' && product.status === 'BLOCKED');
  const canResubmit = scope === 'seller' && product.status === 'REJECTED';
  const canOpenCard = showOpenCard && product.status === 'ACTIVE';

  const handleToggleStatus = () => {
    if (!canToggleStatus) {
      return;
    }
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

          if (nextStatus === 'HIDDEN' && redirectOnHide) {
            navigate(scope === 'seller' ? '/seller/products' : '/admin/products');
          }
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

  const handleResubmit = () => {
    resubmitMutation.mutate(
      { productId: product.id },
      {
        onSuccess: () => {
          notifications.show({
            color: 'blue',
            title: 'Товар отправлен на повторную модерацию',
            message: `«${product.title}» снова ожидает проверки модератора.`,
          });
        },
        onError: (error) => {
          notifications.show({
            color: 'red',
            title: 'Не удалось отправить товар на модерацию',
            message: getErrorMessage(error, 'Попробуйте повторить позже'),
          });
        },
      }
    );
  };

  const handleBlock = () => {
    if (!blockReason.trim()) {
      setBlockError('Укажите причину блокировки');
      return;
    }
    setBlockError(null);
    blockMutation.mutate(
      { id: product.id, reason: blockReason.trim() },
      {
        onSuccess: () => {
          setBlockOpened(false);
          setBlockReason('');
          notifications.show({
            color: 'green',
            title: 'Товар заблокирован',
            message: `«${product.title}» скрыт с витрины. Продавец увидит причину блокировки.`,
          });
        },
        onError: (error) => {
          const message = getErrorMessage(error, 'Попробуйте повторить позже');
          setBlockError(message);
          notifications.show({
            color: 'red',
            title: 'Не удалось заблокировать товар',
            message,
          });
        },
      }
    );
  };

  const handleUnblock = () => {
    unblockMutation.mutate(product.id, {
      onSuccess: () => {
        notifications.show({
          color: 'green',
          title: 'Товар разблокирован',
          message: `«${product.title}» снова доступен на витрине (если остаток больше 0).`,
        });
      },
      onError: (error) => {
        notifications.show({
          color: 'red',
          title: 'Не удалось разблокировать товар',
          message: getErrorMessage(error, 'Попробуйте повторить позже'),
        });
      },
    });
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
        {canEdit ? (
          <Button
            component={Link}
            to={editPath}
            state={editReturnTo ? { returnTo: editReturnTo } : undefined}
            variant="default"
            size="sm"
            h={44}
            px="md"
          >
            Редактировать
          </Button>
        ) : null}

        {canOpenCard ? (
          <Button
            component={Link}
            to={`/product/${product.id}`}
            target="_blank"
            rel="noreferrer"
            variant="subtle"
            size="sm"
            h={44}
            px="md"
          >
            Открыть карточку
          </Button>
        ) : null}

        {canToggleStatus ? (
          publishBlocked ? (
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
          )
        ) : null}

        {canResubmit ? (
          <Button
            color="brandBlue"
            size="sm"
            h={44}
            px="md"
            loading={resubmitMutation.isPending}
            onClick={handleResubmit}
          >
            Отправить на модерацию
          </Button>
        ) : null}

        {product.status === 'PENDING_MODERATION' ? (
          <Text fz={12} c="dimmed">
            Товар на проверке у модератора.
          </Text>
        ) : null}

        {product.status === 'BLOCKED' && scope === 'seller' ? (
          <Text fz={12} c="red">
            Товар заблокирован администратором.
          </Text>
        ) : null}

        {scope === 'admin' && product.status === 'BLOCKED' ? (
          <Button
            variant="default"
            color="green"
            size="sm"
            h={44}
            px="md"
            loading={unblockMutation.isPending}
            onClick={handleUnblock}
          >
            Разблокировать
          </Button>
        ) : null}

        {scope === 'admin' && product.status !== 'BLOCKED' ? (
          <Button
            variant="light"
            color="red"
            size="sm"
            h={44}
            px="md"
            onClick={() => {
              setBlockReason('');
              setBlockError(null);
              setBlockOpened(true);
            }}
          >
            Заблокировать
          </Button>
        ) : null}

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

      <Modal
        opened={blockOpened}
        onClose={() => setBlockOpened(false)}
        title="Заблокировать товар?"
        centered
      >
        <Stack gap="md">
          <Text fz={14}>
            Товар «{product.title}» будет скрыт с витрины и из поиска. Продавец не сможет
            опубликовать его самостоятельно, пока вы не разблокируете товар.
          </Text>
          <Textarea
            label="Причина блокировки"
            required
            maxLength={500}
            minRows={3}
            autosize
            placeholder="Например, товар нарушает правила маркетплейса"
            value={blockReason}
            error={blockError}
            onChange={(event) => setBlockReason(event.currentTarget.value)}
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={() => setBlockOpened(false)}>
              Отмена
            </Button>
            <Button color="red" h={44} loading={blockMutation.isPending} onClick={handleBlock}>
              Заблокировать
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
