export interface PaginationMeta {
  totalPages: number;
  shown: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export function getPaginationMeta(page: number, size: number, total: number): PaginationMeta {
  const safeSize = size > 0 ? size : 1;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));

  return {
    totalPages,
    shown: Math.min((page + 1) * safeSize, total),
    hasPrevious: page > 0,
    hasNext: page + 1 < totalPages,
  };
}
