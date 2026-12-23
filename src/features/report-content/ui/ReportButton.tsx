import { Alert, Button, Group, Modal, Select, Stack, Text, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { type ReportReason, useCreateReportMutation } from '@/entities/report';
import { useAuth } from '@/entities/user';
import type { ModeratedEntityType } from '@/shared/api/generated/catalog';
import { getErrorMessage } from '@/shared/lib';

const REASON_OPTIONS: Array<{ value: ReportReason; label: string }> = [
  { value: 'SPAM', label: 'Спам' },
  { value: 'PROHIBITED_CONTENT', label: 'Запрещённый контент' },
  { value: 'FRAUD', label: 'Мошенничество' },
  { value: 'OFFENSIVE', label: 'Оскорбления' },
  { value: 'OTHER', label: 'Другое' },
];

interface ReportButtonProps {
  entityType: ModeratedEntityType;
  entityId: string;
}

export function ReportButton({ entityType, entityId }: ReportButtonProps) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mutation = useCreateReportMutation();
  const [opened, setOpened] = useState(false);
  const [reasonCategory, setReasonCategory] = useState<ReportReason>('SPAM');
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleOpen = () => {
    if (!isAuthenticated) {
      notifications.show({
        color: 'blue',
        title: 'Войдите в аккаунт',
        message: 'Чтобы отправить жалобу, войдите в профиль.',
      });
      navigate('/login', { state: { from: { pathname: location.pathname } } });
      return;
    }
    setError(null);
    setOpened(true);
  };

  const handleSubmit = () => {
    if (!isAuthenticated) {
      return;
    }
    mutation.mutate(
      {
        entityType,
        entityId,
        reasonCategory,
        comment: comment.trim() || null,
      },
      {
        onSuccess: () => {
          setOpened(false);
          setComment('');
          setReasonCategory('SPAM');
          setError(null);
          notifications.show({
            color: 'green',
            title: 'Жалоба отправлена',
            message: 'Администраторы проверят обращение.',
          });
        },
        onError: (mutationError) => {
          const message = getErrorMessage(
            mutationError,
            'Не удалось отправить жалобу. Попробуйте повторить позже.'
          );
          setError(message);
          notifications.show({
            color: 'red',
            title: 'Не удалось отправить жалобу',
            message,
          });
        },
      }
    );
  };

  return (
    <>
      <Button variant="subtle" color="gray" size="sm" h={36} px={8} onClick={handleOpen}>
        ⚑ Пожаловаться
      </Button>

      <Modal opened={opened} onClose={() => setOpened(false)} title="Отправить жалобу" centered>
        <Stack gap="md">
          <Text fz={13} c="dimmed">
            {entityType === 'PRODUCT'
              ? 'Опишите, что нарушает правила сайта в этом товаре.'
              : 'Опишите, что нарушает правила сайта в этом отзыве.'}
          </Text>
          <Select
            label="Причина"
            required
            data={REASON_OPTIONS}
            value={reasonCategory}
            allowDeselect={false}
            onChange={(value) => setReasonCategory((value ?? 'SPAM') as ReportReason)}
          />
          <Textarea
            label="Комментарий"
            placeholder="Подробности для администратора (необязательно)"
            maxLength={1000}
            minRows={3}
            autosize
            value={comment}
            onChange={(event) => setComment(event.currentTarget.value)}
          />
          {error ? (
            <Alert color="red" radius="sm">
              {error}
            </Alert>
          ) : null}
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={() => setOpened(false)}>
              Отмена
            </Button>
            <Button color="brandBlue" h={44} loading={mutation.isPending} onClick={handleSubmit}>
              Отправить жалобу
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
