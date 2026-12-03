import type { NextFunction, Request, Response } from 'express';
import { ApiError, sendErrorResponse } from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

export type ApiKeyValidator = (
  tenantId: number,
  keyId: string,
  apiKey: string
) => Promise<boolean>;

export const createApiAuthMiddleware =
  (validateApiKey: ApiKeyValidator) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const {
      api_key_id: keyId,
      api_key: apiKey,
      tenant_id: rawTenantId,
    } = req.body;
    const tenantId = Number(rawTenantId);

    if (!rawTenantId || !keyId || !apiKey || !Number.isInteger(tenantId)) {
      sendErrorResponse(
        res,
        new ApiError(
          ErrorCode.INVALID_API_KEY,
          'A valid tenant_id, api_key_id, and api_key are required',
          401
        )
      );
      return;
    }

    try {
      if (!(await validateApiKey(tenantId, keyId, apiKey))) {
        sendErrorResponse(
          res,
          new ApiError(ErrorCode.INVALID_API_KEY, 'Invalid API key', 401)
        );
        return;
      }

      (req as Request & { tenant?: { id: number } }).tenant = { id: tenantId };
      next();
    } catch (error) {
      next(error);
    }
  };
