export const VIDEO_ACCEPTED_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const;
export const VIDEO_MAX_SIZE_BYTES = 50 * 1024 * 1024;
export const VIDEO_MAX_DURATION_SECONDS = 60;

export type AcceptedVideoType = (typeof VIDEO_ACCEPTED_TYPES)[number];

export function isAcceptedVideoFile(file: File): boolean {
  return (
    VIDEO_ACCEPTED_TYPES.includes(file.type as AcceptedVideoType) &&
    file.size > 0 &&
    file.size <= VIDEO_MAX_SIZE_BYTES
  );
}

export function formatMegabytes(bytes: number): string {
  return `${Math.round((bytes / 1024 / 1024) * 10) / 10} МБ`;
}

export function readVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const cleanup = () => URL.revokeObjectURL(url);

    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : null;
      cleanup();
      resolve(duration);
    };
    video.onerror = () => {
      cleanup();
      resolve(null);
    };
    video.src = url;
  });
}
