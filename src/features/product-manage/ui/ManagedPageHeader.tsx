import { Anchor, Group, Stack, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import classes from './ManagedPageHeader.module.css';

interface ManagedPageHeaderProps {
  backTo: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function ManagedPageHeader({
  backTo,
  backLabel,
  title,
  subtitle,
  action,
}: ManagedPageHeaderProps) {
  return (
    <Stack gap={12}>
      <Anchor component={Link} to={backTo} className={classes.backLink}>
        {backLabel}
      </Anchor>

      <Group justify="space-between" align="flex-start" gap="md" wrap="wrap">
        <div>
          <Title order={1} className={classes.title}>
            {title}
          </Title>
          {subtitle ? <Text className={classes.subtitle}>{subtitle}</Text> : null}
        </div>
        {action}
      </Group>
    </Stack>
  );
}
