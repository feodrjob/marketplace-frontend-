import {
  Alert,
  Badge,
  Button,
  Container,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/entities/user';
import { useWalletQuery } from '@/entities/wallet';
import { useLogoutMutation } from '@/features/auth-by-email';
import { Formatter } from '@/shared/lib';
import classes from './ProfilePage.module.css';

export function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();
  const walletQuery = useWalletQuery(user?.role === 'BUYER');

  if (!user) {
    return null;
  }

  const roleLabel =
    user.role === 'SELLER' ? 'Продавец' : user.role === 'ADMIN' ? 'Администратор' : 'Покупатель';

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      // Уходим на логин независимо от ответа сервера:
      // локальная сессия уже сброшена в onSettled мутации.
      onSettled: () => {
        navigate('/login', { replace: true });
      },
    });
  };

  return (
    <Container size={480} my={30}>
      <Title order={1} ta="center" fz={22} fw={600}>
        Личный кабинет
      </Title>
      <Text fz={13} c="dimmed" ta="center" mt={4}>
        Данные вашего аккаунта
      </Text>

      <Paper p={24} radius="sm" withBorder mt={20} bg="var(--mantine-color-body)">
        <Group justify="space-between" mb="md">
          <Text fw={600} fz={15}>
            Профиль
          </Text>
          <Badge color="brandBlue" variant="light" size="sm">
            {roleLabel}
          </Badge>
        </Group>

        <Divider mb="md" />

        {user.restrictions && user.restrictions.length > 0 ? (
          <Alert color="red" radius="sm" mb="md" title="Активные ограничения">
            <Stack gap={4}>
              {user.restrictions.map((restriction) => (
                <Text key={restriction.id} fz={13}>
                  {restriction.type === 'LOGIN' ? 'Бан аккаунта' : 'Запрет отзывов'}:{' '}
                  {restriction.reason}
                  {restriction.expiresAt
                    ? ` (до ${Formatter.dateTime(restriction.expiresAt)})`
                    : ' (бессрочно)'}
                </Text>
              ))}
            </Stack>
          </Alert>
        ) : null}

        <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xs" verticalSpacing="sm" mb="lg">
          {user.fullName && (
            <>
              <Text fz={13} fw={500} c="dimmed">
                Имя
              </Text>
              <Text fz={13} fw={600} className={classes.value}>
                {user.fullName}
              </Text>
            </>
          )}

          <Text fz={13} fw={500} c="dimmed">
            Email
          </Text>
          <Text fz={13} className={classes.value}>
            {user.email}
          </Text>

          {user.phone && (
            <>
              <Text fz={13} fw={500} c="dimmed">
                Телефон
              </Text>
              <Text fz={13} className={classes.value}>
                {user.phone}
              </Text>
            </>
          )}

          <Text fz={13} fw={500} c="dimmed">
            Роль
          </Text>
          <Text fz={13}>{roleLabel}</Text>

          {user.role === 'SELLER' && user.companyName && (
            <>
              <Text fz={13} fw={500} c="dimmed">
                Компания
              </Text>
              <Text fz={13} className={classes.value}>
                {user.companyName}
              </Text>
            </>
          )}

          {user.role === 'SELLER' && user.inn && (
            <>
              <Text fz={13} fw={500} c="dimmed">
                ИНН
              </Text>
              <Text fz={13}>{user.inn}</Text>
            </>
          )}

          {user.role === 'SELLER' && user.description && (
            <>
              <Text fz={13} fw={500} c="dimmed">
                Описание
              </Text>
              <Text fz={13} className={classes.value}>
                {user.description}
              </Text>
            </>
          )}

          {user.role === 'ADMIN' && user.department && (
            <>
              <Text fz={13} fw={500} c="dimmed">
                Отдел
              </Text>
              <Text fz={13} className={classes.value}>
                {user.department}
              </Text>
            </>
          )}
        </SimpleGrid>

        {user.role === 'BUYER' && (
          <Stack gap="sm" mb="sm">
            <Paper p="sm" radius="sm" withBorder>
              <Text fz={13} c="dimmed">
                Баланс кошелька
              </Text>
              {walletQuery.isLoading ? (
                <Skeleton height={28} width={160} mt={4} />
              ) : walletQuery.data ? (
                <Text fz={22} fw={700} mt={2} className={classes.balance}>
                  {Formatter.bonuses(walletQuery.data.balance)}
                </Text>
              ) : (
                <Text fz={13} c="dimmed" mt={2}>
                  Не удалось загрузить баланс
                </Text>
              )}
            </Paper>
            <Button component={Link} to="/orders" color="brandBlue" fullWidth radius="sm" h={44}>
              Мои заказы
            </Button>
            <Button component={Link} to="/favorites" variant="default" fullWidth radius="sm" h={44}>
              Избранное
            </Button>
            <Button component={Link} to="/wallet" variant="default" fullWidth radius="sm" h={44}>
              Кошелёк
            </Button>
          </Stack>
        )}

        {user.role === 'SELLER' && (
          <Stack gap="sm" mb="sm">
            <Button
              component={Link}
              to="/seller/products"
              color="brandBlue"
              fullWidth
              radius="sm"
              h={44}
            >
              Мои товары
            </Button>
            <Button
              component={Link}
              to="/seller/products/new"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Добавить товар
            </Button>
            <Button
              component={Link}
              to="/seller/orders"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Заказы покупателей
            </Button>
          </Stack>
        )}

        {user.role === 'ADMIN' && (
          <Stack gap="sm" mb="sm">
            <Button
              component={Link}
              to="/admin/moderation"
              color="brandBlue"
              fullWidth
              radius="sm"
              h={44}
            >
              Очередь модерации
            </Button>
            <Button
              component={Link}
              to="/admin/products"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Товары
            </Button>
            <Button
              component={Link}
              to="/admin/reviews"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Отзывы
            </Button>
            <Button
              component={Link}
              to="/admin/reports"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Жалобы
            </Button>
            <Button
              component={Link}
              to="/admin/users"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Пользователи
            </Button>
            <Button
              component={Link}
              to="/admin/orders"
              variant="default"
              fullWidth
              radius="sm"
              h={44}
            >
              Заказы маркетплейса
            </Button>
          </Stack>
        )}

        <Button
          variant="light"
          color="red"
          fullWidth
          radius="sm"
          onClick={handleLogout}
          loading={logoutMutation.isPending}
        >
          Выйти из аккаунта
        </Button>
      </Paper>
    </Container>
  );
}

export default ProfilePage;
