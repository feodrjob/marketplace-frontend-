import { Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGetCartQueryKey, getGetWalletQueryKey } from '@/shared/api/generated/commerce';
import { createIdempotencyKey, Formatter, getErrorMessage, trackEvent } from '@/shared/lib';
import { useCheckoutMutation } from '../model/useCheckoutMutation';

interface CheckoutButtonProps {
  totalAmount: number;
  disabled?: boolean;
}

export function CheckoutButton({ totalAmount, disabled }: CheckoutButtonProps) {
  const mutation = useCheckoutMutation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const idempotencyKeyRef = useRef<string | null>(null);

  const handleClick = () => {
    if (mutation.isPending || disabled) {
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }

    trackEvent('checkout_started', {
      expected_total_amount: totalAmount,
    });

    mutation.mutate(
      {
        expectedTotalAmount: totalAmount,
        idempotencyKey: idempotencyKeyRef.current,
      },
      {
        onSuccess: (result) => {
          idempotencyKeyRef.current = null;
          trackEvent('order_created', {
            total_paid: result.totalPaid,
            orders_count: result.orders.length,
          });
          notifications.show({
            color: 'green',
            title: 'Заказы оформлены',
            message: `Списано ${Formatter.bonuses(result.totalPaid)}, остаток ${Formatter.bonuses(result.remainingBalance)}.`,
          });
          navigate('/orders');
        },
        onError: (error) => {
          const status = axios.isAxiosError(error) ? error.response?.status : undefined;

          if (status === 409 || status === 422) {
            idempotencyKeyRef.current = null;
            void queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
            void queryClient.invalidateQueries({ queryKey: getGetWalletQueryKey() });
            void queryClient.invalidateQueries({
              predicate: (query) => {
                const key = query.queryKey[0];
                return typeof key === 'string' && key.startsWith('/api/v1/catalog');
              },
            });
            notifications.show({
              color: status === 409 ? 'yellow' : 'red',
              title: status === 409 ? 'Корзина изменилась' : 'Не удалось оформить заказ',
              message: getErrorMessage(error, 'Проверьте состав корзины и попробуйте снова.'),
            });
            return;
          }

          if (status !== undefined) {
            idempotencyKeyRef.current = null;
          }

          notifications.show({
            color: 'red',
            title: 'Не удалось оформить заказ',
            message: getErrorMessage(error, 'Попробуйте повторить позже.'),
          });
        },
      }
    );
  };

  return (
    <Button
      color="brandBlue"
      fullWidth
      h={44}
      radius="sm"
      loading={mutation.isPending}
      disabled={disabled}
      onClick={handleClick}
    >
      Оформить заказ
    </Button>
  );
}
