import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import type { OrderResponse } from '@/shared/api/generated/commerce';
import { Formatter } from '@/shared/lib';
import { useCancelOrderMutation } from '../model/useCancelOrderMutation';

interface CancelOrderButtonProps {
  order: OrderResponse;
}

export function CancelOrderButton({ order }: CancelOrderButtonProps) {
  const mutation = useCancelOrderMutation();
  const [opened, setOpened] = useState(false);
  const canCancel = order.status === 'PAID' || order.status === 'IN_PROGRESS';

  if (!canCancel) {
    return null;
  }

  const handleCancel = () => {
    mutation.mutate(
      { id: order.id },
      {
        onSuccess: () => {
          setOpened(false);
          notifications.show({
            color: 'green',
            title: 'Заказ отменён',
            message: `Возврат ${Formatter.bonuses(order.totalAmount)} зачислен на кошелёк.`,
          });
        },
      }
    );
  };

  return (
    <>
      <Button
        variant="light"
        color="red"
        h={44}
        radius="sm"
        onClick={() => setOpened(true)}
        loading={mutation.isPending}
      >
        Отменить заказ
      </Button>

      <Modal
        opened={opened}
        onClose={() => {
          if (!mutation.isPending) {
            setOpened(false);
          }
        }}
        title="Отменить заказ?"
        radius="sm"
      >
        <Stack gap="md">
          <Text fz={14}>
            Заказ {order.orderNumber} будет отменён, а {Formatter.bonuses(order.totalAmount)}{' '}
            вернутся на кошелёк.
          </Text>
          <Group gap="sm" justify="flex-end">
            <Button
              variant="default"
              h={44}
              disabled={mutation.isPending}
              onClick={() => setOpened(false)}
            >
              Не отменять
            </Button>
            <Button color="red" h={44} loading={mutation.isPending} onClick={handleCancel}>
              Отменить заказ
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
