import { Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useCategoriesQuery } from '@/entities/product';
import { useAuth } from '@/entities/user';
import { CategoryShelf } from '@/widgets/category-shelf';
import classes from './HomePage.module.css';

export function HomePage() {
  const { isAuthenticated, isSeller, isAdmin } = useAuth();
  const categoriesQuery = useCategoriesQuery(true);
  const categories = categoriesQuery.data ?? [];

  return (
    <Stack gap={28}>
      <Paper className={classes.heroCard} withBorder radius="sm">
        <Title order={1} className={classes.title}>
          Т-Маркет
        </Title>
        <Text className={classes.description}>
          Маркетплейс с товарами продавцов. Найдите нужное в каталоге или разместите свои товары.
        </Text>

        <Group mt="lg" gap="sm">
          <Button component={Link} to="/catalog" color="brandBlue" radius="sm" h={44}>
            Перейти в каталог
          </Button>

          {isAdmin ? (
            <Button component={Link} to="/admin/products" variant="default" radius="sm" h={44}>
              Модерация товаров
            </Button>
          ) : isSeller ? (
            <>
              <Button component={Link} to="/seller/products" variant="default" radius="sm" h={44}>
                Мои товары
              </Button>
              <Button
                component={Link}
                to="/seller/products/new"
                variant="default"
                radius="sm"
                h={44}
              >
                Добавить товар
              </Button>
            </>
          ) : !isAuthenticated ? (
            <Button component={Link} to="/register/seller" variant="default" radius="sm" h={44}>
              Стать продавцом
            </Button>
          ) : null}
        </Group>
      </Paper>

      {categories.length > 0 ? (
        <Stack gap={28}>
          {categories.map((category) => (
            <CategoryShelf key={category.id} category={category} />
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
}

export default HomePage;
