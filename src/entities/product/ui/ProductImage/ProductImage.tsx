import { Skeleton } from '@mantine/core';
import { useMediaQuery } from '@/entities/media';
import classes from './ProductImage.module.css';

interface ProductImageProps {
  mediaId?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

export function ProductImage({ mediaId, alt, className, fallbackClassName }: ProductImageProps) {
  const query = useMediaQuery(mediaId);

  if (query.isLoading) {
    return <Skeleton className={className ?? classes.skeleton} radius={0} />;
  }

  if (!query.data?.publicUrl) {
    return <span className={fallbackClassName ?? classes.fallback}>Без фото</span>;
  }

  return (
    <img
      src={query.data.publicUrl}
      alt={alt}
      className={className ?? classes.image}
      loading="lazy"
    />
  );
}
