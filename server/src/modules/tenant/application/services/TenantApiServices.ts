import { ApplicationError } from '@/shared/application/ApplicationError';
import { ErrorCode } from '@/shared/contracts/ErrorCode';
import type {
  NewTenantApiKey,
  NewWebhook,
  ApiKeyMaterialGenerator,
  TenantApiKeyRecord,
  TenantApiKeyStore,
  TenantLookup,
  WebhookRecord,
  WebhookSecretGenerator,
  WebhookStore,
} from '../ports/TenantApiPersistence';

export class TenantApiServices {
  constructor(
    private readonly keys: TenantApiKeyStore,
    private readonly tenants: TenantLookup,
    private readonly webhooks: WebhookStore,
    private readonly webhookSecrets: WebhookSecretGenerator,
    private readonly apiKeyMaterials: ApiKeyMaterialGenerator
  ) {}

  async createApiKey(payload: NewTenantApiKey): Promise<TenantApiKeyRecord> {
    const tenant = await this.tenants.getTenantById(payload.tenant_id);
    if (!tenant) {
      throw new ApplicationError(
        'Tenant not found',
        ErrorCode.TENANT_NOT_FOUND,
        404
      );
    }
    return this.keys.createApiKey({ ...payload, status: 'active' });
  }

  async issueApiKey(input: {
    tenantId: number;
    label: string;
    expiresAt?: string;
  }): Promise<{ plainText: string; key: TenantApiKeyRecord }> {
    const material = this.apiKeyMaterials.create();
    const key = await this.createApiKey({
      tenant_id: input.tenantId,
      key_prefix: `${input.label.trim()}-${material.suffix}`,
      api_key: material.encrypted,
      api_key_hash: material.hash,
      expires_at: input.expiresAt,
    });
    return { plainText: material.plainText, key };
  }

  async deactivateApiKey(prefix: string, tenantId: number): Promise<void> {
    const key = await this.requireKey(prefix, tenantId);
    if (key.status !== 'inactive')
      await this.keys.changeStatus(key.id, 'inactive');
  }

  async revokeApiKey(prefix: string, tenantId: number): Promise<void> {
    const key = await this.requireKey(prefix, tenantId);
    if (key.status !== 'revoked') await this.keys.revokeApiKey(key.id);
  }

  async removeApiKey(prefix: string, tenantId: number): Promise<void> {
    const key = await this.requireKey(prefix, tenantId);
    await this.keys.removeApiKey(key.id);
  }

  listApiKeys(
    tenantId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<TenantApiKeyRecord[]> {
    return this.keys.getApiKeysByTenantId(tenantId, options);
  }

  async validateApiKey(prefix: string, tenantId: number): Promise<boolean> {
    const key = await this.keys.getActiveApiKeyByKeyPrefix(prefix, tenantId);
    return Boolean(
      key &&
      key.status === 'active' &&
      (!key.expires_at || new Date(key.expires_at).getTime() >= Date.now())
    );
  }

  async createWebhook(payload: NewWebhook): Promise<WebhookRecord> {
    const tenant = await this.tenants.getTenantById(payload.tenant_id);
    if (!tenant) {
      throw new ApplicationError(
        'Tenant not found',
        ErrorCode.TENANT_NOT_FOUND,
        404
      );
    }

    const supportedEvents = [
      'api_key.created',
      'api_key.deactivated',
      'api_key.rotated',
      'tenant.updated',
    ];
    const requestedEvents = payload.events ?? [];
    const selectedEvents = requestedEvents.length
      ? requestedEvents.filter((event) => supportedEvents.includes(event))
      : supportedEvents;

    if (requestedEvents.length > 0 && selectedEvents.length === 0) {
      throw new ApplicationError(
        'No supported events provided',
        ErrorCode.VALIDATION_ERROR,
        400
      );
    }

    return this.webhooks.createWebhook({
      ...payload,
      events: selectedEvents,
      secret: this.webhookSecrets.generate(payload.tenant_id, payload.url),
    });
  }

  getWebHooks(
    tenantId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<WebhookRecord[]> {
    return this.webhooks.getWebhooksByTenantId(tenantId, options);
  }

  async deleteWebhook(id: number, tenantId: number): Promise<void> {
    const webhooks = await this.webhooks.getWebhooksByTenantId(tenantId);
    if (!webhooks.some((webhook) => webhook.id === id)) {
      throw new ApplicationError(
        'Webhook not found',
        ErrorCode.WEBHOOK_NOT_FOUND,
        404
      );
    }
    await this.webhooks.deleteWebhook(id);
  }

  private async requireKey(
    prefix: string,
    tenantId: number
  ): Promise<TenantApiKeyRecord> {
    if (!tenantId) {
      throw new ApplicationError(
        'Tenant ID is required',
        ErrorCode.MISSING_REQUIRED_FIELD,
        400,
        'tenant_id'
      );
    }
    const key = await this.keys.getApiKeyByKey_prefix(prefix, tenantId);
    if (!key) {
      throw new ApplicationError(
        'API key not found',
        ErrorCode.API_KEY_NOT_FOUND,
        404
      );
    }
    if (key.tenant_id !== tenantId) {
      throw new ApplicationError(
        'Key does not belong to tenant',
        ErrorCode.KEY_DOES_NOT_BELONG,
        403
      );
    }
    return key;
  }
}
