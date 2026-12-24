import { ActionIcon, Group } from '@mantine/core';

const STARS = [1, 2, 3, 4, 5] as const;

interface RatingStarsProps {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}

export function RatingStars({ value, onChange, size = 20 }: RatingStarsProps) {
  if (!onChange) {
    return (
      <span
        role="img"
        aria-label={`Оценка ${value} из 5`}
        style={{
          color: 'var(--mantine-color-yellow-6)',
          fontSize: size,
          letterSpacing: 1,
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        {STARS.map((star) => (
          <span key={star} aria-hidden="true">
            {star <= Math.round(value) ? '★' : '☆'}
          </span>
        ))}
      </span>
    );
  }

  return (
    <Group gap={2} role="group" aria-label="Оценка товара">
      {STARS.map((star) => (
        <ActionIcon
          key={star}
          type="button"
          variant="subtle"
          color={star <= value ? 'yellow' : 'gray'}
          size={36}
          radius="sm"
          aria-label={`Поставить оценку ${star}`}
          aria-pressed={star <= value}
          onClick={() => onChange(star)}
        >
          <span aria-hidden="true" style={{ fontSize: size }}>
            {star <= value ? '★' : '☆'}
          </span>
        </ActionIcon>
      ))}
    </Group>
  );
}
