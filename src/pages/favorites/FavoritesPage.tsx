import { Button, Paper, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavoritesQuery } from '@/entities/favorite';
import { ProductCard } from '@/entities/product';
import { AddToCartButton } from '@/features/add-to-cart';
import { FavoriteButton } from '@/features/favorite-toggle';
import { getErrorMessage } from '@/shared/lib';
import { ListPagination } from '@/shared/ui';

const PAGE_SIZE = 12;
const SKELETON_KEYS = ['favorite-1', 'favorite-2', 'favorite-3', 'favorite-4'] as const;

export function FavoritesPage() {
  const [page, setPage] = useState(0);
  const favoritesQuery = useFavoritesQuery(page, PAGE_SIZE);
  const products = favoritesQuery.data?.items ?? [];

  return (
    <Stack gap={20}>
      <div>
        <Title order={1} fz={22} fw={600}>
          Избранное
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Товары, которые вы сохранили для быстрого доступа.
        </Text>
      </div>

      {favoritesQuery.isLoading ? (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={16}>
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={240} radius="sm" />
          ))}
        </SimpleGrid>
      ) : favoritesQuery.isError ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(favoritesQuery.error, 'Не удалось загрузить избранное')}
            </Text>
            <Button variant="default" h={44} onClick={() => void favoritesQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : products.length === 0 ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={15} fw={600}>
              В избранном пока пусто
            </Text>
            <Text fz={13} c="dimmed">
              Нажимайте на сердечко в каталоге, чтобы сохранять товары здесь.
            </Text>
            <Button component={Link} to="/catalog" color="brandBlue" h={44}>
              Перейти в каталог
            </Button>
          </Stack>
        </Paper>
      ) : (
        <>
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={16}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                favoriteAction={<FavoriteButton productId={product.id} initialFavorite />}
                action={<AddToCartButton product={product} fullWidth />}
              />
            ))}
          </SimpleGrid>

          <ListPagination
            page={favoritesQuery.data?.page ?? page}
            size={favoritesQuery.data?.size ?? PAGE_SIZE}
            total={favoritesQuery.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}
    </Stack>
  );
}

export default FavoritesPage;
