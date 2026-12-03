import { Response } from 'express';
import { ApplicationError } from '@/shared/application/ApplicationError';
import {
  ErrorCode,
  ErrorResponse,
  SuccessResponse,
  getErrorType,
  Pagination,
  ValidationIssue,
} from '@/shared/http/APIContract';

export class ApiError extends ApplicationError {
  constructor(
    code: ErrorCode,
    message: string,
    httpStatus: number = 400,
    field?: string,
    issues?: ValidationIssue[]
  ) {
    super(message, code, httpStatus, field, issues);
    this.name = 'ApiError';
  }
}

export const sendErrorResponse = (
  res: Response,
  error: ApiError | Error
): Response => {
  const isApplicationError = error instanceof ApplicationError;
  const code = isApplicationError ? error.code : ErrorCode.INTERNAL_ERROR;
  const httpStatus = isApplicationError ? error.status : 500;

  const body: ErrorResponse = {
    success: false,
    status: httpStatus,
    message: error.message || 'An unexpected error occurred',
    error: {
      type: getErrorType(code),
      code,
      ...(isApplicationError && error.field ? { field: error.field } : {}),
      ...(isApplicationError && error.issues?.length
        ? { issues: error.issues }
        : {}),
    },
  };

  return res.status(httpStatus).json(body);
};

export const sendSuccessResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
  pagination?: Pagination
): Response => {
  const body: SuccessResponse<T> = {
    success: true,
    status: statusCode,
    message,
    data,
    ...(pagination ? { pagination } : {}),
  };

  return res.status(statusCode).json(body);
};
