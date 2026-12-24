import axios from 'axios';
import {
  confirmMediaUpload,
  deleteMedia,
  getMedia,
  initiateMediaUpload,
  type UploadRequestContentType,
} from '@/shared/api/generated/media';
import {
  compressImageToWebp,
  IMAGE_ACCEPTED_TYPES,
  IMAGE_MAX_SIZE_BYTES,
  isAcceptedVideoFile,
  readVideoDuration,
  VIDEO_ACCEPTED_TYPES,
  VIDEO_MAX_DURATION_SECONDS,
  VIDEO_MAX_SIZE_BYTES,
} from '@/shared/lib';
import type { UploadedMedia, UploadProgress, UploadPurpose } from '../model/types';

const VIDEO_POLL_INTERVAL_MS = 1500;
const VIDEO_POLL_MAX_ATTEMPTS = 80;

export type MediaUploadProgressHandler = (progress: UploadProgress) => void;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function cleanupPending(mediaId: string): Promise<void> {
  try {
    await deleteMedia(mediaId);
  } catch {
    // PENDING-файл мог не создаться или уже удалён — не мешаем основной ошибке.
  }
}

/** Удаляет медиа без пользовательской ошибки: для уборки при уходе из формы. */
export async function deleteMediaSilently(mediaId: string): Promise<void> {
  try {
    await deleteMedia(mediaId);
  } catch {
    // Медиа могло уже привязаться к товару или быть удалено — уборка best-effort.
  }
}

function toContentType(type: string): UploadRequestContentType {
  const allowed = [...IMAGE_ACCEPTED_TYPES, ...VIDEO_ACCEPTED_TYPES] as const;
  const match = allowed.find((item) => item === type);
  if (match) {
    return match;
  }
  throw new Error('Поддерживаются JPEG, PNG, WEBP, MP4, WEBM и MOV');
}

async function waitForVideo(
  mediaId: string,
  onProgress?: MediaUploadProgressHandler
): Promise<UploadedMedia> {
  for (let attempt = 0; attempt < VIDEO_POLL_MAX_ATTEMPTS; attempt += 1) {
    if (attempt > 0) {
      await delay(VIDEO_POLL_INTERVAL_MS);
    }

    onProgress?.({
      phase: 'processing',
      percent: Math.min(95, Math.round((attempt / 12) * 100)),
    });

    const media = await getMedia(mediaId);

    if (media.status === 'CONFIRMED') {
      return {
        mediaId: media.id,
        kind: media.kind,
        contentType: media.contentType,
        publicUrl: media.publicUrl,
        posterUrl: media.posterUrl,
        variants: media.variants,
      };
    }

    if (media.status === 'FAILED') {
      throw new Error(media.failureReason ?? 'Не удалось обработать видео');
    }
  }

  throw new Error('Видео обрабатывается слишком долго. Попробуйте ещё раз позже.');
}

/** Полный цикл загрузки: initiate → PUT в MinIO → confirm → ожидание обработки видео. */
export async function uploadMedia(
  file: File,
  purpose: UploadPurpose = 'PRODUCT',
  onProgress?: MediaUploadProgressHandler
): Promise<UploadedMedia> {
  const isVideo = VIDEO_ACCEPTED_TYPES.includes(file.type as (typeof VIDEO_ACCEPTED_TYPES)[number]);
  const isImage = IMAGE_ACCEPTED_TYPES.includes(file.type as (typeof IMAGE_ACCEPTED_TYPES)[number]);

  if (!isVideo && !isImage) {
    throw new Error('Поддерживаются JPEG, PNG, WEBP, MP4, WEBM и MOV');
  }

  if (isVideo) {
    if (!isAcceptedVideoFile(file)) {
      throw new Error(`Видео должно быть до ${Math.round(VIDEO_MAX_SIZE_BYTES / 1024 / 1024)} МБ`);
    }
    const duration = await readVideoDuration(file);
    if (duration !== null && duration > VIDEO_MAX_DURATION_SECONDS) {
      throw new Error(`Видео должно быть не длиннее ${VIDEO_MAX_DURATION_SECONDS} секунд`);
    }
  }

  if (isImage && file.size > IMAGE_MAX_SIZE_BYTES) {
    throw new Error(
      `Изображение должно быть до ${Math.round(IMAGE_MAX_SIZE_BYTES / 1024 / 1024)} МБ`
    );
  }

  const uploadFile = isImage ? await compressImageToWebp(file) : file;
  const contentType = toContentType(uploadFile.type);

  const ticket = await initiateMediaUpload({
    fileName: uploadFile.name,
    contentType,
    sizeBytes: uploadFile.size,
    purpose,
  });

  try {
    onProgress?.({ phase: 'upload', percent: 0 });
    await axios.put(ticket.uploadUrl, uploadFile, {
      headers: { 'Content-Type': contentType },
      onUploadProgress: (event) => {
        if (!event.total) {
          return;
        }
        onProgress?.({
          phase: 'upload',
          percent: Math.min(100, Math.round((event.loaded / event.total) * 100)),
        });
      },
    });
    onProgress?.({ phase: 'upload', percent: 100 });

    if (isVideo) {
      onProgress?.({ phase: 'processing', percent: 0 });
    }

    const confirmed = await confirmMediaUpload(ticket.mediaId);

    if (confirmed.kind === 'VIDEO' || confirmed.status === 'PROCESSING') {
      return await waitForVideo(ticket.mediaId, onProgress);
    }

    if (confirmed.status !== 'CONFIRMED') {
      throw new Error('Файл не подтверждён Media Service');
    }

    return {
      mediaId: confirmed.id,
      kind: confirmed.kind,
      contentType,
      publicUrl: confirmed.publicUrl ?? null,
      posterUrl: confirmed.posterUrl ?? null,
      variants: confirmed.variants ?? null,
    };
  } catch (error) {
    await cleanupPending(ticket.mediaId);
    throw error;
  }
}

/** Совместимая обёртка для фото товара. */
export function uploadProductImage(file: File): Promise<UploadedMedia> {
  return uploadMedia(file, 'PRODUCT');
}
