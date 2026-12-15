import { ActionIcon, Badge, Button, Group, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import {
  deleteMediaSilently,
  uploadProductImage,
  useDeleteMediaMutation,
  useMediaQuery,
} from '@/entities/media';
import {
  compressImageToWebp,
  getErrorMessage,
  IMAGE_ACCEPTED_TYPES,
  IMAGE_MAX_SIZE_BYTES,
  isAcceptedImageFile,
} from '@/shared/lib';
import { MAX_PRODUCT_IMAGES } from '../model/constants';
import classes from './ProductImagesField.module.css';

interface ProductImagesFieldProps {
  value: string[];
  onChange: (mediaIds: string[]) => void;
  onNewMediaIdsChange?: (mediaIds: string[]) => void;
  onBusyChange?: (busy: boolean) => void;
  disabled?: boolean;
}

interface ImageCardProps {
  mediaId: string;
  publicUrl?: string;
  index: number;
  total: number;
  disabled: boolean;
  deleting: boolean;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

function ImageCard({
  mediaId,
  publicUrl,
  index,
  total,
  disabled,
  deleting,
  onRemove,
  onMove,
}: ImageCardProps) {
  const query = useMediaQuery(mediaId, !publicUrl);
  const url = publicUrl ?? query.data?.publicUrl ?? null;
  const isLoading = !publicUrl && query.isLoading;

  return (
    <Paper withBorder radius="sm" className={classes.card}>
      <div className={classes.thumb}>
        {isLoading ? (
          <Skeleton className={classes.thumbImage} radius={0} />
        ) : url ? (
          <img src={url} alt={`Фото ${index + 1}`} className={classes.thumbImage} loading="lazy" />
        ) : (
          <Text fz={11} c="dimmed" ta="center" px={4}>
            Фото недоступно
          </Text>
        )}

        {index === 0 ? (
          <Badge className={classes.mainBadge} color="brandBlue" variant="filled" size="xs">
            Главное
          </Badge>
        ) : null}
      </div>

      <Group justify="space-between" gap={2} className={classes.actions} wrap="nowrap">
        <Group gap={0} wrap="nowrap">
          <ActionIcon
            variant="subtle"
            color="gray"
            size={44}
            aria-label="Переместить выше"
            disabled={disabled || index === 0}
            onClick={() => onMove(-1)}
          >
            ↑
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="gray"
            size={44}
            aria-label="Переместить ниже"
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
          aria-label="Удалить фото"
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

export function ProductImagesField({
  value,
  onChange,
  onNewMediaIdsChange,
  onBusyChange,
  disabled = false,
}: ProductImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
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
    setUrls((previous) => {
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
      title: 'Не удалось удалить фото',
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
    const free = MAX_PRODUCT_IMAGES - valueRef.current.length;

    if (free <= 0) {
      notifications.show({
        color: 'yellow',
        title: 'Лимит фотографий',
        message: `Можно добавить не больше ${MAX_PRODUCT_IMAGES} фото.`,
      });
      return;
    }

    const accepted = files.filter(isAcceptedImageFile);
    if (accepted.length !== files.length) {
      notifications.show({
        color: 'red',
        title: 'Файл не подходит',
        message: `Разрешены JPEG, PNG и WEBP до ${IMAGE_MAX_SIZE_BYTES / 1024 / 1024} МБ.`,
      });
    }
    if (accepted.length === 0) {
      return;
    }

    const selected = accepted.slice(0, free);
    if (accepted.length > free) {
      notifications.show({
        color: 'yellow',
        title: 'Лимит фотографий',
        message: `Добавлены первые ${free} из ${accepted.length}.`,
      });
    }

    setIsUploading(true);
    setProgress({ done: 0, total: selected.length });
    let next = [...valueRef.current];
    try {
      for (const [index, file] of selected.entries()) {
        if (!mountedRef.current) {
          break;
        }

        setProgress({ done: index, total: selected.length });

        try {
          // Сжимаем и грузим по одному файлу, чтобы не вешать main thread.
          const compressed = await compressImageToWebp(file);
          if (!mountedRef.current) {
            break;
          }

          const uploaded = await uploadProductImage(compressed);
          if (!mountedRef.current) {
            // Форму уже закрыли во время загрузки: не оставляем файл в Media.
            void deleteMediaSilently(uploaded.mediaId);
            break;
          }

          next = [...next, uploaded.mediaId];
          addNewId(uploaded.mediaId);
          setUrls((previous) => ({ ...previous, [uploaded.mediaId]: uploaded.publicUrl }));
          onChange(next);
        } catch (error) {
          if (mountedRef.current) {
            notifications.show({
              color: 'red',
              title: 'Не удалось загрузить фото',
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

    // Только что загруженное и ещё не привязанное фото удаляем из Media.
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
          Фотографии
        </Text>
        <Text fz={12} c="dimmed">
          JPEG, PNG или WEBP до {IMAGE_MAX_SIZE_BYTES / 1024 / 1024} МБ. До {MAX_PRODUCT_IMAGES}{' '}
          фото, первое — главное.
        </Text>
      </div>

      <div className={classes.grid}>
        {value.map((mediaId, index) => (
          <ImageCard
            key={mediaId}
            mediaId={mediaId}
            publicUrl={urls[mediaId]}
            index={index}
            total={value.length}
            disabled={actionsDisabled}
            deleting={deletingIds.has(mediaId)}
            onRemove={() => handleRemove(mediaId)}
            onMove={(direction) => handleMove(index, direction)}
          />
        ))}

        {value.length < MAX_PRODUCT_IMAGES ? (
          <button
            type="button"
            className={classes.addTile}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            disabled={actionsDisabled}
            aria-label="Добавить фотографии"
          >
            <span className={classes.plus}>+</span>
            <span className={classes.addLabel}>
              {isUploading && progress
                ? `Загрузка ${progress.done} из ${progress.total}`
                : 'Добавить фото'}
            </span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPTED_TYPES.join(',')}
        multiple
        hidden
        onChange={handleInput}
      />

      {isUploading && progress ? (
        <Text fz={12} c="dimmed">
          Обработано {progress.done} из {progress.total}
        </Text>
      ) : null}
    </Stack>
  );
}
