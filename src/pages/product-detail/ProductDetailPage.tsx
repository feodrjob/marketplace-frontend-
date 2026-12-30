import { Anchor, Button, Divider, Group, Paper, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { ManagedScope } from '@/entities/managed-product';
import { ProductMedia, ProductMediaViewer, useProductQuery } from '@/entities/product';
import { useAuth } from '@/entities/user';
import { AddToCartButton } from '@/features/add-to-cart';
import { FavoriteButton } from '@/features/favorite-toggle';
import { ProductManagementPanel } from '@/features/product-manage';
import { ProductReviewsSection } from '@/features/product-reviews';
import { ReportButton } from '@/features/report-content';
import { Formatter, getErrorMessage, trackEvent } from '@/shared/lib';
import classes from './ProductDetailPage.module.css';

export function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, isSeller } = useAuth();
  const { data: product, isLoading, isError, error, refetch, isFetching } = useProductQuery(id);
  const mediaList = useMemo(
    () => [...(product?.media ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [product?.media]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewerOpened, setViewerOpened] = useState(false);
  const safeActiveIndex = activeIndex < mediaList.length ? activeIndex : 0;
  const activeMedia = mediaList[safeActiveIndex];

  useEffect(() => {
    if (!product?.id) {
      return;
    }
    trackEvent('product_viewed', {
      product_id: product.id,
      category_id: product.categoryId,
      seller_id: product.sellerId,
      price: product.price,
    });
  }, [product?.id, product?.categoryId, product?.sellerId, product?.price]);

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
  const isOwnProduct = user?.id === product.sellerId;
  const managementScope: ManagedScope | null = isAdmin
    ? 'admin'
    : isSeller && isOwnProduct
      ? 'seller'
      : null;
  const canReportProduct = !isAdmin && !isOwnProduct;

  return (
    <Stack gap={20}>
      {backLink}

      <div className={classes.layout}>
        <div className={classes.gallery}>
          <button
            type="button"
            className={`${classes.image} ${classes.imageButton}`}
            onClick={() => setViewerOpened(true)}
            disabled={!activeMedia}
            aria-label={
              activeMedia?.kind === 'VIDEO'
                ? 'Открыть видео на весь экран'
                : 'Открыть фото на весь экран'
            }
          >
            <ProductMedia
              item={activeMedia}
              variant="full"
              alt={product.title}
              className={classes.imageImg}
              fallbackClassName={classes.imageLabel}
              videoControls={false}
            />
            {activeMedia?.kind === 'VIDEO' ? (
              <span className={classes.playBadge} aria-hidden="true">
                ▶
              </span>
            ) : null}
          </button>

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
                    videoControls={false}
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

          {canReportProduct ? (
            <Group mt="sm">
              <ReportButton entityType="PRODUCT" entityId={product.id} />
            </Group>
          ) : null}
        </div>
      </div>

      {managementScope ? (
        <ProductManagementPanel
          scope={managementScope}
          productId={product.id}
          title="Управление карточкой товара"
          editReturnTo={`/product/${product.id}`}
          showOpenCard={false}
          redirectOnHide
        />
      ) : null}

      <Divider my="md" />

      <ProductReviewsSection productId={product.id} />

      <ProductMediaViewer
        opened={viewerOpened}
        items={mediaList}
        startIndex={safeActiveIndex}
        onClose={() => setViewerOpened(false)}
        title={product.title}
      />
    </Stack>
  );
}

export default ProductDetailPage;
