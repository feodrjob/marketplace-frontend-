import type { ManagedProductSort, ManagedProductStatus } from '@/entities/managed-product';

const STATUSES = new Set<ManagedProductStatus>([
  'PENDING_MODERATION',
  'ACTIVE',
  'HIDDEN',
  'REJECTED',
  'BLOCKED',
  'ARCHIVED',
]);
const SORTS = new Set<ManagedProductSort>([
  'createdAt,desc',
  'createdAt,asc',
  'rating,desc',
  'rating,asc',
  'favoritesCount,desc',
]);

export interface ManagedListState {
  status: ManagedProductStatus | 'ALL';
  categoryId: string;
  sellerId: string;
  sort: ManagedProductSort | '';
  page: number;
}

function parsePage(value: string | null): number {
  const page = Number(value ?? '0');
  return Number.isInteger(page) && page >= 0 ? page : 0;
}

export function parseManagedListState(
  params: URLSearchParams,
  includeSeller: boolean
): ManagedListState {
  const rawStatus = params.get('status');
  const status =
    rawStatus && STATUSES.has(rawStatus as ManagedProductStatus)
      ? (rawStatus as ManagedProductStatus)
      : 'ALL';
  const rawSort = params.get('sort');
  const sort =
    rawSort && SORTS.has(rawSort as ManagedProductSort) ? (rawSort as ManagedProductSort) : '';

  return {
    status,
    categoryId: params.get('category') ?? '',
    sellerId: includeSeller ? (params.get('seller') ?? '') : '',
    sort,
    page: parsePage(params.get('page')),
  };
}

export function buildManagedListSearchParams(
  state: ManagedListState,
  includeSeller: boolean
): URLSearchParams {
  const next = new URLSearchParams();

  if (state.status !== 'ALL') {
    next.set('status', state.status);
  }
  if (state.categoryId) {
    next.set('category', state.categoryId);
  }
  if (includeSeller && state.sellerId) {
    next.set('seller', state.sellerId);
  }
  if (state.sort) {
    next.set('sort', state.sort);
  }
  if (state.page > 0) {
    next.set('page', String(state.page));
  }

  return next;
}
