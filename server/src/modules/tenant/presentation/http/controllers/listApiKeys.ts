import { ApplicationError } from '@/shared/application/ApplicationError';
//list api keys controller

import { Request, Response } from 'express';
import type { AuthenticatedRequest } from '@/modules/tenant/presentation/http/middleware/auth';
import type { TenantApiServices } from '@/modules/tenant/application/services/TenantApiServices';
import {
  sendErrorResponse,
  sendSuccessResponse,
  ApiError,
} from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

export const createListApiKeysController = (
  tenantApiServices: TenantApiServices
) =>
  async function listApiKeys(req: Request, res: Response) {
    try {
      const authReq = req as AuthenticatedRequest;
      const tenantId = authReq.tenant?.id;

      if (!tenantId) {
        return sendErrorResponse(
          res,
          new ApiError(ErrorCode.AUTH_REQUIRED, 'Authentication required', 401)
        );
      }

      const rawLimit = req.query.limit ?? 50;
      const rawOffset = req.query.offset ?? 0;
      const limit = Number(rawLimit);
      const offset = Number(rawOffset);

      if (Number.isNaN(limit) || limit <= 0) {
        return sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.VALIDATION_ERROR,
            'Invalid limit',
            400,
            'limit'
          )
        );
      }

      if (Number.isNaN(offset) || offset < 0) {
        return sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.VALIDATION_ERROR,
            'Invalid offset',
            400,
            'offset'
          )
        );
      }

      const cappedLimit = Math.min(limit, 50);

      const service = tenantApiServices;
      const keys = await service.listApiKeys(tenantId, {
        limit: cappedLimit,
        offset,
      });

      // Never send api_key_hash
      const sanitized = keys.map(({ api_key_hash, key_prefix, ...rest }) => ({
        ...rest,
        kid: key_prefix,
      })); // expose key_prefix as kid for client reference

      return sendSuccessResponse(
        res,
        200,
        'API keys retrieved successfully',
        sanitized,
        { limit: cappedLimit, offset, count: sanitized.length }
      );
    } catch (error: any) {
      if (error instanceof ApplicationError) {
        return sendErrorResponse(res, error);
      }

      return sendErrorResponse(
        res,
        new ApiError(
          ErrorCode.INTERNAL_ERROR,
          error?.message ?? 'Failed to list API keys',
          500
        )
      );
    }
  };
