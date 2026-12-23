import {
  Alert,
  Badge,
  Button,
  Divider,
  Group,
  Modal,
  Paper,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  type ModerationCaseDetail,
  type ModerationEventKind,
  type ModerationStatus,
  useAddModerationCommentMutation,
  useApproveModerationMutation,
  useRejectModerationMutation,
  useResubmitProductModerationMutation,
} from '@/entities/moderation';
import { ProductManagementPanel } from '@/features/product-manage';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ModerationSnapshot } from './ModerationSnapshot';
import classes from './ModerationThread.module.css';

const CASE_STATUS_META: Record<ModerationStatus, { label: string; color: string }> = {
  PENDING: { label: 'На модерации', color: 'blue' },
  CHANGES_REQUESTED: { label: 'Нужны исправления', color: 'yellow' },
  APPROVED: { label: 'Одобрено', color: 'green' },
  REJECTED: { label: 'Отклонено', color: 'red' },
};

const EVENT_LABELS: Record<ModerationEventKind, string> = {
  SUBMITTED: 'Отправлено на модерацию',
  RESUBMITTED: 'Повторно отправлено на модерацию',
  COMMENT: 'Комментарий',
  APPROVED: 'Одобрено',
  REJECTED: 'Отклонено',
};

const ROLE_LABELS: Record<string, string> = {
  SELLER: 'Продавец',
  ADMIN: 'Администратор',
  SYSTEM: 'Система',
};

export function ModerationStatusBadge({ status }: { status: ModerationStatus }) {
  const meta = CASE_STATUS_META[status];
  return (
    <Badge color={meta.color} variant="light" size="sm">
      {meta.label}
    </Badge>
  );
}

interface ModerationThreadProps {
  detail: ModerationCaseDetail;
  scope: 'admin' | 'seller';
}

export function ModerationThread({ detail, scope }: ModerationThreadProps) {
  const commentMutation = useAddModerationCommentMutation();
  const approveMutation = useApproveModerationMutation();
  const rejectMutation = useRejectModerationMutation();
  const resubmitMutation = useResubmitProductModerationMutation();
  const [comment, setComment] = useState('');
  const [rejectOpened, setRejectOpened] = useState(false);
  const [rejectComment, setRejectComment] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  const entityLabel = detail.entityType === 'PRODUCT' ? 'Товар' : 'Отзыв';
  const canSellerResubmit =
    scope === 'seller' &&
    detail.entityType === 'PRODUCT' &&
    (detail.status === 'REJECTED' || detail.status === 'CHANGES_REQUESTED');

  const showError = (title: string, error: unknown) => {
    notifications.show({
      color: 'red',
      title,
      message: getErrorMessage(error, 'Попробуйте повторить позже'),
    });
  };

  const handleAddComment = () => {
    if (!comment.trim()) {
      return;
    }
    commentMutation.mutate(
      { caseId: detail.id, comment },
      {
        onSuccess: () => {
          setComment('');
          notifications.show({
            color: 'green',
            title: 'Комментарий добавлен',
            message: 'Продавец увидит его в этом же треде.',
          });
        },
        onError: (error) => showError('Не удалось добавить комментарий', error),
      }
    );
  };

  const handleApprove = () => {
    approveMutation.mutate(
      { caseId: detail.id, comment },
      {
        onSuccess: () => {
          setComment('');
          notifications.show({
            color: 'green',
            title: detail.entityType === 'PRODUCT' ? 'Товар одобрен' : 'Отзыв одобрен',
            message:
              detail.entityType === 'PRODUCT'
                ? 'Товар опубликован в каталоге (если остаток больше 0).'
                : 'Отзыв стал виден покупателям.',
          });
        },
        onError: (error) => showError('Не удалось одобрить заявку', error),
      }
    );
  };

  const handleReject = () => {
    if (!rejectComment.trim()) {
      setRejectError('Укажите причину отклонения');
      return;
    }
    setRejectError(null);
    rejectMutation.mutate(
      { caseId: detail.id, comment: rejectComment },
      {
        onSuccess: () => {
          setRejectOpened(false);
          setRejectComment('');
          setComment('');
          notifications.show({
            color: 'yellow',
            title: 'Заявка отклонена',
            message: 'Продавец увидит замечания и сможет исправить карточку в этом же треде.',
          });
        },
        onError: (error) => showError('Не удалось отклонить заявку', error),
      }
    );
  };

  const handleResubmit = () => {
    resubmitMutation.mutate(
      { productId: detail.entityId, comment },
      {
        onSuccess: () => {
          setComment('');
          notifications.show({
            color: 'green',
            title: 'Товар отправлен на повторную модерацию',
            message: 'Модератор увидит исправления в этой же заявке.',
          });
        },
        onError: (error) => showError('Не удалось отправить товар на модерацию', error),
      }
    );
  };

  const latestRejectComment = [...detail.events]
    .reverse()
    .find((event) => event.type === 'REJECTED' || event.type === 'COMMENT')?.comment;

  return (
    <Stack gap={20}>
      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
            <div>
              <Title order={1} fz={22} fw={600}>
                {scope === 'admin' ? 'Заявка на модерацию' : 'Замечания модератора'}
              </Title>
              <Text fz={13} c="dimmed" mt={4}>
                {entityLabel} · {detail.entityId}
              </Text>
            </div>
            <ModerationStatusBadge status={detail.status} />
          </Group>

          <Text fz={12} c="dimmed">
            Создана: {Formatter.dateTime(detail.createdAt)} · Обновлена:{' '}
            {Formatter.dateTime(detail.updatedAt)}
          </Text>

          {detail.lastComment ? (
            <Alert
              color={detail.status === 'REJECTED' ? 'red' : 'yellow'}
              radius="sm"
              title={detail.status === 'REJECTED' ? 'Последнее замечание' : 'Последний комментарий'}
            >
              {detail.lastComment}
            </Alert>
          ) : null}

          {scope === 'admin' && detail.changedFields && detail.changedFields.length > 0 ? (
            <Alert color="blue" radius="sm" title="Продавец внёс исправления">
              Изменённые поля: {detail.changedFields.join(', ')}
            </Alert>
          ) : null}

          {scope === 'seller' && detail.entityType === 'PRODUCT' ? (
            <Group gap="sm">
              <Button
                component={Link}
                to={`/seller/products/${detail.entityId}/edit`}
                variant="default"
                h={44}
              >
                Редактировать товар
              </Button>
            </Group>
          ) : null}
        </Stack>
      </Paper>

      {scope === 'admin' && detail.entityType === 'PRODUCT' ? (
        <ProductManagementPanel
          scope="admin"
          productId={detail.entityId}
          title="Карточка товара: редактирование и действия"
          editReturnTo={`/admin/moderation/${detail.id}`}
        />
      ) : null}

      {detail.entitySnapshot ? (
        <Stack gap="xs">
          <Text fz={14} fw={600}>
            {scope === 'admin' ? 'Текущее содержимое' : 'Текущее состояние товара'}
          </Text>
          <ModerationSnapshot
            snapshot={detail.entitySnapshot}
            previousSnapshot={detail.previousSnapshot}
            changedFields={detail.changedFields}
          />
        </Stack>
      ) : null}

      {scope === 'admin' ? (
        <Paper p="md" radius="sm" withBorder>
          <Stack gap="md">
            <Textarea
              label="Комментарий к заявке"
              placeholder="Напишите замечание продавцу или комментарий для истории"
              minRows={2}
              autosize
              maxLength={2000}
              value={comment}
              onChange={(event) => setComment(event.currentTarget.value)}
            />

            {detail.status === 'PENDING' || detail.status === 'CHANGES_REQUESTED' ? (
              <Group gap="sm" wrap="wrap">
                <Button
                  variant="default"
                  h={44}
                  disabled={!comment.trim()}
                  loading={commentMutation.isPending}
                  onClick={handleAddComment}
                >
                  Добавить комментарий
                </Button>
                <Button
                  color="green"
                  h={44}
                  loading={approveMutation.isPending}
                  onClick={handleApprove}
                >
                  Одобрить
                </Button>
                <Button
                  color="red"
                  variant="light"
                  h={44}
                  onClick={() => {
                    setRejectComment(comment || latestRejectComment || '');
                    setRejectError(null);
                    setRejectOpened(true);
                  }}
                >
                  Отклонить
                </Button>
              </Group>
            ) : (
              <Text fz={13} c="dimmed">
                Заявка уже обработана. История замечаний и правок сохранена ниже.
              </Text>
            )}
          </Stack>
        </Paper>
      ) : (
        <Paper p="md" radius="sm" withBorder>
          <Stack gap="md">
            {detail.status === 'PENDING' ? (
              <Alert color="blue" radius="sm">
                Товар ожидает проверки модератором. Если нужно что-то исправить, отредактируйте
                карточку.
              </Alert>
            ) : null}
            {detail.status === 'APPROVED' ? (
              <Alert color="green" radius="sm">
                Заявка одобрена. Товар опубликован в каталоге.
              </Alert>
            ) : null}
            {canSellerResubmit ? (
              <>
                <Textarea
                  label="Комментарий к исправлениям"
                  placeholder="Что вы исправили по замечаниям модератора"
                  minRows={2}
                  autosize
                  maxLength={2000}
                  value={comment}
                  onChange={(event) => setComment(event.currentTarget.value)}
                />
                <Group gap="sm">
                  <Button
                    color="brandBlue"
                    h={44}
                    loading={resubmitMutation.isPending}
                    onClick={handleResubmit}
                  >
                    Отправить на повторную модерацию
                  </Button>
                </Group>
              </>
            ) : null}
          </Stack>
        </Paper>
      )}

      <Stack gap="xs">
        <Text fz={14} fw={600}>
          История заявки
        </Text>
        {detail.events.length === 0 ? (
          <Text fz={13} c="dimmed">
            Событий пока нет.
          </Text>
        ) : (
          <div className={classes.events}>
            {detail.events.map((event) => (
              <div key={event.id} className={classes.event}>
                <Group justify="space-between" gap="sm" wrap="wrap">
                  <Group gap="xs">
                    <Badge variant="light" size="sm">
                      {EVENT_LABELS[event.type]}
                    </Badge>
                    <Text fz={12} c="dimmed">
                      {ROLE_LABELS[event.authorRole] ?? event.authorRole}
                    </Text>
                  </Group>
                  <Text fz={12} c="dimmed">
                    {Formatter.dateTime(event.createdAt)}
                  </Text>
                </Group>
                {event.comment ? <div className={classes.eventComment}>{event.comment}</div> : null}
              </div>
            ))}
          </div>
        )}
      </Stack>

      <Divider />

      <Modal
        opened={rejectOpened}
        onClose={() => setRejectOpened(false)}
        title="Отклонить заявку"
        centered
      >
        <Stack gap="md">
          <Textarea
            label="Причина отклонения"
            required
            placeholder="Что нужно исправить продавцу"
            minRows={3}
            autosize
            maxLength={2000}
            value={rejectComment}
            error={rejectError}
            onChange={(event) => setRejectComment(event.currentTarget.value)}
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={() => setRejectOpened(false)}>
              Отмена
            </Button>
            <Button color="red" h={44} loading={rejectMutation.isPending} onClick={handleReject}>
              Отклонить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
