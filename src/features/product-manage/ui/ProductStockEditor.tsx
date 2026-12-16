import { Button, Group, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useEffect, useState } from 'react';
import {
  type ManagedProduct,
  type ManagedScope,
  useUpdateManagedProductStockMutation,
} from '@/entities/managed-product';
import { getErrorMessage } from '@/shared/lib';

interface ProductStockEditorProps {
  scope: ManagedScope;
  product: ManagedProduct;
}

const MAX_STOCK = 1_000_000;

export function ProductStockEditor({ scope, product }: ProductStockEditorProps) {
  const [value, setValue] = useState(String(product.stock));
  const mutation = useUpdateManagedProductStockMutation(scope);

  useEffect(() => {
    setValue(String(product.stock));
  }, [product.stock]);

  const parsed = Number(value);
  const isValid = /^\d+$/.test(value) && parsed <= MAX_STOCK;
  const isDirty = isValid && parsed !== product.stock;

  const handleSave = () => {
    if (!isDirty || mutation.isPending) {
      return;
    }

    mutation.mutate(
      { id: product.id, stock: parsed },
      {
        onSuccess: (saved) => {
          setValue(String(saved.stock));
          const isHidden = saved.status === 'HIDDEN';

          notifications.show({
            color: isHidden ? 'yellow' : 'green',
            title: 'Остаток обновлён',
            message:
              isHidden && saved.stock === 0
                ? 'Остаток 0 шт. Товар скрыт из каталога.'
                : `Текущий остаток: ${saved.stock} шт.${
                    saved.status === 'ACTIVE' && product.status === 'HIDDEN'
                      ? ' Товар снова опубликован.'
                      : ''
                  }`,
          });
        },
        onError: (error) => {
          notifications.show({
            color: 'red',
            title: 'Не удалось изменить остаток',
            message: getErrorMessage(error, 'Попробуйте повторить позже'),
          });
        },
      }
    );
  };

  return (
    <Group gap="xs" align="flex-end" wrap="wrap">
      <TextInput
        label="Остаток на складе, шт."
        size="sm"
        inputMode="numeric"
        value={value}
        error={!isValid ? 'Введите целое число от 0 до 1 000 000' : undefined}
        w={190}
        onChange={(event) => setValue(event.currentTarget.value.replace(/\D/g, ''))}
      />
      <Button
        variant="default"
        size="sm"
        h={36}
        loading={mutation.isPending}
        disabled={!isDirty}
        onClick={handleSave}
      >
        Сохранить остаток
      </Button>
    </Group>
  );
}
