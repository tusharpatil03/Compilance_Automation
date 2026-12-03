import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { AccessTokenVerifier } from '@/modules/tenant/application/ports/TenantAuthentication';
import { sendErrorResponse, ApiError } from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

// extended Request interface to include authenticated tenant data
export interface AuthenticatedRequest extends Request {
  tenant?: { id: number; email: string };
}

/**
 * Middleware to authenticate tenant using JWT token
 * Validates Bearer token from Authorization header
 */
export const createAuthenticateTenant =
  (tokenVerifier: AccessTokenVerifier) =>
  async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Extract token from Authorization header

      const token =
        req.headers.authorization?.split(' ')[1] || req.cookies?.token;

      if (!token) {
        sendErrorResponse(
          res,
          new ApiError(ErrorCode.AUTH_REQUIRED, 'Authentication required', 401)
        );
        return;
      }

      const decoded = tokenVerifier.verify(token);

      // Attach tenant data to request for downstream handlers
      req.tenant = decoded;

      // Proceed to next middleware/handler
      next();
    } catch (error) {
      // Handle specific JWT errors
      if (error instanceof jwt.TokenExpiredError) {
        sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.TOKEN_EXPIRED,
            'Token has expired. Please login again',
            401
          )
        );
        return;
      }

      console.error('JWT verification error:', error);

      if (error instanceof jwt.JsonWebTokenError) {
        sendErrorResponse(
          res,
          new ApiError(
            ErrorCode.INVALID_TOKEN,
            'Invalid or malformed token',
            401
          )
        );
        return;
      }

      console.error('Error in authenticateTenant middleware:', error);
      sendErrorResponse(
        res,
        new ApiError(ErrorCode.INTERNAL_ERROR, 'Authentication error', 500)
      );
    }
  };

/**
 * Optional middleware to check if tenant has specific status
 * Use after authenticateTenant middleware
 */
export const requireActiveTenant = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.tenant) {
    sendErrorResponse(
      res,
      new ApiError(ErrorCode.AUTH_REQUIRED, 'Authentication required', 401)
    );
    return;
  }
  next();
};
