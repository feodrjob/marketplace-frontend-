import { Badge, Card, Group, Text } from '@mantine/core';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Formatter } from '@/shared/lib';
import { isProductNew } from '../../model/product';
import type { Product } from '../../model/types';
import { ProductImage } from '../ProductImage';
import classes from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  action?: ReactNode;
}

export function ProductCard({ product, action }: ProductCardProps) {
  const sellerName = product.companyName ?? 'Магазин';
  const firstImage = [...product.images].sort((a, b) => a.sortOrder - b.sortOrder)[0];

  return (
    <Card padding="sm" radius="sm" withBorder className={classes.card}>
      <Link to={`/product/${product.id}`} state={{ fromCatalog: true }} className={classes.link}>
        <Card.Section className={classes.imageSection}>
          <div className={classes.image}>
            <ProductImage
              mediaId={firstImage?.mediaId}
              alt={product.title}
              className={classes.imageImg}
              fallbackClassName={classes.imageLabel}
            />
          </div>
        </Card.Section>

        <Group gap={6} mt={8} wrap="nowrap">
          <Text className={classes.category}>{product.categoryName}</Text>
          {isProductNew(product.createdAt) && (
            <Badge size="xs" variant="light" color="brandBlue">
              Новинка
            </Badge>
          )}
        </Group>
        <Text className={classes.title} lineClamp={2}>
          {product.title}
        </Text>
        {product.description ? (
          <Text className={classes.description} lineClamp={2}>
            {product.description}
          </Text>
        ) : null}
        <Text className={classes.seller} lineClamp={1}>
          {sellerName}
        </Text>
        <Text className={classes.price}>{Formatter.price(product.price)}</Text>
      </Link>
      {action ? <div className={classes.action}>{action}</div> : null}
    </Card>
  );
}
