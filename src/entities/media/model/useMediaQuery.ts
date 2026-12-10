import { useQuery } from '@tanstack/react-query';
import { getGetMediaQueryKey, getMedia } from '@/shared/api/generated/media';
import type { Media } from './types';

export function useMediaQuery(mediaId: string | undefined, enabled = true) {
  return useQuery<Media>({
    queryKey: getGetMediaQueryKey(mediaId ?? ''),
    queryFn: ({ signal }) => getMedia(mediaId as string, undefined, signal),
    enabled: Boolean(mediaId) && enabled,
    retry: false,
    throwOnError: false,
    staleTime: 5 * 60 * 1000,
  });
}
