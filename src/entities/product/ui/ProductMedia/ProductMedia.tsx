import { Skeleton } from '@mantine/core';
import { useMediaQuery } from '@/entities/media';
import type { ProductMediaItem } from '@/shared/api/generated/catalog';
import classes from './ProductMedia.module.css';

export type ProductMediaVariant = 'thumb' | 'card' | 'full';

interface ProductMediaProps {
  item?: ProductMediaItem | null;
  variant?: ProductMediaVariant;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  videoControls?: boolean;
}

function resolveUrl(item: ProductMediaItem, variant: ProductMediaVariant): string | null {
  const variants = item.variants;
  if (item.kind === 'VIDEO') {
    return variants?.original ?? variants?.full ?? variants?.card ?? null;
  }

  if (variant === 'thumb') {
    return variants?.thumb ?? variants?.card ?? variants?.full ?? variants?.original ?? null;
  }
  if (variant === 'full') {
    return variants?.full ?? variants?.card ?? variants?.original ?? null;
  }
  return variants?.card ?? variants?.thumb ?? variants?.full ?? variants?.original ?? null;
}

function resolveSrcSet(item: ProductMediaItem): string | undefined {
  if (item.kind !== 'IMAGE' || !item.variants) {
    return undefined;
  }

  const entries: string[] = [];
  if (item.variants.thumb) entries.push(`${item.variants.thumb} 320w`);
  if (item.variants.card) entries.push(`${item.variants.card} 720w`);
  if (item.variants.full) entries.push(`${item.variants.full} 1600w`);
  return entries.length > 0 ? entries.join(', ') : undefined;
}

export function ProductMedia({
  item,
  variant = 'card',
  alt,
  className,
  fallbackClassName,
  videoControls = false,
}: ProductMediaProps) {
  const declaredKind = item?.kind === 'VIDEO' || item?.kind === 'IMAGE' ? item.kind : null;
  const directUrl = item && declaredKind ? resolveUrl(item, variant) : null;
  const needsFallback = Boolean(item && (!directUrl || !declaredKind));
  const mediaQuery = useMediaQuery(item?.mediaId, needsFallback);

  if (!item) {
    return <span className={fallbackClassName ?? classes.fallback}>Без фото</span>;
  }

  if (needsFallback && mediaQuery.isLoading) {
    return <Skeleton className={className ?? classes.skeleton} radius={0} />;
  }

  const effectiveKind = declaredKind ?? mediaQuery.data?.kind ?? 'IMAGE';
  const url = directUrl ?? mediaQuery.data?.publicUrl ?? null;
  const poster =
    item.posterUrl ??
    item.variants?.poster ??
    mediaQuery.data?.posterUrl ??
    mediaQuery.data?.variants?.poster ??
    null;

  if (!url && !poster) {
    return (
      <span className={fallbackClassName ?? classes.fallback}>
        {effectiveKind === 'VIDEO' ? 'Видео недоступно' : 'Без фото'}
      </span>
    );
  }

  if (effectiveKind === 'VIDEO') {
    if (videoControls) {
      return (
        // biome-ignore lint/a11y/useMediaCaption: пользовательские видео товаров не имеют субтитров
        <video
          src={url ?? undefined}
          poster={poster ?? undefined}
          controls
          playsInline
          className={className ?? classes.video}
        />
      );
    }

    if (poster) {
      return <img src={poster} alt={alt} className={className ?? classes.image} loading="lazy" />;
    }

    return (
      <video
        src={url ?? undefined}
        poster={poster ?? undefined}
        muted
        playsInline
        preload="metadata"
        className={className ?? classes.video}
      />
    );
  }

  return (
    <img
      src={url ?? poster ?? undefined}
      srcSet={resolveSrcSet(item)}
      sizes={
        variant === 'full'
          ? '(max-width: 767px) 100vw, 50vw'
          : variant === 'thumb'
            ? '64px'
            : '(max-width: 767px) 50vw, 25vw'
      }
      alt={alt}
      className={className ?? classes.image}
      loading="lazy"
    />
  );
}
