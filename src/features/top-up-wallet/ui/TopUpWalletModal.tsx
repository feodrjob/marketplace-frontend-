import { Button, Group, Modal, NumberInput, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import axios from 'axios';
import { useRef, useState } from 'react';
import { createIdempotencyKey, Formatter, getErrorMessage } from '@/shared/lib';
import { useTopUpWalletMutation } from '../model/useTopUpWalletMutation';

interface TopUpWalletModalProps {
  opened: boolean;
  onClose: () => void;
}

const PRESETS = [500, 1000, 5000] as const;
const MAX_TOP_UP = 50000;

export function TopUpWalletModal({ opened, onClose }: TopUpWalletModalProps) {
  const mutation = useTopUpWalletMutation();
  const idempotencyKeyRef = useRef<string | null>(null);
  const [amount, setAmount] = useState<number | string>(1000);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (mutation.isPending) {
      return;
    }
    setError(null);
    idempotencyKeyRef.current = null;
    onClose();
  };

  const handleSubmit = () => {
    const numeric = typeof amount === 'number' ? amount : Number(amount);
    if (!Number.isInteger(numeric) || numeric < 1) {
      setError('Введите целое число от 1 до 50 000.');
      return;
    }
    if (numeric > MAX_TOP_UP) {
      setError('За одно пополнение можно зачислить не больше 50 000 бонусов.');
      return;
    }

    setError(null);
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }

    mutation.mutate(
      { amount: numeric, idempotencyKey: idempotencyKeyRef.current },
      {
        onSuccess: (data) => {
          idempotencyKeyRef.current = null;
          setError(null);
          notifications.show({
            color: 'green',
            title: 'Кошелёк пополнен',
            message: `Зачислено ${Formatter.bonuses(data.transaction.amount)}.`,
          });
          setAmount(1000);
          onClose();
        },
        onError: (err) => {
          const status = axios.isAxiosError(err) ? err.response?.status : undefined;
          if (status !== undefined) {
            idempotencyKeyRef.current = null;
          }
          if (status === 422) {
            setError(getErrorMessage(err, 'Проверьте сумму пополнения.'));
            return;
          }
          notifications.show({
            color: 'red',
            title: 'Не удалось пополнить кошелёк',
            message: getErrorMessage(err, 'Попробуйте повторить позже.'),
          });
        },
      }
    );
  };

  return (
    <Modal opened={opened} onClose={handleClose} title="Пополнить кошелёк" radius="sm">
      <Stack gap="sm">
        <Text fz={13} c="dimmed">
          Способ пополнения: СБП в тестовом режиме. Бонусы зачисляются сразу.
        </Text>

        <Group gap={8} wrap="wrap">
          {PRESETS.map((preset) => (
            <Button
              key={preset}
              variant={Number(amount) === preset ? 'light' : 'default'}
              color="brandBlue"
              size="sm"
              h={44}
              onClick={() => {
                setAmount(preset);
                setError(null);
              }}
            >
              {Formatter.number(preset)}
            </Button>
          ))}
        </Group>

        <NumberInput
          label="Сумма, бонусов"
          value={amount}
          onChange={(value) => {
            setAmount(value);
            setError(null);
          }}
          min={1}
          max={MAX_TOP_UP}
          clampBehavior="none"
          step={1}
          decimalScale={0}
          allowDecimal={false}
          allowNegative={false}
          thousandSeparator=" "
          error={error}
          radius="sm"
        />

        <Text fz={12} c="dimmed">
          За одно пополнение: от 1 до 50 000 бонусов.
        </Text>

        <Group gap="sm" justify="flex-end" mt="xs">
          <Button variant="default" h={44} onClick={handleClose} disabled={mutation.isPending}>
            Отмена
          </Button>
          <Button color="brandBlue" h={44} loading={mutation.isPending} onClick={handleSubmit}>
            Пополнить
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
