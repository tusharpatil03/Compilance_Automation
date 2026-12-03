import { ApplicationError } from '@/shared/application/ApplicationError';
import { ErrorCode } from '@/shared/contracts/ErrorCode';
import type {
  AccessTokenIssuer,
  PasswordHasher,
  TenantAccountStore,
  TenantAuthInput,
  TenantResponse,
} from '../ports/TenantAuthentication';

export class AuthService {
  constructor(
    private readonly tenants: TenantAccountStore,
    private readonly passwords: PasswordHasher,
    private readonly tokens: AccessTokenIssuer
  ) {}

  async registerTenant(
    payload: TenantAuthInput
  ): Promise<{ tenant: TenantResponse; token: string }> {
    if (!payload.name) {
      throw new ApplicationError(
        'Tenant name is required',
        ErrorCode.MISSING_REQUIRED_FIELD,
        400,
        'name'
      );
    }
    const existing = await this.tenants.getTenantByEmail(payload.email);
    if (existing) {
      throw new ApplicationError(
        'Tenant already exists with this email',
        ErrorCode.TENANT_ALREADY_EXISTS,
        409,
        'email'
      );
    }

    const { hashedPassword, salt } = this.passwords.hash(payload.password);
    const now = new Date().toISOString();
    const tenant = await this.tenants.createTenant({
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      salt,
      status: 'active',
      created_at: now,
      updated_at: now,
    });

    return {
      tenant: this.toResponse(tenant),
      token: this.tokens.issue({ id: tenant.id, email: tenant.email }),
    };
  }

  async loginTenant(
    payload: TenantAuthInput
  ): Promise<{ tenant: TenantResponse; token: string }> {
    const tenant = await this.tenants.getTenantByEmail(payload.email);
    if (
      !tenant ||
      !this.passwords.verify(payload.password, tenant.password, tenant.salt)
    ) {
      throw new ApplicationError(
        'Invalid email or password',
        ErrorCode.INVALID_CREDENTIALS,
        401
      );
    }
    if (tenant.status !== 'active') {
      throw new ApplicationError(
        'Tenant account is not active',
        ErrorCode.FORBIDDEN,
        403
      );
    }

    return {
      tenant: this.toResponse(tenant),
      token: this.tokens.issue({ id: tenant.id, email: tenant.email }),
    };
  }

  private toResponse(tenant: {
    id: number;
    name: string;
    email: string;
    status: string;
    created_at: string;
    updated_at: string;
  }): TenantResponse {
    return {
      id: tenant.id,
      name: tenant.name,
      email: tenant.email,
      status: tenant.status,
      created_at: tenant.created_at,
      updated_at: tenant.updated_at,
    };
  }
}
