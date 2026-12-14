import type { MediaResponse } from '@/shared/api/generated/media';

export type Media = MediaResponse;

export interface UploadedImage {
  mediaId: string;
  publicUrl: string;
}
