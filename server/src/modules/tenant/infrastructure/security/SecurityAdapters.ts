import { createHmac } from 'crypto';
import * as security from '@/infrastructure/services/security';
import jwt from 'jsonwebtoken';
import type {
  AccessTokenVerifier,
  AccessTokenIssuer,
  PasswordHasher,
} from '../../application/ports/TenantAuthentication';
import type { WebhookSecretGenerator } from '../../application/ports/TenantApiPersistence';
import type { ApiKeyMaterialGenerator } from '../../application/ports/TenantApiPersistence';
import type { ApiKeyHashVerifier } from '../../application/ports/TenantApiPersistence';

export class BcryptPasswordHasher implements PasswordHasher {
  hash(password: string) {
    return security.hashPassword(password);
  }

  verify(password: string, hashedPassword: string, salt: string) {
    return security.comparePassword(password, hashedPassword, salt);
  }
}

export class JwtAccessTokenIssuer implements AccessTokenIssuer {
  issue(payload: { id: number; email: string }) {
    return security.generateJWTToken(payload);
  }
}

export class JwtAccessTokenVerifier implements AccessTokenVerifier {
  verify(token: string) {
    const secret = process.env.ACCESS_TOKEN_SECRET;
    if (!secret)
      throw new Error('JWT secret key is not defined in environment variables');
    return jwt.verify(token, secret) as { id: number; email: string };
  }
}

export class HmacWebhookSecretGenerator implements WebhookSecretGenerator {
  generate(tenantId: number, url: string) {
    return createHmac('sha256', process.env.WEBHOOK_SECRET || 'default_secret')
      .update(`${tenantId}:${url}:${Date.now()}`)
      .digest('hex');
  }
}

export class SecureApiKeyMaterialGenerator implements ApiKeyMaterialGenerator {
  create() {
    const plainText = security.generateApiKey();
    return {
      plainText,
      hash: security.hashApiKey(plainText),
      encrypted: security.encryptData(plainText),
      suffix: Math.random().toString(36).substring(2, 8),
    };
  }
}

export class BcryptApiKeyHashVerifier implements ApiKeyHashVerifier {
  matches(plainText: string, hash: string) {
    return security.compareApiKeyHash(plainText, hash);
  }
}
