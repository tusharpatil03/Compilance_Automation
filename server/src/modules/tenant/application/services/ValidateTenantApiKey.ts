import type {
  ApiKeyHashVerifier,
  TenantApiKeyStore,
} from '../ports/TenantApiPersistence';

export class ValidateTenantApiKey {
  constructor(
    private readonly keys: TenantApiKeyStore,
    private readonly hashes: ApiKeyHashVerifier
  ) {}

  async execute(input: {
    tenantId: number;
    keyId: string;
    plainText: string;
  }): Promise<boolean> {
    const key = await this.keys.getActiveApiKeyByKeyPrefix(
      input.keyId,
      input.tenantId
    );
    if (!key || key.status !== 'active') return false;
    if (key.expires_at && new Date(key.expires_at).getTime() < Date.now())
      return false;
    return this.hashes.matches(input.plainText, key.api_key_hash);
  }
}
