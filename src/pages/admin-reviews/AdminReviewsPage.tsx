import {
  Button,
  Group,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductMedia, ProductMediaViewer } from '@/entities/product';
import { type AdminReviewFilters, type ReviewState, useAdminReviewsQuery } from '@/entities/review';
import { AdminReviewActions, ReviewStatusBadge } from '@/features/admin-review-moderation';
import { RatingStars } from '@/features/product-reviews';
import type { ProductMediaItem } from '@/shared/api/generated/catalog';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, MarkdownText, PageBackLink } from '@/shared/ui';
import classes from './AdminReviewsPage.module.css';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['review-skeleton-1', 'review-skeleton-2', 'review-skeleton-3'];

const STATUS_OPTIONS = [
  { value: '', label: 'Все статусы' },
  { value: 'VISIBLE', label: 'Опубликованные' },
  { value: 'HIDDEN', label: 'Скрытые' },
  { value: 'DELETED', label: 'Удалённые' },
];

export function AdminReviewsPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<ReviewState | ''>('');
  const [productId, setProductId] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [viewer, setViewer] = useState<{
    items: ProductMediaItem[];
    index: number;
  } | null>(null);
  const [debouncedProductId] = useDebouncedValue(productId, 400);
  const [debouncedAuthorId] = useDebouncedValue(authorId, 400);

  const params: AdminReviewFilters = {
    page,
    size: PAGE_SIZE,
    ...(status ? { status } : {}),
    ...(debouncedProductId.trim() ? { productId: debouncedProductId.trim() } : {}),
    ...(debouncedAuthorId.trim() ? { authorId: debouncedAuthorId.trim() } : {}),
  };
  const reviewsQuery = useAdminReviewsQuery(params);
  const reviews = reviewsQuery.data?.items ?? [];
  const isFiltered = Boolean(status || debouncedProductId.trim() || debouncedAuthorId.trim());

  const resetFilters = () => {
    setStatus('');
    setProductId('');
    setAuthorId('');
    setPage(0);
  };

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Отзывы
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Модерация отзывов покупателей: скрытие, восстановление и удаление.
        </Text>
      </div>

      <Paper p="md" radius="sm" withBorder>
        <Stack gap="sm">
          <div className={classes.filtersGrid}>
            <Select
              label="Статус"
              data={STATUS_OPTIONS}
              value={status}
              allowDeselect={false}
              onChange={(value) => {
                setStatus((value ?? '') as ReviewState | '');
                setPage(0);
              }}
            />
            <TextInput
              label="UUID товара"
              placeholder="00000000-0000-0000-0000-000000000000"
              value={productId}
              onChange={(event) => {
                setProductId(event.currentTarget.value);
                setPage(0);
              }}
            />
            <TextInput
              label="UUID автора"
              placeholder="00000000-0000-0000-0000-000000000000"
              value={authorId}
              onChange={(event) => {
                setAuthorId(event.currentTarget.value);
                setPage(0);
              }}
            />
          </div>
          {isFiltered ? (
            <Group justify="flex-end" gap={0}>
              <Button variant="subtle" color="gray" size="sm" h={44} onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            </Group>
          ) : null}
        </Stack>
      </Paper>

      {reviewsQuery.isLoading ? (
        <Stack gap="sm">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} height={140} radius="sm" />
          ))}
        </Stack>
      ) : reviewsQuery.isError ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(reviewsQuery.error, 'Не удалось загрузить отзывы')}
            </Text>
            <Button variant="default" h={44} onClick={() => void reviewsQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      ) : reviews.length === 0 ? (
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Text fz={14} c="dimmed">
            {isFiltered ? 'По выбранным фильтрам отзывов нет.' : 'Отзывов пока нет.'}
          </Text>
        </Paper>
      ) : (
        <>
          <Stack gap="sm">
            {reviews.map((review) => (
              <Paper key={review.id} p="md" radius="sm" withBorder>
                <Stack gap="sm">
                  <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
                    <div>
                      <Group gap="xs" align="center">
                        <Text fz={14} fw={600}>
                          {review.authorName ?? 'Покупатель'}
                        </Text>
                        <RatingStars value={review.rating} size={16} />
                        <ReviewStatusBadge status={review.status} />
                      </Group>
                      <Text fz={12} c="dimmed" mt={2}>
                        Автор: {review.authorId} · Товар:{' '}
                        <Link to={`/product/${review.productId}`}>
                          {review.productId.slice(0, 8)}…
                        </Link>{' '}
                        · {Formatter.dateTime(review.createdAt)}
                      </Text>
                    </div>
                    <AdminReviewActions review={review} />
                  </Group>

                  {review.bodyMarkdown ? (
                    <MarkdownText text={review.bodyMarkdown} />
                  ) : (
                    <Text fz={13} c="dimmed">
                      Без текста
                    </Text>
                  )}

                  {review.media.length > 0 ? (
                    <div className={classes.mediaGrid}>
                      {review.media.map((item, index) => (
                        <button
                          key={item.mediaId}
                          type="button"
                          className={classes.mediaItem}
                          aria-label={
                            item.kind === 'VIDEO'
                              ? `Открыть видео ${index + 1} на весь экран`
                              : `Открыть фото ${index + 1} на весь экран`
                          }
                          onClick={() => setViewer({ items: review.media, index })}
                        >
                          <ProductMedia
                            item={item}
                            variant="card"
                            alt="Вложение к отзыву"
                            videoControls={false}
                          />
                          {item.kind === 'VIDEO' ? (
                            <span className={classes.playBadge} aria-hidden="true">
                              ▶
                            </span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </Stack>
              </Paper>
            ))}
          </Stack>

          <ListPagination
            page={reviewsQuery.data?.page ?? page}
            size={reviewsQuery.data?.size ?? PAGE_SIZE}
            total={reviewsQuery.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <ProductMediaViewer
        opened={viewer !== null}
        items={viewer?.items ?? []}
        startIndex={viewer?.index ?? 0}
        onClose={() => setViewer(null)}
        title="Вложения к отзыву"
      />
    </Stack>
  );
}

export default AdminReviewsPage;
