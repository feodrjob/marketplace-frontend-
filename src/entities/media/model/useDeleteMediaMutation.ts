import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteMedia, getGetMediaQueryKey } from '@/shared/api/generated/media';

export function useDeleteMediaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mediaId: string) => deleteMedia(mediaId),
    onSuccess: (_data, mediaId) => {
      queryClient.removeQueries({ queryKey: getGetMediaQueryKey(mediaId) });
    },
  });
}
