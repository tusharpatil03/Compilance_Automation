import type {
  TenantAccount,
  TenantAccountStore,
} from '../../application/ports/TenantAuthentication';
import { TenantRepository } from './TenantRepositories';
import type { DrizzleClient } from '@/infrastructure/repositories/BaseRepository';
import type { NewTenant } from './schema';

export class DrizzleTenantAccountStore implements TenantAccountStore {
  private readonly repository: TenantRepository;

  constructor(db: DrizzleClient) {
    this.repository = new TenantRepository(db);
  }

  getTenantByEmail(email: string) {
    return this.repository.getTenantByEmail(email);
  }

  async createTenant(
    payload: Omit<TenantAccount, 'id'>
  ): Promise<TenantAccount> {
    return (await this.repository.createTenant(
      payload as NewTenant
    )) as TenantAccount;
  }
}
