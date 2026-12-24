import { Alert, Anchor, Button, Group, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import type { ManagedProduct, ManagedScope } from '@/entities/managed-product';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ProductActions } from './ProductActions';
import { ProductStatusBadge } from './ProductStatusBadge';
import { ProductStockEditor } from './ProductStockEditor';

const SKELETON_KEYS = ['product-skeleton-1', 'product-skeleton-2', 'product-skeleton-3'] as const;

interface ManagedProductsListProps {
  scope: ManagedScope;
  products: ManagedProduct[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  createPath: string;
  emptyTitle: string;
  emptyDescription: string;
  isFiltered: boolean;
  onResetFilters: () => void;
}

function ProductRow({ scope, product }: { scope: ManagedScope; product: ManagedProduct }) {
  const seller = product.companyName ?? product.sellerId;

  return (
    <Paper p="md" radius="sm" withBorder bg="var(--mantine-color-body)">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start" gap="md" wrap="nowrap">
          <div style={{ minWidth: 0 }}>
            {product.status === 'ACTIVE' ? (
              <Anchor
                component={Link}
                to={`/product/${product.id}`}
                c="inherit"
                underline="hover"
                fz={15}
                fw={600}
                style={{ overflowWrap: 'anywhere' }}
              >
                {product.title}
              </Anchor>
            ) : (
              <Text fz={15} fw={600} style={{ overflowWrap: 'anywhere' }}>
                {product.title}
              </Text>
            )}
            <Text fz={12} c="dimmed" mt={2} style={{ overflowWrap: 'anywhere' }}>
              {product.categoryName} · {Formatter.price(product.price)}
              {' · '}
              {product.stock > 0 ? `В наличии: ${product.stock} шт.` : 'Нет в наличии'}
              {' · '}В избранном: {Formatter.number(product.favoritesCount)}
              {' · '}
              {product.reviewsCount > 0
                ? `★ ${product.ratingAvg.toFixed(1)} (${Formatter.reviews(product.reviewsCount)})`
                : 'Нет отзывов'}
              {scope === 'admin' ? ` · ${seller}` : ''} · от {Formatter.date(product.createdAt)}
            </Text>
          </div>
          <ProductStatusBadge status={product.status} />
        </Group>

        {product.description ? (
          <Text fz={13} c="dimmed" lineClamp={2} style={{ overflowWrap: 'anywhere' }}>
            {product.description}
          </Text>
        ) : null}

        {product.status === 'BLOCKED' && product.blockedReason ? (
          <Alert color="red" radius="sm" p="xs">
            Причина блокировки: {product.blockedReason}
          </Alert>
        ) : null}

        {product.moderationComment &&
        (product.status === 'REJECTED' || product.status === 'PENDING_MODERATION') ? (
          <Alert color="yellow" radius="sm" p="xs">
            Комментарий модератора: {product.moderationComment}
          </Alert>
        ) : null}

        {product.moderationCaseId ? (
          <Group gap="xs">
            <Button
              component={Link}
              to={
                scope === 'seller'
                  ? `/seller/moderation/${product.moderationCaseId}`
                  : `/admin/moderation/${product.moderationCaseId}`
              }
              variant="subtle"
              size="sm"
              h={36}
              px={8}
            >
              {scope === 'seller' ? 'Замечания модератора' : 'Открыть заявку модерации'}
            </Button>
          </Group>
        ) : null}

        {product.status !== 'ARCHIVED' ? (
          <ProductStockEditor scope={scope} product={product} />
        ) : null}

        <ProductActions scope={scope} product={product} />
      </Stack>
    </Paper>
  );
}

export function ManagedProductsList({
  scope,
  products,
  isLoading,
  isError,
  error,
  onRetry,
  createPath,
  emptyTitle,
  emptyDescription,
  isFiltered,
  onResetFilters,
}: ManagedProductsListProps) {
  if (isLoading) {
    return (
      <Stack gap="sm">
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} height={148} radius="sm" />
        ))}
      </Stack>
    );
  }

  if (isError) {
    return (
      <Paper p="lg" radius="sm" withBorder ta="center">
        <Stack gap="sm" align="center">
          <Text fz={14} c="dimmed">
            {getErrorMessage(error, 'Не удалось загрузить товары')}
          </Text>
          <Button variant="default" h={44} onClick={onRetry}>
            Повторить
          </Button>
        </Stack>
      </Paper>
    );
  }

  if (products.length === 0) {
    return (
      <Paper p="lg" radius="sm" withBorder ta="center">
        <Stack gap="sm" align="center">
          <Text fz={15} fw={600}>
            {isFiltered ? 'Ничего не найдено' : emptyTitle}
          </Text>
          <Text fz={13} c="dimmed">
            {isFiltered ? 'По выбранным фильтрам товаров нет.' : emptyDescription}
          </Text>
          <Group gap="sm" justify="center">
            {isFiltered ? (
              <Button variant="default" h={44} onClick={onResetFilters}>
                Сбросить фильтры
              </Button>
            ) : null}
            <Button component={Link} to={createPath} color="brandBlue" h={44}>
              Добавить товар
            </Button>
          </Group>
        </Stack>
      </Paper>
    );
  }

  return (
    <Stack gap="sm">
      {products.map((product) => (
        <ProductRow key={product.id} scope={scope} product={product} />
      ))}
    </Stack>
  );
}
