import { Badge, Button, Group, Modal, Stack, Text, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { type Review, type ReviewState, useUpdateReviewStatusMutation } from '@/entities/review';
import { getErrorMessage } from '@/shared/lib';

export const REVIEW_STATUS_META: Record<ReviewState, { label: string; color: string }> = {
  VISIBLE: { label: 'Опубликован', color: 'green' },
  HIDDEN: { label: 'Скрыт', color: 'yellow' },
  DELETED: { label: 'Удалён', color: 'red' },
};

export function ReviewStatusBadge({ status }: { status: ReviewState }) {
  const meta = REVIEW_STATUS_META[status];
  return (
    <Badge color={meta.color} variant="light" size="sm">
      {meta.label}
    </Badge>
  );
}

interface AdminReviewActionsProps {
  review: Review;
}

export function AdminReviewActions({ review }: AdminReviewActionsProps) {
  const mutation = useUpdateReviewStatusMutation();
  const [modalStatus, setModalStatus] = useState<ReviewState | null>(null);
  const [reason, setReason] = useState('');

  const handleRestore = () => {
    mutation.mutate(
      { reviewId: review.id, data: { status: 'VISIBLE', reason: null } },
      {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            title: 'Отзыв восстановлен',
            message: 'Отзыв снова виден покупателям.',
          });
        },
        onError: (error) => {
          notifications.show({
            color: 'red',
            title: 'Не удалось изменить статус отзыва',
            message: getErrorMessage(error, 'Попробуйте повторить позже'),
          });
        },
      }
    );
  };

  const handleSubmitModal = () => {
    if (!modalStatus) {
      return;
    }
    const nextStatus = modalStatus;
    mutation.mutate(
      {
        reviewId: review.id,
        data: { status: nextStatus, reason: reason.trim() || null },
      },
      {
        onSuccess: () => {
          setModalStatus(null);
          setReason('');
          notifications.show({
            color: nextStatus === 'DELETED' ? 'green' : 'yellow',
            title: nextStatus === 'DELETED' ? 'Отзыв удалён' : 'Отзыв скрыт',
            message:
              nextStatus === 'DELETED'
                ? 'Отзыв удалён из выдачи.'
                : 'Отзыв больше не показывается покупателям.',
          });
        },
        onError: (error) => {
          notifications.show({
            color: 'red',
            title: 'Не удалось изменить статус отзыва',
            message: getErrorMessage(error, 'Попробуйте повторить позже'),
          });
        },
      }
    );
  };

  return (
    <>
      <Group gap="xs" wrap="wrap">
        {review.status !== 'VISIBLE' ? (
          <Button
            variant="default"
            size="xs"
            h={36}
            loading={mutation.isPending}
            onClick={handleRestore}
          >
            Восстановить
          </Button>
        ) : null}
        {review.status !== 'HIDDEN' ? (
          <Button
            variant="default"
            size="xs"
            h={36}
            onClick={() => {
              setReason('');
              setModalStatus('HIDDEN');
            }}
          >
            Скрыть
          </Button>
        ) : null}
        {review.status !== 'DELETED' ? (
          <Button
            variant="light"
            color="red"
            size="xs"
            h={36}
            onClick={() => {
              setReason('');
              setModalStatus('DELETED');
            }}
          >
            Удалить
          </Button>
        ) : null}
      </Group>

      <Modal
        opened={Boolean(modalStatus)}
        onClose={() => {
          setModalStatus(null);
          setReason('');
        }}
        title={modalStatus === 'DELETED' ? 'Удалить отзыв?' : 'Скрыть отзыв?'}
        centered
      >
        <Stack gap="md">
          <Text fz={14}>
            {modalStatus === 'DELETED'
              ? 'Отзыв будет удалён из выдачи. Действие можно отменить восстановлением статуса.'
              : 'Отзыв перестанет отображаться покупателям на странице товара.'}
          </Text>
          <Textarea
            label="Причина (необязательно)"
            placeholder="Например, нарушение правил"
            maxLength={500}
            autosize
            minRows={2}
            value={reason}
            onChange={(event) => setReason(event.currentTarget.value)}
          />
          <Group justify="flex-end" gap="sm">
            <Button
              variant="default"
              h={44}
              onClick={() => {
                setModalStatus(null);
                setReason('');
              }}
            >
              Отмена
            </Button>
            <Button
              color={modalStatus === 'DELETED' ? 'red' : 'brandBlue'}
              h={44}
              loading={mutation.isPending}
              onClick={handleSubmitModal}
            >
              {modalStatus === 'DELETED' ? 'Удалить' : 'Скрыть'}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
