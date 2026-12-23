import { Button, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { useModerationCaseQuery } from '@/entities/moderation';
import { ModerationThread } from '@/features/moderation-thread';
import { getErrorMessage } from '@/shared/lib';
import { PageBackLink } from '@/shared/ui';

export function SellerModerationCasePage() {
  const { caseId } = useParams();
  const detailQuery = useModerationCaseQuery(caseId, 'seller');

  if (detailQuery.isLoading) {
    return (
      <Stack gap={20} maw={860}>
        <PageBackLink to="/seller/products">← Мои товары</PageBackLink>
        <Skeleton height={180} radius="sm" />
        <Skeleton height={220} radius="sm" />
      </Stack>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <Stack gap={20} maw={860}>
        <PageBackLink to="/seller/products">← Мои товары</PageBackLink>
        <Paper p="lg" radius="sm" withBorder ta="center">
          <Stack align="center" gap="sm">
            <Text fz={14} c="dimmed">
              {getErrorMessage(detailQuery.error, 'Не удалось загрузить замечания модератора')}
            </Text>
            <Button variant="default" h={44} onClick={() => void detailQuery.refetch()}>
              Повторить
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return (
    <Stack gap={20} maw={860}>
      <PageBackLink to="/seller/products">← Мои товары</PageBackLink>
      <ModerationThread detail={detailQuery.data} scope="seller" />
    </Stack>
  );
}

export default SellerModerationCasePage;
