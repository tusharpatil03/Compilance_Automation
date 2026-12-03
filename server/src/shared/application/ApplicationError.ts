import type { ErrorCode, ValidationIssue } from '@/shared/contracts/ErrorCode';

/** An error raised by an application use case, independent of HTTP. */
export class ApplicationError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode,
    public readonly status: number,
    public readonly field?: string,
    public readonly issues?: ValidationIssue[]
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}
