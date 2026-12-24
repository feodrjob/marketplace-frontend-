import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Group,
  Modal,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import {
  type Report,
  type ReportFilters,
  type ReportState,
  useAdminReportsQuery,
  useResolveReportMutation,
} from '@/entities/report';
import type { UserRestrictionType } from '@/shared/api/generated/auth';
import type {
  ModeratedEntityType,
  ReportAction,
  ReportReasonCategory,
  ResolveReportRequest,
} from '@/shared/api/generated/catalog';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['report-1', 'report-2', 'report-3'];

const STATUS_OPTIONS = [
  { value: '', label: 'Все статусы' },
  { value: 'OPEN', label: 'Открытые' },
  { value: 'RESOLVED', label: 'Решённые' },
  { value: 'DISMISSED', label: 'Отклонённые' },
];

const ENTITY_OPTIONS = [
  { value: '', label: 'Все сущности' },
  { value: 'PRODUCT', label: 'Товары' },
  { value: 'REVIEW', label: 'Отзывы' },
];

const REASON_LABELS: Record<ReportReasonCategory, string> = {
  SPAM: 'Спам',
  PROHIBITED_CONTENT: 'Запрещённый контент',
  FRAUD: 'Мошенничество',
  OFFENSIVE: 'Оскорбления',
  OTHER: 'Другое',
};

const STATUS_META: Record<ReportState, { label: string; color: string }> = {
  OPEN: { label: 'Открыта', color: 'orange' },
  RESOLVED: { label: 'Решена', color: 'green' },
  DISMISSED: { label: 'Отклонена', color: 'gray' },
};

const ACTION_OPTIONS: Array<{ value: ReportAction; label: string }> = [
  { value: 'DISMISS', label: 'Отклонить жалобу' },
  { value: 'HIDE_ENTITY', label: 'Скрыть сущность' },
  { value: 'BLOCK_ENTITY', label: 'Заблокировать сущность' },
  { value: 'DELETE_ENTITY', label: 'Удалить сущность' },
];

const ACTION_LABELS: Record<ReportAction, string> = {
  DISMISS: 'Жалоба отклонена',
  HIDE_ENTITY: 'Сущность скрыта',
  BLOCK_ENTITY: 'Сущность заблокирована',
  DELETE_ENTITY: 'Сущность удалена',
};

const BAN_TYPE_OPTIONS = [
  { value: 'LOGIN', label: 'Забанить аккаунт (LOGIN)' },
  { value: 'REVIEWS', label: 'Запретить отзывы (REVIEWS)' },
];

export function AdminReportsPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<ReportState | ''>('');
  const [entityType, setEntityType] = useState<ModeratedEntityType | ''>('');
  const [resolveReport, setResolveReport] = useState<Report | null>(null);
  const [action, setAction] = useState<ReportAction>('DISMISS');
  const [comment, setComment] = useState('');
  const [banAuthor, setBanAuthor] = useState(false);
  const [banType, setBanType] = useState<UserRestrictionType>('LOGIN');
  const [banExpiresAt, setBanExpiresAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const params: ReportFilters = {
    page,
    size: PAGE_SIZE,
    ...(status ? { status } : {}),
    ...(entityType ? { entityType } : {}),
  };
  const reportsQuery = useAdminReportsQuery(params);
  const reports = reportsQuery.data?.items ?? [];
  const resolveMutation = useResolveReportMutation();
  const isFiltered = Boolean(status || entityType);

  const resetFilters = () => {
    setStatus('');
    setEntityType('');
    setPage(0);
  };

  const openResolve = (report: Report) => {
    setResolveReport(report);
    setAction('DISMISS');
    setComment('');
    setBanAuthor(false);
    setBanType('LOGIN');
    setBanExpiresAt('');
    setError(null);
  };

  const closeResolve = () => {
    setResolveReport(null);
    setError(null);
  };

  const handleResolve = () => {
    if (!resolveReport) {
      return;
    }
    if (!comment.trim()) {
      setError('Укажите комментарий к решению');
      return;
    }

    let banExpiresIso: string | null = null;
    if (banAuthor && banExpiresAt) {
      const date = new Date(banExpiresAt);
      if (Number.isNaN(date.getTime())) {
        setError('Некорректная дата окончания блокировки');
        return;
      }
      banExpiresIso = date.toISOString();
    }

    const data: ResolveReportRequest = {
      action,
      comment: comment.trim(),
      ...(banAuthor
        ? {
            banAuthor: true,
            banType,
            banExpiresAt: banExpiresIso,
          }
        : { banAuthor: false }),
    };

    resolveMutation.mutate(
      { reportId: resolveReport.id, data },
      {
        onSuccess: () => {
          closeResolve();
          notifications.show({
            color: 'green',
            title: 'Жалоба обработана',
            message: `${ACTION_LABELS[action]}${banAuthor ? ', ограничение применено к автору.' : '.'}`,
          });
        },
        onError: (mutationError) => {
          const message = getErrorMessage(
            mutationError,
            'Не удалось обработать жалобу. Попробуйте повторить позже.'
          );
          setError(message);
          notifications.show({
            color: 'red',
            title: 'Не удалось обработать жалобу',
            message,
          });
        },
      }
    );
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Жалобы
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Репорты покупателей на товары и отзывы: действия с сущностью и блокировка автора.
        </Text>
      </div>

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 12,
            }}
          >
            <Select
              label="Статус"
              data={STATUS_OPTIONS}
              value={status}
              allowDeselect={false}
              onChange={(value) => {
                setStatus((value ?? '') as ReportState | '');
                setPage(0);
              }}
            />
            <Select
              label="Тип сущности"
              data={ENTITY_OPTIONS}
              value={entityType}
              allowDeselect={false}
              onChange={(value) => {
                setEntityType((value ?? '') as ModeratedEntityType | '');
                setPage(0);
              }}
            />
          </div>
          {isFiltered ? (
            <Group justify="flex-end" gap={0}>
              <Button variant="subtle" color="gray" size="sm" h={44} onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            </Group>
          ) : null}
        </Stack>
      </Paper>

      {reportsQuery.isLoading ? (
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={140} radius="sm" />
          ))}
        </Stack>
      ) : reportsQuery.isError ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(reportsQuery.error, 'Не удалось загрузить жалобы')}
            </Text>
            <Button variant="default" h={44} onClick={() => void reportsQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : reports.length === 0 ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Text fz={14} c="dimmed">
            {isFiltered ? 'По выбранным фильтрам жалоб нет.' : 'Жалоб пока нет.'}
          </Text>
        </Paper>
      ) : (
        <>
          <Stack gap="sm">
            {reports.map((report) => {
              const statusMeta = STATUS_META[report.status];
              return (
                <Paper key={report.id} p="md" radius="sm" withBorder>
                  <Stack gap="sm">
                    <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
                      <div style={{ minWidth: 0 }}>
                        <Group gap="xs" align="center" wrap="wrap">
                          <Text fz={15} fw={600}>
                            {report.entityType === 'PRODUCT' ? 'Товар' : 'Отзыв'}:{' '}
                            {report.targetTitle ?? report.entityId}
                          </Text>
                          <Badge color={statusMeta.color} variant="light" size="sm">
                            {statusMeta.label}
                          </Badge>
                          <Badge color="brandBlue" variant="light" size="sm">
                            {REASON_LABELS[report.reasonCategory]}
                          </Badge>
                        </Group>
                        <Text fz={12} c="dimmed" mt={2} style={{ overflowWrap: 'anywhere' }}>
                          Сущность: {report.entityId} · Автор:{' '}
                          {report.targetAuthorId ?? 'не указан'} · Заявитель: {report.reporterId} ·{' '}
                          {Formatter.dateTime(report.createdAt)}
                        </Text>
                      </div>
                      {report.status === 'OPEN' ? (
                        <Button
                          color="brandBlue"
                          size="sm"
                          h={40}
                          onClick={() => openResolve(report)}
                        >
                          Обработать
                        </Button>
                      ) : null}
                    </Group>

                    {report.comment ? (
                      <Text fz={13} style={{ overflowWrap: 'anywhere' }}>
                        Комментарий заявителя: {report.comment}
                      </Text>
                    ) : null}

                    {report.status !== 'OPEN' ? (
                      <Paper p="xs" radius="sm" withBorder>
                        <Text fz={12} c="dimmed">
                          Решение:{' '}
                          {report.resolutionAction
                            ? ACTION_LABELS[report.resolutionAction]
                            : 'не указано'}
                          {report.resolvedAt ? ` · ${Formatter.dateTime(report.resolvedAt)}` : ''}
                        </Text>
                        {report.resolutionComment ? (
                          <Text fz={13} mt={4} style={{ overflowWrap: 'anywhere' }}>
                            {report.resolutionComment}
                          </Text>
                        ) : null}
                      </Paper>
                    ) : null}
                  </Stack>
                </Paper>
              );
            })}
          </Stack>

          <ListPagination
            page={reportsQuery.data?.page ?? page}
            size={reportsQuery.data?.size ?? PAGE_SIZE}
            total={reportsQuery.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        opened={Boolean(resolveReport)}
        onClose={closeResolve}
        title="Обработать жалобу"
        centered
        size="lg"
      >
        <Stack gap="md">
          {resolveReport ? (
            <Text fz={13} c="dimmed" style={{ overflowWrap: 'anywhere' }}>
              {resolveReport.entityType === 'PRODUCT' ? 'Товар' : 'Отзыв'}:{' '}
              {resolveReport.targetTitle ?? resolveReport.entityId}
            </Text>
          ) : null}
          <Select
            label="Действие"
            required
            data={ACTION_OPTIONS}
            value={action}
            allowDeselect={false}
            onChange={(value) => setAction((value ?? 'DISMISS') as ReportAction)}
          />
          <Textarea
            label="Комментарий к решению"
            required
            maxLength={1000}
            minRows={3}
            autosize
            value={comment}
            onChange={(event) => setComment(event.currentTarget.value)}
          />
          <Checkbox
            label="Забанить автора сущности"
            checked={banAuthor}
            onChange={(event) => setBanAuthor(event.currentTarget.checked)}
          />
          {banAuthor ? (
            <>
              <Select
                label="Тип блокировки"
                data={BAN_TYPE_OPTIONS}
                value={banType}
                allowDeselect={false}
                onChange={(value) => setBanType((value ?? 'LOGIN') as UserRestrictionType)}
              />
              <TextInput
                label="Блокировка до (необязательно)"
                type="datetime-local"
                description="Оставьте пустым для бессрочной блокировки"
                value={banExpiresAt}
                onChange={(event) => setBanExpiresAt(event.currentTarget.value)}
              />
            </>
          ) : null}
          {error ? (
            <Alert color="red" radius="sm">
              {error}
            </Alert>
          ) : null}
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={closeResolve}>
              Отмена
            </Button>
            <Button
              color="brandBlue"
              h={44}
              loading={resolveMutation.isPending}
              onClick={handleResolve}
            >
              Применить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

export default AdminReportsPage;
