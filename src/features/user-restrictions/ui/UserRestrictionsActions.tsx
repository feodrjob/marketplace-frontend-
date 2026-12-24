import {
  Alert,
  Badge,
  Button,
  Group,
  Modal,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import {
  type UserProfile,
  useApplyUserRestrictionMutation,
  useRemoveUserRestrictionMutation,
} from '@/entities/user';
import type { UserRestriction, UserRestrictionType } from '@/shared/api/generated/auth';
import { Formatter, getErrorMessage } from '@/shared/lib';

const RESTRICTION_LABELS: Record<UserRestrictionType, string> = {
  LOGIN: 'Бан аккаунта',
  REVIEWS: 'Запрет отзывов',
};

const RESTRICTION_OPTIONS = [
  { value: 'LOGIN', label: 'Бан аккаунта (запрет входа)' },
  { value: 'REVIEWS', label: 'Запрет оставлять отзывы' },
];

function RestrictionRow({
  restriction,
  removing,
  onRemove,
}: {
  restriction: UserRestriction;
  removing: boolean;
  onRemove: () => void;
}) {
  return (
    <Paper p="xs" radius="sm" withBorder>
      <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
        <div style={{ minWidth: 0 }}>
          <Group gap={6} align="center">
            <Badge
              color={restriction.type === 'LOGIN' ? 'red' : 'orange'}
              variant="light"
              size="sm"
            >
              {RESTRICTION_LABELS[restriction.type]}
            </Badge>
            <Text fz={12} c="dimmed">
              {restriction.expiresAt
                ? `до ${Formatter.dateTime(restriction.expiresAt)}`
                : 'бессрочно'}
            </Text>
          </Group>
          <Text fz={13} mt={4} style={{ overflowWrap: 'anywhere' }}>
            Причина: {restriction.reason}
          </Text>
          <Text fz={11} c="dimmed" mt={2}>
            Назначено: {Formatter.dateTime(restriction.createdAt)}
          </Text>
        </div>
        <Button variant="light" color="red" size="xs" h={36} loading={removing} onClick={onRemove}>
          Снять
        </Button>
      </Group>
    </Paper>
  );
}

interface UserRestrictionsActionsProps {
  user: UserProfile;
}

export function UserRestrictionsActions({ user }: UserRestrictionsActionsProps) {
  const applyMutation = useApplyUserRestrictionMutation();
  const removeMutation = useRemoveUserRestrictionMutation();
  const [modalType, setModalType] = useState<UserRestrictionType | null>(null);
  const [type, setType] = useState<UserRestrictionType>('LOGIN');
  const [reason, setReason] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [removingType, setRemovingType] = useState<UserRestrictionType | null>(null);

  const restrictions = user.restrictions ?? [];
  const userLabel = user.companyName ?? user.fullName ?? user.email;

  const openModal = (nextType: UserRestrictionType) => {
    setType(nextType);
    setReason('');
    setExpiresAt('');
    setError(null);
    setModalType(nextType);
  };

  const closeModal = () => {
    setModalType(null);
    setError(null);
  };

  const handleApply = () => {
    if (!modalType) {
      return;
    }
    if (!reason.trim()) {
      setError('Укажите причину ограничения');
      return;
    }
    setError(null);
    let expiresIso: string | null = null;
    if (expiresAt) {
      const date = new Date(expiresAt);
      if (Number.isNaN(date.getTime())) {
        setError('Некорректная дата окончания');
        return;
      }
      expiresIso = date.toISOString();
    }

    applyMutation.mutate(
      {
        userId: user.id,
        data: { type, reason: reason.trim(), expiresAt: expiresIso },
      },
      {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            title: 'Ограничение применено',
            message:
              type === 'LOGIN'
                ? `${userLabel} больше не сможет войти до снятия блокировки.`
                : `${userLabel} больше не сможет оставлять и редактировать отзывы.`,
          });
          closeModal();
        },
        onError: (mutationError) => {
          const message = getErrorMessage(
            mutationError,
            'Не удалось применить ограничение. Попробуйте повторить позже.'
          );
          setError(message);
          notifications.show({
            color: 'red',
            title: 'Не удалось применить ограничение',
            message,
          });
        },
      }
    );
  };

  const handleRemove = (restrictionType: UserRestrictionType) => {
    setRemovingType(restrictionType);
    removeMutation.mutate(
      { userId: user.id, type: restrictionType },
      {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            title: 'Ограничение снято',
            message: `Ограничение «${RESTRICTION_LABELS[restrictionType]}» снято с пользователя.`,
          });
        },
        onError: (mutationError) => {
          notifications.show({
            color: 'red',
            title: 'Не удалось снять ограничение',
            message: getErrorMessage(mutationError, 'Попробуйте повторить позже'),
          });
        },
        onSettled: () => setRemovingType(null),
      }
    );
  };

  return (
    <Stack gap="sm">
      <Group gap="xs" wrap="wrap">
        <Button variant="light" color="red" size="sm" h={40} onClick={() => openModal('LOGIN')}>
          Забанить
        </Button>
        <Button
          variant="light"
          color="orange"
          size="sm"
          h={40}
          onClick={() => openModal('REVIEWS')}
        >
          Запретить отзывы
        </Button>
      </Group>

      {restrictions.length > 0 ? (
        <Stack gap="xs">
          {restrictions.map((restriction) => (
            <RestrictionRow
              key={restriction.id}
              restriction={restriction}
              removing={removingType === restriction.type}
              onRemove={() => handleRemove(restriction.type)}
            />
          ))}
        </Stack>
      ) : (
        <Text fz={12} c="dimmed">
          Активных ограничений нет.
        </Text>
      )}

      <Modal
        opened={Boolean(modalType)}
        onClose={closeModal}
        title={modalType === 'LOGIN' ? 'Забанить пользователя' : 'Запретить отзывы'}
        centered
      >
        <Stack gap="md">
          <Text fz={13} c="dimmed">
            Пользователь: {userLabel} ({user.email})
          </Text>
          <Select
            label="Тип ограничения"
            data={RESTRICTION_OPTIONS}
            value={type}
            allowDeselect={false}
            onChange={(value) => setType((value ?? 'LOGIN') as UserRestrictionType)}
          />
          <Textarea
            label="Причина"
            required
            maxLength={500}
            minRows={3}
            autosize
            placeholder="Например, плохое поведение на сайте"
            value={reason}
            error={error}
            onChange={(event) => setReason(event.currentTarget.value)}
          />
          <TextInput
            label="Действует до (необязательно)"
            type="datetime-local"
            description="Оставьте пустым для бессрочной блокировки"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.currentTarget.value)}
          />
          {error ? (
            <Alert color="red" radius="sm">
              {error}
            </Alert>
          ) : null}
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={closeModal}>
              Отмена
            </Button>
            <Button color="red" h={44} loading={applyMutation.isPending} onClick={handleApply}>
              Применить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
