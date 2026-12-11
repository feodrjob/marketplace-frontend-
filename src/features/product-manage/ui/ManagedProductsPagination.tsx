import { Button, Group, Text } from '@mantine/core';
import { getPaginationMeta } from '@/shared/lib';

interface ManagedProductsPaginationProps {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function ManagedProductsPagination({
  page,
  size,
  total,
  onPageChange,
}: ManagedProductsPaginationProps) {
  if (total === 0) {
    return null;
  }

  const { totalPages, shown, hasPrevious, hasNext } = getPaginationMeta(page, size, total);

  if (totalPages <= 1) {
    return (
      <Text fz={13} c="dimmed">
        Показано {shown} из {total}
      </Text>
    );
  }

  return (
    <Group justify="space-between" gap="sm" wrap="wrap">
      <Text fz={13} c="dimmed">
        Показано {shown} из {total}
      </Text>

      <Group gap="xs" wrap="nowrap">
        <Button
          variant="default"
          h={44}
          disabled={!hasPrevious}
          onClick={() => onPageChange(page - 1)}
        >
          Назад
        </Button>
        <Text fz={13} style={{ whiteSpace: 'nowrap' }}>
          Страница {page + 1} из {totalPages}
        </Text>
        <Button variant="default" h={44} disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          Вперёд
        </Button>
      </Group>
    </Group>
  );
}
