import type {
  MediaKind,
  MediaPurpose,
  MediaResponse,
  MediaVariants,
} from '@/shared/api/generated/media';

export type Media = MediaResponse;

export type UploadPurpose = MediaPurpose;

export interface UploadedMedia {
  mediaId: string;
  kind: MediaKind;
  contentType: string;
  publicUrl: string | null;
  posterUrl?: string | null;
  variants?: MediaVariants | null;
}

export interface UploadProgress {
  phase: 'upload' | 'processing';
  percent: number;
}
