import {
  Badge,
  Button,
  Group,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useState } from 'react';
import { useAdminUsersQuery } from '@/entities/user';
import { UserRestrictionsActions } from '@/features/user-restrictions';
import type { ListAdminUsersParams } from '@/shared/api/generated/auth';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['admin-user-1', 'admin-user-2', 'admin-user-3'];

const ROLE_OPTIONS = [
  { value: '', label: 'Все роли' },
  { value: 'BUYER', label: 'Покупатели' },
  { value: 'SELLER', label: 'Продавцы' },
  { value: 'ADMIN', label: 'Администраторы' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'Все статусы' },
  { value: 'ACTIVE', label: 'Активные' },
  { value: 'BANNED', label: 'Забаненные' },
];

const ROLE_LABELS: Record<string, string> = {
  BUYER: 'Покупатель',
  SELLER: 'Продавец',
  ADMIN: 'Администратор',
};

export function AdminUsersPage() {
  const [page, setPage] = useState(0);
  const [q, setQ] = useState('');
  const [role, setRole] = useState<ListAdminUsersParams['role'] | ''>('');
  const [status, setStatus] = useState<ListAdminUsersParams['status'] | ''>('');
  const [debouncedQ] = useDebouncedValue(q, 400);

  const params: ListAdminUsersParams = {
    page,
    size: PAGE_SIZE,
    ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}),
    ...(role ? { role } : {}),
    ...(status ? { status } : {}),
  };

  const usersQuery = useAdminUsersQuery(params);
  const users = usersQuery.data?.items ?? [];
  const isFiltered = Boolean(debouncedQ.trim() || role || status);

  const resetFilters = () => {
    setQ('');
    setRole('');
    setStatus('');
    setPage(0);
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Пользователи
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Поиск аккаунтов, блокировки и запрет на отзывы.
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
            <TextInput
              label="Поиск"
              placeholder="Email, имя или название компании"
              value={q}
              onChange={(event) => {
                setQ(event.currentTarget.value);
                setPage(0);
              }}
            />
            <Select
              label="Роль"
              data={ROLE_OPTIONS}
              value={role}
              allowDeselect={false}
              onChange={(value) => {
                setRole((value ?? '') as ListAdminUsersParams['role'] | '');
                setPage(0);
              }}
            />
            <Select
              label="Статус"
              data={STATUS_OPTIONS}
              value={status}
              allowDeselect={false}
              onChange={(value) => {
                setStatus((value ?? '') as ListAdminUsersParams['status'] | '');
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

      {usersQuery.isLoading ? (
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={140} radius="sm" />
          ))}
        </Stack>
      ) : usersQuery.isError ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(usersQuery.error, 'Не удалось загрузить пользователей')}
            </Text>
            <Button variant="default" h={44} onClick={() => void usersQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : users.length === 0 ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Text fz={14} c="dimmed">
            {isFiltered ? 'По выбранным фильтрам пользователей нет.' : 'Пользователей пока нет.'}
          </Text>
        </Paper>
      ) : (
        <>
          <Stack gap="sm">
            {users.map((user) => (
              <Paper key={user.id} p="md" radius="sm" withBorder>
                <Stack gap="sm">
                  <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
                    <div style={{ minWidth: 0 }}>
                      <Group gap="xs" align="center" wrap="wrap">
                        <Text fz={15} fw={600} style={{ overflowWrap: 'anywhere' }}>
                          {user.companyName ?? user.fullName ?? user.email}
                        </Text>
                        <Badge color="brandBlue" variant="light" size="sm">
                          {ROLE_LABELS[user.role] ?? user.role}
                        </Badge>
                        <Badge
                          color={user.status === 'BANNED' ? 'red' : 'green'}
                          variant="light"
                          size="sm"
                        >
                          {user.status === 'BANNED' ? 'Забанен' : 'Активен'}
                        </Badge>
                      </Group>
                      <Text fz={12} c="dimmed" mt={2} style={{ overflowWrap: 'anywhere' }}>
                        {user.email} · ID: {user.id} · с {Formatter.date(user.createdAt)}
                      </Text>
                    </div>
                  </Group>

                  <UserRestrictionsActions user={user} />
                </Stack>
              </Paper>
            ))}
          </Stack>

          <ListPagination
            page={usersQuery.data?.page ?? page}
            size={usersQuery.data?.size ?? PAGE_SIZE}
            total={usersQuery.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}
    </Stack>
  );
}

export default AdminUsersPage;
