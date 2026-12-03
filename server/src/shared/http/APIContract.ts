// packages/api-contract/src/index.ts
// Both server and client import from here: "@your-org/api-contract"

import {
  ErrorCode,
  getErrorType,
  type ErrorType,
  type ValidationIssue,
} from '@/shared/contracts/ErrorCode';
export { ErrorCode, getErrorType } from '@/shared/contracts/ErrorCode';
export type { ErrorType, ValidationIssue } from '@/shared/contracts/ErrorCode';

// ────────────────────────────────────────────────
// Response shapes — discriminated union
// ────────────────────────────────────────────────
export type Pagination = {
  limit: number;
  offset: number;
  count: number;
};

export type SuccessResponse<T> = {
  success: true;
  status: number;
  message: string;
  data?: T;
  pagination?: Pagination;
};

export type ErrorPayload = {
  type: ErrorType;
  code: ErrorCode; // enum, not string
  field?: string; // only populated for VALIDATION_ERROR
  issues?: ValidationIssue[];
};

export type ErrorResponse = {
  success: false;
  status: number;
  message: string;
  error: ErrorPayload;
};

export type APIResponse<T> = SuccessResponse<T> | ErrorResponse;
