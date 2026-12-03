import { ApplicationError } from '@/shared/application/ApplicationError';
import { Request, Response } from 'express';
import type { TenantApiServices } from '@/modules/tenant/application/services/TenantApiServices';
import {
  sendErrorResponse,
  sendSuccessResponse,
  ApiError,
} from '@/shared/http/errorHandler';
import type { AuthenticatedRequest } from '@/modules/tenant/presentation/http/middleware/auth';
import { ErrorCode } from '@/shared/http/APIContract';

export const createApiKeyController = (tenantApiServices: TenantApiServices) =>
  async function createApiKey(req: Request, res: Response) {
    try {
      const { label = 'my key', expires_at } = req.body as {
        label: string;
        expires_at?: string;
      };

      const authReq = req as AuthenticatedRequest;
      const tenantId = authReq.tenant?.id;

      if (!tenantId) {
        return sendErrorResponse(
          res,
          new ApiError(ErrorCode.AUTH_REQUIRED, 'Authentication required', 401)
        );
      }

      const { plainText: api_key, key: created } =
        await tenantApiServices.issueApiKey({
          tenantId,
          label,
          expiresAt: expires_at,
        });

      // Do not leak api_key_hash back to client
      const { api_key_hash: _omitted, ...sanitized } = created as any;

      return sendSuccessResponse(res, 201, 'API key created successfully', {
        api_key, // one-time reveal
        key: sanitized,
      });
    } catch (error: any) {
      console.error('Error creating API key:', error);
      if (error instanceof ApplicationError) {
        return sendErrorResponse(res, error);
      }

      if (error?.message?.includes('already exists')) {
        return sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.KEY_ALREADY_EXISTS,
            `API key with ID '${req.body?.kid}' already exists for this tenant`,
            409,
            'kid'
          )
        );
      }

      if (error?.message?.includes('Tenant')) {
        return sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.TENANT_NOT_FOUND,
            `Tenant with ID ${req.body?.tenant?.id} not found`,
            404
          )
        );
      }

      return sendErrorResponse(
        res,
        new ApiError(
          ErrorCode.INTERNAL_ERROR,
          error?.message ?? 'Failed to create API key',
          500
        )
      );
    }
  };
