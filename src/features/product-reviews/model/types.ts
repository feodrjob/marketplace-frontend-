import type { MediaKind } from '@/shared/api/generated/media';

export interface ReviewMediaValue {
  mediaId: string;
  kind: MediaKind;
  previewUrl: string | null;
  posterUrl?: string | null;
  isNew: boolean;
}

export const MAX_REVIEW_IMAGES = 2;
export const MAX_REVIEW_VIDEOS = 1;
