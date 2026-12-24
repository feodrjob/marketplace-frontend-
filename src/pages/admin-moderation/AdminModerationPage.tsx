import { Button, Group, Paper, Select, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  type ModerationEntityType,
  type ModerationFilters,
  type ModerationStatus,
  useModerationCasesQuery,
} from '@/entities/moderation';
import { ModerationStatusBadge } from '@/features/moderation-thread';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['moderation-1', 'moderation-2', 'moderation-3'];

const ENTITY_OPTIONS = [
  { value: '', label: 'Все сущности' },
  { value: 'PRODUCT', label: 'Товары' },
  { value: 'REVIEW', label: 'Отзывы' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'Все статусы' },
  { value: 'PENDING', label: 'На модерации' },
  { value: 'CHANGES_REQUESTED', label: 'Нужны исправления' },
  { value: 'APPROVED', label: 'Одобрено' },
  { value: 'REJECTED', label: 'Отклонено' },
];

const ENTITY_LABELS: Record<ModerationEntityType, string> = {
  PRODUCT: 'Товар',
  REVIEW: 'Отзыв',
};

export function AdminModerationPage() {
  const [page, setPage] = useState(0);
  const [entityType, setEntityType] = useState<ModerationEntityType | ''>('');
  const [status, setStatus] = useState<ModerationStatus | ''>('');
  const params: ModerationFilters = {
    page,
    size: PAGE_SIZE,
    ...(entityType ? { entityType } : {}),
    ...(status ? { status } : {}),
  };

  const casesQuery = useModerationCasesQuery(params);
  const cases = casesQuery.data?.items ?? [];
  const isFiltered = Boolean(entityType || status);

  const resetFilters = () => {
    setEntityType('');
    setStatus('');
    setPage(0);
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Очередь модерации
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Товары и отзывы, ожидающие проверки, и история замечаний в одном треде.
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
              label="Тип сущности"
              data={ENTITY_OPTIONS}
              value={entityType}
              allowDeselect={false}
              onChange={(value) => {
                setEntityType((value ?? '') as ModerationEntityType | '');
                setPage(0);
              }}
            />
            <Select
              label="Статус"
              data={STATUS_OPTIONS}
              value={status}
              allowDeselect={false}
              onChange={(value) => {
                setStatus((value ?? '') as ModerationStatus | '');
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

      {casesQuery.isLoading ? (
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={110} radius="sm" />
          ))}
        </Stack>
      ) : casesQuery.isError ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(casesQuery.error, 'Не удалось загрузить очередь модерации')}
            </Text>
            <Button variant="default" h={44} onClick={() => void casesQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : cases.length === 0 ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Text fz={14} c="dimmed">
            {isFiltered ? 'По выбранным фильтрам заявок нет.' : 'Очередь модерации пуста.'}
          </Text>
        </Paper>
      ) : (
        <>
          <Stack gap="sm">
            {cases.map((item) => (
              <Paper key={item.id} p="md" radius="sm" withBorder>
                <Group justify="space-between" align="flex-start" gap="md" wrap="wrap">
                  <div style={{ minWidth: 0 }}>
                    <Group gap="xs" align="center" wrap="wrap">
                      <Text fz={15} fw={600}>
                        {ENTITY_LABELS[item.entityType]} {item.entityId.slice(0, 8)}…
                      </Text>
                      <ModerationStatusBadge status={item.status} />
                    </Group>
                    <Text fz={12} c="dimmed" mt={2} style={{ overflowWrap: 'anywhere' }}>
                      {item.entityId} · обновлено {Formatter.dateTime(item.updatedAt)}
                    </Text>
                    {item.lastComment ? (
                      <Text fz={13} mt={6} style={{ overflowWrap: 'anywhere' }}>
                        {item.lastComment}
                      </Text>
                    ) : null}
                  </div>
                  <Button
                    component={Link}
                    to={`/admin/moderation/${item.id}`}
                    variant="default"
                    h={40}
                  >
                    Открыть заявку
                  </Button>
                </Group>
              </Paper>
            ))}
          </Stack>

          <ListPagination
            page={casesQuery.data?.page ?? page}
            size={casesQuery.data?.size ?? PAGE_SIZE}
            total={casesQuery.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}
    </Stack>
  );
}

export default AdminModerationPage;
