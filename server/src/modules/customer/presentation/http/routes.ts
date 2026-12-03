import { Router } from 'express';
import type { SyncCustomer } from '@/modules/customer/application/use-cases/SyncCustomer';
import { validateBody } from '@/shared/http/inputValidator';
import { SyncUser } from './schemas';
import {
  createApiAuthMiddleware,
  type ApiKeyValidator,
} from './middleware/apiAuthentication';
import { createSyncCustomerController } from './controllers/syncCustomer';

export const createCustomerRouter = (
  syncCustomer: SyncCustomer,
  validateApiKey: ApiKeyValidator
) => {
  const router = Router();
  router.post(
    '/sync',
    validateBody(SyncUser),
    createApiAuthMiddleware(validateApiKey),
    createSyncCustomerController(syncCustomer)
  );
  return router;
};
