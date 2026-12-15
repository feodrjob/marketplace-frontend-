import { Anchor } from '@mantine/core';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import classes from './PageBackLink.module.css';

interface PageBackLinkProps {
  to: string;
  children: ReactNode;
}

export function PageBackLink({ to, children }: PageBackLinkProps) {
  return (
    <Anchor component={Link} to={to} className={classes.link}>
      {children}
    </Anchor>
  );
}
