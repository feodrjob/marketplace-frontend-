import { Alert, Button, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { Link, useParams } from 'react-router-dom';
import { useManagedProductQuery } from '@/entities/managed-product';
import { ManagedPageHeader, ProductForm } from '@/features/product-manage';
import { getErrorMessage } from '@/shared/lib';

export function SellerProductFormPage() {
  const { id } = useParams();
  const mode: 'create' | 'edit' = id ? 'edit' : 'create';
  const productQuery = useManagedProductQuery('seller', id);
  const product = productQuery.data;

  const header = (
    <ManagedPageHeader
      backTo="/seller/products"
      backLabel="← Мои товары"
      title={mode === 'create' ? 'Новый товар' : 'Редактирование товара'}
      subtitle={mode === 'create' ? 'Заполните карточку товара' : 'Обновите данные товара'}
    />
  );

  if (mode === 'edit' && productQuery.isLoading) {
    return (
      <Stack gap={20} maw={720}>
        {header}
        <Skeleton height={360} radius="sm" />
      </Stack>
    );
  }

  if (mode === 'edit' && (productQuery.isError || !product)) {
    return (
      <Stack gap={20} maw={720}>
        {header}
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(productQuery.error, 'Не удалось загрузить товар')}
            </Text>
            <Button variant="default" h={44} onClick={() => void productQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  if (product?.status === 'ARCHIVED') {
    return (
      <Stack gap={20} maw={720}>
        {header}
        <Alert color="gray" radius="sm" title="Товар в архиве">
          <Stack gap="sm" align="flex-start">
            <Text fz={13}>
              Архивированный товар нельзя редактировать или публиковать заново. Он сохранён ради
              истории заказов.
            </Text>
            <Button component={Link} to="/seller/products" variant="default" h={44}>
              Вернуться к товарам
            </Button>
          </Stack>
        </Alert>
      </Stack>
    );
  }

  if (product?.status === 'BLOCKED') {
    return (
      <Stack gap={20} maw={720}>
        {header}
        <Alert color="red" radius="sm" title="Товар заблокирован администратором">
          <Stack gap="sm" align="flex-start">
            <Text fz={13}>
              {product.blockedReason ?? 'Товар скрыт с витрины до решения администратора.'}
            </Text>
            <Button component={Link} to="/seller/products" variant="default" h={44}>
              Вернуться к товарам
            </Button>
          </Stack>
        </Alert>
      </Stack>
    );
  }

  return (
    <Stack gap={20} maw={720}>
      {header}
      {product?.status === 'REJECTED' ? (
        <Alert color="yellow" radius="sm" title="Товар отклонён модератором">
          <Stack gap="xs">
            <Text fz={13}>
              {product.moderationComment ??
                'Исправьте замечания модератора. После сохранения товар автоматически отправится на повторную модерацию.'}
            </Text>
            {product.moderationCaseId ? (
              <Button
                component={Link}
                to={`/seller/moderation/${product.moderationCaseId}`}
                variant="default"
                h={40}
                style={{ alignSelf: 'flex-start' }}
              >
                Открыть замечания модератора
              </Button>
            ) : null}
          </Stack>
        </Alert>
      ) : null}
      <ProductForm scope="seller" mode={mode} product={product} />
    </Stack>
  );
}

export default SellerProductFormPage;
