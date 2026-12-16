import { Anchor, Button, Paper, Skeleton, Stack, Text, Title } from '@mantine/core';
import { Link, useParams } from 'react-router-dom';
import { useSellerShopQuery } from '@/entities/seller';
import { getErrorMessage } from '@/shared/lib';
import { CatalogExplorer } from '@/widgets/catalog-explorer';
import classes from './SellerShopPage.module.css';

export function SellerShopPage() {
  const { sellerId } = useParams();
  const shopQuery = useSellerShopQuery(sellerId);

  if (shopQuery.isLoading) {
    return (
      <Stack gap={20}>
        <Anchor component={Link} to="/catalog" className={classes.backLink}>
          ← Каталог
        </Anchor>
        <Skeleton height={92} radius="sm" />
        <Skeleton height={120} radius="sm" />
        <Skeleton height={240} radius="sm" />
      </Stack>
    );
  }

  if (shopQuery.isError || !shopQuery.data) {
    return (
      <Stack gap={20}>
        <Anchor component={Link} to="/catalog" className={classes.backLink}>
          ← Каталог
        </Anchor>
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(shopQuery.error, 'Не удалось загрузить магазин продавца')}
            </Text>
            <Stack gap="sm">
              <Button
                variant="default"
                h={44}
                loading={shopQuery.isFetching}
                onClick={() => void shopQuery.refetch()}
              >
                Повторить
              </Button>
              <Button component={Link} to="/catalog" color="brandBlue" h={44}>
                Вернуться в каталог
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  const shop = shopQuery.data;

  return (
    <Stack gap={20}>
      <Anchor component={Link} to="/catalog" className={classes.backLink}>
        ← Каталог
      </Anchor>

      <Paper className={classes.header} radius="sm" withBorder>
        <Title order={1} className={classes.title}>
          {shop.companyName}
        </Title>
        {shop.description ? <Text className={classes.description}>{shop.description}</Text> : null}
      </Paper>

      <CatalogExplorer key={sellerId} sellerId={sellerId} />
    </Stack>
  );
}

export default SellerShopPage;
