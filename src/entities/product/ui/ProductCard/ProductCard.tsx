import { Badge, Card, Group, Text } from '@mantine/core';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Formatter } from '@/shared/lib';
import { isProductNew } from '../../model/product';
import type { Product } from '../../model/types';
import { ProductMedia } from '../ProductMedia';
import classes from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  action?: ReactNode;
  favoriteAction?: ReactNode;
}

export function ProductCard({ product, action, favoriteAction }: ProductCardProps) {
  const sellerName = product.companyName ?? 'Продавец';
  const firstMedia = [...product.media].sort((a, b) => a.sortOrder - b.sortOrder)[0];

  return (
    <Card padding="sm" radius="sm" withBorder className={classes.card}>
      {favoriteAction ? <div className={classes.favoriteAction}>{favoriteAction}</div> : null}
      <Link
        to={`/product/${product.id}`}
        state={{ fromCatalog: true }}
        className={classes.imageLink}
      >
        <Card.Section className={classes.imageSection}>
          <div className={classes.image}>
            <ProductMedia
              item={firstMedia}
              variant="card"
              alt={product.title}
              className={classes.imageImg}
              fallbackClassName={classes.imageLabel}
            />
          </div>
        </Card.Section>
      </Link>

      <Group gap={6} mt={8} wrap="nowrap">
        <Text className={classes.category}>{product.categoryName}</Text>
        {isProductNew(product.createdAt) && (
          <Badge
            size="xs"
            variant="light"
            color="brandBlue"
            styles={{
              label: {
                overflow: 'visible',
                textOverflow: 'clip',
                whiteSpace: 'nowrap',
              },
            }}
            style={{ flexShrink: 0 }}
          >
            Новинка
          </Badge>
        )}
      </Group>
      <Link
        to={`/product/${product.id}`}
        state={{ fromCatalog: true }}
        className={classes.titleLink}
      >
        <Text className={classes.title} lineClamp={2}>
          {product.title}
        </Text>
      </Link>
      {product.description ? (
        <Text className={classes.description} lineClamp={2}>
          {product.description}
        </Text>
      ) : null}
      <Text className={classes.rating}>
        {product.reviewsCount > 0
          ? `★ ${product.ratingAvg.toFixed(1)} · ${Formatter.reviews(product.reviewsCount)}`
          : 'Нет отзывов'}
      </Text>
      <Link to={`/sellers/${product.sellerId}`} className={classes.seller}>
        <Text component="span" lineClamp={1}>
          {sellerName}
        </Text>
      </Link>
      <Text className={classes.price}>{Formatter.price(product.price)}</Text>
      {action ? <div className={classes.action}>{action}</div> : null}
    </Card>
  );
}
