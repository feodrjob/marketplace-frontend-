import { Button } from '@mantine/core';
import type { MouseEvent } from 'react';
import { type AddToCartProduct, useAddToCart } from '../model/useAddToCart';

interface AddToCartButtonProps {
  product: AddToCartProduct;
  fullWidth?: boolean;
  className?: string;
}

export function AddToCartButton({ product, fullWidth, className }: AddToCartButtonProps) {
  const { canBuy, addToCart, isPending } = useAddToCart();

  if (!canBuy) {
    return null;
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    addToCart(product);
  };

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
      onClick={handleClick}
    >
      В корзину
    </Button>
  );
}
