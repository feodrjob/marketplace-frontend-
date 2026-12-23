import { Badge, Box, Button, Container, Group, Skeleton, Text } from '@mantine/core';
import { Link, useLocation } from 'react-router-dom';
import { useCartCount } from '@/entities/cart';
import { useAuth } from '@/entities/user';
import { useWalletQuery } from '@/entities/wallet';
import { ThemeSwitch } from '@/features/theme-switch';
import { Formatter } from '@/shared/lib';
import classes from './Header.module.css';

const navLinks = [
  { link: '/', label: 'Обзор' },
  { link: '/catalog', label: 'Каталог' },
];

export function Header() {
  const { user, isAuthenticated, isLoading, isBuyer } = useAuth();
  const location = useLocation();
  const cartCount = useCartCount();
  const walletQuery = useWalletQuery(isBuyer);
  const balance = walletQuery.data?.balance;

  return (
    <header className={classes.header}>
      <Container size="lg" className={classes.inner}>
        <div className={classes.left}>
          <Link to="/" className={classes.brand}>
            <Text fw={600} fz={18}>
              Т-Маркет
            </Text>
          </Link>

          <Group gap={4} className={classes.links} visibleFrom="sm">
            {navLinks.map((item) => (
              <Link
                key={item.link}
                to={item.link}
                className={`${classes.link} ${location.pathname === item.link ? classes.linkActive : ''}`}
              >
                {item.label}
              </Link>
            ))}
            {isBuyer ? (
              <Link
                to="/favorites"
                className={`${classes.link} ${location.pathname === '/favorites' ? classes.linkActive : ''}`}
              >
                Избранное
              </Link>
            ) : null}
            <Link
              to="/cart"
              className={`${classes.link} ${classes.cartLink} ${location.pathname === '/cart' ? classes.linkActive : ''}`}
              aria-label={cartCount > 0 ? `Корзина, товаров: ${cartCount}` : 'Корзина'}
            >
              <span>Корзина</span>
              {cartCount > 0 ? (
                <Badge size="xs" variant="filled" color="brandBlue" px={5}>
                  {cartCount}
                </Badge>
              ) : null}
            </Link>
          </Group>
        </div>

        <Group gap={4} align="center" wrap="nowrap">
          <ThemeSwitch />
          <Box visibleFrom="sm" className={classes.userGroup}>
            {isLoading ? (
              <Group gap={8}>
                <Skeleton height={14} width={70} radius="xs" />
                <Skeleton height={34} width={60} radius="sm" />
              </Group>
            ) : isAuthenticated && user ? (
              <Group gap={4} align="center" wrap="nowrap">
                {isBuyer && balance !== undefined ? (
                  <Link
                    to="/wallet"
                    className={classes.balanceLink}
                    aria-label={`Баланс кошелька: ${Formatter.bonuses(balance)}`}
                  >
                    <Text fz={13} fw={600} className={classes.bonusText}>
                      Баланс: {Formatter.bonuses(balance)}
                    </Text>
                  </Link>
                ) : isBuyer && walletQuery.isLoading ? (
                  <Skeleton height={16} width={128} radius="xs" />
                ) : null}
                <Link to="/profile" className={classes.userLink} title="Перейти в профиль">
                  <Text fz={13} fw={500} className={classes.userName}>
                    {user.fullName ?? user.email}
                  </Text>
                </Link>
              </Group>
            ) : (
              <Group gap={8}>
                <Button
                  component={Link}
                  to="/register"
                  variant="subtle"
                  color="gray"
                  radius="sm"
                  size="xs"
                  h={34}
                  px={12}
                >
                  Регистрация
                </Button>
                <Button
                  component={Link}
                  to="/login"
                  color="brandBlue"
                  radius="sm"
                  size="xs"
                  h={34}
                  px={14}
                >
                  Войти
                </Button>
              </Group>
            )}
          </Box>
        </Group>
      </Container>
    </header>
  );
}

export default Header;
