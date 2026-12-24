import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Paper,
  Progress,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import {
  deleteMediaSilently,
  type Media,
  type UploadProgress,
  uploadMedia,
  useDeleteMediaMutation,
  useMediaQuery,
} from '@/entities/media';
import type { MediaKind, MediaVariants } from '@/shared/api/generated/media';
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
import { MAX_PRODUCT_MEDIA, MAX_PRODUCT_VIDEOS } from '../model/constants';
import classes from './ProductMediaField.module.css';

export interface ProductMediaPreviewMeta {
  kind: MediaKind;
  contentType?: string;
  publicUrl?: string | null;
  posterUrl?: string | null;
  variants?: MediaVariants | null;
}

interface ProductMediaFieldProps {
  value: string[];
  onChange: (mediaIds: string[]) => void;
  mediaMeta?: Record<string, ProductMediaPreviewMeta>;
  onNewMediaIdsChange?: (mediaIds: string[]) => void;
  onBusyChange?: (busy: boolean) => void;
  disabled?: boolean;
}

interface MediaCardProps {
  mediaId: string;
  meta?: ProductMediaPreviewMeta;
  index: number;
  total: number;
  disabled: boolean;
  deleting: boolean;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

function previewUrl(meta: ProductMediaPreviewMeta): string | null {
  if (meta.kind === 'VIDEO') {
    return meta.posterUrl ?? meta.variants?.poster ?? null;
  }
  return (
    meta.variants?.thumb ??
    meta.variants?.card ??
    meta.variants?.full ??
    meta.variants?.original ??
    meta.publicUrl ??
    null
  );
}

function MediaCard({
  mediaId,
  meta,
  index,
  total,
  disabled,
  deleting,
  onRemove,
  onMove,
}: MediaCardProps) {
  const metaUrl = meta ? previewUrl(meta) : null;
  const needsQuery = !meta || (meta.kind === 'IMAGE' && !metaUrl);
  const query = useMediaQuery(mediaId, needsQuery);
  const useQueryMeta = Boolean(query.data) && needsQuery;
  const resolvedMeta: ProductMediaPreviewMeta | undefined = useQueryMeta
    ? {
        kind: query.data?.kind ?? 'IMAGE',
        contentType: query.data?.contentType,
        publicUrl: query.data?.publicUrl ?? null,
        posterUrl: query.data?.posterUrl ?? null,
        variants: query.data?.variants ?? null,
      }
    : meta;
  const isLoading = needsQuery && query.isLoading;
  const kind = resolvedMeta?.kind ?? 'IMAGE';
  const url = resolvedMeta ? previewUrl(resolvedMeta) : null;
  const videoUrl = resolvedMeta?.publicUrl ?? resolvedMeta?.variants?.original ?? null;

  return (
    <Paper withBorder radius="sm" className={classes.card}>
      <div className={classes.thumb}>
        {isLoading ? (
          <Skeleton className={classes.thumbImage} radius={0} />
        ) : url ? (
          <img
            src={url}
            alt={kind === 'VIDEO' ? `Видео ${index + 1}` : `Фото ${index + 1}`}
            className={classes.thumbImage}
            loading="lazy"
          />
        ) : kind === 'VIDEO' && videoUrl ? (
          <video
            src={videoUrl}
            muted
            playsInline
            preload="metadata"
            className={classes.thumbImage}
          />
        ) : (
          <Text fz={11} c="dimmed" ta="center" px={4}>
            {kind === 'VIDEO' ? 'Видео обрабатывается' : 'Фото недоступно'}
          </Text>
        )}

        {index === 0 ? (
          <Badge className={classes.mainBadge} color="brandBlue" variant="filled" size="xs">
            Главное
          </Badge>
        ) : null}

        {kind === 'VIDEO' ? (
          <Badge className={classes.videoBadge} color="dark" variant="filled" size="xs">
            ▶ Видео
          </Badge>
        ) : null}
      </div>

      <Group justify="space-between" gap={2} className={classes.actions} wrap="nowrap">
        <Group gap={0} wrap="nowrap">
          <ActionIcon
            variant="subtle"
            color="gray"
            size={44}
            aria-label="Переместить медиа выше"
            disabled={disabled || index === 0}
            onClick={() => onMove(-1)}
          >
            ↑
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="gray"
            size={44}
            aria-label="Переместить медиа ниже"
            disabled={disabled || index === total - 1}
            onClick={() => onMove(1)}
          >
            ↓
          </ActionIcon>
        </Group>

        <ActionIcon
          variant="subtle"
          color="red"
          size={44}
          aria-label="Удалить медиа"
          disabled={disabled}
          loading={deleting}
          onClick={onRemove}
        >
          ×
        </ActionIcon>
      </Group>
    </Paper>
  );
}

function toMeta(media: Media | Awaited<ReturnType<typeof uploadMedia>>): ProductMediaPreviewMeta {
  return {
    kind: media.kind,
    contentType: media.contentType,
    publicUrl: media.publicUrl,
    posterUrl: media.posterUrl,
    variants: media.variants,
  };
}

export function ProductMediaField({
  value,
  onChange,
  mediaMeta,
  onNewMediaIdsChange,
  onBusyChange,
  disabled = false,
}: ProductMediaFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<Record<string, ProductMediaPreviewMeta>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [activeUpload, setActiveUpload] = useState<{
    fileName: string;
    index: number;
    total: number;
    phase: UploadProgress['phase'];
    percent: number;
  } | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set());
  const deleteMutation = useDeleteMediaMutation();
  const newIdsRef = useRef<Set<string>>(new Set());
  const valueRef = useRef(value);
  const mountedRef = useRef(true);
  const notificationIdsRef = useRef<Set<string>>(new Set());
  valueRef.current = value;

  const isBusy = isUploading || deletingIds.size > 0;
  const actionsDisabled = disabled || isBusy;

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  useEffect(() => {
    mountedRef.current = true;
    const notificationIds = notificationIdsRef.current;

    return () => {
      mountedRef.current = false;
      for (const id of notificationIds) {
        notifications.hide(id);
      }
      notificationIds.clear();
    };
  }, []);

  const notifyNewIds = () => {
    onNewMediaIdsChange?.([...newIdsRef.current]);
  };

  const addNewId = (mediaId: string) => {
    newIdsRef.current.add(mediaId);
    notifyNewIds();
  };

  const removeNewId = (mediaId: string) => {
    if (newIdsRef.current.delete(mediaId)) {
      notifyNewIds();
    }
  };

  const removeFromForm = (mediaId: string) => {
    removeNewId(mediaId);
    setPreviews((previous) => {
      const copy = { ...previous };
      delete copy[mediaId];
      return copy;
    });
    onChange(valueRef.current.filter((id) => id !== mediaId));
  };

  function showDeleteError(mediaId: string, error: unknown) {
    const id = `delete-media-${mediaId}`;
    notificationIdsRef.current.add(id);
    notifications.show({
      id,
      color: 'red',
      title: 'Не удалось удалить файл',
      autoClose: false,
      message: (
        <Stack gap="xs">
          <Text fz="sm">{getErrorMessage(error, 'Попробуйте ещё раз')}</Text>
          <Button
            size="xs"
            variant="light"
            color="red"
            h={36}
            onClick={() => {
              notifications.hide(id);
              notificationIdsRef.current.delete(id);
              void removeNewMedia(mediaId);
            }}
          >
            Повторить
          </Button>
        </Stack>
      ),
    });
  }

  async function removeNewMedia(mediaId: string) {
    setDeletingIds((previous) => {
      const copy = new Set(previous);
      copy.add(mediaId);
      return copy;
    });

    try {
      await deleteMutation.mutateAsync(mediaId);
      if (mountedRef.current) {
        removeFromForm(mediaId);
      }
    } catch (error) {
      if (mountedRef.current) {
        showDeleteError(mediaId, error);
      }
    } finally {
      if (mountedRef.current) {
        setDeletingIds((previous) => {
          const copy = new Set(previous);
          copy.delete(mediaId);
          return copy;
        });
      }
    }
  }

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || disabled || isBusy) {
      return;
    }

    const files = Array.from(fileList);
    const currentIds = valueRef.current;
    const loadedPreviews = previews;
    const currentMeta = (id: string) => loadedPreviews[id] ?? mediaMeta?.[id];
    const currentVideos = currentIds.filter((id) => currentMeta(id)?.kind === 'VIDEO').length;
    const free = MAX_PRODUCT_MEDIA - currentIds.length;

    if (free <= 0) {
      notifications.show({
        color: 'yellow',
        title: 'Лимит медиа',
        message: `Можно добавить не больше ${MAX_PRODUCT_MEDIA} файлов.`,
      });
      return;
    }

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
    if (accepted.length === 0) {
      return;
    }

    let videosLeft = Math.max(0, MAX_PRODUCT_VIDEOS - currentVideos);
    const selected: File[] = [];
    for (const file of accepted) {
      if (selected.length >= free) {
        break;
      }
      if (VIDEO_ACCEPTED_TYPES.includes(file.type as (typeof VIDEO_ACCEPTED_TYPES)[number])) {
        if (videosLeft <= 0) {
          continue;
        }
        videosLeft -= 1;
      }
      selected.push(file);
    }

    if (selected.length < accepted.length) {
      notifications.show({
        color: 'yellow',
        title: 'Лимит медиа',
        message: 'Добавлены не все файлы: превышен общий лимит или лимит видео.',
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
    let next = [...currentIds];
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
          const uploaded = await uploadMedia(file, 'PRODUCT', updateUploadProgress);
          if (!mountedRef.current) {
            // Форму уже закрыли во время загрузки: не оставляем файл в Media.
            void deleteMediaSilently(uploaded.mediaId);
            break;
          }

          next = [...next, uploaded.mediaId];
          addNewId(uploaded.mediaId);
          setPreviews((previous) => ({
            ...previous,
            [uploaded.mediaId]: toMeta(uploaded),
          }));
          onChange(next);
        } catch (error) {
          if (mountedRef.current) {
            notifications.show({
              color: 'red',
              title: 'Не удалось загрузить файл',
              message: getErrorMessage(error, 'Попробуйте ещё раз'),
            });
          }
        }

        if (!mountedRef.current) {
          break;
        }

        setProgress({ done: index + 1, total: selected.length });
        // Даём браузеру перерисовать прогресс между файлами.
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

  const handleRemove = (mediaId: string) => {
    if (disabled || isBusy) {
      return;
    }

    // Только что загруженное и ещё не привязанное медиа удаляем из Media.
    // Уже сохранённое — просто отвязываем от формы.
    if (newIdsRef.current.has(mediaId)) {
      void removeNewMedia(mediaId);
      return;
    }

    removeFromForm(mediaId);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    if (disabled || isBusy) {
      return;
    }

    const target = index + direction;
    if (target < 0 || target >= value.length) {
      return;
    }

    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (!disabled && !isBusy) {
      void handleFiles(event.dataTransfer.files);
    }
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(event.currentTarget.files);
  };

  return (
    <Stack gap="xs">
      <div>
        <Text fz={14} fw={500}>
          Фото и видео
        </Text>
        <Text fz={12} c="dimmed">
          JPEG, PNG или WEBP до {formatMegabytes(IMAGE_MAX_SIZE_BYTES)}; MP4, WEBM или MOV до{' '}
          {formatMegabytes(VIDEO_MAX_SIZE_BYTES)} и 60 сек. До {MAX_PRODUCT_MEDIA} файлов, первое —
          главное.
        </Text>
      </div>

      <div className={classes.grid}>
        {value.map((mediaId, index) => (
          <MediaCard
            key={mediaId}
            mediaId={mediaId}
            meta={previews[mediaId] ?? mediaMeta?.[mediaId]}
            index={index}
            total={value.length}
            disabled={actionsDisabled}
            deleting={deletingIds.has(mediaId)}
            onRemove={() => handleRemove(mediaId)}
            onMove={(direction) => handleMove(index, direction)}
          />
        ))}

        {value.length < MAX_PRODUCT_MEDIA ? (
          <button
            type="button"
            className={classes.addTile}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            disabled={actionsDisabled}
            aria-label="Добавить фото или видео"
          >
            <span className={classes.plus}>+</span>
            <span className={classes.addLabel}>
              {isUploading && progress
                ? `Загрузка ${progress.done} из ${progress.total}`
                : 'Добавить медиа'}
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
        <Stack gap={4}>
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
            aria-label="Прогресс загрузки медиа"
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
        <Text fz={12} c="dimmed">
          Обработано {progress.done} из {progress.total}
        </Text>
      ) : null}
    </Stack>
  );
}
