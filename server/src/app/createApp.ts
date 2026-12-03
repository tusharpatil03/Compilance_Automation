import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import Arena from 'bull-arena';
import { FlowProducer, Queue } from 'bullmq';
import { db } from '@/infrastructure/db';
import { SyncCustomer } from '@/modules/customer/application/use-cases/SyncCustomer';
import { DrizzleCustomerSyncStore } from '@/modules/customer/infrastructure/persistence/DrizzleCustomerSyncStore';
import { createCustomerRouter } from '@/modules/customer/presentation/http/routes';
import { AuthService } from '@/modules/tenant/application/services/AuthService';
import { TenantApiServices } from '@/modules/tenant/application/services/TenantApiServices';
import { ValidateTenantApiKey } from '@/modules/tenant/application/services/ValidateTenantApiKey';
import { DrizzleTenantAccountStore } from '@/modules/tenant/infrastructure/persistence/DrizzleTenantAccountStore';
import {
  TenantAPIKeyRepository,
  TenantRepository,
  WebhookRepository,
} from '@/modules/tenant/infrastructure/persistence/TenantRepositories';
import {
  BcryptPasswordHasher,
  BcryptApiKeyHashVerifier,
  HmacWebhookSecretGenerator,
  JwtAccessTokenIssuer,
  JwtAccessTokenVerifier,
  SecureApiKeyMaterialGenerator,
} from '@/modules/tenant/infrastructure/security/SecurityAdapters';
import { createTenantRouter } from '@/modules/tenant/presentation/http/routes';
import { ApiError, sendErrorResponse } from '@/shared/http/errorHandler';
import { ErrorCode } from '@/shared/http/APIContract';

export const createApp = () => {
  // The composition root is the only place that selects concrete adapters.
  const tenantRepository = new TenantRepository(db);
  const tenantApiKeyRepository = new TenantAPIKeyRepository(db);
  const validateTenantApiKey = new ValidateTenantApiKey(
    tenantApiKeyRepository,
    new BcryptApiKeyHashVerifier()
  );
  const apiServices = new TenantApiServices(
    tenantApiKeyRepository,
    tenantRepository,
    new WebhookRepository(db),
    new HmacWebhookSecretGenerator(),
    new SecureApiKeyMaterialGenerator()
  );
  const authService = new AuthService(
    new DrizzleTenantAccountStore(db),
    new BcryptPasswordHasher(),
    new JwtAccessTokenIssuer()
  );
  const tenantRouter = createTenantRouter({
    authService,
    apiServices,
    tokenVerifier: new JwtAccessTokenVerifier(),
  });
  const customerRouter = createCustomerRouter(
    new SyncCustomer(new DrizzleCustomerSyncStore(db)),
    (tenantId, keyId, plainKey) =>
      validateTenantApiKey.execute({ tenantId, keyId, plainText: plainKey })
  );

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use(
    cors({
      origin: (origin, callback) => {
        const allowedOrigins = ['http://localhost:4000'];
        if (!origin || allowedOrigins.includes(origin))
          return callback(null, true);
        return callback(new Error('Origin is not allowed by CORS'), false);
      },
      credentials: true,
    })
  );

  app.use('/user', customerRouter);
  app.use('/tenant', tenantRouter);

  if (process.env.NODE_ENV !== 'production') {
    const arena = Arena(
      {
        BullMQ: Queue,
        FlowBullMQ: FlowProducer,
        queues: [
          {
            name: 'domain-events',
            hostId: 'domain-events-queue',
            type: 'bullmq',
            redis: {
              host: process.env.REDIS_HOST ?? 'localhost',
              port: Number(process.env.REDIS_PORT ?? '6379'),
            },
          },
        ],
      } as any,
      { basePath: '/arena', disableListen: true }
    );
    app.use('/arena', arena);
  }

  app.use((req, res) => {
    sendErrorResponse(
      res,
      new ApiError(ErrorCode.NOT_FOUND, 'Endpoint not found', 404)
    );
  });
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (res.headersSent) return next(err);
      sendErrorResponse(
        res,
        err instanceof Error
          ? err
          : new ApiError(ErrorCode.INTERNAL_ERROR, 'Internal Server Error', 500)
      );
    }
  );

  return app;
};

export default createApp();
