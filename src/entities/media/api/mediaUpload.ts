import axios from 'axios';
import {
  confirmMediaUpload,
  deleteMedia,
  initiateMediaUpload,
  type UploadRequestContentType,
} from '@/shared/api/generated/media';
import { ENV } from '@/shared/config';
import type { UploadedImage } from '../model/types';

function toContentType(type: string): UploadRequestContentType {
  if (type === 'image/jpeg' || type === 'image/png' || type === 'image/webp') {
    return type;
  }
  throw new Error('Поддерживаются только JPEG, PNG и WEBP');
}

async function cleanupPending(mediaId: string): Promise<void> {
  try {
    await deleteMedia(mediaId);
  } catch {
    // PENDING-файл мог не создаться или уже удалён — не мешаем основной ошибке.
  }
}

/**
 * Полный цикл загрузки: initiate → PUT в MinIO → confirm.
 * В моках возвращает локальный object URL без реального S3.
 */
export async function uploadProductImage(file: File): Promise<UploadedImage> {
  if (ENV.USE_MOCKS) {
    const { uploadMockMedia } = await import('./mediaMocks');
    return uploadMockMedia(file);
  }

  const contentType = toContentType(file.type);
  const ticket = await initiateMediaUpload({
    fileName: file.name,
    contentType,
    sizeBytes: file.size,
  });

  try {
    await axios.put(ticket.uploadUrl, file, {
      headers: { 'Content-Type': contentType },
    });
    const confirmed = await confirmMediaUpload(ticket.mediaId);

    if (confirmed.status !== 'CONFIRMED') {
      throw new Error('Файл не подтверждён Media Service');
    }

    return { mediaId: confirmed.id, publicUrl: confirmed.publicUrl };
  } catch (error) {
    await cleanupPending(ticket.mediaId);
    throw error;
  }
}
