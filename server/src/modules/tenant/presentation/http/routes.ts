import { Router } from 'express';
import { validateBody } from '@/shared/http/inputValidator';
import { injectParamsIntoBody } from '@/shared/http/InjectParamsIntoBody';
import type { AuthService } from '@/modules/tenant/application/services/AuthService';
import type { TenantApiServices } from '@/modules/tenant/application/services/TenantApiServices';
import type { AccessTokenVerifier } from '@/modules/tenant/application/ports/TenantAuthentication';
import {
  tenantApiKeyChangeStatusSchema,
  tenantApiKeyCreateSchema,
  tenantApiKeyListSchema,
  tenantApiKeyRemoveSchema,
  tenantLoginSchema,
  tenantRegisterSchema,
  tenantWebhookCreateSchema,
  tenantWebhookListSchema,
} from './schemas';
import { createRegisterTenantController } from './controllers/register';
import { createLoginTenantController } from './controllers/login';
import { createApiKeyController } from './controllers/createApikey';
import { createChangeApiKeyStatusController } from './controllers/changeApiKeyStatus';
import { createRemoveApiKeyController } from './controllers/removeApiKey';
import { createListApiKeysController } from './controllers/listApiKeys';
import { createWebhookController } from './controllers/createWebhook';
import { createListWebhooksController } from './controllers/listWebhooks';
import { createDeleteWebhookController } from './controllers/deleteWebhook';
import { createAuthenticateTenant } from './middleware/auth';

export const createTenantRouter = (dependencies: {
  authService: AuthService;
  apiServices: TenantApiServices;
  tokenVerifier: AccessTokenVerifier;
}) => {
  const router = Router();
  const registerTenant = createRegisterTenantController(
    dependencies.authService
  );
  const loginTenant = createLoginTenantController(dependencies.authService);
  const createApiKey = createApiKeyController(dependencies.apiServices);
  const changeApiKeyStatus = createChangeApiKeyStatusController(
    dependencies.apiServices
  );
  const removeApiKey = createRemoveApiKeyController(dependencies.apiServices);
  const listApiKeys = createListApiKeysController(dependencies.apiServices);
  const createWebhook = createWebhookController(dependencies.apiServices);
  const listWebhooks = createListWebhooksController(dependencies.apiServices);
  const deleteWebhook = createDeleteWebhookController(dependencies.apiServices);
  const authenticateTenant = createAuthenticateTenant(
    dependencies.tokenVerifier
  );

  router.post('/register', validateBody(tenantRegisterSchema), registerTenant);
  router.post('/login', validateBody(tenantLoginSchema), loginTenant);
  router.post(
    '/api-keys',
    authenticateTenant,
    validateBody(tenantApiKeyCreateSchema),
    createApiKey
  );
  router.get(
    '/api-keys',
    authenticateTenant,
    validateBody(tenantApiKeyListSchema, 'query'),
    listApiKeys
  );
  router.delete(
    '/api-keys/:kid',
    authenticateTenant,
    validateBody(tenantApiKeyRemoveSchema, 'params'),
    removeApiKey
  );
  router.patch(
    '/api-keys/:kid',
    authenticateTenant,
    injectParamsIntoBody,
    validateBody(tenantApiKeyChangeStatusSchema),
    changeApiKeyStatus
  );
  router.post(
    '/webhooks',
    authenticateTenant,
    validateBody(tenantWebhookCreateSchema),
    createWebhook
  );
  router.get(
    '/webhooks',
    authenticateTenant,
    validateBody(tenantWebhookListSchema, 'query'),
    listWebhooks
  );
  router.delete('/webhooks/:id', authenticateTenant, deleteWebhook);
  return router;
};
