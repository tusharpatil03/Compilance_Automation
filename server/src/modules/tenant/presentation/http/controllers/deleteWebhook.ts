import { ApplicationError } from '@/shared/application/ApplicationError';
import { Request, Response } from 'express';
import type { AuthenticatedRequest } from '@/modules/tenant/presentation/http/middleware/auth';
import type { TenantApiServices } from '@/modules/tenant/application/services/TenantApiServices';
import {
  sendErrorResponse,
  sendSuccessResponse,
  ApiError,
} from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

export const createDeleteWebhookController = (
  tenantApiServices: TenantApiServices
) =>
  async function deleteWebhook(req: Request, res: Response) {
    try {
      const id = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      if (!id || isNaN(Number(id))) {
        return sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.INVALID_ID,
            `Invalid webhook ID: ${id || 'undefined'}. Must be a valid number`,
            400,
            'webhook ID'
          )
        );
      }

      const authReq = req as AuthenticatedRequest;
      const tenantId = authReq.tenant?.id;

      if (!tenantId) {
        return sendErrorResponse(
          res,
          new ApiError(ErrorCode.AUTH_REQUIRED, 'Authentication required', 401)
        );
      }

      const service = tenantApiServices;
      await service.deleteWebhook(Number(id), tenantId);

      return sendSuccessResponse(res, 200, 'Webhook deleted successfully');
    } catch (error: any) {
      if (error instanceof ApplicationError) {
        return sendErrorResponse(res, error);
      }

      if (
        error?.message?.includes('not found') ||
        error?.message?.includes('does not belong')
      ) {
        return sendErrorResponse(
          res,
          new ApiError(ErrorCode.WEBHOOK_NOT_FOUND, 'Webhook not found', 404)
        );
      }

      return sendErrorResponse(
        res,
        new ApiError(
          ErrorCode.INTERNAL_ERROR,
          error?.message ?? 'Failed to delete webhook',
          500
        )
      );
    }
  };
