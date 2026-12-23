import { Badge } from '@mantine/core';
import type { ManagedProductStatus } from '@/entities/managed-product';

const STATUS_META: Record<ManagedProductStatus, { label: string; color: string }> = {
  PENDING_MODERATION: { label: 'На модерации', color: 'blue' },
  ACTIVE: { label: 'Активен', color: 'green' },
  HIDDEN: { label: 'Скрыт', color: 'yellow' },
  REJECTED: { label: 'Отклонён', color: 'red' },
  BLOCKED: { label: 'Заблокирован', color: 'red' },
  ARCHIVED: { label: 'Архив', color: 'gray' },
};

export function ProductStatusBadge({ status }: { status: ManagedProductStatus }) {
  const meta = STATUS_META[status];

  return (
    <Badge
      color={meta.color}
      variant="light"
      size="sm"
      styles={{ label: { overflow: 'visible', textOverflow: 'clip', whiteSpace: 'nowrap' } }}
      style={{ flexShrink: 0 }}
    >
      {meta.label}
    </Badge>
  );
}
