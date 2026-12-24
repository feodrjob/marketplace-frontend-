import {
  ActionIcon,
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Modal,
  Paper,
  Progress,
  Select,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ProductMedia, ProductMediaViewer } from '@/entities/product';
import {
  type ProductReviewSort,
  type Review,
  useDeleteReviewMutation,
  useProductReviewsQuery,
} from '@/entities/review';
import { useAuth } from '@/entities/user';
import { ReportButton } from '@/features/report-content';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, MarkdownText } from '@/shared/ui';
import classes from './ProductReviewsSection.module.css';
import { RatingStars } from './RatingStars';
import { ReviewForm } from './ReviewForm';

const PAGE_SIZE = 5;
const SORT_OPTIONS: Array<{ value: ProductReviewSort; label: string }> = [
  { value: 'createdAt,desc', label: 'Сначала новые' },
  { value: 'createdAt,asc', label: 'Сначала старые' },
  { value: 'rating,desc', label: 'Сначала с высокой оценкой' },
  { value: 'rating,asc', label: 'Сначала с низкой оценкой' },
];
const STARS = [5, 4, 3, 2, 1];

const STATUS_LABELS: Record<Review['status'], { label: string; color: string }> = {
  VISIBLE: { label: 'Опубликован', color: 'green' },
  HIDDEN: { label: 'Скрыт модератором', color: 'yellow' },
  DELETED: { label: 'Удалён', color: 'red' },
};

function ReviewCard({ review, actions }: { review: Review; actions?: ReactNode }) {
  const status = STATUS_LABELS[review.status];
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  return (
    <>
      <Paper p="md" radius="sm" withBorder>
        <Stack gap="xs">
          <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
            <div>
              <Text fz={14} fw={600}>
                {review.authorName ?? 'Покупатель'}
              </Text>
              <Text fz={12} c="dimmed">
                {Formatter.dateTime(review.createdAt)}
              </Text>
            </div>
            <Group gap="xs" align="center">
              {actions}
              {review.status !== 'VISIBLE' ? (
                <Badge color={status.color} variant="light" size="sm">
                  {status.label}
                </Badge>
              ) : null}
              <RatingStars value={review.rating} size={18} />
            </Group>
          </Group>

          {review.bodyMarkdown ? <MarkdownText text={review.bodyMarkdown} /> : null}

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
                  onClick={() => setViewerIndex(index)}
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

      <ProductMediaViewer
        opened={viewerIndex !== null}
        items={review.media}
        startIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
        title="Вложения к отзыву"
      />
    </>
  );
}

interface ProductReviewsSectionProps {
  productId: string;
}

export function ProductReviewsSection({ productId }: ProductReviewsSectionProps) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<ProductReviewSort>('createdAt,desc');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<Review | null>(null);

  const reviewsQuery = useProductReviewsQuery(productId, { page, size: PAGE_SIZE, sort });
  const deleteMutation = useDeleteReviewMutation();

  const data = reviewsQuery.data;
  const items = data?.items ?? [];
  const myReview = data?.myReview ?? null;
  const canReview = data?.canReview ?? false;
  const restrictionReason = data?.reviewRestrictionReason ?? null;
  const total = data?.total ?? 0;
  const average = data?.ratingAvg ?? 0;
  const distribution = data?.ratingDistribution ?? {};
  const distributionTotal = STARS.reduce((sum, star) => sum + (distribution[String(star)] ?? 0), 0);
  const otherReviews = items.filter((review) => review.id !== myReview?.id);

  const handleDelete = () => {
    if (!reviewToDelete) {
      return;
    }
    deleteMutation.mutate(reviewToDelete.id, {
      onSuccess: () => {
        setReviewToDelete(null);
        notifications.show({
          color: 'green',
          title: 'Отзыв удалён',
          message: 'Ваш отзыв больше не отображается на странице товара.',
        });
      },
      onError: (error) => {
        notifications.show({
          color: 'red',
          title: 'Не удалось удалить отзыв',
          message: getErrorMessage(error, 'Попробуйте повторить позже'),
        });
      },
    });
  };

  return (
    <Stack gap={20} component="section" aria-label="Отзывы о товаре">
      <Group justify="space-between" align="flex-end" gap="sm" wrap="wrap">
        <div>
          <Title order={2} fz={18} fw={600}>
            Отзывы
          </Title>
          <Text fz={13} c="dimmed" mt={2}>
            {total > 0
              ? `★ ${average.toFixed(1)} · ${Formatter.reviews(total)}`
              : 'Отзывов пока нет'}
          </Text>
        </div>

        {isAuthenticated && canReview && !myReview && !showCreateForm ? (
          <Button color="brandBlue" h={44} onClick={() => setShowCreateForm(true)}>
            Оставить отзыв
          </Button>
        ) : null}
      </Group>

      {showCreateForm && !myReview ? (
        <Paper p="md" radius="sm" withBorder>
          <Stack gap="sm">
            <Text fz={15} fw={600}>
              Ваш отзыв
            </Text>
            <ReviewForm
              productId={productId}
              onSuccess={() => {
                setShowCreateForm(false);
                setPage(0);
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </Stack>
        </Paper>
      ) : null}

      {!isAuthenticated ? (
        <Text fz={13} c="dimmed">
          <Anchor
            component={Link}
            to="/login"
            state={{ from: { pathname: location.pathname } }}
            size="sm"
          >
            Войдите
          </Anchor>{' '}
          или зарегистрируйтесь, чтобы оставить отзыв.
        </Text>
      ) : null}

      {isAuthenticated && !canReview && !myReview && restrictionReason ? (
        <Alert color="red" radius="sm" title="Отзывы недоступны">
          {restrictionReason}
        </Alert>
      ) : null}

      {reviewsQuery.isLoading ? (
        <Stack gap="sm">
          <Skeleton height={120} radius="sm" />
          <Skeleton height={120} radius="sm" />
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
      ) : (
        <>
          {total > 0 ? (
            <Paper p="md" radius="sm" withBorder>
              <div className={classes.summary}>
                <div className={classes.average}>
                  <Text className={classes.averageValue}>{average.toFixed(1)}</Text>
                  <RatingStars value={average} size={20} />
                  <Text fz={12} c="dimmed">
                    {Formatter.reviews(total)}
                  </Text>
                </div>
                <div className={classes.distribution}>
                  {STARS.map((star) => {
                    const count = distribution[String(star)] ?? 0;
                    const percent =
                      distributionTotal > 0 ? Math.round((count / distributionTotal) * 100) : 0;
                    return (
                      <div key={star} className={classes.distributionRow}>
                        <Text fz={12} c="dimmed">
                          {star}
                        </Text>
                        <Progress
                          value={percent}
                          color="yellow"
                          size="sm"
                          aria-label={`Оценка ${star}`}
                        />
                        <Text fz={12} c="dimmed" ta="right">
                          {count}
                        </Text>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Paper>
          ) : null}

          <Group justify="space-between" align="center" gap="sm" wrap="wrap">
            <Text fz={14} fw={600}>
              {myReview ? 'Ваш отзыв' : 'Отзывы покупателей'}
            </Text>
            {total > 0 ? (
              <Select
                aria-label="Сортировка отзывов"
                size="sm"
                w={250}
                allowDeselect={false}
                data={SORT_OPTIONS}
                value={sort}
                onChange={(value) => {
                  setSort((value ?? 'createdAt,desc') as ProductReviewSort);
                  setPage(0);
                }}
              />
            ) : null}
          </Group>

          {myReview ? (
            editing ? (
              <Paper p="md" radius="sm" withBorder>
                <ReviewForm
                  productId={productId}
                  initialReview={myReview}
                  onSuccess={() => setEditing(false)}
                  onCancel={() => setEditing(false)}
                />
              </Paper>
            ) : (
              <ReviewCard
                review={myReview}
                actions={
                  <>
                    <ActionIcon
                      type="button"
                      variant="subtle"
                      color="gray"
                      size={36}
                      aria-label="Редактировать отзыв"
                      onClick={() => setEditing(true)}
                    >
                      ✎
                    </ActionIcon>
                    <ActionIcon
                      type="button"
                      variant="subtle"
                      color="red"
                      size={36}
                      aria-label="Удалить отзыв"
                      onClick={() => setReviewToDelete(myReview)}
                    >
                      ×
                    </ActionIcon>
                  </>
                }
              />
            )
          ) : null}

          {otherReviews.length > 0 ? (
            <Stack gap="sm">
              {otherReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  actions={<ReportButton entityType="REVIEW" entityId={review.id} />}
                />
              ))}
            </Stack>
          ) : !myReview ? (
            <Paper p="lg" radius="sm" withBorder ta="center">
              <Text fz={14} c="dimmed">
                Пока никто не оставил отзыв. Будьте первым!
              </Text>
            </Paper>
          ) : null}

          <ListPagination
            page={data?.page ?? page}
            size={data?.size ?? PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        opened={Boolean(reviewToDelete)}
        onClose={() => setReviewToDelete(null)}
        title="Удалить отзыв?"
        centered
      >
        <Stack gap="md">
          <Text fz={14}>Отзыв будет удалён без возможности восстановления.</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="default" h={44} onClick={() => setReviewToDelete(null)}>
              Отмена
            </Button>
            <Button color="red" h={44} loading={deleteMutation.isPending} onClick={handleDelete}>
              Удалить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
