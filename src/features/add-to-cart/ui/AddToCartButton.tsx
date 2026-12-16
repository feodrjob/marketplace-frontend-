import { ActionIcon, Button } from '@mantine/core';
import { type AddToCartProduct, useAddToCart } from '../model/useAddToCart';
import classes from './AddToCartButton.module.css';

interface AddToCartButtonProps {
  product: AddToCartProduct;
  fullWidth?: boolean;
  className?: string;
}

export function AddToCartButton({ product, fullWidth, className }: AddToCartButtonProps) {
  const { canBuy, quantity, increment, decrement, isPending, atLimit, outOfStock } =
    useAddToCart(product);

  if (!canBuy) {
    return null;
  }

  if (outOfStock) {
    return (
      <Button variant="light" color="gray" radius="sm" h={44} px={12} fz={14} fullWidth disabled>
        Нет в наличии
      </Button>
    );
  }

  if (quantity > 0) {
    return (
      <div
        className={`${classes.stepper} ${fullWidth ? classes.fullWidth : ''} ${className ?? ''}`}
      >
        <ActionIcon
          variant="light"
          color="brandBlue"
          size={44}
          radius="sm"
          aria-label={
            quantity === 1
              ? `Убрать товар из корзины: ${product.title}`
              : `Уменьшить количество: ${product.title}`
          }
          disabled={isPending}
          onClick={decrement}
        >
          -
        </ActionIcon>
        <span className={classes.quantity} aria-live="polite">
          {quantity}
        </span>
        <ActionIcon
          variant="light"
          color="brandBlue"
          size={44}
          radius="sm"
          aria-label={`Увеличить количество: ${product.title}`}
          disabled={isPending || atLimit}
          onClick={increment}
        >
          +
        </ActionIcon>
      </div>
    );
  }

  return (
    <Button
      variant="light"
      color="brandBlue"
      radius="sm"
      h={44}
      px={12}
      fz={14}
      fullWidth={fullWidth}
      loading={isPending}
      className={className}
      onClick={increment}
    >
      В корзину
    </Button>
  );
}
