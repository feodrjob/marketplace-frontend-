import { Button, Center, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useAuth } from '@/entities/user';
import { BuyerCartView } from './BuyerCartView';
import { GuestCartView } from './GuestCartView';

export function CartPage() {
  const { isLoading, isAuthenticated, isBuyer, isSeller, isAdmin } = useAuth();

  if (isLoading) {
    return (
      <Center mih={240}>
        <Loader size="sm" color="brandBlue" />
      </Center>
    );
  }

  if (!isAuthenticated) {
    return <GuestCartView />;
  }

  if (isBuyer) {
    return <BuyerCartView />;
  }

  if (isSeller || isAdmin) {
    return (
      <Stack gap={20}>
        <Title order={1} fz={22} fw={600}>
          Корзина
        </Title>
        <Paper p="lg" radius="sm" withBorder ta="center" maw={520} mx="auto" w="100%">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              Корзина доступна только покупателям.
            </Text>
            <Button component={Link} to="/catalog" color="brandBlue" h={44}>
              Перейти в каталог
            </Button>
            <Button component={Link} to="/profile" variant="default" h={44}>
              В профиль
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return null;
}

export default CartPage;
