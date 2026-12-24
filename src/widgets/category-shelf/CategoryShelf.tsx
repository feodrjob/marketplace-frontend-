import { Skeleton, Title } from '@mantine/core';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  type Category,
  getCategoryLeafSlugs,
  ProductCard,
  useCategoryProductsQuery,
} from '@/entities/product';
import { AddToCartButton } from '@/features/add-to-cart';
import { FavoriteButton } from '@/features/favorite-toggle';
import classes from './CategoryShelf.module.css';

const SHELF_SIZE = 4;
const SKELETON_KEYS = ['shelf-1', 'shelf-2', 'shelf-3', 'shelf-4'] as const;

interface CategoryShelfProps {
  category: Category;
}

export function CategoryShelf({ category }: CategoryShelfProps) {
  const leafSlugs = useMemo(() => getCategoryLeafSlugs(category), [category]);
  const productsQuery = useCategoryProductsQuery(leafSlugs, SHELF_SIZE);
  const products = productsQuery.data?.items ?? [];

  if (productsQuery.isError || (!productsQuery.isLoading && products.length === 0)) {
    return null;
  }

  return (
    <section className={classes.section}>
      <Link
        to={`/catalog?category=${encodeURIComponent(category.slug)}`}
        className={classes.header}
        aria-label={`Открыть категорию «${category.name}» в каталоге`}
      >
        <Title order={2} className={classes.title}>
          {category.name}
        </Title>
        <span className={classes.arrow} aria-hidden="true">
          →
        </span>
      </Link>

      <div className={classes.row}>
        {productsQuery.isLoading
          ? SKELETON_KEYS.map((key) => <Skeleton key={key} height={300} radius="sm" />)
          : products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                favoriteAction={
                  <FavoriteButton productId={product.id} initialFavorite={product.isFavorite} />
                }
                action={<AddToCartButton product={product} fullWidth />}
              />
            ))}
      </div>
    </section>
  );
}

export default CategoryShelf;
