import { ActionIcon, Badge, Group, Paper, Progress, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  deleteMediaSilently,
  type UploadedMedia,
  type UploadProgress,
  uploadMedia,
} from '@/entities/media';
import type { ProductMediaItem } from '@/shared/api/generated/catalog';
import {
  formatMegabytes,
  getErrorMessage,
  IMAGE_ACCEPTED_TYPES,
  IMAGE_MAX_SIZE_BYTES,
  isAcceptedImageFile,
  isAcceptedVideoFile,
  VIDEO_ACCEPTED_TYPES,
  VIDEO_MAX_SIZE_BYTES,
} from '@/shared/lib';
import { MAX_REVIEW_IMAGES, MAX_REVIEW_VIDEOS, type ReviewMediaValue } from '../model/types';
import classes from './ReviewMediaField.module.css';

interface ReviewMediaFieldProps {
  value: ReviewMediaValue[];
  onChange: (media: ReviewMediaValue[]) => void;
  onBusyChange?: (busy: boolean) => void;
  disabled?: boolean;
}

export function mediaItemToValue(item: ProductMediaItem): ReviewMediaValue {
  if (item.kind === 'VIDEO') {
    return {
      mediaId: item.mediaId,
      kind: item.kind,
      previewUrl: item.posterUrl ?? item.variants?.poster ?? null,
      posterUrl: item.posterUrl ?? item.variants?.poster ?? null,
      isNew: false,
    };
  }

  return {
    mediaId: item.mediaId,
    kind: item.kind,
    previewUrl:
      item.variants?.thumb ??
      item.variants?.card ??
      item.variants?.full ??
      item.variants?.original ??
      null,
    isNew: false,
  };
}

function uploadedToValue(media: UploadedMedia): ReviewMediaValue {
  const previewUrl =
    media.kind === 'VIDEO'
      ? (media.posterUrl ?? media.variants?.poster ?? null)
      : (media.variants?.thumb ??
        media.variants?.card ??
        media.variants?.full ??
        media.publicUrl ??
        null);

  return {
    mediaId: media.mediaId,
    kind: media.kind,
    previewUrl,
    posterUrl: media.posterUrl ?? media.variants?.poster ?? null,
    isNew: true,
  };
}

export function ReviewMediaField({
  value,
  onChange,
  onBusyChange,
  disabled = false,
}: ReviewMediaFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [activeUpload, setActiveUpload] = useState<{
    fileName: string;
    index: number;
    total: number;
    phase: UploadProgress['phase'];
    percent: number;
  } | null>(null);
  const valueRef = useRef(value);
  const mountedRef = useRef(true);
  valueRef.current = value;

  const isBusy = isUploading;
  const actionsDisabled = disabled || isBusy;

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const emit = (next: ReviewMediaValue[]) => {
    onChange(next);
  };

  const handleRemove = (mediaId: string) => {
    if (actionsDisabled) {
      return;
    }
    const target = valueRef.current.find((item) => item.mediaId === mediaId);
    if (target?.isNew) {
      void deleteMediaSilently(mediaId);
    }
    emit(valueRef.current.filter((item) => item.mediaId !== mediaId));
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || disabled || isBusy) {
      return;
    }

    const files = Array.from(fileList);
    const current = valueRef.current;
    let imagesLeft = Math.max(
      0,
      MAX_REVIEW_IMAGES - current.filter((m) => m.kind === 'IMAGE').length
    );
    let videosLeft = Math.max(
      0,
      MAX_REVIEW_VIDEOS - current.filter((m) => m.kind === 'VIDEO').length
    );

    const accepted = files.filter((file) => {
      if (IMAGE_ACCEPTED_TYPES.includes(file.type as (typeof IMAGE_ACCEPTED_TYPES)[number])) {
        return isAcceptedImageFile(file);
      }
      return isAcceptedVideoFile(file);
    });

    if (accepted.length !== files.length) {
      notifications.show({
        color: 'red',
        title: 'Файл не подходит',
        message: `Фото: JPEG, PNG или WEBP до ${formatMegabytes(IMAGE_MAX_SIZE_BYTES)}. Видео: MP4, WEBM или MOV до ${formatMegabytes(VIDEO_MAX_SIZE_BYTES)} и 60 сек.`,
      });
    }

    const selected: File[] = [];
    for (const file of accepted) {
      const isVideo = VIDEO_ACCEPTED_TYPES.includes(
        file.type as (typeof VIDEO_ACCEPTED_TYPES)[number]
      );
      if (isVideo) {
        if (videosLeft <= 0) {
          continue;
        }
        videosLeft -= 1;
      } else {
        if (imagesLeft <= 0) {
          continue;
        }
        imagesLeft -= 1;
      }
      selected.push(file);
    }

    if (selected.length < accepted.length) {
      notifications.show({
        color: 'yellow',
        title: 'Лимит вложений',
        message: `В отзыв можно добавить до ${MAX_REVIEW_IMAGES} фото и ${MAX_REVIEW_VIDEOS} короткого видео.`,
      });
    }
    if (selected.length === 0) {
      return;
    }

    setIsUploading(true);
    setProgress({ done: 0, total: selected.length });
    setActiveUpload({
      fileName: selected[0]?.name ?? '',
      index: 0,
      total: selected.length,
      phase: 'upload',
      percent: 0,
    });
    try {
      for (const [index, file] of selected.entries()) {
        if (!mountedRef.current) {
          break;
        }
        setProgress({ done: index, total: selected.length });
        const updateUploadProgress = (nextProgress: UploadProgress) => {
          if (!mountedRef.current) {
            return;
          }
          setActiveUpload({
            fileName: file.name,
            index,
            total: selected.length,
            phase: nextProgress.phase,
            percent: nextProgress.percent,
          });
        };
        setActiveUpload({
          fileName: file.name,
          index,
          total: selected.length,
          phase: 'upload',
          percent: 0,
        });

        try {
          const uploaded = await uploadMedia(file, 'REVIEW', updateUploadProgress);
          if (!mountedRef.current) {
            void deleteMediaSilently(uploaded.mediaId);
            break;
          }
          emit([...valueRef.current, uploadedToValue(uploaded)]);
        } catch (error) {
          if (mountedRef.current) {
            notifications.show({
              color: 'red',
              title: 'Не удалось загрузить вложение',
              message: getErrorMessage(error, 'Попробуйте ещё раз'),
            });
          }
        }

        if (!mountedRef.current) {
          break;
        }
        setProgress({ done: index + 1, total: selected.length });
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    } finally {
      if (mountedRef.current) {
        setIsUploading(false);
        setProgress(null);
        setActiveUpload(null);
        if (inputRef.current) {
          inputRef.current.value = '';
        }
      }
    }
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(event.currentTarget.files);
  };

  const canAddMore =
    value.filter((m) => m.kind === 'IMAGE').length < MAX_REVIEW_IMAGES ||
    value.filter((m) => m.kind === 'VIDEO').length < MAX_REVIEW_VIDEOS;

  return (
    <div>
      <Text fz={13} fw={500} mb={4}>
        Вложения
      </Text>
      <Text fz={12} c="dimmed" mb="xs">
        До {MAX_REVIEW_IMAGES} фото и {MAX_REVIEW_VIDEOS} видео до 60 сек.
      </Text>
      <div className={classes.grid}>
        {value.map((item) => (
          <Paper key={item.mediaId} withBorder radius="sm" className={classes.card}>
            <div className={classes.thumb}>
              {item.previewUrl ? (
                <img
                  src={item.previewUrl}
                  alt={item.kind === 'VIDEO' ? 'Видео в отзыве' : 'Фото в отзыве'}
                  className={classes.thumbImage}
                  loading="lazy"
                />
              ) : (
                <Text fz={11} c="dimmed" ta="center" px={4}>
                  {item.kind === 'VIDEO' ? 'Видео' : 'Фото недоступно'}
                </Text>
              )}
              {item.kind === 'VIDEO' ? (
                <Badge className={classes.videoBadge} color="dark" variant="filled" size="xs">
                  ▶ Видео
                </Badge>
              ) : null}
            </div>
            <ActionIcon
              className={classes.removeButton}
              variant="filled"
              color="dark"
              size={26}
              radius="xl"
              aria-label="Удалить вложение"
              disabled={actionsDisabled}
              onClick={() => handleRemove(item.mediaId)}
            >
              ×
            </ActionIcon>
          </Paper>
        ))}

        {canAddMore ? (
          <button
            type="button"
            className={classes.addTile}
            onClick={() => inputRef.current?.click()}
            disabled={actionsDisabled}
            aria-label="Добавить вложение"
          >
            <span className={classes.plus}>+</span>
            <span className={classes.addLabel}>
              {isUploading && progress
                ? `Загрузка ${progress.done} из ${progress.total}`
                : 'Добавить'}
            </span>
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={[...IMAGE_ACCEPTED_TYPES, ...VIDEO_ACCEPTED_TYPES].join(',')}
        multiple
        hidden
        onChange={handleInput}
      />

      {isUploading && activeUpload ? (
        <Stack gap={4} mt="xs">
          <Group justify="space-between" gap="sm" wrap="wrap">
            <Text fz={12} c="dimmed" style={{ overflowWrap: 'anywhere' }}>
              {activeUpload.phase === 'processing' ? 'Обработка видео' : 'Загрузка'}{' '}
              {activeUpload.index + 1} из {activeUpload.total}: {activeUpload.fileName}
            </Text>
            <Text fz={12} fw={600}>
              {activeUpload.phase === 'processing' ? '…' : `${activeUpload.percent}%`}
            </Text>
          </Group>
          <Progress
            value={Math.round(
              ((activeUpload.index +
                (activeUpload.phase === 'processing' ? 0.9 : activeUpload.percent / 100)) /
                activeUpload.total) *
                100
            )}
            animated={activeUpload.phase === 'processing'}
            color="brandBlue"
            size="sm"
            aria-label="Прогресс загрузки вложения"
          />
          <Text fz={11} c="dimmed">
            {activeUpload.phase === 'processing'
              ? 'Видео сжимается на сервере, дождитесь окончания обработки.'
              : activeUpload.index + 1 < activeUpload.total
                ? `После этого файла останется ещё ${activeUpload.total - activeUpload.index - 1}`
                : 'Загружается последний файл'}
          </Text>
        </Stack>
      ) : isUploading && progress ? (
        <Text fz={12} c="dimmed" mt={4}>
          Обработано {progress.done} из {progress.total}
        </Text>
      ) : null}
    </div>
  );
}
