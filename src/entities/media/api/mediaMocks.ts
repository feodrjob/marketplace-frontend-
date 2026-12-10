import type { AxiosRequestConfig } from 'axios';
import type { MediaResponse } from '@/shared/api/generated/media';
import type { UploadedImage } from '../model/types';

interface MockMedia {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  publicUrl: string;
  status: 'CONFIRMED';
}

const STORAGE_KEY = 'mock_media_v1';
const files = new Map<string, MockMedia>();

function isStoredMedia(value: unknown): value is MockMedia {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const media = value as Record<string, unknown>;
  return (
    typeof media.id === 'string' &&
    typeof media.fileName === 'string' &&
    typeof media.contentType === 'string' &&
    typeof media.sizeBytes === 'number' &&
    typeof media.publicUrl === 'string' &&
    media.status === 'CONFIRMED'
  );
}

function readStoredMedia(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return;
    }

    for (const item of parsed) {
      if (isStoredMedia(item)) {
        files.set(item.id, item);
      }
    }
  } catch {
    // Битые данные или недоступный storage не должны ломать приложение.
  }
}

function persistMedia(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...files.values()]));
  } catch {
    // Квота localStorage может закончиться на больших изображениях.
    // В этом случае картинки останутся доступны до перезагрузки.
  }
}

readStoredMedia();

function newMediaId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `media-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
}

function toResponse(media: MockMedia): MediaResponse {
  return {
    id: media.id,
    fileName: media.fileName,
    contentType: media.contentType,
    sizeBytes: media.sizeBytes,
    publicUrl: media.publicUrl,
    status: media.status,
  };
}

export async function uploadMockMedia(file: File): Promise<UploadedImage> {
  const mediaId = newMediaId();
  const publicUrl = await readAsDataUrl(file);

  files.set(mediaId, {
    id: mediaId,
    fileName: file.name,
    contentType: file.type,
    sizeBytes: file.size,
    publicUrl,
    status: 'CONFIRMED',
  });
  persistMedia();

  return { mediaId, publicUrl };
}

/**
 * Отвечает на GET/DELETE /api/v1/media/{id} в dev-моках.
 * Сама загрузка идёт через uploadMockMedia, без фейкового S3.
 */
export async function respondToMediaMock(config: AxiosRequestConfig): Promise<unknown> {
  const url = config.url ?? '';
  const method = (config.method ?? 'get').toUpperCase();
  const match = url.match(/^\/api\/v1\/media\/([^/]+)$/);

  if (!match) {
    throw new Error(`Нет мока для ${method} ${url}`);
  }

  const mediaId = decodeURIComponent(match[1]);

  if (method === 'GET') {
    const media = files.get(mediaId);
    if (!media) {
      // Не роняем страницу: для неизвестного файла покажем «Без фото».
      return {
        id: mediaId,
        fileName: '',
        contentType: '',
        sizeBytes: 0,
        publicUrl: null,
        status: 'PENDING',
      } satisfies MediaResponse;
    }
    return toResponse(media);
  }

  if (method === 'DELETE') {
    files.delete(mediaId);
    persistMedia();
    return;
  }

  throw new Error(`Нет мока для ${method} ${url}`);
}
