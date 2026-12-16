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
import { ProductImage, useProductQuery } from '@/entities/product';
import { AddToCartButton } from '@/features/add-to-cart';
import { Formatter, getErrorMessage } from '@/shared/lib';
import classes from './ProductDetailPage.module.css';

export function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: product, isLoading, isError, error, refetch, isFetching } = useProductQuery(id);
  const images = useMemo(
    () => [...(product?.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [product?.images]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lightboxTouchStart = useRef<{ x: number; y: number } | null>(null);
  const activeImageId = images[activeIndex]?.mediaId ?? images[0]?.mediaId;

  const showNextImage = () => {
    if (images.length > 1) {
      setActiveIndex((current) => (current + 1) % images.length);
    }
  };

  const showPreviousImage = () => {
    if (images.length > 1) {
      setActiveIndex((current) => (current - 1 + images.length) % images.length);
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
      showNextImage();
    } else {
      showPreviousImage();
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
          <button
            type="button"
            className={`${classes.image} ${classes.imageButton}`}
            onClick={() => setLightboxOpen(true)}
            disabled={!activeImageId}
            aria-label="Открыть фото на весь экран"
          >
            <ProductImage
              mediaId={activeImageId}
              alt={product.title}
              className={classes.imageImg}
              fallbackClassName={classes.imageLabel}
            />
          </button>

          {images.length > 1 ? (
            <div className={classes.thumbs}>
              {images.map((image, index) => (
                <button
                  key={image.mediaId}
                  type="button"
                  className={`${classes.thumb} ${index === activeIndex ? classes.thumbActive : ''}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Показать фото ${index + 1}`}
                >
                  <ProductImage
                    mediaId={image.mediaId}
                    alt=""
                    className={classes.thumbImg}
                    fallbackClassName={classes.thumbFallback}
                  />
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
          <Text className={`${classes.stock} ${product.stock <= 0 ? classes.stockEmpty : ''}`}>
            {product.stock > 0
              ? `В наличии: ${Formatter.number(product.stock)} шт.`
              : 'Нет в наличии'}
          </Text>

          <div className={classes.buyAction}>
            <AddToCartButton product={product} fullWidth />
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
        </div>
      </div>

      <Modal
        opened={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        fullScreen
        withCloseButton={false}
        padding={0}
        zIndex={1100}
        aria-label="Просмотр фото"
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

          {images.length > 1 ? (
            <ActionIcon
              className={`${classes.lightboxNav} ${classes.lightboxPrev}`}
              variant="filled"
              color="dark"
              size={44}
              aria-label="Предыдущее фото"
              onClick={showPreviousImage}
            >
              ‹
            </ActionIcon>
          ) : null}

          <ProductImage
            mediaId={activeImageId}
            alt={product.title}
            className={classes.lightboxImage}
            fallbackClassName={classes.lightboxFallback}
          />

          {images.length > 1 ? (
            <ActionIcon
              className={`${classes.lightboxNav} ${classes.lightboxNext}`}
              variant="filled"
              color="dark"
              size={44}
              aria-label="Следующее фото"
              onClick={showNextImage}
            >
              ›
            </ActionIcon>
          ) : null}

          {images.length > 1 ? (
            <Text className={classes.lightboxCounter}>
              {activeIndex + 1} / {images.length}
            </Text>
          ) : null}
        </div>
      </Modal>
    </Stack>
  );
}

export default ProductDetailPage;
