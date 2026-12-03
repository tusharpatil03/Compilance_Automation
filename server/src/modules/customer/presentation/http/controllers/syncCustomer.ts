import type { Request, Response } from 'express';
import { ApplicationError } from '@/shared/application/ApplicationError';
import { ErrorCode } from '@/shared/http/APIContract';
import {
  ApiError,
  sendErrorResponse,
  sendSuccessResponse,
} from '@/shared/http/errorHandler';
import type { SyncUserInput } from '../schemas';
import type { SyncCustomer } from '@/modules/customer/application/use-cases/SyncCustomer';

export const createSyncCustomerController =
  (useCase: SyncCustomer) =>
  async (req: Request, res: Response): Promise<Response> => {
    try {
      const body = req.body as SyncUserInput;
      const tenantId = (req as Request & { tenant?: { id: number } }).tenant
        ?.id;
      if (!tenantId) {
        throw new ApiError(
          ErrorCode.AUTH_REQUIRED,
          'Authentication required',
          401
        );
      }

      const customer = await useCase.execute({
        tenant_id: tenantId,
        external_customer_id: body.external_customer_id,
        name: body.name,
        email: body.email,
        phone: body.phone,
        status: 'active',
      });

      return sendSuccessResponse(
        res,
        200,
        'User synced successfully',
        customer
      );
    } catch (error) {
      if (error instanceof ApplicationError) {
        return sendErrorResponse(res, error);
      }

      return sendErrorResponse(
        res,
        new ApiError(
          ErrorCode.INTERNAL_ERROR,
          error instanceof Error ? error.message : 'Failed to sync customer',
          500
        )
      );
    }
  };
