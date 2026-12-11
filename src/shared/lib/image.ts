export const IMAGE_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const IMAGE_MAX_SIZE_BYTES = 10 * 1024 * 1024;

export type AcceptedImageType = (typeof IMAGE_ACCEPTED_TYPES)[number];

export function isAcceptedImageFile(file: File): boolean {
  return (
    IMAGE_ACCEPTED_TYPES.includes(file.type as AcceptedImageType) &&
    file.size > 0 &&
    file.size <= IMAGE_MAX_SIZE_BYTES
  );
}

type DecodedImage = ImageBitmap | HTMLImageElement;

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // Ниже попробуем через HTMLImageElement.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Не удалось прочитать изображение'));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function imageSize(source: DecodedImage): { width: number; height: number } {
  if (source instanceof HTMLImageElement) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

function extensionFor(type: string): string {
  if (type === 'image/png') return '.png';
  if (type === 'image/jpeg') return '.jpg';
  return '.webp';
}

/**
 * Готовит фото к загрузке: уменьшает до 1200px и перекодирует в WebP.
 * Если браузер не умеет WebP, вернётся тот формат, который отдал canvas.
 */
export async function compressImageToWebp(
  file: File,
  maxDimension = 1200,
  quality = 0.82
): Promise<File> {
  const source = await decodeImage(file);
  const { width, height } = imageSize(source);

  if (width === 0 || height === 0) {
    if (!(source instanceof HTMLImageElement)) source.close();
    throw new Error('Не удалось определить размер изображения');
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const context = canvas.getContext('2d');
  if (!context) {
    if (!(source instanceof HTMLImageElement)) source.close();
    throw new Error('Canvas недоступен в этом браузере');
  }

  context.drawImage(source, 0, 0, targetWidth, targetHeight);
  if (!(source instanceof HTMLImageElement)) source.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/webp', quality);
  });

  if (!blob) {
    return file;
  }

  const type = blob.type || 'image/webp';
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  return new File([blob], `${baseName}${extensionFor(type)}`, {
    type,
    lastModified: Date.now(),
  });
}
