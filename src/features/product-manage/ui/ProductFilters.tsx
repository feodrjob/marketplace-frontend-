import { Button, Group, Paper, Select, SimpleGrid } from '@mantine/core';
import type {
  ManagedProductSort,
  ManagedProductStatus,
  SellerSelectOption,
} from '@/entities/managed-product';
import type { CategoryGroup } from '@/entities/product';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Все статусы' },
  { value: 'PENDING_MODERATION', label: 'На модерации' },
  { value: 'ACTIVE', label: 'Активные' },
  { value: 'HIDDEN', label: 'Скрытые' },
  { value: 'REJECTED', label: 'Отклонённые' },
  { value: 'BLOCKED', label: 'Заблокированные' },
  { value: 'ARCHIVED', label: 'Архив' },
];

const SORT_OPTIONS: Array<{ value: ManagedProductSort | ''; label: string }> = [
  { value: '', label: 'Сначала новые' },
  { value: 'createdAt,asc', label: 'Сначала старые' },
  { value: 'rating,desc', label: 'С высоким рейтингом' },
  { value: 'rating,asc', label: 'С низким рейтингом' },
  { value: 'favoritesCount,desc', label: 'Больше в избранном' },
];

interface ProductFiltersProps {
  status: ManagedProductStatus | 'ALL';
  categoryId: string;
  sellerId: string;
  sort: ManagedProductSort | '';
  categories: CategoryGroup[];
  sellers: SellerSelectOption[];
  showSeller: boolean;
  categoriesLoading?: boolean;
  sellersLoading?: boolean;
  onChange: (patch: {
    status?: ManagedProductStatus | 'ALL';
    categoryId?: string;
    sellerId?: string;
    sort?: ManagedProductSort | '';
  }) => void;
  onReset: () => void;
}

export function ProductFilters({
  status,
  categoryId,
  sellerId,
  sort,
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
      <SimpleGrid cols={{ base: 1, sm: 2, lg: showSeller ? 4 : 3 }} spacing="md">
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

        <Select
          label="Сортировка"
          size="sm"
          allowDeselect={false}
          data={SORT_OPTIONS}
          value={sort}
          onChange={(value) => onChange({ sort: (value ?? '') as ManagedProductSort | '' })}
        />
      </SimpleGrid>

      <Group justify="flex-end" gap={0} mt={4}>
        <Button variant="subtle" color="gray" size="sm" h={44} onClick={onReset}>
          Сбросить фильтры
        </Button>
      </Group>
    </Paper>
  );
}
