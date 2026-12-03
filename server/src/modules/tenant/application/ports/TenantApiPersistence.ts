export interface TenantApiKeyRecord {
  id: number;
  tenant_id: number;
  api_key: string;
  api_key_hash: string;
  key_prefix: string;
  status: 'active' | 'inactive' | 'revoked';
  created_at: string;
  updated_at: string;
  expires_at: string | null;
  revoked_at: string | null;
  rotated_from_key_id: number | null;
}

export interface NewTenantApiKey {
  tenant_id: number;
  api_key: string;
  api_key_hash: string;
  key_prefix: string;
  expires_at?: string | null;
  status?: 'active' | 'inactive' | 'revoked';
}

export interface WebhookRecord {
  id: number;
  tenant_id: number;
  url: string;
  events: string[] | null;
  secret: string;
  created_at: string;
  updated_at: string;
}

export interface NewWebhook {
  tenant_id: number;
  url: string;
  events?: string[] | null;
  secret: string;
}

export interface TenantApiKeyStore {
  createApiKey(payload: NewTenantApiKey): Promise<TenantApiKeyRecord>;
  changeStatus(
    id: number,
    status: 'active' | 'inactive' | 'revoked'
  ): Promise<TenantApiKeyRecord>;
  revokeApiKey(id: number): Promise<TenantApiKeyRecord>;
  removeApiKey(id: number): Promise<void>;
  getApiKeyByKey_prefix(
    prefix: string,
    tenantId: number
  ): Promise<TenantApiKeyRecord | null>;
  getApiKeysByTenantId(
    tenantId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<TenantApiKeyRecord[]>;
  getActiveApiKeyByKeyPrefix(
    prefix: string,
    tenantId: number
  ): Promise<TenantApiKeyRecord | null>;
}

export interface TenantLookup {
  getTenantById(id: number): Promise<{ id: number } | null>;
}

export interface WebhookStore {
  createWebhook(payload: NewWebhook): Promise<WebhookRecord>;
  getWebhooksByTenantId(
    tenantId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<WebhookRecord[]>;
  deleteWebhook(id: number): Promise<void>;
}

export interface WebhookSecretGenerator {
  generate(tenantId: number, url: string): string;
}

export interface ApiKeyMaterialGenerator {
  create(): {
    plainText: string;
    hash: string;
    encrypted: string;
    suffix: string;
  };
}

export interface ApiKeyHashVerifier {
  matches(plainText: string, hash: string): Promise<boolean>;
}
