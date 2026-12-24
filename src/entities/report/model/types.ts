import type {
  CreateReportRequest,
  ListAdminReportsParams,
  ReportAction,
  ReportPageResponse,
  ReportReasonCategory,
  ReportResponse,
  ReportStatus,
  ResolveReportRequest,
} from '@/shared/api/generated/catalog';

export type Report = ReportResponse;

export type ReportPage = ReportPageResponse;

export type ReportFilters = ListAdminReportsParams;

export type ReportState = ReportStatus;

export type ReportReason = ReportReasonCategory;

export type ReportResolutionAction = ReportAction;

export type CreateReportInput = CreateReportRequest;

export type ResolveReportInput = ResolveReportRequest;
