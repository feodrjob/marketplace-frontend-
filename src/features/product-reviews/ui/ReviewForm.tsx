import { Alert, Button, Group, Stack, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { deleteMediaSilently } from '@/entities/media';
import { type Review, useCreateReviewMutation, useUpdateReviewMutation } from '@/entities/review';
import { getErrorMessage } from '@/shared/lib';
import type { ReviewMediaValue } from '../model/types';
import { RatingStars } from './RatingStars';
import { mediaItemToValue, ReviewMediaField } from './ReviewMediaField';

interface ReviewFormProps {
  productId: string;
  initialReview?: Review;
  onSuccess?: () => void;
  onCancel?: () => void;
}

function getReviewErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { reason?: unknown } | undefined;
    if (typeof data?.reason === 'string' && data.reason.trim()) {
      return data.reason;
    }
  }
  return getErrorMessage(error, fallback);
}

export function ReviewForm({ productId, initialReview, onSuccess, onCancel }: ReviewFormProps) {
  const createMutation = useCreateReviewMutation();
  const updateMutation = useUpdateReviewMutation();
  const [rating, setRating] = useState(initialReview?.rating ?? 5);
  const [body, setBody] = useState(initialReview?.bodyMarkdown ?? '');
  const [media, setMedia] = useState<ReviewMediaValue[]>(() =>
    (initialReview?.media ?? []).map(mediaItemToValue)
  );
  const [mediaBusy, setMediaBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedRef = useRef(false);
  const newMediaIdsRef = useRef<Set<string>>(new Set());

  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    return () => {
      if (savedRef.current) {
        return;
      }
      for (const mediaId of newMediaIdsRef.current) {
        void deleteMediaSilently(mediaId);
      }
    };
  }, []);

  const handleMediaChange = (next: ReviewMediaValue[]) => {
    setMedia(next);
    newMediaIdsRef.current = new Set(next.filter((item) => item.isNew).map((item) => item.mediaId));
  };

  const showSuccess = () => {
    savedRef.current = true;
    newMediaIdsRef.current.clear();
    notifications.show({
      color: 'green',
      title: initialReview ? 'Отзыв обновлён' : 'Отзыв опубликован',
      message: initialReview
        ? 'Изменения сохранены.'
        : 'Спасибо! Ваш отзыв появился на странице товара.',
    });
    onSuccess?.();
  };

  const handleSubmit = () => {
    if (isPending || mediaBusy) {
      return;
    }
    if (rating < 1 || rating > 5) {
      setError('Поставьте оценку от 1 до 5');
      return;
    }

    setError(null);
    const data = {
      rating,
      bodyMarkdown: body.trim() ? body.trim() : null,
      mediaIds: media.length > 0 ? media.map((item) => item.mediaId) : undefined,
    };

    const options = {
      onSuccess: showSuccess,
      onError: (mutationError: unknown) => {
        const message = getReviewErrorMessage(
          mutationError,
          'Не удалось сохранить отзыв. Попробуйте повторить позже.'
        );
        setError(message);
        notifications.show({
          color: 'red',
          title: initialReview ? 'Не удалось обновить отзыв' : 'Не удалось опубликовать отзыв',
          message,
        });
      },
    };

    if (initialReview) {
      updateMutation.mutate({ reviewId: initialReview.id, data }, options);
    } else {
      createMutation.mutate({ productId, data }, options);
    }
  };

  return (
    <Stack gap="md">
      <div>
        <RatingStars value={rating} onChange={setRating} size={24} />
      </div>

      <Textarea
        label="Текст отзыва"
        placeholder="Расскажите о товаре: что понравилось, что стоит улучшить"
        minRows={4}
        autosize
        maxLength={4000}
        value={body}
        onChange={(event) => setBody(event.currentTarget.value)}
        description="Поддерживается ограниченная markdown-разметка: **жирный**, *курсив*, `код`."
      />

      <ReviewMediaField
        value={media}
        onChange={handleMediaChange}
        onBusyChange={setMediaBusy}
        disabled={isPending}
      />

      {error ? (
        <Alert color="red" radius="sm">
          {error}
        </Alert>
      ) : null}

      <Group justify="flex-end" gap="sm">
        {onCancel ? (
          <Button variant="default" h={44} onClick={onCancel} disabled={isPending}>
            Отмена
          </Button>
        ) : null}
        <Button
          color="brandBlue"
          h={44}
          loading={isPending}
          disabled={mediaBusy}
          onClick={handleSubmit}
        >
          {initialReview ? 'Сохранить отзыв' : 'Оставить отзыв'}
        </Button>
      </Group>
    </Stack>
  );
}
