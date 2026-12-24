import { ActionIcon, Modal, Text } from '@mantine/core';
import { type TouchEvent, useEffect, useRef, useState } from 'react';
import type { ProductMediaItem } from '@/shared/api/generated/catalog';
import { ProductMedia } from '../ProductMedia';
import classes from './ProductMediaViewer.module.css';

interface ProductMediaViewerProps {
  opened: boolean;
  items: ProductMediaItem[];
  startIndex?: number;
  onClose: () => void;
  title?: string;
}

/**
 * Полноэкранный просмотрщик смешанной галереи фото и видео:
 * поддерживает стрелки, свайпы и навигацию по кругу.
 */
export function ProductMediaViewer({
  opened,
  items,
  startIndex = 0,
  onClose,
  title = 'Просмотр медиа',
}: ProductMediaViewerProps) {
  const [activeIndex, setActiveIndex] = useState(startIndex);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!opened) {
      return;
    }
    setActiveIndex(startIndex >= 0 && startIndex < items.length ? startIndex : 0);
  }, [opened, startIndex, items.length]);

  const safeIndex = activeIndex < items.length ? activeIndex : 0;
  const activeMedia = items[safeIndex];

  const showNext = () => {
    if (items.length > 1) {
      setActiveIndex((current) => (current + 1) % items.length);
    }
  };

  const showPrevious = () => {
    if (items.length > 1) {
      setActiveIndex((current) => (current - 1 + items.length) % items.length);
    }
  };

  useEffect(() => {
    if (!opened) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        setActiveIndex((current) => (items.length > 1 ? (current + 1) % items.length : 0));
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((current) =>
          items.length > 1 ? (current - 1 + items.length) % items.length : 0
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [opened, items.length]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;

    if (!start || !touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      showNext();
    } else {
      showPrevious();
    }
  };

  return (
    <Modal
      opened={opened && items.length > 0}
      onClose={onClose}
      fullScreen
      withCloseButton={false}
      padding={0}
      zIndex={1100}
      aria-label={title}
      styles={{
        content: { background: '#000', overflow: 'hidden' },
        body: {
          height: '100dvh',
          padding: 0,
          background: '#000',
          overflow: 'hidden',
        },
      }}
    >
      <div
        className={classes.viewer}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
      >
        <ActionIcon
          className={classes.closeButton}
          variant="filled"
          color="dark"
          size={44}
          aria-label="Закрыть просмотр"
          onClick={onClose}
        >
          ×
        </ActionIcon>

        {items.length > 1 ? (
          <ActionIcon
            className={`${classes.navButton} ${classes.prevButton}`}
            variant="filled"
            color="dark"
            size={44}
            aria-label="Предыдущее медиа"
            onClick={showPrevious}
          >
            ‹
          </ActionIcon>
        ) : null}

        {activeMedia ? (
          <ProductMedia
            item={activeMedia}
            variant="full"
            alt={title}
            className={classes.media}
            fallbackClassName={classes.fallback}
            videoControls
          />
        ) : null}

        {items.length > 1 ? (
          <ActionIcon
            className={`${classes.navButton} ${classes.nextButton}`}
            variant="filled"
            color="dark"
            size={44}
            aria-label="Следующее медиа"
            onClick={showNext}
          >
            ›
          </ActionIcon>
        ) : null}

        {items.length > 1 ? (
          <Text className={classes.counter}>
            {safeIndex + 1} / {items.length}
          </Text>
        ) : null}
      </div>
    </Modal>
  );
}
