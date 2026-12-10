import { ActionIcon, Badge, Group, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type ChangeEvent, type DragEvent, useRef, useState } from 'react';
import { uploadProductImage, useDeleteMediaMutation, useMediaQuery } from '@/entities/media';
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
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
}

interface ImageCardProps {
  mediaId: string;
  publicUrl?: string;
  index: number;
  total: number;
  disabled: boolean;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

function ImageCard({
  mediaId,
  publicUrl,
  index,
  total,
  disabled,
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
  onUploadingChange,
  disabled = false,
}: ProductImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [newIds, setNewIds] = useState<Set<string>>(() => new Set());
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const deleteMutation = useDeleteMediaMutation();

  const setUploading = (uploading: boolean) => {
    setIsUploading(uploading);
    onUploadingChange?.(uploading);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || disabled || isUploading) {
      return;
    }

    const files = Array.from(fileList);
    const free = MAX_PRODUCT_IMAGES - value.length;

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

    setUploading(true);
    setProgress({ done: 0, total: selected.length });
    let next = [...value];
    try {
      for (const [index, file] of selected.entries()) {
        setProgress({ done: index, total: selected.length });

        try {
          // Сжимаем и грузим по одному файлу, чтобы не вешать main thread.
          const compressed = await compressImageToWebp(file);
          const uploaded = await uploadProductImage(compressed);

          next = [...next, uploaded.mediaId];
          setUrls((previous) => ({ ...previous, [uploaded.mediaId]: uploaded.publicUrl }));
          setNewIds((previous) => {
            const copy = new Set(previous);
            copy.add(uploaded.mediaId);
            return copy;
          });
          onChange(next);
        } catch (error) {
          notifications.show({
            color: 'red',
            title: 'Не удалось загрузить фото',
            message: getErrorMessage(error, 'Попробуйте ещё раз'),
          });
        }

        setProgress({ done: index + 1, total: selected.length });
        // Даём браузеру перерисовать прогресс между файлами.
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    } finally {
      setUploading(false);
      setProgress(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemove = (mediaId: string) => {
    // Только что загруженное и ещё не привязанное фото удаляем из Media.
    // Уже сохранённое — просто отвязываем от формы.
    if (newIds.has(mediaId)) {
      deleteMutation.mutate(mediaId, {
        onError: (error) =>
          notifications.show({
            color: 'red',
            title: 'Не удалось удалить фото',
            message: getErrorMessage(error, 'Попробуйте ещё раз'),
          }),
      });
      setNewIds((previous) => {
        const copy = new Set(previous);
        copy.delete(mediaId);
        return copy;
      });
    }

    setUrls((previous) => {
      const copy = { ...previous };
      delete copy[mediaId];
      return copy;
    });
    onChange(value.filter((id) => id !== mediaId));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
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
    if (!disabled && !isUploading) {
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
            disabled={disabled || isUploading}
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
            disabled={disabled || isUploading}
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
