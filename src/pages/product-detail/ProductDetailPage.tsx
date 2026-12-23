import {
  ActionIcon,
  Anchor,
  Button,
  Divider,
  Group,
  Modal,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { type TouchEvent, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ProductMedia, useProductQuery } from '@/entities/product';
import { AddToCartButton } from '@/features/add-to-cart';
import { FavoriteButton } from '@/features/favorite-toggle';
import { ProductReviewsSection } from '@/features/product-reviews';
import { ReportButton } from '@/features/report-content';
import { Formatter, getErrorMessage } from '@/shared/lib';
import classes from './ProductDetailPage.module.css';

export function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: product, isLoading, isError, error, refetch, isFetching } = useProductQuery(id);
  const mediaList = useMemo(
    () => [...(product?.media ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [product?.media]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lightboxTouchStart = useRef<{ x: number; y: number } | null>(null);
  const safeActiveIndex = activeIndex < mediaList.length ? activeIndex : 0;
  const activeMedia = mediaList[safeActiveIndex];

  const showNextMedia = () => {
    if (mediaList.length > 1) {
      setActiveIndex((current) => (current + 1) % mediaList.length);
    }
  };

  const showPreviousMedia = () => {
    if (mediaList.length > 1) {
      setActiveIndex((current) => (current - 1 + mediaList.length) % mediaList.length);
    }
  };

  const handleLightboxTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) {
      lightboxTouchStart.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleLightboxTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = lightboxTouchStart.current;
    const touch = event.changedTouches[0];
    lightboxTouchStart.current = null;

    if (!start || !touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    // Горизонтальный свайп, а не вертикальный скролл/тап.
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      showNextMedia();
    } else {
      showPreviousMedia();
    }
  };

  const fromCatalog = Boolean((location.state as { fromCatalog?: boolean } | null)?.fromCatalog);

  const backLink = fromCatalog ? (
    <Anchor component="button" onClick={() => navigate(-1)} className={classes.backLink}>
      ← Каталог
    </Anchor>
  ) : (
    <Anchor component={Link} to="/catalog" className={classes.backLink}>
      ← Каталог
    </Anchor>
  );

  if (isLoading) {
    return (
      <Stack gap={20}>
        {backLink}
        <div className={classes.layout}>
          <Skeleton className={classes.imageSkeleton} radius="sm" />
          <Stack gap="sm">
            <Skeleton height={14} width={110} />
            <Skeleton height={30} width="75%" />
            <Skeleton height={26} width={170} />
            <Skeleton height={12} width={140} mt="sm" />
            <Skeleton height={72} mt="sm" />
          </Stack>
        </div>
      </Stack>
    );
  }

  if (isError || !product) {
    return (
      <Stack gap={20}>
        {backLink}
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(error, 'Не удалось загрузить товар')}
            </Text>
            <Group gap="sm">
              <Button
                variant="default"
                size="sm"
                h={44}
                onClick={() => void refetch()}
                loading={isFetching}
              >
                Повторить
              </Button>
              <Button component={Link} to="/catalog" size="sm" h={44} color="brandBlue">
                Вернуться в каталог
              </Button>
            </Group>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  const sellerName = product.companyName ?? 'Магазин';

  return (
    <Stack gap={20}>
      {backLink}

      <div className={classes.layout}>
        <div className={classes.gallery}>
          {activeMedia?.kind === 'VIDEO' ? (
            <div className={classes.image}>
              <ProductMedia
                item={activeMedia}
                variant="full"
                alt={product.title}
                className={classes.imageImg}
                fallbackClassName={classes.imageLabel}
                videoControls
              />
            </div>
          ) : (
            <button
              type="button"
              className={`${classes.image} ${classes.imageButton}`}
              onClick={() => setLightboxOpen(true)}
              disabled={!activeMedia}
              aria-label="Открыть медиа на весь экран"
            >
              <ProductMedia
                item={activeMedia}
                variant="full"
                alt={product.title}
                className={classes.imageImg}
                fallbackClassName={classes.imageLabel}
              />
            </button>
          )}

          {mediaList.length > 1 ? (
            <div className={classes.thumbs}>
              {mediaList.map((item, index) => (
                <button
                  key={item.mediaId}
                  type="button"
                  className={`${classes.thumb} ${index === safeActiveIndex ? classes.thumbActive : ''}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={
                    item.kind === 'VIDEO'
                      ? `Показать видео ${index + 1}`
                      : `Показать фото ${index + 1}`
                  }
                >
                  <ProductMedia
                    item={item}
                    variant="thumb"
                    alt=""
                    className={classes.thumbImg}
                    fallbackClassName={classes.thumbFallback}
                  />
                  {item.kind === 'VIDEO' ? (
                    <span className={classes.thumbVideoBadge} aria-hidden="true">
                      ▶
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <Text className={classes.category}>{product.categoryName}</Text>
          <Title order={1} className={classes.title}>
            {product.title}
          </Title>
          <Text className={classes.price}>{Formatter.price(product.price)}</Text>
          <Group gap={6} mt={6} align="center">
            {product.reviewsCount > 0 ? (
              <>
                <Text fz={14} fw={600}>
                  ★ {product.ratingAvg.toFixed(1)}
                </Text>
                <Text fz={13} c="dimmed">
                  · {Formatter.reviews(product.reviewsCount)}
                </Text>
              </>
            ) : (
              <Text fz={13} c="dimmed">
                Пока нет отзывов
              </Text>
            )}
          </Group>
          <Text className={`${classes.stock} ${product.stock <= 0 ? classes.stockEmpty : ''}`}>
            {product.stock > 0
              ? `В наличии: ${Formatter.number(product.stock)} шт.`
              : 'Нет в наличии'}
          </Text>

          <div className={classes.buyAction}>
            <Group gap="sm" wrap="nowrap" align="center">
              <div style={{ flex: 1, minWidth: 0 }}>
                <AddToCartButton product={product} fullWidth />
              </div>
              <FavoriteButton
                productId={product.id}
                initialFavorite={product.isFavorite}
                size={44}
              />
            </Group>
          </div>

          <Divider my="md" />

          <Text className={classes.metaLabel}>Продавец</Text>
          <Anchor
            component={Link}
            to={`/sellers/${product.sellerId}`}
            className={classes.sellerLink}
          >
            {sellerName}
          </Anchor>

          <Divider my="md" />

          <Text className={classes.metaLabel}>Описание</Text>
          <Text className={classes.description}>
            {product.description ?? 'Продавец не добавил описание.'}
          </Text>

          <Group mt="sm">
            <ReportButton entityType="PRODUCT" entityId={product.id} />
          </Group>
        </div>
      </div>

      <Divider my="md" />

      <ProductReviewsSection productId={product.id} />

      <Modal
        opened={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        fullScreen
        withCloseButton={false}
        padding={0}
        zIndex={1100}
        aria-label="Просмотр медиа"
        styles={{
          content: { background: '#000', overflow: 'hidden' },
          body: {
            height: '100dvh',
            padding: 0,
            background: '#000',
            overflow: 'hidden',
          },
        }}
      >
        <div
          className={classes.lightbox}
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
          onTouchCancel={() => {
            lightboxTouchStart.current = null;
          }}
        >
          <ActionIcon
            className={classes.lightboxClose}
            variant="filled"
            color="dark"
            size={44}
            aria-label="Закрыть просмотр"
            onClick={() => setLightboxOpen(false)}
          >
            ×
          </ActionIcon>

          {mediaList.length > 1 ? (
            <ActionIcon
              className={`${classes.lightboxNav} ${classes.lightboxPrev}`}
              variant="filled"
              color="dark"
              size={44}
              aria-label="Предыдущее медиа"
              onClick={showPreviousMedia}
            >
              ‹
            </ActionIcon>
          ) : null}

          <ProductMedia
            item={activeMedia}
            variant="full"
            alt={product.title}
            className={classes.lightboxImage}
            fallbackClassName={classes.lightboxFallback}
            videoControls
          />

          {mediaList.length > 1 ? (
            <ActionIcon
              className={`${classes.lightboxNav} ${classes.lightboxNext}`}
              variant="filled"
              color="dark"
              size={44}
              aria-label="Следующее медиа"
              onClick={showNextMedia}
            >
              ›
            </ActionIcon>
          ) : null}

          {mediaList.length > 1 ? (
            <Text className={classes.lightboxCounter}>
              {safeActiveIndex + 1} / {mediaList.length}
            </Text>
          ) : null}
        </div>
      </Modal>
    </Stack>
  );
}

export default ProductDetailPage;
