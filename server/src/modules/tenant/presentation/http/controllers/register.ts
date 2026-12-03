import type { Request, Response } from 'express';
import type { AuthService } from '@/modules/tenant/application/services/AuthService';
import { ApplicationError } from '@/shared/application/ApplicationError';
import {
  ApiError,
  sendErrorResponse,
  sendSuccessResponse,
} from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

export const createRegisterTenantController =
  (service: AuthService) =>
  async (req: Request, res: Response): Promise<Response> => {
    try {
      const { name, email, password } = req.body;
      const { tenant, token } = await service.registerTenant({
        name,
        email,
        password,
      });
      return sendSuccessResponse(res, 201, 'Tenant registered successfully', {
        tenant,
        auth: { accessToken: token, tokenType: 'Bearer', expiresIn: '1h' },
      });
    } catch (error) {
      if (error instanceof ApplicationError)
        return sendErrorResponse(res, error);
      return sendErrorResponse(
        res,
        new ApiError(ErrorCode.INTERNAL_ERROR, 'Error registering tenant', 500)
      );
    }
  };
