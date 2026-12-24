import { Badge, Group, Paper, Stack, Text } from '@mantine/core';
import { ProductMedia } from '@/entities/product';
import type { ProductMediaItem } from '@/shared/api/generated/catalog';
import classes from './ModerationThread.module.css';

const FIELD_LABELS: Record<string, string> = {
  title: 'Название',
  description: 'Описание',
  price: 'Цена',
  stock: 'Остаток',
  categoryName: 'Категория',
  categoryId: 'ID категории',
  status: 'Статус',
  bodyMarkdown: 'Текст отзыва',
  rating: 'Оценка',
  authorName: 'Автор',
  authorId: 'ID автора',
  sellerId: 'ID продавца',
  productId: 'ID товара',
  companyName: 'Магазин',
  media: 'Медиа',
  images: 'Изображения',
  id: 'ID',
  createdAt: 'Создано',
  updatedAt: 'Обновлено',
};

const PREFERRED_ORDER = [
  'title',
  'bodyMarkdown',
  'rating',
  'price',
  'stock',
  'categoryName',
  'categoryId',
  'status',
  'description',
  'media',
  'images',
  'authorName',
  'companyName',
  'authorId',
  'sellerId',
  'productId',
  'id',
  'createdAt',
  'updatedAt',
];

function isMediaItem(value: unknown): value is ProductMediaItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as { mediaId?: unknown; kind?: unknown };
  return typeof item.mediaId === 'string' && (item.kind === 'IMAGE' || item.kind === 'VIDEO');
}

function formatPlainValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '—';
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function SnapshotValue({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === '') {
    return <span>—</span>;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span>—</span>;
    }
    if (value.every(isMediaItem)) {
      return (
        <div className={classes.mediaGrid}>
          {value.map((item) => (
            <div key={item.mediaId} className={classes.mediaItem}>
              <ProductMedia
                item={item}
                variant="card"
                alt="Медиа из заявки"
                videoControls={item.kind === 'VIDEO'}
              />
            </div>
          ))}
        </div>
      );
    }
    return <span>{formatPlainValue(value)}</span>;
  }

  if (typeof value === 'object') {
    return <span>{formatPlainValue(value)}</span>;
  }

  return <span>{String(value)}</span>;
}

function orderedKeys(snapshot: Record<string, unknown>): string[] {
  const keys = Object.keys(snapshot).filter((key) => snapshot[key] !== undefined);
  const preferred = PREFERRED_ORDER.filter((key) => keys.includes(key));
  const rest = keys.filter((key) => !PREFERRED_ORDER.includes(key));
  return [...preferred, ...rest];
}

interface ModerationSnapshotProps {
  snapshot: Record<string, unknown> | null | undefined;
  previousSnapshot?: Record<string, unknown> | null;
  changedFields?: string[];
}

export function ModerationSnapshot({
  snapshot,
  previousSnapshot,
  changedFields = [],
}: ModerationSnapshotProps) {
  if (!snapshot) {
    return null;
  }

  const changed = new Set(changedFields);
  const keys = orderedKeys(snapshot);

  return (
    <Stack gap="xs">
      {changedFields.length > 0 ? (
        <Group gap="xs">
          <Text fz={12} c="dimmed">
            Изменено после замечания:
          </Text>
          {changedFields.map((field) => (
            <Badge key={field} color="yellow" variant="light" size="xs">
              {FIELD_LABELS[field] ?? field}
            </Badge>
          ))}
        </Group>
      ) : null}

      <Paper p="sm" radius="sm" withBorder className={classes.snapshot}>
        {keys.map((key) => {
          const value = snapshot[key];
          const previousValue = previousSnapshot?.[key];
          const isChanged = changed.has(key);
          const hasPrevious =
            isChanged &&
            previousSnapshot !== null &&
            previousSnapshot !== undefined &&
            JSON.stringify(previousValue) !== JSON.stringify(value);
          const canShowValue = typeof value === 'string' || typeof value === 'number';

          return (
            <div key={key} className={`${classes.field} ${isChanged ? classes.changed : ''}`}>
              <div className={classes.fieldLabel}>{FIELD_LABELS[key] ?? key}</div>
              <div className={classes.fieldValue}>
                <SnapshotValue value={value} />
                {hasPrevious ? (
                  <div className={classes.previousValue}>
                    Было:{' '}
                    {canShowValue ? String(previousValue || '—') : formatPlainValue(previousValue)}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </Paper>
    </Stack>
  );
}
