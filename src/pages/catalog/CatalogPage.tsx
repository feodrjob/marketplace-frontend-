import { Stack, Text, Title } from '@mantine/core';
import { CatalogExplorer } from '@/widgets/catalog-explorer';
import classes from './CatalogPage.module.css';

export function CatalogPage() {
  return (
    <Stack gap={24}>
      <div>
        <Title order={1} className={classes.title}>
          Каталог товаров
        </Title>
        <Text className={classes.subtitle}>Товары продавцов маркетплейса</Text>
      </div>
      <CatalogExplorer />
    </Stack>
  );
}

export default CatalogPage;
