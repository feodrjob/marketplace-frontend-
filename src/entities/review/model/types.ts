import type {
  AdminReviewPageResponse,
  ListAdminReviewsParams,
  ReviewPageResponse,
  ReviewResponse,
  ReviewStatus,
  SaveReviewRequest,
  UpdateReviewStatusRequest,
} from '@/shared/api/generated/catalog';

export type Review = ReviewResponse;

export type ReviewPage = ReviewPageResponse;

export type AdminReviewPage = AdminReviewPageResponse;

export type ReviewState = ReviewStatus;

/**
 * В контракте enum sort для отзывов задан раздельными токенами, хотя default —
 * "createdAt,desc". Используем корректные значения, которые ожидает backend.
 */
export type ProductReviewSort = 'createdAt,desc' | 'createdAt,asc' | 'rating,desc' | 'rating,asc';

export type AdminReviewFilters = ListAdminReviewsParams;

export type SaveReviewInput = SaveReviewRequest;

export type UpdateReviewStatusInput = UpdateReviewStatusRequest;
