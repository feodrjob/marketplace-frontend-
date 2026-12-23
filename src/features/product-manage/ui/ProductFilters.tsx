import { Button, Group, Paper, Select, SimpleGrid } from '@mantine/core';
import type { ManagedProductStatus, SellerSelectOption } from '@/entities/managed-product';
import type { CategoryGroup } from '@/entities/product';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Все статусы' },
  { value: 'ACTIVE', label: 'Активные' },
  { value: 'HIDDEN', label: 'Скрытые' },
  { value: 'ARCHIVED', label: 'Архив' },
];

interface ProductFiltersProps {
  status: ManagedProductStatus | 'ALL';
  categoryId: string;
  sellerId: string;
  categories: CategoryGroup[];
  sellers: SellerSelectOption[];
  showSeller: boolean;
  categoriesLoading?: boolean;
  sellersLoading?: boolean;
  onChange: (patch: {
    status?: ManagedProductStatus | 'ALL';
    categoryId?: string;
    sellerId?: string;
  }) => void;
  onReset: () => void;
}

export function ProductFilters({
  status,
  categoryId,
  sellerId,
  categories,
  sellers,
  showSeller,
  categoriesLoading = false,
  sellersLoading = false,
  onChange,
  onReset,
}: ProductFiltersProps) {
  const categoryOptions = [{ value: 'all', label: 'Все категории' }, ...categories];
  const sellerOptions = [{ value: 'all', label: 'Все продавцы' }, ...sellers];

  return (
    <Paper p="md" radius="sm" withBorder bg="var(--mantine-color-body)">
      <SimpleGrid cols={{ base: 1, sm: showSeller ? 3 : 2 }} spacing="md">
        <Select
          label="Статус"
          size="sm"
          allowDeselect={false}
          data={STATUS_OPTIONS}
          value={status}
          onChange={(value) =>
            onChange({ status: (value ?? 'ALL') as ManagedProductStatus | 'ALL' })
          }
        />

        <Select
          label="Категория"
          size="sm"
          searchable
          allowDeselect={false}
          disabled={categoriesLoading}
          placeholder={categoriesLoading ? 'Загрузка…' : undefined}
          nothingFoundMessage="Категории не найдены"
          data={categoryOptions}
          value={categoryId || 'all'}
          onChange={(value) => onChange({ categoryId: value === 'all' ? '' : (value ?? '') })}
        />

        {showSeller ? (
          <Select
            label="Продавец"
            size="sm"
            allowDeselect={false}
            disabled={sellersLoading}
            placeholder={sellersLoading ? 'Загрузка…' : undefined}
            data={sellerOptions}
            value={sellerId || 'all'}
            onChange={(value) => onChange({ sellerId: value === 'all' ? '' : (value ?? '') })}
          />
        ) : null}
      </SimpleGrid>

      <Group justify="flex-end" gap={0} mt={4}>
        <Button variant="subtle" color="gray" size="sm" h={44} onClick={onReset}>
          Сбросить фильтры
        </Button>
      </Group>
    </Paper>
  );
}
