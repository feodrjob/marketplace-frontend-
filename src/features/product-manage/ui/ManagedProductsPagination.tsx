import { Button, Group, Text } from '@mantine/core';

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

  const totalPages = Math.max(1, Math.ceil(total / size));
  const shown = Math.min((page + 1) * size, total);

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
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Назад
        </Button>
        <Text fz={13} style={{ whiteSpace: 'nowrap' }}>
          Страница {page + 1} из {totalPages}
        </Text>
        <Button
          variant="default"
          h={44}
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Вперёд
        </Button>
      </Group>
    </Group>
  );
}
