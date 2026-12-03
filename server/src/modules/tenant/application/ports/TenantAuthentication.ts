export interface TenantAccount {
  id: number;
  name: string;
  email: string;
  password: string;
  salt: string;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface TenantAccountStore {
  getTenantByEmail(email: string): Promise<TenantAccount | null>;
  createTenant(payload: Omit<TenantAccount, 'id'>): Promise<TenantAccount>;
}

export interface PasswordHasher {
  hash(password: string): { hashedPassword: string; salt: string };
  verify(password: string, hashedPassword: string, salt: string): boolean;
}

export interface AccessTokenIssuer {
  issue(payload: { id: number; email: string }): string;
}

export interface AccessTokenVerifier {
  verify(token: string): { id: number; email: string };
}

export interface TenantAuthInput {
  name?: string;
  email: string;
  password: string;
}

export interface TenantResponse {
  id: number;
  name: string;
  email: string;
  status: string;
  created_at: string;
  updated_at: string;
}
