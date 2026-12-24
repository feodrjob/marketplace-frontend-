import { Group, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { type ManagedScope, useManagedProductQuery } from '@/entities/managed-product';
import { ProductActions } from './ProductActions';
import { ProductStatusBadge } from './ProductStatusBadge';

interface ProductManagementPanelProps {
  scope: ManagedScope;
  productId: string;
  title?: string;
  editReturnTo?: string;
  showOpenCard?: boolean;
  redirectOnHide?: boolean;
}

/**
 * Компактная панель управления товаром для страницы товара и карточки
 * модерации: редактирование, скрытие/публикация и удаление без перехода
 * в общий список.
 */
export function ProductManagementPanel({
  scope,
  productId,
  title = 'Управление товаром',
  editReturnTo,
  showOpenCard = true,
  redirectOnHide = false,
}: ProductManagementPanelProps) {
  const productQuery = useManagedProductQuery(scope, productId);

  if (productQuery.isLoading) {
    return <Skeleton height={112} radius="sm" />;
  }

  if (productQuery.isError || !productQuery.data) {
    return null;
  }

  const product = productQuery.data;

  return (
    <Paper p="md" radius="sm" withBorder bg="var(--mantine-color-body)">
      <Stack gap="sm">
        <Group justify="space-between" align="center" gap="sm" wrap="wrap">
          <Text fz={14} fw={600}>
            {title}
          </Text>
          <ProductStatusBadge status={product.status} />
        </Group>

        {product.status === 'BLOCKED' && product.blockedReason ? (
          <Text fz={13} c="red">
            Причина блокировки: {product.blockedReason}
          </Text>
        ) : null}

        {product.moderationComment &&
        (product.status === 'REJECTED' || product.status === 'PENDING_MODERATION') ? (
          <Text fz={13} c="dimmed">
            Комментарий модератора: {product.moderationComment}
          </Text>
        ) : null}

        <ProductActions
          scope={scope}
          product={product}
          editReturnTo={editReturnTo}
          showOpenCard={showOpenCard}
          redirectOnHide={redirectOnHide}
        />
      </Stack>
    </Paper>
  );
}
