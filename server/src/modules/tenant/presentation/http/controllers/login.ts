import type { Request, Response } from 'express';
import type { AuthService } from '@/modules/tenant/application/services/AuthService';
import { ApplicationError } from '@/shared/application/ApplicationError';
import {
  ApiError,
  sendErrorResponse,
  sendSuccessResponse,
} from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

export const createLoginTenantController =
  (service: AuthService) =>
  async (req: Request, res: Response): Promise<Response> => {
    try {
      const { email, password } = req.body;
      const { tenant, token } = await service.loginTenant({ email, password });
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 1000,
      });
      return sendSuccessResponse(res, 200, 'Login successful', {
        tenant,
        auth: { accessToken: token, tokenType: 'Bearer', expiresIn: '1h' },
      });
    } catch (error) {
      if (error instanceof ApplicationError)
        return sendErrorResponse(res, error);
      return sendErrorResponse(
        res,
        new ApiError(ErrorCode.INTERNAL_ERROR, 'Error logging in tenant', 500)
      );
    }
  };
