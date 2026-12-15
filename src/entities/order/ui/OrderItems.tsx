import { Divider, Stack } from '@mantine/core';
import { ProductImage } from '@/entities/product';
import type { OrderItemResponse } from '@/shared/api/generated/commerce';
import { Formatter } from '@/shared/lib';
import classes from './OrderItems.module.css';

interface OrderItemsProps {
  items: OrderItemResponse[];
}

export function OrderItems({ items }: OrderItemsProps) {
  return (
    <Stack gap="sm">
      {items.map((item, index) => (
        <div key={item.id}>
          {index > 0 ? <Divider mb="sm" /> : null}
          <div className={classes.item}>
            <div className={classes.image}>
              <ProductImage
                mediaId={item.imageMediaIdSnapshot ?? undefined}
                alt={item.titleSnapshot}
                className={classes.imageImg}
                fallbackClassName={classes.imageFallback}
              />
            </div>
            <div>
              <div className={classes.title}>{item.titleSnapshot}</div>
              <div className={classes.meta}>
                {Formatter.bonuses(item.priceSnapshot)} × {item.quantity}
              </div>
            </div>
            <div className={classes.subtotal}>{Formatter.bonuses(item.subtotal)}</div>
          </div>
        </div>
      ))}
    </Stack>
  );
}
