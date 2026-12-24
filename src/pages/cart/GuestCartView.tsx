import { ActionIcon, Button, Paper, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useQueries } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { guestCartStore, useGuestCart } from '@/entities/cart';
import { ProductMedia } from '@/entities/product';
import { getCatalogProduct, getGetCatalogProductQueryKey } from '@/shared/api/generated/catalog';
import { Formatter } from '@/shared/lib';
import classes from './Cart.module.css';

const SKELETON_KEYS = ['cart-skeleton-1', 'cart-skeleton-2'];

export function GuestCartView() {
  const items = useGuestCart();
  const navigate = useNavigate();

  const productQueries = useQueries({
    queries: items.map((item) => ({
      queryKey: getGetCatalogProductQueryKey(item.productId),
      queryFn: ({ signal }) => getCatalogProduct(item.productId, undefined, signal),
      retry: false,
      throwOnError: false,
    })),
  });

  const isLoading = items.length > 0 && productQueries.some((query) => query.isLoading);

  if (items.length === 0) {
    return (
      <Stack gap={20}>
        <div>
          <Title order={1} fz={22} fw={600}>
            Корзина
          </Title>
          <Text fz={13} c="dimmed" mt={4}>
            Товары сохраняются в этом браузере до регистрации.
          </Text>
        </div>
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              Корзина пуста. Добавьте товары из каталога, и они сохранятся здесь.
            </Text>
            <Button component={Link} to="/catalog" color="brandBlue" h={44}>
              Перейти в каталог
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  const total = items.reduce((sum, item, index) => {
    const product = productQueries[index]?.data;
    return product ? sum + product.price * item.quantity : sum;
  }, 0);

  const openRegister = () => {
    navigate('/register', { state: { from: { pathname: '/cart' } } });
  };

  const openLogin = () => {
    navigate('/login', { state: { from: { pathname: '/cart' } } });
  };

  return (
    <Stack gap={20}>
      <div>
        <Title order={1} fz={22} fw={600}>
          Корзина
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Товары сохраняются в этом браузере до регистрации.
        </Text>
      </div>

      {isLoading ? (
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={150} radius="sm" />
          ))}
        </Stack>
      ) : (
        <Stack gap="sm">
          {items.map((item, index) => {
            const product = productQueries[index]?.data;
            const firstMedia = product
              ? [...product.media].sort((a, b) => a.sortOrder - b.sortOrder)[0]
              : undefined;

            return (
              <Paper key={item.productId} p="md" radius="sm" withBorder>
                <div className={classes.item}>
                  <div className={classes.image}>
                    <ProductMedia
                      item={firstMedia}
                      variant="thumb"
                      alt={product?.title ?? 'Товар'}
                      className={classes.imageImg}
                      fallbackClassName={classes.imageFallback}
                    />
                  </div>

                  <div className={classes.info}>
                    {product ? (
                      <Link to={`/product/${item.productId}`} className={classes.title}>
                        {product.title}
                      </Link>
                    ) : (
                      <span className={classes.title}>Товар больше недоступен</span>
                    )}
                    <Text fz={12} c="dimmed">
                      {product?.companyName ?? 'Магазин'}
                    </Text>
                    {product ? (
                      <>
                        <Text fz={13}>{Formatter.bonuses(product.price)} за шт.</Text>
                        <Text fz={12} c={item.quantity > product.stock ? 'red.7' : 'dimmed'}>
                          {product.stock <= 0
                            ? 'Нет в наличии'
                            : item.quantity > product.stock
                              ? `На складе только ${product.stock} шт.`
                              : `В наличии: ${product.stock} шт.`}
                        </Text>
                      </>
                    ) : (
                      <Text fz={13} c="dimmed">
                        Удалите позицию из корзины.
                      </Text>
                    )}
                  </div>

                  <div className={classes.controls}>
                    {product ? (
                      <div className={classes.controlsGroup}>
                        <ActionIcon
                          variant="default"
                          size={44}
                          aria-label={`Уменьшить количество: ${product.title}`}
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            guestCartStore.setQuantity(item.productId, item.quantity - 1)
                          }
                        >
                          -
                        </ActionIcon>
                        <span className={classes.quantity} aria-live="polite">
                          {item.quantity}
                        </span>
                        <ActionIcon
                          variant="default"
                          size={44}
                          aria-label={`Увеличить количество: ${product.title}`}
                          disabled={item.quantity >= product.stock}
                          onClick={() =>
                            guestCartStore.setQuantity(item.productId, item.quantity + 1)
                          }
                        >
                          +
                        </ActionIcon>
                        <Button
                          variant="subtle"
                          color="red"
                          h={44}
                          px={10}
                          onClick={() => guestCartStore.remove(item.productId)}
                        >
                          Удалить
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="subtle"
                        color="red"
                        h={44}
                        px={10}
                        onClick={() => guestCartStore.remove(item.productId)}
                      >
                        Удалить
                      </Button>
                    )}

                    {product ? (
                      <span className={classes.subtotal}>
                        {Formatter.bonuses(product.price * item.quantity)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Paper>
            );
          })}
        </Stack>
      )}

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <div className={classes.summaryRow}>
            <Text fz={15} fw={600}>
              Итого
            </Text>
            <span className={classes.summaryTotal}>{Formatter.bonuses(total)}</span>
          </div>
          <Text fz={13} c="dimmed">
            Оформление заказа доступно после регистрации или входа. Товары из корзины перенесутся в
            аккаунт.
          </Text>
          <Stack gap={8}>
            <Button color="brandBlue" fullWidth h={44} radius="sm" onClick={openRegister}>
              Зарегистрироваться
            </Button>
            <Button variant="default" fullWidth h={44} radius="sm" onClick={openLogin}>
              Войти
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}
