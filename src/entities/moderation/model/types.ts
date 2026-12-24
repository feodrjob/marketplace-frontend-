import type {
  ListModerationCasesParams,
  ModeratedEntityType,
  ModerationCaseDetailResponse,
  ModerationCasePageResponse,
  ModerationCaseResponse,
  ModerationCaseStatus,
  ModerationCommentRequest,
  ModerationEvent,
  ModerationEventType,
  RejectModerationRequest,
} from '@/shared/api/generated/catalog';

export type ModerationCase = ModerationCaseResponse;

export type ModerationCaseDetail = ModerationCaseDetailResponse;

export type ModerationCasePage = ModerationCasePageResponse;

export type ModerationEventData = ModerationEvent;

export type ModerationStatus = ModerationCaseStatus;

export type ModerationEntityType = ModeratedEntityType;

export type ModerationEventKind = ModerationEventType;

export type ModerationFilters = ListModerationCasesParams;

export type ModerationCommentInput = ModerationCommentRequest;

export type RejectModerationInput = RejectModerationRequest;
