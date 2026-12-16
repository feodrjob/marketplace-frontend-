import {
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Modal,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useCartQuery,
  useClearCartMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemQuantityMutation,
} from '@/entities/cart';
import { ProductImage } from '@/entities/product';
import { useWalletQuery } from '@/entities/wallet';
import { CheckoutButton } from '@/features/checkout';
import type { CartItemResponse } from '@/shared/api/generated/commerce';
import { Formatter, getErrorMessage } from '@/shared/lib';
import classes from './Cart.module.css';

const SKELETON_KEYS = ['buyer-cart-1', 'buyer-cart-2', 'buyer-cart-3'];

export function BuyerCartView() {
  const cartQuery = useCartQuery();
  const walletQuery = useWalletQuery();
  const updateMutation = useUpdateCartItemQuantityMutation();
  const removeMutation = useRemoveCartItemMutation();
  const clearMutation = useClearCartMutation();
  const [clearOpened, setClearOpened] = useState(false);

  const cart = cartQuery.data;

  const showMutationError = (title: string, error: unknown) => {
    notifications.show({
      color: 'red',
      title,
      message: getErrorMessage(error, 'Попробуйте повторить позже.'),
    });
  };

  const handleQuantityChange = (item: CartItemResponse, quantity: number) => {
    updateMutation.mutate(
      { productId: item.productId, data: { quantity } },
      {
        onError: (error) => showMutationError('Не удалось изменить количество', error),
      }
    );
  };

  const handleRemove = (item: CartItemResponse) => {
    removeMutation.mutate(
      { productId: item.productId },
      {
        onError: (error) => showMutationError('Не удалось удалить товар', error),
      }
    );
  };

  const handleClear = () => {
    clearMutation.mutate(undefined, {
      onSuccess: () => {
        setClearOpened(false);
      },
      onError: (error) => showMutationError('Не удалось очистить корзину', error),
    });
  };

  if (cartQuery.isLoading) {
    return (
      <Stack gap={20}>
        <Title order={1} fz={22} fw={600}>
          Корзина
        </Title>
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={150} radius="sm" />
          ))}
        </Stack>
        <Skeleton height={170} radius="sm" />
      </Stack>
    );
  }

  if (cartQuery.isError || !cart) {
    return (
      <Stack gap={20}>
        <Title order={1} fz={22} fw={600}>
          Корзина
        </Title>
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(cartQuery.error, 'Не удалось загрузить корзину')}
            </Text>
            <Button
              variant="default"
              h={44}
              loading={cartQuery.isFetching}
              onClick={() => void cartQuery.refetch()}
            >
              Повторить
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  if (cart.items.length === 0) {
    return (
      <Stack gap={20}>
        <div>
          <Title order={1} fz={22} fw={600}>
            Корзина
          </Title>
          <Text fz={13} c="dimmed" mt={4}>
            Товары для оформления заказа.
          </Text>
        </div>
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              Корзина пуста. Добавьте товары из каталога, и они появятся здесь.
            </Text>
            <Button component={Link} to="/catalog" color="brandBlue" h={44}>
              Перейти в каталог
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  const updatingProductId = updateMutation.isPending
    ? updateMutation.variables?.productId
    : undefined;
  const removingProductId = removeMutation.isPending
    ? removeMutation.variables?.productId
    : undefined;
  const wallet = walletQuery.data;
  const lacksBonuses = wallet !== undefined && wallet.balance < cart.totalAmount;
  const hasStockIssue = cart.items.some(
    (item) => item.available && item.availableStock !== null && item.quantity > item.availableStock
  );
  const checkoutDisabled =
    cart.hasUnavailableItems || hasStockIssue || cart.totalAmount <= 0 || lacksBonuses;

  return (
    <Stack gap={20}>
      <Group justify="space-between" align="flex-start" gap="sm">
        <div>
          <Title order={1} fz={22} fw={600}>
            Корзина
          </Title>
          <Text fz={13} c="dimmed" mt={4}>
            Товары для оформления заказа.
          </Text>
        </div>
        <Button
          variant="default"
          h={44}
          onClick={() => setClearOpened(true)}
          loading={clearMutation.isPending}
          disabled={removeMutation.isPending || updateMutation.isPending}
        >
          Очистить корзину
        </Button>
      </Group>

      <Stack gap="sm">
        {cart.items.map((item) => {
          const productTitle = item.title ?? 'Товар';
          const isUpdating = updatingProductId === item.productId;
          const isRemoving = removingProductId === item.productId;
          const controlsDisabled = isUpdating || isRemoving;
          const canOpenProduct = item.productStatus === 'ACTIVE' && item.title !== null;
          const stockShortage =
            item.productStatus === 'ACTIVE' &&
            item.availableStock !== null &&
            item.quantity > item.availableStock;
          const canAdjustQuantity =
            item.productStatus === 'ACTIVE' &&
            item.availableStock !== null &&
            (item.available || stockShortage);
          const displaySubtotal =
            item.price !== null ? (item.subtotal ?? item.price * item.quantity) : null;

          return (
            <Paper
              key={item.id}
              p="md"
              radius="sm"
              withBorder
              style={!item.available ? { background: 'var(--mantine-color-gray-0)' } : undefined}
            >
              <div className={classes.item}>
                <div className={classes.image}>
                  <ProductImage
                    mediaId={item.imageMediaId ?? undefined}
                    alt={productTitle}
                    className={classes.imageImg}
                    fallbackClassName={classes.imageFallback}
                  />
                </div>

                <div className={classes.info}>
                  {canOpenProduct ? (
                    <Link to={`/product/${item.productId}`} className={classes.title}>
                      {productTitle}
                    </Link>
                  ) : (
                    <span className={classes.title}>{productTitle}</span>
                  )}
                  <Text fz={12} c="dimmed">
                    {item.companyName ?? 'Магазин'}
                  </Text>
                  {!item.available ? (
                    <Group gap={6} align="center">
                      <Badge
                        color={stockShortage ? 'yellow' : 'gray'}
                        variant="light"
                        size="sm"
                        style={{ flexShrink: 0 }}
                      >
                        {stockShortage ? 'Не хватает остатка' : 'Недоступно'}
                      </Badge>
                      <Text fz={12} c="dimmed">
                        {item.unavailableReason ?? 'Товар нельзя купить в данный момент.'}
                      </Text>
                    </Group>
                  ) : null}
                  <Text fz={13}>
                    {item.price !== null
                      ? `${Formatter.bonuses(item.price)} за шт.`
                      : 'Цена недоступна'}
                  </Text>
                  {(item.available || stockShortage) &&
                  item.productStatus === 'ACTIVE' &&
                  item.availableStock !== null ? (
                    <Text fz={12} c={stockShortage ? 'red.7' : 'dimmed'}>
                      {item.availableStock > 0
                        ? `В наличии: ${item.availableStock} шт.`
                        : 'Нет в наличии'}
                    </Text>
                  ) : null}
                </div>

                <div className={classes.controls}>
                  <div className={classes.controlsGroup}>
                    {canAdjustQuantity ? (
                      <>
                        <ActionIcon
                          variant="default"
                          size={44}
                          aria-label={`Уменьшить количество: ${productTitle}`}
                          disabled={controlsDisabled || item.quantity <= 1}
                          loading={isUpdating}
                          onClick={() => handleQuantityChange(item, item.quantity - 1)}
                        >
                          -
                        </ActionIcon>
                        <span className={classes.quantity} aria-live="polite">
                          {item.quantity}
                        </span>
                        <ActionIcon
                          variant="default"
                          size={44}
                          aria-label={`Увеличить количество: ${productTitle}`}
                          disabled={
                            controlsDisabled ||
                            (item.availableStock !== null && item.quantity >= item.availableStock)
                          }
                          onClick={() => handleQuantityChange(item, item.quantity + 1)}
                        >
                          +
                        </ActionIcon>
                      </>
                    ) : null}
                    {stockShortage && item.availableStock !== null && item.availableStock > 0 ? (
                      <Button
                        variant="light"
                        color="brandBlue"
                        h={44}
                        px={10}
                        disabled={controlsDisabled}
                        loading={isUpdating}
                        onClick={() => handleQuantityChange(item, item.availableStock ?? 1)}
                      >
                        Оставить {item.availableStock} шт.
                      </Button>
                    ) : null}
                    <Button
                      variant="subtle"
                      color="red"
                      h={44}
                      px={10}
                      loading={isRemoving}
                      disabled={controlsDisabled}
                      onClick={() => handleRemove(item)}
                    >
                      Удалить
                    </Button>
                  </div>

                  {displaySubtotal !== null ? (
                    <span className={classes.subtotal}>{Formatter.bonuses(displaySubtotal)}</span>
                  ) : null}
                </div>
              </div>
            </Paper>
          );
        })}
      </Stack>

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          {cart.hasUnavailableItems ? (
            <Alert color="yellow" radius="sm" p="sm">
              <Text fz={13}>
                В корзине есть недоступные товары. Удалите их, чтобы оформить заказ.
              </Text>
            </Alert>
          ) : null}

          <div className={classes.summaryRow}>
            <Text fz={14} c="dimmed">
              Доступные товары: {cart.availableItemsCount}
            </Text>
            {cart.unavailableItemsCount > 0 ? (
              <Text fz={14} c="dimmed">
                Недоступные товары: {cart.unavailableItemsCount}
              </Text>
            ) : null}
          </div>

          <div className={classes.summaryRow}>
            <Text fz={15} fw={600}>
              Итого
            </Text>
            <span className={classes.summaryTotal}>{Formatter.bonuses(cart.totalAmount)}</span>
          </div>

          {wallet ? (
            <Group justify="space-between" gap="sm" wrap="wrap">
              <Text fz={13} c="dimmed">
                Баланс кошелька: {Formatter.bonuses(wallet.balance)}
              </Text>
              <Anchor component={Link} to="/wallet" fz={13}>
                Пополнить кошелёк
              </Anchor>
            </Group>
          ) : null}

          {hasStockIssue ? (
            <Text fz={13} c="red.7">
              Некоторые товары превышают остаток на складе. Уменьшите количество, чтобы оформить
              заказ.
            </Text>
          ) : null}

          {lacksBonuses ? (
            <Text fz={13} c="red.7">
              Не хватает {Formatter.bonuses(cart.totalAmount - (wallet?.balance ?? 0))} для оплаты
              заказа.
            </Text>
          ) : null}

          <CheckoutButton totalAmount={cart.totalAmount} disabled={checkoutDisabled} />
        </Stack>
      </Paper>

      <Modal
        opened={clearOpened}
        onClose={() => {
          if (!clearMutation.isPending) {
            setClearOpened(false);
          }
        }}
        title="Очистить корзину?"
        radius="sm"
      >
        <Stack gap="md">
          <Text fz={14}>Все товары будут удалены из корзины.</Text>
          <Group gap="sm" justify="flex-end">
            <Button
              variant="default"
              h={44}
              disabled={clearMutation.isPending}
              onClick={() => setClearOpened(false)}
            >
              Отмена
            </Button>
            <Button color="red" h={44} loading={clearMutation.isPending} onClick={handleClear}>
              Очистить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
