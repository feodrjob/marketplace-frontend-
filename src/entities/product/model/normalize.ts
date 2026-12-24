import type {
  ProductMediaItem,
  ProductPageResponse,
  ProductResponse,
} from '@/shared/api/generated/catalog';

interface LegacyImage {
  mediaId: string;
  sortOrder: number;
}

interface ProductFallbackFields {
  media?: ProductMediaItem[] | null;
  images?: LegacyImage[] | null;
  ratingAvg?: number;
  reviewsCount?: number;
  isFavorite?: boolean;
}

/**
 * Совместимость с backend-веткой, которая ещё отдаёт legacy-поле `images`
 * и не заполняет рейтинг/признак избранного. Контрактные поля всегда в приоритете.
 */
export function normalizeProduct<T extends object>(
  product: T
): T & Pick<ProductResponse, 'media' | 'ratingAvg' | 'reviewsCount' | 'isFavorite'> {
  const raw = product as T & ProductFallbackFields;
  const media =
    Array.isArray(raw.media) && raw.media.length > 0
      ? raw.media
      : (raw.images ?? []).map<ProductMediaItem>((image) => ({
          mediaId: image.mediaId,
          sortOrder: image.sortOrder,
          kind: 'IMAGE',
          contentType: 'image/*',
          posterUrl: null,
          variants: null,
        }));

  return {
    ...raw,
    media,
    ratingAvg: raw.ratingAvg ?? 0,
    reviewsCount: raw.reviewsCount ?? 0,
    isFavorite: raw.isFavorite ?? false,
  };
}

export function normalizeProductPage(page: ProductPageResponse): ProductPageResponse {
  return {
    ...page,
    items: page.items.map((product) => normalizeProduct(product)),
  };
}
